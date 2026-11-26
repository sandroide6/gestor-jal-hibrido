'use strict';
// Fecha «institucional» de la JAL. El servidor corre en UTC (Render), pero el año del
// radicado y la fecha de expedición deben ser los de Colombia: sin esto, un documento
// emitido el 31 de diciembre después de las 7:00 p. m. salía con el radicado del año
// siguiente y la fecha de expedición del día siguiente. Se puede cambiar con
// JAL_ZONA_HORARIA (nombre IANA) para una instalación en otra zona.
const ZONA_POR_DEFECTO = 'America/Bogota';

function zonaHoraria() {
  const z = process.env.JAL_ZONA_HORARIA || ZONA_POR_DEFECTO;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: z });
    return z;
  } catch {
    return ZONA_POR_DEFECTO;
  }
}

// Año calendario en la zona de la JAL
function anioLocal(fecha = new Date()) {
  return Number(new Intl.DateTimeFormat('en-US', { timeZone: zonaHoraria(), year: 'numeric' }).format(fecha));
}

// «26 de noviembre de 2026» en la zona de la JAL
function fechaEnLetras(fecha = new Date()) {
  return fecha.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: zonaHoraria() });
}

module.exports = { ZONA_POR_DEFECTO, zonaHoraria, anioLocal, fechaEnLetras };
