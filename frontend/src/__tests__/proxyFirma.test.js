// Auditoría 2026-11-26 (A-2): el proxy de Pages firma cada petición hacia Render con
// PROXY_SHARED_SECRET y descarta la firma que mande el navegador.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { proxyToBackend } from '../../cloudflare/proxy.js';

const realFetch = global.fetch;
afterEach(() => { global.fetch = realFetch; });

function captureHeaders() {
  const seen = {};
  global.fetch = vi.fn(async (_url, init) => {
    seen.headers = init.headers;
    return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } });
  });
  return seen;
}

describe('firma del proxy hacia el backend', () => {
  it('agrega la firma configurada y reemplaza la que trae el cliente', async () => {
    const seen = captureHeaders();
    const request = new Request('https://gestor-jal.pages.dev/v1/users/me', { headers: { 'x-gestor-proxy': 'inventada' } });
    await proxyToBackend({ request, env: { PROXY_SHARED_SECRET: 'secreto-real' } });
    expect(seen.headers.get('x-gestor-proxy')).toBe('secreto-real');
  });

  it('sin secreto configurado no reenvía la del cliente', async () => {
    const seen = captureHeaders();
    const request = new Request('https://gestor-jal.pages.dev/v1/users/me', { headers: { 'x-gestor-proxy': 'inventada' } });
    await proxyToBackend({ request, env: {} });
    expect(seen.headers.get('x-gestor-proxy')).toBeNull();
  });
});
