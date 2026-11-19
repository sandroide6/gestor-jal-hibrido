import { useState, useEffect, useCallback } from 'react';
import AppLayout from '../components/ui/AppLayout';
import { backupService } from '../services/backupService';
import { useAuthStore } from '../stores/authStore';
import PropTypes from 'prop-types';
import { toast } from '../stores/toastStore';
import { ConfirmDialog } from '../components/ui/Dialog';
import Notice from '../components/ui/Notice';
import Spinner from '../components/ui/Spinner';
import Icon from '../components/ui/Icon';
import StatusBadge from '../components/ui/StatusBadge';
import EmptyState from '../components/ui/EmptyState';

const SCHEDULE_LABELS = { hourly: 'Cada hora', daily: 'Diario', weekly: 'Semanal' };
const DAY_LABELS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

function fmt(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}
function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
}

const LOG_STATUS = {
  success: { tone: 'success', label: 'Completada' },
  failed:  { tone: 'danger',  label: 'Falló' },
  running: { tone: 'info',    label: 'En curso' },
};

function Section({ title, icon, children, id }) {
  return (
    <section className="card p-0" aria-labelledby={id}>
      <div className="flex items-center gap-2.5 border-b border-line px-5 py-4">
        <Icon name={icon} className="text-brand" />
        <h2 id={id} className="title-card">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}
const DEST_LABEL = { drive: 'Google Drive (principal)', local: 'Equipo de la JAL (respaldo)', storage: 'Depósito temporal', externo: 'Disco externo' };
const COPY_STATUS = { pendiente: 'pendientes', verificado: 'verificadas', atencion: 'requieren atención', retirando: 'retirándose', retirado: 'retiradas' };
const ERROR_LABEL = {
  timeout: 'el servicio tardó demasiado', caido: 'el servicio no respondió', permisos: 'faltan permisos (en el equipo: carpeta sin permiso de escritura)',
  revocado: 'la autorización de Google se venció o se revocó: vuelva a conectar Drive', cuota: 'no hay espacio en el destino',
  no_conectado: 'Google Drive no está conectado', corrupto: 'la copia no coincidió con el original', ausente: 'el archivo no está donde debía',
  sin_espacio: 'sin espacio (depósito en su presupuesto o disco del equipo lleno)', modificado: 'el archivo del equipo fue cambiado',
  origen_no_disponible: 'no hay una copia en línea para descargar',
};
const BLOCK_LABEL = {
  sin_copia_local: 'sin copia verificada en el equipo', copia_local_sin_verificar_reciente: 'la copia del equipo no se verificó hace poco',
  sin_disco_externo: 'sin copia verificada en un disco externo', disco_externo_sin_verificar_reciente: 'el disco externo no se verificó hace poco',
  mismo_disco: 'el disco externo es el mismo disco del equipo',
};
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

function Row({ label, children }) {
  return <div className="flex flex-wrap gap-x-2"><dt className="text-ink-muted">{label}:</dt><dd className="font-semibold text-ink">{children}</dd></div>;
}
Row.propTypes = { label: PropTypes.string.isRequired, children: PropTypes.node };

// Panel de copias: capacidad por destino, equipo de la JAL, pendientes y errores,
// archivo histórico de Drive y las copias de un documento.
function CopiesSection({ copies, retrying, onRetry, onAgentToken, onRevoke, newToken, lookup }) {
  const [ref, setRef] = useState('');
  const [doc, setDoc] = useState(null);
  if (!copies) return null;
  const rows = copies.copias || [];
  const stopped = rows.some((r) => r.status === 'atencion');
  const uso = copies.uso_storage;
  const dq = copies.drive_capacidad;
  const ag = copies.agente;
  const plan = copies.archivo_drive;
  const search = async (e) => { e.preventDefault(); setDoc(await lookup(ref.trim())); };
  return (
    <Section id="s-copias" title="Copias de los documentos" icon="copia">
      <div className="space-y-5">
        <dl className="grid gap-2 sm:grid-cols-2">
          <Row label="Google Drive">
            {dq?.limit ? `${fmt(dq.usage)} de ${fmt(dq.limit)} (${pct(dq.usage, dq.limit)} %)` : dq ? `${fmt(dq.usage)} usados` : `no se pudo consultar (${ERROR_LABEL[copies.drive_error] || copies.drive_error || '—'})`}
          </Row>
          {uso && <Row label="Depósito temporal">{fmt(uso.bytes)} de {fmt(uso.budget)} de presupuesto (cuota {fmt(uso.quota)})</Row>}
          <Row label="En espera en la base">{copies.bandeja} de {copies.bandeja_max} documentos</Row>
          <Row label="Último respaldo de la base">{fmtDate(copies.respaldo_bd?.last_success_at)}</Row>
        </dl>
        {copies.aviso_storage && !copies.suspension_storage && <Notice tone="warning">El depósito temporal pasó el umbral de aviso. Se libera solo cuando el equipo de la JAL confirma sus copias.</Notice>}
        {copies.suspension_storage && <Notice tone="warning" title="No se están creando copias temporales">{copies.suspension_storage} Encienda el equipo de la JAL para que descargue lo pendiente.</Notice>}
        {!copies.storage_configurado && <Notice tone="info">El depósito temporal no está configurado: los archivos se conservan en la base de datos hasta que Drive los confirme.</Notice>}

        <div className="space-y-2 rounded-md border border-line p-4">
          <h3 className="font-semibold text-ink">Equipo de la JAL</h3>
          {ag ? (
            <dl className="space-y-1">
              <Row label="Última conexión">{ag.visto ? fmtDate(ag.visto) : 'nunca se ha conectado'}</Row>
              {ag.reporte && <Row label="Último ciclo">{ag.reporte.ok} copiados, {ag.reporte.fallidos} con error{ag.reporte.libre_bytes ? `, ${fmt(ag.reporte.libre_bytes)} libres` : ''}</Row>}
              {ag.reporte?.errores?.length > 0 && <Row label="Errores">{ag.reporte.errores.slice(0, 3).join(' · ')}</Row>}
            </dl>
          ) : <p className="text-ink-muted">Sin equipo configurado. Cree una credencial e instálela con <code>scripts/windows/instalar.bat</code>.</p>}
          {newToken && (
            <Notice tone="success" title="Credencial del equipo (se muestra una sola vez)">
              <p className="select-all break-all font-mono">{newToken}</p>
              <p className="mt-1">Péguela cuando el instalador la pida en el equipo de la JAL. No la envíe por chat ni correo.</p>
            </Notice>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-secondary btn-sm" onClick={onAgentToken}>{ag ? 'Crear una credencial nueva (revoca la actual)' : 'Crear credencial del equipo'}</button>
            {ag && <button type="button" className="btn-danger-outline btn-sm" onClick={onRevoke}>Revocar credencial</button>}
          </div>
        </div>

        {rows.length === 0 ? <p className="text-ink-muted">Aún no hay copias registradas.</p> : (
          <ul className="space-y-2">
            {rows.map((r) => (
              <li key={`${r.destination}-${r.status}`} className="flex flex-wrap items-center gap-2">
                <StatusBadge tone={r.status === 'atencion' ? 'danger' : r.status === 'pendiente' ? 'warning' : 'success'}>{r.n} {COPY_STATUS[r.status] || r.status}</StatusBadge>
                <span>{DEST_LABEL[r.destination] || r.destination}</span>
                {r.status === 'pendiente' && <span className="text-ink-muted">· desde {fmtDate(r.oldest)}</span>}
                {['atencion', 'pendiente'].includes(r.status) && r.last_error_kind && <span className="text-danger-fg">· {ERROR_LABEL[r.last_error_kind] || r.last_error_kind}</span>}
              </li>
            ))}
          </ul>
        )}
        {stopped && (
          <button type="button" onClick={onRetry} disabled={retrying} className="btn-secondary btn-sm" aria-busy={retrying || undefined}>
            {retrying && <Spinner />}Reintentar las copias detenidas
          </button>
        )}

        {plan && (
          <div className="space-y-1 rounded-md border border-line p-4">
            <h3 className="font-semibold text-ink">Archivo histórico de Drive</h3>
            <p className="text-ink-muted">Documentos de más de {Math.round(plan.activos_dias / 365 * 10) / 10} años: {plan.candidatos} archivos candidatos, {plan.autorizados} se podrían retirar ({fmt(plan.bytes_recuperables)}).</p>
            {Object.entries(plan.bloqueos || {}).map(([k, n]) => <p key={k} className="text-ink-muted">· {n} bloqueados: {BLOCK_LABEL[k] || k}</p>)}
            <p className="text-ink-muted">Nada se retira de Drive automáticamente. El procedimiento (simulación primero) está en la guía de respaldo.</p>
          </div>
        )}

        <form onSubmit={search} className="flex flex-wrap items-end gap-2">
          <div>
            <label className="label" htmlFor="buscar-copias">Copias de un documento</label>
            <input id="buscar-copias" className="input" placeholder="Radicado" value={ref} onChange={(e) => setRef(e.target.value)} />
          </div>
          <button type="submit" className="btn-secondary btn-sm" disabled={!ref.trim()}>Ver copias</button>
        </form>
        {doc === false && <p className="text-ink-muted">No se encontró ese documento.</p>}
        {doc && (
          <ul className="space-y-1">
            {doc.copias.map((c) => (
              <li key={`${c.format}-${c.destination}`} className="flex flex-wrap gap-2">
                <StatusBadge tone={c.status === 'verificado' ? 'success' : c.status === 'atencion' ? 'danger' : 'warning'}>{c.format.toUpperCase()} · {DEST_LABEL[c.destination] || c.destination}</StatusBadge>
                <span>{COPY_STATUS[c.status]?.replace(/s$/, '') || c.status}{c.verified_at ? ` el ${fmtDate(c.verified_at)}` : ''}</span>
                {c.retire_reason && <span className="text-ink-muted">· motivo: {c.retire_reason}</span>}
                {c.last_error_kind && c.status !== 'verificado' && <span className="text-danger-fg">· {ERROR_LABEL[c.last_error_kind] || c.last_error_kind}</span>}
                {['local', 'externo'].includes(c.destination) && c.remote_ref && <span className="break-all text-ink-muted">· {c.remote_ref}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}
CopiesSection.propTypes = {
  copies: PropTypes.object, retrying: PropTypes.bool, onRetry: PropTypes.func.isRequired,
  onAgentToken: PropTypes.func.isRequired, onRevoke: PropTypes.func.isRequired, newToken: PropTypes.string, lookup: PropTypes.func.isRequired,
};

Section.propTypes = { copies: PropTypes.object, retrying: PropTypes.bool, onRetry: PropTypes.func.isRequired };

Section.propTypes = {
  title: PropTypes.string.isRequired,
  icon: PropTypes.string.isRequired,
  children: PropTypes.node,
  id: PropTypes.string.isRequired,
};

export default function BackupPage() {
  const token = useAuthStore(s => s.token);
  const [cfg, setCfg]               = useState(null);
  const [logs, setLogs]             = useState([]);
  const [copies, setCopies]         = useState(null);
  const [retrying, setRetrying]     = useState(false);
  const [newToken, setNewToken]     = useState('');
  const [localFiles, setLocalFiles] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [running, setRunning]       = useState(false);
  const [openingFolder, setOpeningFolder] = useState(false);
  const [downloadingFile, setDownloadingFile] = useState('');
  const [form, setForm]             = useState({});
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);

  // Avisos con el sistema común de toasts (antes había uno propio fijo arriba a la derecha)
  const showToast = (msg, type = 'success') => (type === 'error' ? toast.error(msg) : toast.success(msg));

  const load = useCallback(async () => {
    try {
      const [c, l, lf, cp] = await Promise.all([
        backupService.getConfig(token),
        backupService.getLogs(token),
        backupService.getLocalFiles(token).catch(() => []),
        backupService.getCopies(token).catch(() => null),
      ]);
      setCopies(cp);
      setCfg(c);
      setLogs(l);
      setLocalFiles(lf);
      setForm({
        auto_enabled:    c.auto_enabled,
        schedule:        c.schedule,
        schedule_hour:   c.schedule_hour,
        schedule_day:    c.schedule_day,
        retention_count: c.retention_count,
      });
    } catch { showToast('No se pudo cargar la configuración de copias.', 'error'); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => {
    load();
    // Leer parámetros de URL (callback de OAuth)
    const p = new URLSearchParams(window.location.search);
    if (p.get('connected')) { showToast('Google Drive quedó conectado.'); load(); }
    if (p.get('error'))     showToast(`Error al conectar: ${p.get('error')}`, 'error');
    window.history.replaceState({}, '', window.location.pathname);
  }, [load]);

  async function retryCopies() {
    setRetrying(true);
    try {
      const { reintentadas } = await backupService.retryCopies(token);
      showToast(reintentadas ? `${reintentadas} copias vuelven a intentarse.` : 'No había copias detenidas.');
      setTimeout(load, 3000);
    } catch { showToast('No se pudieron reintentar las copias.', 'error'); }
    finally { setRetrying(false); }
  }

  async function createAgentToken() {
    try {
      const { token: t } = await backupService.createAgentToken('Equipo de la JAL', token);
      setNewToken(t);
      load();
    } catch (err) { showToast(err.message || 'No se pudo crear la credencial', 'error'); }
  }

  async function revokeAgentToken() {
    try { await backupService.revokeAgentToken(token); setNewToken(''); showToast('Credencial revocada: el equipo ya no puede descargar.'); load(); }
    catch (err) { showToast(err.message, 'error'); }
  }

  async function lookupCopies(ref) {
    try { return await backupService.getDocumentCopies(ref, token); } catch { return false; }
  }

  async function connectDrive() {
    try {
      const { url } = await backupService.getAuthUrl(token);
      window.location.href = url;
    } catch (err) { showToast(err.message || 'Error al obtener URL de autorización', 'error'); }
  }

  async function disconnect() {
    setConfirmDisconnect(false);
    try { await backupService.disconnect(token); load(); showToast('Google Drive desconectado.'); }
    catch (err) { showToast(err.message, 'error'); }
  }

  async function saveSchedule() {
    setSaving(true);
    try {
      await backupService.saveConfig(form, token);
      load();
      showToast('Programación guardada.');
    } catch (err) { showToast(err.message, 'error'); }
    finally { setSaving(false); }
  }

  async function runNow() {
    setRunning(true);
    try {
      await backupService.runBackup(token);
      showToast('La copia empezó. El historial se actualizará cuando termine.');
      setTimeout(load, 4000);
    } catch (err) { showToast(err.message || 'Error al crear backup', 'error'); }
    finally { setRunning(false); }
  }

  async function handleOpenFolder() {
    setOpeningFolder(true);
    try {
      await backupService.openFolder(token);
    } catch (err) { showToast(err.message || 'No se pudo abrir la carpeta', 'error'); }
    finally { setOpeningFolder(false); }
  }

  async function handleDownloadLocal(filename) {
    setDownloadingFile(filename);
    try {
      await backupService.downloadLocalFile(filename, token);
    } catch (err) { showToast(err.message || 'Error al descargar', 'error'); }
    finally { setDownloadingFile(''); }
  }

  const layout = { title: 'Copias de seguridad', eyebrow: 'Administración', description: 'Copias automáticas en Google Drive y copias guardadas en el equipo del servidor.' };

  if (loading) return (
    <AppLayout {...layout}>
      <p role="status" className="flex h-40 items-center justify-center gap-2 text-ink-muted"><Spinner />Cargando…</p>
    </AppLayout>
  );

  const selectField = (id, label, value, onChange, options) => (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <select id={id} className="input" value={value} onChange={onChange}>{options}</select>
    </div>
  );

  return (
    <AppLayout {...layout}>
      {confirmDisconnect && (
        <ConfirmDialog
          danger
          title="¿Desconectar Google Drive?"
          message="Las copias automáticas dejarán de subirse a Drive. Las que ya están allí no se borran."
          confirmLabel="Desconectar"
          onConfirm={disconnect}
          onCancel={() => setConfirmDisconnect(false)}
        />
      )}

      <div className="space-y-6">
        {!cfg?.configured && (
          <Notice tone="warning" title="Falta configurar las credenciales de Google en el servidor">
            <p>Quien administra el servidor debe llenar en <code className="rounded bg-surface px-1">backend/.env</code>:</p>
            <pre tabIndex={0} aria-label="Variables de Google para el servidor" className="mt-2 select-all overflow-x-auto rounded-sm bg-surface p-2 font-mono text-sm">
{`GOOGLE_CLIENT_ID=tu_client_id_aqui
GOOGLE_CLIENT_SECRET=tu_client_secret_aqui`}
            </pre>
            <p className="mt-2">Se obtienen en <a href="https://console.cloud.google.com" target="_blank" rel="noreferrer" className="link">Google Cloud Console</a> → APIs → Credenciales → OAuth 2.0.</p>
            <p className="mt-1">Dirección de redirección autorizada: <code className="break-all rounded bg-surface px-1">http://localhost:3001/v1/backup/drive/callback</code></p>
          </Notice>
        )}

        <Section id="s-drive" title="Conexión con Google Drive" icon="nube">
          {cfg?.connected ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full bg-success-bg text-success-fg"><Icon name="check" /></span>
                  <div>
                    <p className="font-semibold">Conectado</p>
                    <p className="text-ink-muted">{cfg.email || 'Cuenta de Google'}</p>
                  </div>
                </div>
                <button type="button" onClick={() => setConfirmDisconnect(true)} className="btn-danger-outline btn-sm">Desconectar</button>
              </div>

              <div className="flex flex-wrap items-center gap-3 rounded-md border border-line bg-sunken px-4 py-3">
                <Icon name="carpeta" className="text-brand" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">Carpeta en Google Drive</p>
                  <p className="truncate text-ink-muted">{cfg.folder_id ? 'Gestor JAL Backups' : 'Se creará con la primera copia'}</p>
                </div>
                {cfg.folder_id && (
                  <a href={`https://drive.google.com/drive/folders/${cfg.folder_id}`} target="_blank" rel="noreferrer" className="btn-secondary btn-sm">
                    Abrir carpeta<span className="sr-only"> (se abre en otra pestaña)</span>
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="py-2">
              <p className="mb-4 max-w-prose text-ink-muted">Conecta una cuenta de Google para que las copias se guarden también en Drive.</p>
              <button type="button" onClick={connectDrive} disabled={!cfg?.configured} className="btn-primary">
                <Icon name="nube" />Conectar con Google Drive
              </button>
            </div>
          )}
        </Section>

        <CopiesSection copies={copies} retrying={retrying} onRetry={retryCopies} onAgentToken={createAgentToken} onRevoke={revokeAgentToken} newToken={newToken} lookup={lookupCopies} />

        {cfg?.connected && (<>
          <Section id="s-manual" title="Copia manual" icon="copia">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <dl className="space-y-1 text-ink-muted">
                <div><dt className="inline">Incluye: </dt><dd className="inline">base de datos, documentos y plantillas</dd></div>
                <div><dt className="inline">Última copia: </dt><dd className="inline font-semibold text-ink">{fmtDate(cfg.last_backup_at)}</dd></div>
                {cfg.auto_enabled && <div><dt className="inline">Próxima automática: </dt><dd className="inline font-semibold text-ink">{fmtDate(cfg.next_backup_at)}</dd></div>}
              </dl>
              <button type="button" onClick={runNow} disabled={running} className="btn-primary" aria-busy={running || undefined}>
                {running ? <Spinner /> : <Icon name="copia" />}
                {running ? 'Iniciando…' : 'Hacer una copia ahora'}
              </button>
            </div>
          </Section>

          <Section id="s-auto" title="Copia automática" icon="config">
            <div className="space-y-4">
              <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
                <input type="checkbox" className="h-5 w-5 rounded accent-brand"
                  checked={form.auto_enabled || false}
                  onChange={e => setForm(f => ({ ...f, auto_enabled: e.target.checked }))} />
                <span className="font-semibold">Hacer copias automáticas</span>
              </label>

              {form.auto_enabled && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {selectField('b-freq', 'Frecuencia', form.schedule || 'daily',
                    e => setForm(f => ({ ...f, schedule: e.target.value })),
                    Object.entries(SCHEDULE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>))}

                  {(form.schedule === 'daily' || form.schedule === 'weekly') && selectField('b-hora', 'Hora', form.schedule_hour ?? 2,
                    e => setForm(f => ({ ...f, schedule_hour: parseInt(e.target.value) })),
                    Array.from({ length: 24 }, (_, i) => <option key={i} value={i}>{String(i).padStart(2, '0')}:00</option>))}

                  {form.schedule === 'weekly' && selectField('b-dia', 'Día de la semana', form.schedule_day ?? 1,
                    e => setForm(f => ({ ...f, schedule_day: parseInt(e.target.value) })),
                    DAY_LABELS.map((d, i) => <option key={i} value={i}>{d}</option>))}

                  <div>
                    <label className="label" htmlFor="b-ret">Cuántas copias guardar</label>
                    <p className="hint" id="b-ret-hint">Las más antiguas se borran al pasar de este número.</p>
                    <input id="b-ret" type="number" min={1} max={50} className="input" aria-describedby="b-ret-hint"
                      value={form.retention_count ?? 10}
                      onChange={e => setForm(f => ({ ...f, retention_count: parseInt(e.target.value) }))} />
                  </div>
                </div>
              )}

              <button type="button" onClick={saveSchedule} disabled={saving} className="btn-primary" aria-busy={saving || undefined}>
                {saving && <Spinner />}
                {saving ? 'Guardando…' : 'Guardar programación'}
              </button>
            </div>
          </Section>

          <Section id="s-local" title="Copias en el equipo del servidor" icon="carpeta">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-ink-muted">Guardadas en <code className="rounded bg-sunken px-1">data/backups/</code></p>
              <button type="button" onClick={handleOpenFolder} disabled={openingFolder} className="btn-secondary btn-sm" aria-busy={openingFolder || undefined}>
                {openingFolder && <Spinner />}
                {openingFolder ? 'Abriendo…' : 'Abrir carpeta'}
              </button>
            </div>

            {localFiles.length === 0 ? (
              <EmptyState compact message="Todavía no hay copias en este equipo." />
            ) : (
              <ul className="divide-y divide-line rounded-md border border-line">
                {localFiles.map((f) => (
                  <li key={f.filename} className="flex items-center gap-3 px-3 py-2.5">
                    <Icon name="documento" className="text-ink-muted" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{f.filename}</p>
                      <p className="text-sm text-ink-muted">{fmt(f.size_bytes)} · {fmtDate(f.created_at)}</p>
                    </div>
                    <button type="button" onClick={() => handleDownloadLocal(f.filename)} disabled={downloadingFile === f.filename}
                      className="btn-ghost btn-sm" aria-label={`Descargar ${f.filename}`}>
                      {downloadingFile === f.filename ? <Spinner /> : <Icon name="descargar" size={18} />}
                      Descargar
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section id="s-hist" title="Historial de copias en Drive" icon="auditoria">
            {logs.length === 0 ? (
              <EmptyState compact message="Todavía no hay copias registradas." />
            ) : (
              <div className="relative overflow-x-auto" tabIndex={0} role="region" aria-label="Historial de copias">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">Archivo</th>
                      <th scope="col">Fecha</th>
                      <th scope="col">Tamaño</th>
                      <th scope="col">Tipo</th>
                      <th scope="col">Estado</th>
                      <th scope="col"><span className="sr-only">Enlace</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map(log => {
                      const st = LOG_STATUS[log.status] || { tone: 'neutral', label: log.status };
                      return (
                        <tr key={log.id}>
                          <td className="max-w-[14rem] truncate" title={log.filename}>{log.filename || '—'}</td>
                          <td className="whitespace-nowrap text-ink-muted">{fmtDate(log.created_at)}</td>
                          <td className="text-ink-muted">{fmt(log.size_bytes)}</td>
                          <td>{log.type === 'auto' ? 'Automática' : 'Manual'}</td>
                          <td><StatusBadge tone={st.tone}>{st.label}</StatusBadge></td>
                          <td>
                            {log.drive_file_url && (
                              <a href={log.drive_file_url} target="_blank" rel="noreferrer" className="link">
                                Ver en Drive<span className="sr-only"> (se abre en otra pestaña)</span>
                              </a>
                            )}
                            {log.status === 'failed' && log.error_message && (
                              <span className="text-danger-fg">{log.error_message}</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Section>
        </>)}
      </div>
    </AppLayout>
  );
}
