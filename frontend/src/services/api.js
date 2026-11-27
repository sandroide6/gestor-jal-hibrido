import { useServerStatusStore } from '../stores/serverStatusStore';

const BASE_URL = import.meta.env.VITE_API_URL || '/v1';

// Refleja en serverStatusStore si el backend responde y si su base de datos está
// disponible — en el modo híbrido el backend puede tardar en responder (cold start de
// Render) o estar arriba pero sin poder alcanzar la BD local (túnel caído).
function reportServerStatus(status) {
  useServerStatusStore.getState().setBackendStatus(status);
}

// 502/504 los devuelve el proxy (Pages o Vercel) cuando Render está despertando o tarda
// demasiado — el backend no respondió, así que cuenta como "unreachable", no como "ok".
export function statusFromResponse(httpStatus) {
  if (httpStatus === 502 || httpStatus === 504) return 'unreachable';
  return httpStatus === 503 ? 'degraded' : 'ok';
}

// Evita bucles infinitos: solo intentamos refresh una vez por petición
let _refreshing = null;

async function tryRefresh() {
  if (_refreshing) return _refreshing;
  // Importación dinámica para evitar dependencia circular (api ↔ authStore)
  _refreshing = import('../stores/authStore')
    .then(({ useAuthStore }) => useAuthStore.getState().refreshToken())
    .finally(() => { _refreshing = null; });
  return _refreshing;
}

// Lee el csrf_token de document.cookie — a diferencia de access_token/refresh_token
// (httpOnly, invisibles para JS), esta cookie se deja legible a propósito: es la
// mitad "double-submit" del patrón CSRF (ver middleware/authenticate.js en el
// backend). El servidor solo acepta una mutación si el valor de esta cookie coincide
// con el header X-CSRF-Token — un sitio atacante puede lograr que el navegador de la
// víctima mande las cookies httpOnly solo, pero no puede leer esta cookie de nuestro
// origen para reenviarla como header.
export function readCsrfCookie() {
  const match = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function withCsrfHeader(method, headers) {
  if (!MUTATING_METHODS.has(method)) return headers;
  const csrfToken = readCsrfCookie();
  return csrfToken ? { ...headers, 'X-CSRF-Token': csrfToken } : headers;
}

// Lecturas (GET) que llegan mientras Render despierta: el proxy de Pages responde 502
// (o 504 si se cansa de esperar). En vez de mostrar "No se pudo cargar…" en cada
// pantalla, se reintenta cada WAKE_RETRY_MS hasta WAKE_MAX_MS; el aviso "El servidor
// se está despertando" (ServerStatusBanner) se ve mientras tanto. Solo GET: repetir
// una escritura podría duplicarla. Un fallo de red (sin respuesta) no se reintenta
// aquí porque también es el caso "sin conexión", que tiene su propio flujo.
export const WAKE_RETRY_MS = 5000;
export const WAKE_MAX_MS = 90_000;
const WAKE_HTTP_STATUSES = new Set([502, 504]);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWithWakeRetry(url, init, method) {
  const deadline = Date.now() + WAKE_MAX_MS;
  for (;;) {
    const res = await fetch(url, init);
    const canRetry = method === 'GET'
      && WAKE_HTTP_STATUSES.has(res.status)
      && Date.now() + WAKE_RETRY_MS <= deadline
      && (typeof navigator === 'undefined' || navigator.onLine !== false);
    if (!canRetry) return res;
    reportServerStatus('unreachable');
    await sleep(WAKE_RETRY_MS);
  }
}

async function request(path, options = {}) {
  // `token` ya no se usa para autenticar (el access token vive en una cookie httpOnly
  // que el navegador adjunta solo, vía credentials:'include') — se sigue aceptando en
  // la firma para no romper los muchos call sites existentes que aún lo pasan, pero
  // ya no se envía como header.
  const { token: _token, isFormData, _retry, params, ...rest } = options;
  const method = (rest.method || 'GET').toUpperCase();

  const headers = withCsrfHeader(method, {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...options.headers,
  });

  const qs = params && Object.keys(params).length
    ? '?' + new URLSearchParams(params).toString()
    : '';

  let res;
  try {
    res = await fetchWithWakeRetry(`${BASE_URL}${path}${qs}`, {
      ...rest,
      headers,
      credentials: 'include',
    }, method);
  } catch (networkErr) {
    reportServerStatus('unreachable');
    throw networkErr;
  }
  reportServerStatus(statusFromResponse(res.status));

  // Access token expirado: intentar refresh (renueva la cookie) y reintentar una vez
  // No aplicar en rutas de auth (login, refresh, 2fa) para evitar bucles
  const isAuthRoute = path.startsWith('/auth/');
  if (res.status === 401 && !_retry && !isAuthRoute) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      return request(path, { ...options, _retry: true });
    }
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 403 && data.code === 'PASSWORD_CHANGE_REQUIRED' && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('jal:password-change-required'));
    }
    const err = new Error(data.message || `HTTP ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

// Para respuestas binarias (descargas, imágenes)
async function requestBlob(path, options = {}) {
  const { token: _token, _retry, ...rest } = options;
  const method = (rest.method || 'GET').toUpperCase();
  const headers = withCsrfHeader(method, { ...options.headers });

  let res;
  try {
    res = await fetchWithWakeRetry(`${BASE_URL}${path}`, {
      ...rest,
      headers,
      credentials: 'include',
    }, method);
  } catch (networkErr) {
    reportServerStatus('unreachable');
    throw networkErr;
  }
  reportServerStatus(statusFromResponse(res.status));

  if (res.status === 401 && !_retry) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      return requestBlob(path, { ...options, _retry: true });
    }
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = new Error(data.message || `HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }

  return res.blob();
}

// Descarga un blob y dispara el diálogo de guardar
function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const api = {
  post: (path, body, opts) =>
    request(path, {
      method: 'POST',
      body: opts?.isFormData ? body : JSON.stringify(body),
      ...opts,
    }),
  get:    (path, opts) => request(path, { method: 'GET', ...opts }),
  put:  (path, body, opts) =>
    request(path, {
      method: 'PUT',
      body: opts?.isFormData ? body : JSON.stringify(body),
      ...opts,
    }),
  patch:  (path, body, opts) =>
    request(path, {
      method: 'PATCH',
      body: opts?.isFormData ? body : JSON.stringify(body),
      ...opts,
    }),
  delete: (path, opts) => request(path, { method: 'DELETE', ...opts }),

  // Devuelve el Blob (para mostrar imágenes, etc.)
  blob: (path, opts) => requestBlob(path, { method: 'GET', ...opts }),

  // Descarga lo que responde un POST (por ejemplo el paquete de traslado, cuya clave
  // va en el cuerpo y no en la URL)
  downloadPost: async (path, body, filename, opts) => {
    const blob = await requestBlob(path, {
      method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' }, ...opts,
    });
    triggerDownload(blob, filename);
  },

  // Descarga un archivo activando el diálogo del navegador
  download: async (path, opts, filename) => {
    const blob = await requestBlob(path, { method: 'GET', ...opts });
    triggerDownload(blob, filename);
  },
};
