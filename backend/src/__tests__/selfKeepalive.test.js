'use strict';
const ka = require('../services/selfKeepalive');

// 12:00 UTC = 7:00 a. m. en Colombia; 04:30 UTC = 11:30 p. m.; 03:59 UTC = 10:59 p. m.
const at = (iso) => new Date(iso);

describe('keepalive propio — horario de Colombia', () => {
  afterEach(() => { delete process.env.KEEPALIVE_START_HOUR; delete process.env.KEEPALIVE_END_HOUR; vi.useRealTimers(); });

  it('convierte a la hora de Bogotá', () => {
    expect(ka.localHour(at('2026-11-17T12:00:00Z'))).toBe(7);
    expect(ka.localHour(at('2026-11-17T04:30:00Z'))).toBe(23);
  });

  it('por defecto se mantiene despierto de 6:00 a. m. a 11:00 p. m.', () => {
    expect(ka.withinHours(at('2026-11-17T11:00:00Z'))).toBe(true);  // 6:00 a. m.
    expect(ka.withinHours(at('2026-11-17T03:59:00Z'))).toBe(true);  // 10:59 p. m.
    expect(ka.withinHours(at('2026-11-17T04:00:00Z'))).toBe(false); // 11:00 p. m.
    expect(ka.withinHours(at('2026-11-17T09:00:00Z'))).toBe(false); // 4:00 a. m.
  });

  it('el horario se ajusta con variables de entorno', () => {
    process.env.KEEPALIVE_END_HOUR = '21';
    expect(ka.withinHours(at('2026-11-17T02:30:00Z'))).toBe(false); // 9:30 p. m.
  });

  it('solo consulta la URL pública dentro del horario', async () => {
    vi.useFakeTimers({ now: at('2026-11-17T15:00:00Z'), toFake: ['Date'] });
    const f = vi.fn().mockResolvedValue({ ok: true });
    expect(await ka.pingOnce('https://x.onrender.com/', f)).toBe(true);
    expect(f.mock.calls[0][0]).toBe('https://x.onrender.com/health/live');
    vi.setSystemTime(at('2026-11-17T06:00:00Z')); // 1:00 a. m.
    expect(await ka.pingOnce('https://x.onrender.com', f)).toBe(false);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('un fallo de red no lanza', async () => {
    vi.useFakeTimers({ now: at('2026-11-17T15:00:00Z'), toFake: ['Date'] });
    expect(await ka.pingOnce('https://x', vi.fn().mockRejectedValue(new Error('down')))).toBe(false);
  });

  it('sin URL pública no arranca', () => {
    delete process.env.RENDER_EXTERNAL_URL; delete process.env.KEEPALIVE_URL;
    expect(ka.start()).toBeNull();
  });
});
