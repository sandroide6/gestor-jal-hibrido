'use strict';
// Lo mismo que el botón «Trasladar la JAL» (Configuración › Trasladar la JAL), desde la
// línea de comandos, para el responsable técnico. Sirve cuando el paquete es muy grande
// para subirlo por el navegador (Cloudflare corta las subidas de más de 100 MB) o para
// ensayar un traslado entre dos bases de prueba.
//
//   TRASLADO_CLAVE='<frase>' node scripts/trasladar.js exportar --admin <correo> --archivo traslado.gjal
//   TRASLADO_CLAVE='<frase>' node scripts/trasladar.js importar --admin <correo> --archivo traslado.gjal --ensayo
//   TRASLADO_CLAVE='<frase>' node scripts/trasladar.js importar --admin <correo> --archivo traslado.gjal --confirmar
//
// Usa la base de DATABASE_URL (la del Gestor de origen al exportar, la del destino al
// importar). --admin es un administrador de la JAL en esa base: queda en la auditoría.
// La clave va en la variable TRASLADO_CLAVE y no en la línea de comandos, para que no
// quede en el historial. «exportar» CIERRA LA EMISIÓN de esa JAL (queda en solo lectura).
require('dotenv').config();
const fs = require('fs');
const { once } = require('events');

function args(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
      out[k] = v;
    } else out._.push(argv[i]);
  }
  return out;
}

async function main(argv = process.argv.slice(2)) {
  const a = args(argv);
  const accion = a._[0];
  const clave = process.env.TRASLADO_CLAVE;
  if (!['exportar', 'importar'].includes(accion) || !a.archivo || !a.admin) {
    throw new Error('Uso: TRASLADO_CLAVE=... node scripts/trasladar.js exportar|importar --admin <correo> --archivo <ruta> [--ensayo | --confirmar]');
  }
  if (!clave) throw new Error('Falta la variable TRASLADO_CLAVE');
  const { User, sequelize } = require('../src/models');
  const traslado = require('../src/services/trasladoService');
  try {
    const admin = await User.findOne({ where: { email: String(a.admin).toLowerCase(), role: 'administrador', active: true } });
    if (!admin) throw new Error(`No hay un administrador activo con el correo ${a.admin} en esta base`);

    if (accion === 'exportar') {
      if (fs.existsSync(a.archivo)) throw new Error(`${a.archivo} ya existe: no se sobrescribe`);
      const out = fs.createWriteStream(a.archivo, { flags: 'wx' });
      const escribir = async (buf) => { if (!out.write(buf)) await once(out, 'drain'); };
      try {
        const r = await traslado.exportar({ jalId: admin.jal_id, userId: admin.id, clave, escribir, ip: 'linea-de-comandos' });
        out.end();
        await once(out, 'finish');
        console.log(JSON.stringify({ archivo: a.archivo, ...r }, null, 2));
        return r;
      } catch (err) {
        out.destroy();
        fs.rmSync(a.archivo, { force: true });
        throw err;
      }
    }

    const ensayo = !!a.ensayo;
    if (!ensayo && !a.confirmar) throw new Error('importar reemplaza los datos de la JAL en esta base: agregue --ensayo para revisar o --confirmar para cargar');
    const r = await traslado.importar({ jalId: admin.jal_id, userId: admin.id, clave, stream: fs.createReadStream(a.archivo), ensayo, ip: 'linea-de-comandos' });
    console.log(JSON.stringify(r, null, 2));
    return r;
  } finally {
    await sequelize.close();
  }
}

if (require.main === module) {
  main().catch((err) => { console.error(`Error: ${err.message}`); process.exitCode = 1; });
}
module.exports = { main };
