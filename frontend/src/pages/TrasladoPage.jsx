import { useState } from 'react';
import PropTypes from 'prop-types';
import AppLayout from '../components/ui/AppLayout';
import Notice from '../components/ui/Notice';
import Spinner from '../components/ui/Spinner';
import { SkeletonCard } from '../components/ui/Skeleton';
import { useAsync } from '../hooks/useAsync';
import { useAuthStore } from '../stores/authStore';
import { formatDate } from '../utils/format';
import {
  getResumenTraslado, exportarPaquete, importarPaquete, reabrirGestor,
} from '../services/trasladoService';

// Trasladar la JAL a otro Gestor (nube ↔ computador). Ver
// docs/07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md.
const MIN_CLAVE = 12;
const ORIGEN = { nube: 'la nube', computador: 'un computador' };
const TABLAS = { users: 'Usuarios', doc_types: 'Tipos de documento', documents: 'Documentos', radicado_counters: 'Consecutivos del radicado', audit_logs: 'Registros de auditoría' };

function Cifra({ label, value }) {
  return (
    <div className="bg-surface px-4 py-3">
      <dt className="text-eyebrow uppercase text-ink-muted">{label}</dt>
      <dd className="mt-1 font-serif text-2xl font-semibold text-brand">{value ?? '—'}</dd>
    </div>
  );
}
Cifra.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]) };

function Informe({ informe }) {
  return (
    <div className="space-y-3">
      <dl className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
        {Object.entries(TABLAS).map(([k, label]) => <Cifra key={k} label={label} value={informe.conteos?.[k] ?? 0} />)}
        <Cifra label="Archivos (PDF y Word)" value={informe.archivos} />
      </dl>
      <p>
        Viene de <strong>{informe.origen?.nombre}</strong> ({ORIGEN[informe.origen?.entorno] || 'otro Gestor'}, versión {informe.origen?.version}),
        cerrado el {formatDate(informe.cerrado_at)}. Último radicado: <strong>{informe.ultimo_radicado || 'ninguno'}</strong>.
      </p>
      {informe.reemplazo > 0 && (
        <Notice tone="warning" title={`Se reemplazan ${informe.reemplazo} documento(s) que ya estaban en este Gestor`}>
          Todos vienen también en el paquete, con los mismos radicados: no se pierde ninguno.
        </Notice>
      )}
      {informe.faltantes?.length > 0 && (
        <Notice tone="warning" title={`${informe.faltantes.length} archivo(s) no vienen en el paquete`}>
          El Gestor de origen no los encontró en su base, en Drive ni en el depósito temporal. Los documentos sí llegan;
          esos archivos se reponen después desde la carpeta del programa de respaldo. Radicados:{' '}
          {informe.faltantes.map((f) => `${f.numero_radicado} (${f.formato.toUpperCase()})`).join(', ')}.
        </Notice>
      )}
      {informe.usuarios_sin_2fa?.length > 0 && (
        <Notice tone="info" title="Verificación en dos pasos">
          Estas personas la tenían activa y llegan sin ella: deben volver a activarla en «Mi perfil». {informe.usuarios_sin_2fa.join(', ')}.
        </Notice>
      )}
    </div>
  );
}
Informe.propTypes = { informe: PropTypes.object.isRequired };

function CampoClave({ id, label, value, onChange, hint }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <input id={id} type="password" autoComplete="new-password" className="input" value={value} onChange={(e) => onChange(e.target.value)} />
      {hint && <p className="mt-1 text-sm text-ink-muted">{hint}</p>}
    </div>
  );
}
CampoClave.propTypes = { id: PropTypes.string.isRequired, label: PropTypes.string.isRequired, value: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired, hint: PropTypes.string };

