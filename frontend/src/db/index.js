import { openDB } from 'idb';

const DB_NAME = 'gestor-jal';
const DB_VERSION = 2;

let dbPromise = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        // ── v1: stores originales ────────────────────────────
        if (oldVersion < 1) {
          const docStore = db.createObjectStore('documents', { keyPath: 'id' });
          docStore.createIndex('by_sync_status', 'syncStatus');
          docStore.createIndex('by_created_at', 'createdAt');

          const syncStore = db.createObjectStore('sync_queue', {
            keyPath: 'id',
            autoIncrement: true,
          });
          syncStore.createIndex('by_created_at', 'createdAt');

          db.createObjectStore('doc_types', { keyPath: 'id' });
          db.createObjectStore('config', { keyPath: 'key' });
        }

        // ── v2: caché offline de plantillas y perfil de usuario ─
        if (oldVersion < 2) {
          // Plantillas DOCX binarias — keyPath: id del tipo de documento
          if (!db.objectStoreNames.contains('templates')) {
            db.createObjectStore('templates', { keyPath: 'id' });
          }
          // Caché de datos de usuario: firma, perfil — keyPath: 'key' ('signature', 'profile')
          if (!db.objectStoreNames.contains('user_cache')) {
            db.createObjectStore('user_cache', { keyPath: 'key' });
          }
        }
      },
    });
  }
  return dbPromise;
}

// ── Sync Queue ────────────────────────────────────────────

export async function addToSyncQueue(operation, payload) {
  const db = await getDB();
  await db.add('sync_queue', {
    operation,
    payload,
    retries: 0,
    createdAt: new Date().toISOString(),
  });
}

export async function getPendingSyncCount() {
  const db = await getDB();
  return db.count('sync_queue');
}

export async function clearSyncQueue() {
  const db = await getDB();
  await db.clear('sync_queue');
}

export async function getAllPendingSync() {
  const db = await getDB();
  return db.getAllFromIndex('sync_queue', 'by_created_at');
}

export async function removeSyncItem(id) {
  const db = await getDB();
  await db.delete('sync_queue', id);
}

export async function incrementSyncRetry(id) {
  const db = await getDB();
  const item = await db.get('sync_queue', id);
  if (item) {
    item.retries = (item.retries || 0) + 1;
    await db.put('sync_queue', item);
  }
}

// ── Documents ─────────────────────────────────────────────

export async function saveDocument(doc) {
  const db = await getDB();
  await db.put('documents', doc);
}

export async function updateDocument(localId, updates) {
  const db = await getDB();
  const existing = await db.get('documents', localId);
  if (existing) {
    await db.put('documents', { ...existing, ...updates });
    // Si el documento pasó al id del servidor, se borra el registro con el id local:
    // antes quedaba duplicado (y con 'pending') para siempre en el navegador.
    if (updates.id !== undefined && updates.id !== localId) {
      await db.delete('documents', localId);
    }
  }
}

// Minimización de datos (Ley 1581 de 2012, principios de seguridad y circulación
// restringida): la copia local de un documento ya sincronizado no la lee ninguna
// pantalla, pero guardaba nombre, cédula y datos del formulario del ciudadano en el
// navegador sin fecha de borrado. Se eliminan las sincronizadas; las pendientes y en
// conflicto se conservan porque aún no están (o no se sabe si están) en el servidor.
export async function purgeSyncedDocuments() {
  const db = await getDB();
  const keys = await db.getAllKeysFromIndex('documents', 'by_sync_status', 'synced');
  if (keys.length === 0) return 0;
  const tx = db.transaction('documents', 'readwrite');
  await Promise.all([...keys.map((k) => tx.store.delete(k)), tx.done]);
  return keys.length;
}

// ── Templates (caché offline de plantillas DOCX) ──────────

export async function cacheTemplate(docTypeId, arrayBuffer) {
  const db = await getDB();
  await db.put('templates', {
    id: docTypeId,
    data: arrayBuffer,
    cachedAt: new Date().toISOString(),
  });
}

export async function getCachedTemplate(docTypeId) {
  const db = await getDB();
  return db.get('templates', docTypeId);
}

// ── User Cache (firma y perfil para modo offline) ─────────

export async function cacheUserData(key, value) {
  const db = await getDB();
  await db.put('user_cache', { key, ...value, cachedAt: new Date().toISOString() });
}

export async function getCachedUserData(key) {
  const db = await getDB();
  return db.get('user_cache', key);
}

// ── Limpieza al cerrar sesión (auditoría 2026-11-26, M-6) ─────
// En los equipos compartidos de la JAL, lo que queda en el navegador lo puede leer quien
// entre después: firmas, perfil, plantillas y el historial local con nombres y cédulas.
// Lo que sigue pendiente de sincronizar NO se borra (se perdería un trámite); solo eso.
export async function clearPrivateCache() {
  const db = await getDB();
  const pending = await db.getAll('sync_queue');
  const keep = new Set(pending.map((item) => item.payload?.localId).filter(Boolean));
  await db.clear('user_cache');
  await db.clear('templates');
  const tx = db.transaction('documents', 'readwrite');
  let cursor = await tx.store.openCursor();
  while (cursor) {
    if (!keep.has(cursor.value.id)) await cursor.delete();
    cursor = await cursor.continue();
  }
  await tx.done;
  return { pendientes: keep.size };
}
