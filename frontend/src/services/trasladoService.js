import { api } from './api';

// Botón «Trasladar la JAL» (backend/src/routes/traslado.js)
export const getEstadoTraslado = () => api.get('/traslado/estado');
export const getResumenTraslado = () => api.get('/traslado/resumen');

export function exportarPaquete(clave) {
  const fecha = new Date().toISOString().slice(0, 10);
  return api.downloadPost('/traslado/exportar', { clave, confirmacion: 'CERRAR' }, `traslado_jal_${fecha}.gjal`);
}

// La clave viaja en un encabezado (el cuerpo es el archivo), codificada para admitir tildes
export function claveEnEncabezado(clave) {
  const bytes = new TextEncoder().encode(clave);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function importarPaquete(archivo, clave, { ensayo }) {
  return api.post(`/traslado/importar${ensayo ? '?ensayo=1' : ''}`, null, {
    body: archivo,
    headers: {
      'Content-Type': 'application/octet-stream',
      'X-Clave-Traslado': claveEnEncabezado(clave),
      ...(ensayo ? {} : { 'X-Confirmacion': 'CARGAR' }),
    },
  });
}

export const reabrirGestor = (motivo) => api.post('/traslado/reabrir', { confirmacion: 'REABRIR', motivo });