function Sacar({ resumen, onListo }) {
  const [clave, setClave] = useState('');
  const [clave2, setClave2] = useState('');
  const [palabra, setPalabra] = useState('');
  const [estado, setEstado] = useState({ cargando: false, error: '', listo: false });
  const cerrada = resumen.solo_lectura;
  const claveOk = [...clave].length >= MIN_CLAVE && clave === clave2;
  const puede = claveOk && (cerrada || palabra.trim() === 'CERRAR');

  async function descargar() {
    setEstado({ cargando: true, error: '', listo: false });
    try {
      await exportarPaquete(clave);
      setEstado({ cargando: false, error: '', listo: true });
      setClave(''); setClave2(''); setPalabra('');
      onListo();
    } catch (err) {
      setEstado({ cargando: false, error: err.message, listo: false });
      onListo();
    }
  }

  return (
    <section aria-labelledby="titulo-sacar" className="card space-y-4">
      <h2 id="titulo-sacar" className="title-card">{cerrada ? 'Volver a descargar el paquete' : 'Sacar la JAL de este Gestor'}</h2>
      {!cerrada && (
        <Notice tone="warning" title="Este Gestor deja de emitir en cuanto empiece la descarga">
          Queda en solo lectura: se puede consultar, pero nadie puede crear documentos ni cambiar nada, para que el radicado
          no se repita en el Gestor nuevo. Avise antes a los usuarios y pídales que envíen los documentos pendientes del celular.
          Si el traslado no se hace, se puede reabrir más abajo.
        </Notice>
      )}
      {resumen.usuarios_con_2fa?.length > 0 && (
        <Notice tone="info" title="La verificación en dos pasos no se traslada">
          Llegan al Gestor nuevo sin ella y la vuelven a activar allá en «Mi perfil»: {resumen.usuarios_con_2fa.join(', ')}.
        </Notice>
      )}
      <p className="text-ink-muted">
        El paquete lleva usuarios (con su contraseña y su firma), tipos de documento con sus plantillas, todos los documentos
        con su PDF y su Word (también los que están en Google Drive), el consecutivo del radicado, la configuración y la auditoría.
        No lleva la conexión con Drive ni ninguna clave del servidor. Tamaño aproximado: {Math.max(1, resumen.tamano_estimado_mb)} MB.
      </p>
      <CampoClave id="tr-clave" label="Clave del paquete" value={clave} onChange={setClave}
        hint={`Al menos ${MIN_CLAVE} caracteres. Sin ella no se puede abrir el paquete: guárdela aparte, nunca junto al archivo.`} />
      <CampoClave id="tr-clave2" label="Repita la clave" value={clave2} onChange={setClave2} />
      {clave2 && clave !== clave2 && <p className="text-sm text-danger-fg">Las dos claves no son iguales.</p>}
      {!cerrada && (
        <div>
          <label className="label" htmlFor="tr-cerrar">Escriba CERRAR para confirmar</label>
          <input id="tr-cerrar" type="text" autoComplete="off" className="input" value={palabra} onChange={(e) => setPalabra(e.target.value)} />
        </div>
      )}
      <button type="button" className="btn-primary btn-block" disabled={!puede || estado.cargando} aria-busy={estado.cargando || undefined} onClick={descargar}>
        {estado.cargando && <Spinner />}
        {estado.cargando ? 'Preparando el paquete…' : cerrada ? 'Descargar el paquete otra vez' : 'Cerrar la emisión y descargar el paquete'}
      </button>
      {estado.error && <Notice tone="danger" title="No se pudo descargar el paquete">{estado.error}</Notice>}
      {estado.listo && (
        <Notice tone="success" title="Paquete descargado">
          Llévelo al Gestor nuevo (memoria USB o Drive) y cárguelo allá en esta misma pantalla, con la clave.
        </Notice>
      )}
    </section>
  );
}
Sacar.propTypes = { resumen: PropTypes.object.isRequired, onListo: PropTypes.func.isRequired };

