import PropTypes from 'prop-types';

const TONE_CLASS = {
  success: 'badge-synced',
  warning: 'badge-pending',
  danger: 'badge-conflict',
  info: 'badge-info',
  neutral: 'badge-neutral',
};

// Estado con texto siempre visible: el color y el punto refuerzan, nunca sustituyen.
export default function StatusBadge({ tone = 'neutral', children }) {
  return <span className={TONE_CLASS[tone]}>{children}</span>;
}

StatusBadge.propTypes = {
  tone: PropTypes.oneOf(Object.keys(TONE_CLASS)),
  children: PropTypes.node.isRequired,
};

// Estado de un documento en el archivo: revisión del edil + sincronización.
export function DocumentStatus({ syncStatus, reviewed }) {
  if (syncStatus === 'conflict') return <StatusBadge tone="danger">Conflicto</StatusBadge>;
  if (syncStatus === 'pending') return <StatusBadge tone="info">Sin enviar</StatusBadge>;
  if (reviewed) return <StatusBadge tone="success">Revisado</StatusBadge>;
  return <StatusBadge tone="warning">Pendiente de revisión</StatusBadge>;
}

DocumentStatus.propTypes = {
  syncStatus: PropTypes.string,
  reviewed: PropTypes.bool,
};

// Dónde está el archivo (almacenamiento) y si ya hay respaldo en el equipo de la JAL,
// por separado: un documento puede estar guardado en Drive y aún sin respaldo local.
const STORAGE_LABEL = {
  guardando: ['info', 'Guardando archivo'],
  temporal: ['warning', 'Guardado temporal'],
  guardado: ['success', 'Guardado en Drive'],
  archivado: ['neutral', 'Archivado en el equipo de la JAL'],
  base_de_datos: ['neutral', 'Guardado en el sistema'],
  atencion: ['danger', 'Archivo: requiere atención'],
};
const BACKUP_LABEL = {
  pendiente: ['warning', 'Respaldo local pendiente'],
  sin_temporal: ['warning', 'Respaldo pendiente · sin copia temporal'],
  respaldado: ['success', 'Respaldado en el equipo'],
  atencion: ['danger', 'Respaldo: requiere atención'],
};

export function CopyStatus({ estado, onlyProblems = false }) {
  if (!estado) return null;
  const keep = (l) => (l && (!onlyProblems || l[0] === 'danger') ? l : null);
  const a = keep(STORAGE_LABEL[estado.almacenamiento]);
  const r = keep(BACKUP_LABEL[estado.respaldo]);
  return (
    <>
      {a && <StatusBadge tone={a[0]}>{a[1]}</StatusBadge>}
      {r && <StatusBadge tone={r[0]}>{r[1]}</StatusBadge>}
    </>
  );
}

CopyStatus.propTypes = {
  estado: PropTypes.shape({ almacenamiento: PropTypes.string, respaldo: PropTypes.string }),
  onlyProblems: PropTypes.bool,
};
