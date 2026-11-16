// Lector de metadatos al inicio de cada archivo de contenido, entre dos líneas `---`.
// Admite el subconjunto de YAML que usa el portal, para no agregar otra dependencia:
//   clave: texto            clave: [uno, dos]          clave:
//   clave: "texto: con dos puntos"                       - elemento de lista
// Los valores `true`/`false` y los números se convierten. Nada más (sin objetos anidados).

function scalar(raw) {
  const v = raw.trim();
  if (v === '') return '';
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) return v.slice(1, -1);
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  if (v.startsWith('[') && v.endsWith(']')) {
    const inner = v.slice(1, -1).trim();
    return inner ? inner.split(',').map((s) => scalar(s)) : [];
  }
  return v;
}

export function parseFrontmatter(source, file = '') {
  const text = source.replace(/^﻿/, '').replace(/\r\n/g, '\n');
  if (!text.startsWith('---\n')) return { data: {}, body: text };
  const end = text.indexOf('\n---', 4);
  if (end === -1) throw new Error(`${file}: falta la línea --- que cierra los metadatos`);
  const block = text.slice(4, end);
  const body = text.slice(text.indexOf('\n', end + 1) + 1);
  const data = {};
  let listKey = null;
  block.split('\n').forEach((line, i) => {
    if (!line.trim() || line.trim().startsWith('#')) return;
    const item = line.match(/^\s+-\s+(.*)$/) || line.match(/^-\s+(.*)$/);
    if (item && listKey) { data[listKey].push(scalar(item[1])); return; }
    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!kv) throw new Error(`${file}: línea ${i + 2} de los metadatos no se entiende: «${line}»`);
    const [, key, value] = kv;
    if (value.trim() === '') { data[key] = []; listKey = key; } else { data[key] = scalar(value); listKey = null; }
  });
  return { data, body };
}