function Traer({ resumen }) {
  const { logout } = useAuthStore();
  const [archivo, setArchivo] = useState(null);
  const [clave, setClave] = useState('');
  const [palabra, setPalabra] = useState('');
  const [informe, setInforme] = useState(null);
  const [estado, setEstado] = useState({ cargando: '', error: '', cargado: null });

  if (!resumen.puede_recibir) {
    return (
      <section aria-labelledby="titulo-traer" className="card space-y-3">
        <h2 id="titulo-traer" className="title-card">Traer la JAL a este Gestor</h2>
        <Notice tone="info" title="Este Gestor ya está en uso">
          Tiene {resumen.conteos.documentos} documento(s) propios. Un paquete solo se carga en un Gestor recién instalado,
          o en uno que se cerró al trasladar la JAL (para volver a él).
        </Notice>
      </section>
    );
  }

  async function enviar(ensayo) {
    setEstado({ cargando: ensayo ? 'ensayo' : 'carga', error: '', cargado: null });
    try {
      const r = await importarPaquete(archivo, clave, { ensayo });
      if (ensayo) { setInforme(r); setEstado({ cargando: '', error: '', cargado: null }); } else setEstado({ cargando: '', error: '', cargado: r });
    } catch (err) {
      setInforme(null);
      setEstado({ cargando: '', error: err.message, cargado: null });
    }
  }

  if (estado.cargado) {
    return (
      <section aria-labelledby="titulo-traer" className="card space-y-4">
        <h2 id="titulo-traer" className="title-card">La JAL ya está en este Gestor</h2>
        <Notice tone="success" title={`Listo. Último radicado: ${estado.cargado.ultimo_radicado || 'ninguno'}`}>
          Desde ahora este es el Gestor oficial. Los usuarios de este Gestor se reemplazaron por los de la JAL trasladada:
          su sesión se cerró y debe entrar con su usuario y contraseña de siempre.
        </Notice>
        <Informe informe={estado.cargado} />
        <button type="button" className="btn-primary btn-block" onClick={() => logout()}>Salir y entrar de nuevo</button>
      </section>
    );
  }

  const listo = archivo && [...clave].length >= MIN_CLAVE;
  return (
    <section aria-labelledby="titulo-traer" className="card space-y-4">
      <h2 id="titulo-traer" className="title-card">Traer la JAL a este Gestor</h2>
      <p className="text-ink-muted">
        Cargue el paquete que descargó en el Gestor de origen. Primero se revisa sin cambiar nada; después se carga.
        {resumen.conteos.documentos === 0
          ? ' Los usuarios y tipos de documento que tenga este Gestor se reemplazan por los del paquete.'
          : ' Este Gestor está cerrado por un traslado: sus datos se reemplazan por los del paquete si este trae todos sus radicados.'}
      </p>
      <div>
        <label className="label" htmlFor="tr-archivo">Paquete (.gjal)</label>
        <input id="tr-archivo" type="file" accept=".gjal,application/octet-stream" className="input"
          onChange={(e) => { setArchivo(e.target.files?.[0] || null); setInforme(null); }} />
        {archivo?.size > 95 * 1024 * 1024 && (
          <p className="mt-1 text-sm text-warning-fg">
            El paquete pesa más de 95 MB: por el navegador puede no subir a la nube. El responsable técnico puede cargarlo con
            el comando «trasladar.js» (ver el manual).
          </p>
        )}
      </div>
      <CampoClave id="tr-clave-in" label="Clave del paquete" value={clave} onChange={(v) => { setClave(v); setInforme(null); }} />
      <button type="button" className="btn-secondary btn-block" disabled={!listo || !!estado.cargando} aria-busy={estado.cargando === 'ensayo' || undefined} onClick={() => enviar(true)}>
        {estado.cargando === 'ensayo' && <Spinner />}
        {estado.cargando === 'ensayo' ? 'Revisando el paquete…' : '1. Revisar el paquete (no cambia nada)'}
      </button>
      {estado.error && <Notice tone="danger" title="El paquete no se puede cargar">{estado.error}</Notice>}
      {informe && (
        <>
          <Notice tone="success" title="El paquete está completo y se puede cargar" />
          <Informe informe={informe} />
          <div>
            <label className="label" htmlFor="tr-cargar">Escriba CARGAR para reemplazar los datos de este Gestor</label>
            <input id="tr-cargar" type="text" autoComplete="off" className="input" value={palabra} onChange={(e) => setPalabra(e.target.value)} />
          </div>
          <button type="button" className="btn-primary btn-block" disabled={palabra.trim() !== 'CARGAR' || !!estado.cargando} aria-busy={estado.cargando === 'carga' || undefined} onClick={() => enviar(false)}>
            {estado.cargando === 'carga' && <Spinner />}
            {estado.cargando === 'carga' ? 'Cargando…' : '2. Cargar en este Gestor'}
          </button>
        </>
      )}
    </section>
  );
}
Traer.propTypes = { resumen: PropTypes.object.isRequired };

