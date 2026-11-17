// El servidor de Render (plan gratis) se duerme tras un rato sin uso. Al despertar, su
// capa de borde responde páginas HTML (429 con verificación anti-bots, o 503) que antes
// llegaban a la app como "HTTP 429". El proxy las traduce a 502 y las lecturas reintentan.
vi.mock('../stores/authStore', () => ({
  useAuthStore: { getState: () => ({ refreshToken: vi.fn() }) },
}));

import { api, WAKE_RETRY_MS, WAKE_MAX_MS } from '../services/api';
import { isRenderWakeResponse, proxyToBackend } from '../../cloudflare/proxy.js';

function jsonResponse(status, body) {
  return { ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) };
}

describe('proxy de Pages — servidor despertando', () => {
  const html = (status) => new Response('<html>Un momento…</html>', { status, headers: { 'content-type': 'text/html' } });
  const json = (status) => new Response('{"error":true}', { status, headers: { 'content-type': 'application/json' } });

  it('reconoce las páginas HTML de Render mientras despierta', () => {
    expect(isRenderWakeResponse(html(429))).toBe(true);
    expect(isRenderWakeResponse(html(503))).toBe(true);
    expect(isRenderWakeResponse(json(429))).toBe(false); // límite propio del backend
    expect(isRenderWakeResponse(json(503))).toBe(false); // base de datos caída
    expect(isRenderWakeResponse(html(200))).toBe(false);
  });

  it('convierte el 429 HTML de Render en un 502 JSON', async () => {
    const realFetch = global.fetch;
    global.fetch = vi.fn().mockResolvedValue(html(429));
    try {
      const res = await proxyToBackend({ request: new Request('https://gestor-jal.pages.dev/v1/documents/my'), env: {} });
      expect(res.status).toBe(502);
      expect((await res.json()).code).toBe('BACKEND_WAKING');
    } finally {
      global.fetch = realFetch;
    }
  });
});

describe('api — lecturas mientras el servidor despierta', () => {
  beforeEach(() => { vi.useFakeTimers(); global.fetch = vi.fn(); });
  afterEach(() => { vi.useRealTimers(); });

  it('reintenta un GET con 502 y devuelve los datos cuando el servidor responde', async () => {
    global.fetch
      .mockResolvedValueOnce(jsonResponse(502, { code: 'BACKEND_WAKING' }))
      .mockResolvedValueOnce(jsonResponse(502, { code: 'BACKEND_WAKING' }))
      .mockResolvedValue(jsonResponse(200, { items: [1] }));
    const p = api.get('/documents/my');
    await vi.advanceTimersByTimeAsync(WAKE_RETRY_MS * 2);
    await expect(p).resolves.toEqual({ items: [1] });
    expect(global.fetch).toHaveBeenCalledTimes(3);
  });

  it('se rinde tras el tiempo máximo', async () => {
    global.fetch.mockResolvedValue(jsonResponse(502, { message: 'despertando' }));
    const p = api.get('/documents/my');
    const check = expect(p).rejects.toMatchObject({ status: 502 });
    await vi.advanceTimersByTimeAsync(WAKE_MAX_MS + WAKE_RETRY_MS);
    await check;
  });

  it('no repite escrituras (POST)', async () => {
    global.fetch.mockResolvedValue(jsonResponse(502, {}));
    await expect(api.post('/documents', { a: 1 })).rejects.toMatchObject({ status: 502 });
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it('no reintenta el 429 propio del backend', async () => {
    global.fetch.mockResolvedValue(jsonResponse(429, { message: 'Demasiadas solicitudes' }));
    await expect(api.get('/documents/my')).rejects.toMatchObject({ status: 429 });
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });
});
