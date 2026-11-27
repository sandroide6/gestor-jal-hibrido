'use strict';
// Formato del paquete de traslado (src/utils/paqueteTraslado.js): cifrado con la clave
// del usuario, por registros, sin poder alterar, cortar, reordenar ni agregar nada.
const { Readable } = require('stream');
const { crearEscritor, leerPaquete } = require('../utils/paqueteTraslado');

const CLAVE = 'frase de prueba suficientemente larga';
const KDF = { alg: 'scrypt', N: 2 ** 10, r: 8, p: 1 }; // rápido para la prueba

async function armar(registros, clave = CLAVE) {
  const partes = [];
  const p = crearEscritor(clave, { paqueteId: 'p-1', kdf: KDF }, async (b) => { partes.push(b); });
  for (const [meta, bytes] of registros) await p.registro(meta, bytes);
  await p.cerrar({ t: 'fin' });
  return { buf: Buffer.concat(partes), partes };
}

async function leer(buf, clave = CLAVE) {
  const out = [];
  // En trozos pequeños, como llega por la red
  const trozos = [];
  for (let i = 0; i < buf.length; i += 7) trozos.push(buf.subarray(i, i + 7));
  for await (const r of leerPaquete(Readable.from(trozos), clave)) out.push(r);
  return out;
}

describe('paquete de traslado', () => {
  it('ida y vuelta con JSON y binario', async () => {
    const archivo = Buffer.from([0, 1, 2, 255, 254]);
    const { buf } = await armar([[{ t: 'manifiesto', a: 'ñandú' }], [{ t: 'archivo', id: 1 }, archivo]]);
    const r = await leer(buf);
    expect(r.map((x) => x.meta.t)).toEqual(['manifiesto', 'archivo', 'fin']);
    expect(r[0].meta.a).toBe('ñandú');
    expect(r[1].bytes.equals(archivo)).toBe(true);
    expect(r[2].ultimo).toBe(true);
    expect(buf.includes(Buffer.from('ñandú'))).toBe(false);
  });

  it('rechaza una clave corta al crear', () => {
    expect(() => crearEscritor('corta', { kdf: KDF }, async () => {})).toThrow(/al menos 12/);
  });

  it('con otra clave dice que la clave no corresponde', async () => {
    const { buf } = await armar([[{ t: 'manifiesto' }]]);
    await expect(leer(buf, 'otra frase igual de larga')).rejects.toMatchObject({ code: 'CLAVE_INCORRECTA' });
  });

  it('detecta un byte cambiado, en el encabezado o en los datos', async () => {
    const { buf } = await armar([[{ t: 'manifiesto' }], [{ t: 'x' }, Buffer.alloc(100, 7)]]);
    for (const pos of [30, buf.length - 60, buf.length - 3]) {
      const m = Buffer.from(buf);
      m[pos] ^= 1;
      await expect(leer(m)).rejects.toMatchObject({ status: 400 });
    }
  });

  it('detecta un paquete cortado justo entre registros (sin el cierre)', async () => {
    const { partes } = await armar([[{ t: 'manifiesto' }], [{ t: 'x' }]]);
    const sinCierre = Buffer.concat(partes.slice(0, -1));
    await expect(leer(sinCierre)).rejects.toMatchObject({ code: 'PAQUETE_INCOMPLETO' });
  });

  it('detecta registros reordenados o quitados', async () => {
    const { partes } = await armar([[{ t: 'a' }], [{ t: 'b' }], [{ t: 'c' }]]);
    const [h, a, b, c, fin] = partes;
    await expect(leer(Buffer.concat([h, b, a, c, fin]))).rejects.toMatchObject({ status: 400 });
    await expect(leer(Buffer.concat([h, a, c, fin]))).rejects.toMatchObject({ status: 400 });
  });

  it('detecta datos agregados después del cierre', async () => {
    const { buf } = await armar([[{ t: 'a' }]]);
    await expect(leer(Buffer.concat([buf, Buffer.from('x')]))).rejects.toThrow(/de más/);
  });

  it('no acepta otro tipo de archivo', async () => {
    await expect(leer(Buffer.from('PK\u0003\u0004 esto es un zip cualquiera'))).rejects.toThrow(/no es un paquete/);
  });
});
