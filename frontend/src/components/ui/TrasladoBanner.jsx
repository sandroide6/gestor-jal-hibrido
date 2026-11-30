// Aviso en todas las pantallas cuando la JAL se trasladó a otro Gestor y este quedó en
// solo lectura (backend/src/services/trasladoService.js).
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getEstadoTraslado } from '../../services/trasladoService';
import { useAuthStore } from '../../stores/authStore';
import { formatDate } from '../../utils/format';
import Icon from './Icon';

let ultimo = null; // se consulta una vez por carga de la aplicación y al volver de la pantalla de traslado

export default function TrasladoBanner() {
  const { isAuthenticated, user } = useAuthStore();
  const [estado, setEstado] = useState(ultimo);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let vivo = true;
    getEstadoTraslado()
      .then((e) => { ultimo = e; if (vivo) setEstado(e); })
      .catch(() => {});
    return () => { vivo = false; };
  }, [isAuthenticated]);

  if (!estado?.solo_lectura) return null;
  return (
    <div role="status" className="flex items-start gap-2 border-t border-warning-border bg-warning-bg px-4 py-2 text-sm text-warning-fg sm:px-6 lg:px-10">
      <Icon name="alerta" size={18} className="mt-0.5 shrink-0" />
      <p>
        <strong>Este Gestor está en solo lectura</strong>
        {estado.cerrado_at ? ` desde el ${formatDate(estado.cerrado_at)}` : ''}: la JAL se trasladó a otro Gestor.
        Puede consultar, pero los documentos nuevos se hacen en el Gestor nuevo.
        {user?.role === 'administrador' && <> <Link to="/admin/trasladar" className="underline">Ver el traslado</Link>.</>}
      </p>
    </div>
  );
}
