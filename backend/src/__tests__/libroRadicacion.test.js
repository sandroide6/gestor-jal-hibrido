'use strict';
const { armarLibro, partes, tramos } = require('../utils/libroRadicacion');

const doc = (n, extra = {}) => ({
  numero_radicado: `2026-JALC12-SAL-${String(n).padStart(6, '0')}`,
  created_at: '2026-11-26T15:32:00Z',
  doc_type_name: 'Certificado de Residencia',
  beneficiary_name: 'Persona de prueba',
  author: { name: 'Auxiliar de prueba' },
  ...extra,
});

describe('libro de radicación', () => {
  it('lee las partes del radicado', () => {
    expect(partes('2026-JALC12-SAL-000057')).toEqual({ anio: 2026, codigo: 'JALC12', serie: 'SAL', consecutivo: 57 });
    expect(partes('basura')).toBeNull();
  });

  it('agrupa números en tramos', () => {
    expect(tramos([3, 4, 5, 9])).toBe('3 a 5, 9');
    expect(tramos([])).toBe('');
  });

  it('ordena por consecutivo y pone fecha y hora de Colombia', () => {
    const { filas } = armarLibro([doc(2), doc(1)]);
    expect(filas.map((f) => f.consecutivo)).toEqual([1, 2]);
    expect(filas[0]).toMatchObject({ serie: 'Salida', fecha: '26/11/2026', hora: '10:32 a. m.', estado: 'Vigente' });
  });

  it('una serie completa no tiene faltantes; un anulado cuenta como registrado', () => {
    const anulado = doc(2, { anulado_at: '2026-11-27T13:00:00Z', anuladoPor: { name: 'Admin' }, motivo_anulacion: 'Error en el nombre' });
    const { filas, control } = armarLibro([doc(1), anulado, doc(3)], [{ tipo_tramite: 'salida', last_value: 3 }]);
    expect(filas[1]).toMatchObject({ estado: 'Anulado', anulado_el: '27/11/2026 8:00 a. m.', anulado_por: 'Admin', motivo_anulacion: 'Error en el nombre' });
    expect(control).toEqual([expect.objectContaining({ serie: 'Salida', primero: 1, ultimo: 3, registrados: 3, vigentes: 2, anulados: 1, faltantes: '', completo: true })]);
  });

  it('señala huecos, incluso al final si el contador va más adelante', () => {
    const { control } = armarLibro([doc(1), doc(4)], [{ tipo_tramite: 'salida', last_value: 6 }]);
    expect(control[0]).toMatchObject({ ultimo: 6, faltantes: '2 a 3, 5 a 6', completo: false });
  });

  it('marca los eliminados de antes de la anulación', () => {
    const { control, filas } = armarLibro([doc(1, { deleted_at: '2026-11-20T00:00:00Z' })]);
    expect(filas[0].estado).toBe('Eliminado');
    expect(control[0]).toMatchObject({ eliminados: 1, vigentes: 0 });
  });
});
