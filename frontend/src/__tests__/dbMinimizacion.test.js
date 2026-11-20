// Minimización de datos de ciudadanos en el navegador (IndexedDB).
// Se simula `idb` para comprobar qué claves se borran sin depender de un IndexedDB real.
const store = new Map();
const deleted = [];

const fakeDb = {
  get: vi.fn(async (_s, key) => store.get(key)),
  put: vi.fn(async (_s, value) => { store.set(value.id, value); }),
  delete: vi.fn(async (_s, key) => { deleted.push(key); store.delete(key); }),
  getAllKeysFromIndex: vi.fn(async (_s, _index, status) =>
    [...store.values()].filter((d) => d.syncStatus === status).map((d) => d.id)),
  transaction: vi.fn(() => ({
    store: { delete: async (key) => { deleted.push(key); store.delete(key); } },
    done: Promise.resolve(),
  })),
};

vi.mock('idb', () => ({ openDB: vi.fn(async () => fakeDb) }));

import { purgeSyncedDocuments, updateDocument } from '../db/index';

beforeEach(() => {
  store.clear();
  deleted.length = 0;
});

describe('purgeSyncedDocuments', () => {
  it('borra solo los documentos sincronizados y conserva pendientes y en conflicto', async () => {
    store.set('a', { id: 'a', syncStatus: 'synced', beneficiaryName: 'Persona Ficticia Uno' });
    store.set('b', { id: 'b', syncStatus: 'pending', beneficiaryName: 'Persona Ficticia Dos' });
    store.set('c', { id: 'c', syncStatus: 'conflict', beneficiaryName: 'Persona Ficticia Tres' });

    const n = await purgeSyncedDocuments();

    expect(n).toBe(1);
    expect([...store.keys()].sort()).toEqual(['b', 'c']);
  });

  it('no abre transacción si no hay nada que borrar', async () => {
    store.set('b', { id: 'b', syncStatus: 'pending' });
    fakeDb.transaction.mockClear();

    expect(await purgeSyncedDocuments()).toBe(0);
    expect(fakeDb.transaction).not.toHaveBeenCalled();
  });
});

describe('updateDocument', () => {
  it('al pasar al id del servidor elimina el registro con el id local (sin duplicados)', async () => {
    store.set('local-1', { id: 'local-1', syncStatus: 'pending' });

    await updateDocument('local-1', { id: 'srv-9', syncStatus: 'synced' });

    expect(store.has('local-1')).toBe(false);
    expect(store.get('srv-9')).toMatchObject({ id: 'srv-9', syncStatus: 'synced' });
  });

  it('sin cambio de id solo actualiza', async () => {
    store.set('x', { id: 'x', syncStatus: 'pending' });

    await updateDocument('x', { syncStatus: 'conflict' });

    expect(deleted).toEqual([]);
    expect(store.get('x').syncStatus).toBe('conflict');
  });
});