function Reabrir({ onListo }) {
  const [abierto, setAbierto] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [palabra, setPalabra] = useState('');
  const [estado, setEstado] = useState({ cargando: false, error: '' });

  async function reabrir() {
    setEstado({ cargando: true, error: '' });
    try {
      await reabrirGestor(motivo);
      setEstado({ cargando: false, error: '' });
      onListo();
    } catch (err) {
      setEstado({ cargando: false, error: err.message });
    }
  }

  return (
    <section aria-labelledby="titulo-reabrir" className="card space-y-3">
      <h2 id="titulo-reabrir" className="title-card">Reabrir este Gestor</h2>
      <p className="text-ink-muted">
        Solo si el traslado se canceló y el paquete <strong>no</strong> se cargó en otro Gestor, o el otro Gestor ya se cerró.
        Si los dos emiten a la vez, el radicado se repite.
      </p>
      {!abierto ? (
        <button type="button" className="btn-secondary" onClick={() => setAbierto(true)}>Quiero reabrirlo</button>
      ) : (
        <>
          <div>
            <label className="label" htmlFor="tr-motivo">Motivo (queda en la auditoría)</label>
            <input id="tr-motivo" type="text" className="input" maxLength={500} value={motivo} onChange={(e) => setMotivo(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="tr-reabrir">Escriba REABRIR para confirmar</label>
            <input id="tr-reabrir" type="text" autoComplete="off" className="input" value={palabra} onChange={(e) => setPalabra(e.target.value)} />
          </div>
          <button type="button" className="btn-danger btn-block" disabled={palabra.trim() !== 'REABRIR' || motivo.trim().length < 10 || estado.cargando} onClick={reabrir}>
            {estado.cargando && <Spinner />} Reabrir y volver a emitir aquí
          </button>
          {estado.error && <Notice tone="danger">{estado.error}</Notice>}
        </>
      )}
    </section>
  );
}
Reabrir.propTypes = { onListo: PropTypes.func.isRequired };

export default function TrasladoPage() {
  const [version, setVersion] = useState(0);
  const { data: resumen, loading, error } = useAsync(() => getResumenTraslado(), [version]);
  const recargar = () => setVersion((v) => v + 1);

  return (
    <AppLayout title="Trasladar la JAL" eyebrow="Administración" width="page"
      description="Pasar la JAL completa a otro Gestor: de la nube a un computador, de un computador a la nube o a otra cuenta.">
      {loading && !resumen ? <SkeletonCard /> : error ? (
        <Notice tone="danger" title="No se pudo cargar el estado">{error}</Notice>
      ) : (
        <div className="space-y-8">
          <section aria-labelledby="titulo-estado">
            <h2 id="titulo-estado" className="sr-only">Estado de este Gestor</h2>
            {resumen.solo_lectura ? (
              <Notice tone="warning" title={`Este Gestor está cerrado desde el ${formatDate(resumen.cerrado_at)}`}>
                La JAL se está trasladando o ya se trasladó. Aquí solo se consulta; el radicado sigue en el Gestor nuevo.
              </Notice>
            ) : resumen.importado ? (
              <Notice tone="success" title={`La JAL llegó a este Gestor el ${formatDate(resumen.importado.at)}`}>
                Vino de {resumen.importado.origen?.entorno === 'computador' ? 'un computador' : 'la nube'}. Este es el Gestor oficial.
              </Notice>
            ) : null}
            <dl className="mt-4 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4">
              <Cifra label="Este Gestor está en" value={resumen.entorno === 'computador' ? 'Computador' : 'Nube'} />
              <Cifra label="Documentos" value={resumen.conteos.documentos} />
              <Cifra label="Usuarios" value={resumen.conteos.usuarios} />
              <Cifra label="Último radicado" value={resumen.ultimo_radicado || '—'} />
            </dl>
          </section>
          <div className="grid gap-8 xl:grid-cols-2">
            {resumen.conteos.documentos > 0 && <Sacar resumen={resumen} onListo={recargar} />}
            <Traer resumen={resumen} />
          </div>
          {resumen.solo_lectura && <Reabrir onListo={recargar} />}
        </div>
      )}
    </AppLayout>
  );
}
