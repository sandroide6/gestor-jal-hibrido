'use strict';
const { anioLocal, fechaEnLetras, zonaHoraria } = require('../utils/zonaHoraria');

describe('zonaHoraria: fecha y año del radicado en hora de Colombia', () => {
  afterEach(() => { delete process.env.JAL_ZONA_HORARIA; });

  it('el 31 de diciembre a las 11 p. m. de Colombia sigue siendo ese año (en UTC ya es 1 de enero)', () => {
    const noche = new Date('2027-01-01T04:00:00Z');
    expect(anioLocal(noche)).toBe(2026);
    expect(fechaEnLetras(noche)).toBe('31 de diciembre de 2026');
  });

  it('se puede cambiar con JAL_ZONA_HORARIA y una zona inválida vuelve a Bogotá', () => {
    process.env.JAL_ZONA_HORARIA = 'UTC';
    expect(anioLocal(new Date('2027-01-01T04:00:00Z'))).toBe(2027);
    process.env.JAL_ZONA_HORARIA = 'No/Existe';
    expect(zonaHoraria()).toBe('America/Bogota');
  });
});
