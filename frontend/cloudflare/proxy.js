// Proxy de Cloudflare Pages hacia el backend de Render.
//
// Hace lo mismo que las reescrituras de vercel.json: el navegador solo ve el dominio
// de Pages (*.pages.dev) y las cookies de sesión quedan en ese mismo origen. Solo
// se ejecuta en /v1/* y /health (Pages genera _routes.json a partir de la carpeta
// functions/), así que los archivos estáticos no gastan la cuota diaria de Workers.

const DEFAULT_BACKEND_URL = 'https://gestor-jal-backend.onrender.com';

// Cabeceras que añade Cloudflare y que no deben llegar a Render tal cual.
const STRIP_HEADERS = ['cf-connecting-ip', 'cf-ipcountry', 'cf-ray', 'cf-visitor', 'x-real-ip'];

const WAKING_MESSAGE = 'El servidor se está despertando. Puede tardar hasta un minuto.';
const WAKE_STATUSES = new Set([429, 502, 503, 504]);

export function isRenderWakeResponse(response) {
  if (!WAKE_STATUSES.has(response.status)) return false;
  const type = response.headers.get('content-type') || '';
  return !type.includes('application/json');
}

export async function proxyToBackend({ request, env }) {
  const backend = new URL(env.BACKEND_URL || DEFAULT_BACKEND_URL);
  const incoming = new URL(request.url);
  const target = new URL(incoming.pathname + incoming.search, backend);

  const headers = new Headers(request.headers);
  const clientIp = request.headers.get('cf-connecting-ip');
  STRIP_HEADERS.forEach((h) => headers.delete(h));
  // Se SOBRESCRIBE (no se añade) para que el cliente no pueda inyectar una IP falsa:
  // el backend usa req.ip para el límite de peticiones y el bloqueo de login.
  // Render añade después su propio salto, igual que con Vercel (TRUST_PROXY_HOPS=2).
  if (clientIp) headers.set('x-forwarded-for', clientIp);
  else headers.delete('x-forwarded-for');
  headers.set('x-forwarded-host', incoming.host);
  // Firma de que la petición pasó por aquí: el backend rechaza en producción lo que llega
  // directo a Render sin ella (auditoría 2026-11-26, A-2). El cliente no puede fijarla.
  headers.delete('x-gestor-proxy');
  if (env.PROXY_SHARED_SECRET) headers.set('x-gestor-proxy', env.PROXY_SHARED_SECRET);
  headers.set('x-forwarded-proto', 'https');
  headers.delete('host');

  const init = {
    method: request.method,
    headers,
    redirect: 'manual',
  };
  if (!['GET', 'HEAD'].includes(request.method)) init.body = request.body;

  let response;
  try {
    response = await fetch(target.toString(), init);
  } catch (err) {
    return new Response(
      JSON.stringify({ error: true, code: 'BACKEND_WAKING', message: WAKING_MESSAGE }),
      { status: 502, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } },
    );
  }

  // Render pone delante de cada servicio su propia capa (Cloudflare). Mientras el plan
  // gratis despierta tras un rato sin uso, esa capa responde con páginas HTML: 503
  // "Application loading" o 429 con una verificación anti-bots que este proxy no puede
  // superar. Nada de eso llega al backend (no deja logs) ni es JSON, y el navegador
  // terminaba mostrando "HTTP 429" o "La base de datos no responde". Se traduce a un 502
  // JSON, que la app ya trata como "el servidor se está despertando" y reintenta.
  // Los 429/503 propios del backend siempre son JSON y pasan tal cual.
  if (isRenderWakeResponse(response)) {
    return new Response(JSON.stringify({ error: true, code: 'BACKEND_WAKING', message: WAKING_MESSAGE }), {
      status: 502,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
        'retry-after': '5',
      },
    });
  }

  const out = new Response(response.body, response);
  // Respuestas de la API con datos personales: nunca en la caché del borde ni del navegador compartido.
  if (!out.headers.has('cache-control')) out.headers.set('cache-control', 'no-store');
  // Una redirección absoluta al dominio de Render se reescribe al de Pages.
  const location = out.headers.get('location');
  if (location && location.startsWith(backend.origin)) {
    out.headers.set('location', location.slice(backend.origin.length) || '/');
  }
  return out;
}
