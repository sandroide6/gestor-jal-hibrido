'use strict';
// Libro de radicación: la lista en orden de todos los radicados de un año, con su fecha y
// hora, estado y anulaciones, y el control del consecutivo por serie. Es el reporte que
// pide el Acuerdo AGN 001 de 2024 (art. 4.2.3 y 4.2.5) para comprobar que la numeración
// no tiene huecos ni repetidos y que cada anulación tiene su justificación.
const { fechaHoraLocal } = require('./zonaHoraria');

const SERIES = { SAL: 'Salida', ENT: 'Entrada', INT: 'Interno' };
const RE_RADICADO = /^(\d{4})-([A-Z0-9]+)-([A-Z]{3})-(\d+)$/;

function partes(numero) {
  const m = RE_RADICADO.exec(String(numero || ''));
  if (!m) return null;
  return { anio: Number(m[1]), codigo: m[2], serie: m[3], consecutivo: Number(m[4]) };
}

function estadoDe(doc) {
  if (doc.deleted_at) return 'Eliminado';
  if (doc.anulado_at) return 'Anulado';
  return 'Vigente';
}

// Agrupa los números de una lista ordenada en tramos legibles: [3,4,5,9] → «3 a 5, 9»
function tramos(numeros) {
  const out = [];
  for (let i = 0; i < numeros.length; i++) {
    let j = i;
    while (j + 1 < numeros.length && numeros[j + 1] === numeros[j] + 1) j++;
    out.push(i === j ? String(numeros[i]) : `${numeros[i]} a ${numeros[j]}`);
    i = j;
  }
  return out.join(', ');
}

/**
 * @param docs      documentos del año (con author, edil y anuladoPor si se incluyeron)
 * @param contadores filas de radicado_counters del año: { tipo_tramite, last_value }
 */
function armarLibro(docs, contadores = []) {
  const filas = docs
    .map((d) => ({ d, p: partes(d.numero_radicado) }))
    .sort((a, b) => {
      if (!a.p || !b.p) return String(a.d.numero_radicado).localeCompare(String(b.d.numero_radicado));
      return a.p.serie.localeCompare(b.p.serie) || a.p.consecutivo - b.p.consecutivo;
    })
    .map(({ d, p }) => {
      const emitido = fechaHoraLocal(new Date(d.created_at));
      const anulado = d.anulado_at ? fechaHoraLocal(new Date(d.anulado_at)) : null;
      return {
        numero_radicado: d.numero_radicado,
        serie: p ? SERIES[p.serie] || p.serie : '',
        consecutivo: p ? p.consecutivo : null,
        fecha: emitido.fecha,
        hora: emitido.hora,
        doc_type_name: d.doc_type_name,
        destinatario: d.beneficiary_name,
        emitido_por: d.author?.name || '',
        firmado_por: d.edil?.name || '',
        estado: estadoDe(d),
        anulado_el: anulado ? `${anulado.fecha} ${anulado.hora}` : '',
        anulado_por: d.anuladoPor?.name || '',
        motivo_anulacion: d.motivo_anulacion || '',
        pdf_sha256: d.pdf_sha256 || '',
      };
    });

  // Control del consecutivo por serie
  const porSerie = {};
  for (const f of filas) {
    if (f.consecutivo == null) continue;
    const s = (porSerie[f.serie] ||= { serie: f.serie, numeros: [], anulados: 0, eliminados: 0 });
    s.numeros.push(f.consecutivo);
    if (f.estado === 'Anulado') s.anulados++;
    if (f.estado === 'Eliminado') s.eliminados++;
  }
  const ABBR_POR_TRAMITE = { salida: 'Salida', entrada: 'Entrada', interno: 'Interno' };
  for (const c of contadores) {
    const serie = ABBR_POR_TRAMITE[c.tipo_tramite] || c.tipo_tramite;
    (porSerie[serie] ||= { serie, numeros: [], anulados: 0, eliminados: 0 }).contador = Number(c.last_value);
  }

  const control = Object.values(porSerie)
    .sort((a, b) => a.serie.localeCompare(b.serie))
    .map((s) => {
      const nums = [...s.numeros].sort((a, b) => a - b);
      const ultimo = Math.max(s.contador || 0, nums.length ? nums[nums.length - 1] : 0);
      const presentes = new Set(nums);
      const faltantes = [];
      for (let n = 1; n <= ultimo; n++) if (!presentes.has(n)) faltantes.push(n);
      const repetidos = nums.filter((n, i) => i > 0 && nums[i - 1] === n);
      return {
        serie: s.serie,
        primero: nums.length ? nums[0] : null,
        ultimo: ultimo || null,
        registrados: nums.length,
        vigentes: nums.length - s.anulados - s.eliminados,
        anulados: s.anulados,
        eliminados: s.eliminados,
        faltantes: tramos(faltantes),
        repetidos: tramos([...new Set(repetidos)]),
        completo: faltantes.length === 0 && repetidos.length === 0,
      };
    });

  return { filas, control };
}

module.exports = { armarLibro, partes, tramos };
