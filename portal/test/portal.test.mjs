// Pruebas del portal. Requieren `npm run build` antes (lo hace `npm run verify`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parseFrontmatter } from '../lib/frontmatter.mjs';
import { buscar, normalizar } from '../lib/buscador.mjs';

const dist = new URL('../dist/', import.meta.url).pathname;
const indice = JSON.parse(readFileSync(join(dist, 'buscador.json'), 'utf8'));

test('frontmatter: escalares, listas en línea y en bloque', () => {
  const { data, body } = parseFrontmatter('---\ntitulo: "Hola: mundo"\norden: 3\nroles: [auxiliar, edil]\npreguntas:\n  - uno, dos\n  - tres\n---\ncuerpo');
  assert.equal(data.titulo, 'Hola: mundo');
  assert.equal(data.orden, 3);
  assert.deepEqual(data.roles, ['auxiliar', 'edil']);
  assert.deepEqual(data.preguntas, ['uno, dos', 'tres']);
  assert.equal(body.trim(), 'cuerpo');
});

test('frontmatter: una línea mal escrita detiene la compilación', () => {
  assert.throws(() => parseFrontmatter('---\nesto no es clave valor\n---\n', 'x.md'));
});

test('normalizar quita tildes y mayúsculas', () => {
  assert.equal(normalizar('Contraseña ÉXITO'), 'contrasena exito');
});

const casos = [
  ['¿Cómo hago un certificado?', '/tutoriales/crear-documento/'],
  ['olvidé mi contraseña', '/ayuda/no-puedo-iniciar-sesion/'],
  ['cómo subo mi firma', '/tutoriales/registrar-firma/'],
  ['se fue el internet', '/ayuda/sin-conexion/'],
  ['buscar un documento por cédula', '/tutoriales/buscar-y-revisar/'],
  ['qué es un radicado', '/documentacion/usuarios/glosario/'],
  ['está muy lento', '/ayuda/servidor-despertando/'],
];
for (const [consulta, esperada] of casos) {
  test(`buscador: «${consulta}» está entre los 3 primeros`, () => {
    const urls = buscar(indice, consulta, { limite: 3 }).map((r) => r.e.pagina);
    assert.ok(urls.includes(esperada), `${esperada} no está en ${urls.join(', ')}`);
  });
}

test('buscador: una consulta sin sentido no devuelve resultados', () => {
  assert.equal(buscar(indice, 'xyzqwv').length, 0);
});

const paginas = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? paginas(p) : f.endsWith('.html') ? [p] : [];
});

test('cada página tiene lang, título, un h1, salto al contenido y botón al aplicativo', () => {
  for (const p of paginas(dist)) {
    const html = readFileSync(p, 'utf8');
    assert.match(html, /<html lang="es-CO"/, p);
    assert.match(html, /<title>[^<]+<\/title>/, p);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${p}: debe tener un solo h1`);
    assert.match(html, /href="#contenido"/, p);
    assert.match(html, /Ingresar a Gestor JAL/, p);
  }
});

test('ninguna imagen sin alt ni sin dimensiones', () => {
  for (const p of paginas(dist)) {
    for (const img of readFileSync(p, 'utf8').match(/<img [^>]*>/g) || []) {
      assert.match(img, / alt="/, `${p}: ${img}`);
      assert.match(img, / width="\d+" height="\d+"/, `${p}: ${img}`);
    }
  }
});

// Contraste WCAG de las combinaciones de texto principales del portal.
const lum = (hex) => {
  const [r, g, b] = hex.match(/\w\w/g).map((h) => parseInt(h, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
test('contraste AA de los colores de marca', () => {
  const papel = '#F6F3EC', blanco = '#FFFFFF';
  for (const [texto, fondo] of [['#222A27', papel], ['#5B6560', papel], ['#193B35', papel], ['#9B4133', papel], ['#5B6560', blanco], [blanco, '#193B35'], [blanco, '#9B4133']]) {
    assert.ok(contraste(texto, fondo) >= 4.5, `${texto} sobre ${fondo}: ${contraste(texto, fondo).toFixed(2)}`);
  }
});

test('portada: el tráiler carga liviano (sin autoplay, preload none, póster) y pesa poco', () => {
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  const video = html.match(/<video[^>]*>/)?.[0];
  assert.ok(video, 'la portada debe tener el tráiler');
  assert.match(video, /preload="none"/);
  assert.match(video, /poster="[^"]+\.webp"/);
  assert.match(video, /\splaysinline\b/);
  assert.doesNotMatch(video, /autoplay/);
  const mp4 = statSync(join(dist, 'video/trailer-gestor-jal.mp4')).size;
  assert.ok(mp4 < 5 * 1024 * 1024, `el video pesa ${Math.round(mp4 / 1024)} KB; usa una copia comprimida para web`);
  assert.ok(statSync(join(dist, 'video/trailer-gestor-jal.webp')).size < 150 * 1024, 'el póster debe ser liviano');
});
