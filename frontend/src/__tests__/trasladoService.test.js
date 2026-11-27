// Cliente del botón «Trasladar la JAL»: la clave nunca va en la URL y el archivo sube tal cual
vi.mock('../stores/authStore', () => ({ useAuthStore: { getState: vi.fn(() => ({ refreshToken: vi.fn() })) } }));

import { claveEnEncabezado, importarPaquete, exportarPaquete } from '../services/trasladoService';

const ok = (body) => ({ ok: true, status: 200, json: () => Promise.resolve(body), blob: () => Promise.resolve(new Blob(['x'])) });

beforeEach(() => {
  global.fetch = vi.fn().mockResolvedValue(ok({ ensayo: true }));
  document.cookie = 'csrf_token=abc';
  global.URL.createObjectURL = vi.fn(() => 'blob:x');
  global.URL.revokeObjectURL = vi.fn();
});

describe('trasladoService', () => {
  it('codifica la clave en base64url (UTF-8), igual que la lee el servidor', () => {
    const clave = 'Señora año 2026 ñandú/+';
    expect(claveEnEncabezado(clave)).toBe(Buffer.from(clave, 'utf8').toString('base64url'));
  });

  it('el ensayo sube el archivo crudo con la clave en un encabezado y sin confirmar', async () => {
    const archivo = new Blob([new Uint8Array([1, 2, 3])]);
    await importarPaquete(archivo, 'una clave bien larga', { ensayo: true });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('/v1/traslado/importar?ensayo=1');
    expect(url).not.toContain('clave');
    expect(init.body).toBe(archivo);
    expect(init.headers['Content-Type']).toBe('application/octet-stream');
    expect(init.headers['X-Clave-Traslado']).toBe(claveEnEncabezado('una clave bien larga'));
    expect(init.headers['X-Confirmacion']).toBeUndefined();
    expect(init.headers['X-CSRF-Token']).toBe('abc');
  });

  it('la carga real manda la confirmación CARGAR', async () => {
    await importarPaquete(new Blob(['x']), 'una clave bien larga', { ensayo: false });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('/v1/traslado/importar');
    expect(init.headers['X-Confirmacion']).toBe('CARGAR');
  });

  it('exportar manda la clave en el cuerpo de un POST, con CERRAR', async () => {
    await exportarPaquete('una clave bien larga');
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('/v1/traslado/exportar');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({ clave: 'una clave bien larga', confirmacion: 'CERRAR' });
  });
});
