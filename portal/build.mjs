// Generador del portal de Gestor JAL: lee content/ (Markdown con metadatos) y escribe un
// sitio estático en dist/. Sin servidor, sin base de datos y sin servicios externos.
// Uso: node build.mjs   (falla si hay enlaces rotos, metadatos incompletos o datos sensibles)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';
import { parseFrontmatter } from './lib/frontmatter.mjs';
import { prepararEntrada, normalizar } from './lib/buscador.mjs';

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(RAIZ, 'dist');
const CONTENT = path.join(RAIZ, 'content');
const config = JSON.parse(fs.readFileSync(path.join(RAIZ, 'portal.config.json'), 'utf8'));
// Dirección pública con la que se compila (enlaces canónicos, Open Graph, sitemap). Por defecto la
// de portal.config.json (Cloudflare Pages); PORTAL_SITE_URL la cambia para otra publicación.
if (process.env.PORTAL_SITE_URL) config.siteUrl = process.env.PORTAL_SITE_URL.replace(/\/+$/, '');
const capturas = JSON.parse(fs.readFileSync(path.join(RAIZ, 'static/img/capturas/capturas.json'), 'utf8'));
const HOY = new Date();
const errores = [];
const avisos = [];

const ROLES = {
  auxiliar: { nombre: 'Auxiliar', desc: 'Crea documentos, propios o a nombre de un edil, y los vuelve a descargar.' },
  edil: { nombre: 'Edil', desc: 'Crea documentos, busca y revisa lo que se emite a su nombre, y consulta reportes y auditoría.' },
  administrador: { nombre: 'Administrador', desc: 'Todo lo anterior, más usuarios, tipos de documento, configuración de la JAL y copias de seguridad.' },
};
const ESTADOS = {
  verificado: ['ok', 'Verificado', 'Comprobado de punta a punta con datos de prueba.'],
  implementado: ['info', 'Implementado', 'Existe en el aplicativo; su prueba es automática o parcial.'],
  configuracion: ['warn', 'Requiere configuración', 'Funciona solo cuando el responsable técnico conecta el servicio.'],
  pendiente: ['muted', 'Aún no disponible', 'No está en el aplicativo actual.'],
};
const SECCIONES_DOC = {
  usuarios: ['Para usuarios', 'Lo que necesita cualquier persona que usa el Gestor JAL en el día a día.'],
  administracion: ['Administración', 'Para quien administra el Gestor JAL en la JAL.'],
  tecnica: ['Documentación técnica', 'Cómo está construido, cómo se instala y cómo se mantiene. Sin datos privados.'],
};
const OBLIGATORIOS = ['titulo', 'descripcion', 'actualizado', 'estado'];

// ---------- utilidades ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = (s) => normalizar(s).replace(/ /g, '-').slice(0, 60);
const appUrl = (p = config.appLogin) => config.appUrl + p;
const fecha = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
const textoPlano = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();

// Iconos de línea copiados de frontend/src/components/ui/Icon.jsx para que el portal hable el mismo idioma visual.
const ICONOS = {
  crear: ['M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z', 'M14 3v5h5', 'M12 11v6', 'M9 14h6'],
  buscar: ['M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z', 'm21 21-5.2-5.2'],
  reportes: ['M4 20V10', 'M10 20V4', 'M16 20v-7', 'M22 20H2'],
  ayuda: ['M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z', 'M9.6 9.2a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6', 'M12 17h.01'],
  usuarios: ['M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1', 'M16 3.1a4 4 0 0 1 0 7.8', 'M22 21v-1a6 6 0 0 0-4-5.6'],
  tipos: ['M4 4h6v6H4z', 'M14 4h6v6h-6z', 'M4 14h6v6H4z', 'M14 14h6v6h-6z'],
  auditoria: ['M12 3 4 6v6c0 4.6 3.4 8.4 8 9 4.6-.6 8-4.4 8-9V6z', 'm9 12 2 2 4-4'],
  config: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M4 12h2', 'M18 12h2', 'M12 4v2', 'M12 18v2', 'm6.3 6.3 1.4 1.4', 'm16.3 16.3 1.4 1.4', 'm6.3 17.7 1.4-1.4', 'm16.3 7.7 1.4-1.4'],
  copia: ['M7 18a4.5 4.5 0 0 1-.9-8.9A6 6 0 0 1 17.7 8 4 4 0 0 1 18 16', 'M12 12v9', 'm9 15 3-3 3 3'],
  perfil: ['M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z', 'M4 21a8 8 0 0 1 16 0'],
  llave: ['M7 15a4 4 0 1 1 3.9-4.9L21 10v4h-3v3h-3v-3h-4.1A4 4 0 0 1 7 15z'],
  flecha: ['M5 12h14', 'm13 6 6 6-6 6'],
  descargar: ['M12 3v12', 'm7 10 5 5 5-5', 'M5 21h14'],
  check: ['m5 12.5 4.5 4.5L19 7.5'],
  alerta: ['M12 3 2 20h20z', 'M12 10v4', 'M12 17h.01'],
  info: ['M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z', 'M12 11v5', 'M12 8h.01'],
  campana: ['M6 16V11a6 6 0 1 1 12 0v5l2 2H4z', 'M10 20a2 2 0 0 0 4 0'],
  sinred: ['M3 3l18 18', 'M8.5 16.5a5 5 0 0 1 7 0', 'M5 12.9a10 10 0 0 1 4.3-2.5', 'M14.7 10.4A10 10 0 0 1 19 12.9', 'M2 8.8a15 15 0 0 1 4.2-2.6', 'M10.7 5.1A15 15 0 0 1 22 8.8', 'M12 20h.01'],
  firma: ['M3 17c3-1 4.5-6 6-6s0 6 2 6 3-4 4-4 1 3 3 3', 'M3 21h18'],
  documento: ['M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z', 'M14 3v5h5', 'M9 13h6', 'M9 17h6'],
  carpeta: ['M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  movil: ['M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z', 'M11 18h2'],
  video: ['M4 6h11a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z', 'm16 10 5-3v10l-5-3'],
};
const icono = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(ICONOS[n] || []).map((d) => `<path d="${d}"/>`).join('')}</svg>`;

function figura(nombre, alt, pie) {
  const c = capturas[nombre];
  if (!c) { errores.push(`captura inexistente: ${nombre}`); return ''; }
  const movil = c.ancho <= 400 ? ' figura-movil' : '';
  return `<figure class="figura${movil}"><img src="/img/capturas/${nombre}.webp" width="${c.ancho}" height="${c.alto}" alt="${esc(alt || c.descripcion)}" loading="lazy" decoding="async"><figcaption>${esc(pie || c.descripcion)} <span class="pie-fuente">Datos de prueba · captura del ${fecha(c.fecha)}</span></figcaption></figure>`;
}

// ---------- Markdown ----------
function crearMarkdown(toc) {
  const md = new Marked({ gfm: true });
  md.use({
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const id = slug(textoPlano(html));
        if (depth === 2) toc.push({ id, texto: textoPlano(html) });
        return `<h${depth} id="${id}">${html}</h${depth}>\n`;
      },
      image({ href, title, text }) {
        if (href.startsWith('captura:')) return figura(href.slice(8), text, title);
        return `<img src="${esc(href)}" alt="${esc(text)}" loading="lazy">`;
      },
      link({ href, title, tokens }) {
        const html = this.parser.parseInline(tokens);
        if (href.startsWith('app:')) return `<a href="${esc(appUrl(href.slice(4) || config.appLogin))}">${html}</a>`;
        const externo = /^https?:/.test(href);
        return `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ''}${externo ? ' rel="noopener"' : ''}>${html}${externo ? '<span class="sr-only"> (sitio externo)</span>' : ''}</a>`;
      },
      // > **Importante:** … / > **Nota:** … / > **Cuidado:** … se muestran como avisos.
      blockquote({ tokens }) {
        const html = this.parser.parse(tokens);
        const m = html.match(/^<p><strong>(Importante|Nota|Cuidado|Consejo|Pendiente)[^<]*<\/strong>/);
        const tono = m ? { Importante: 'warn', Cuidado: 'danger', Nota: 'info', Consejo: 'ok', Pendiente: 'muted' }[m[1]] : 'info';
        return `<div class="aviso aviso-${tono}">${html}</div>\n`;
      },
      table({ header, rows }) {
        const celda = (c, tag) => `<${tag}${tag === 'th' ? ' scope="col"' : ''}>${this.parser.parseInline(c.tokens)}</${tag}>`;
        return `<div class="tabla" role="region" tabindex="0" aria-label="Tabla"><table><thead><tr>${header.map((c) => celda(c, 'th')).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => celda(c, 'td')).join('')}</tr>`).join('')}</tbody></table></div>\n`;
      },
      // Listas de tareas ([x] / [ ]): una casilla dibujada con su estado en texto, no un control de formulario.
      checkbox({ checked }) {
        return `<span class="casilla${checked ? ' casilla-si' : ''}" role="img" aria-label="${checked ? 'Hecho' : 'Pendiente'}"></span> `;
      },
      // Bloques de código desplazables con el teclado.
      code({ text }) {
        return `<pre tabindex="0"><code>${esc(text)}</code></pre>\n`;
      },
    },
  });
  return md;
}

// ---------- contenido ----------
function leerContenido() {
  const paginas = [];
  const recorrer = (dir) => {
    for (const nombre of fs.readdirSync(dir).sort()) {
      const ruta = path.join(dir, nombre);
      if (fs.statSync(ruta).isDirectory()) { recorrer(ruta); continue; }
      if (!nombre.endsWith('.md')) continue;
      const rel = path.relative(CONTENT, ruta).replace(/\\/g, '/');
      const { data, body } = parseFrontmatter(fs.readFileSync(ruta, 'utf8'), rel);
      for (const k of OBLIGATORIOS) if (!data[k]) errores.push(`${rel}: falta «${k}» en los metadatos`);
      if (data.estado && !ESTADOS[data.estado]) errores.push(`${rel}: estado «${data.estado}» no es ${Object.keys(ESTADOS).join(', ')}`);
      const partes = rel.replace(/\.md$/, '').split('/');
      const tipo = partes.length > 1 ? partes[0] : 'pagina';
      const url = `/${partes.join('/')}/`;
      const toc = [];
      const html = crearMarkdown(toc).parse(body);
      const dias = data.actualizado ? (HOY - new Date(data.actualizado)) / 864e5 : 0;
      if (dias > 180) avisos.push(`${rel}: lleva ${Math.round(dias)} días sin revisarse`);
      paginas.push({ ...data, roles: data.roles || [], relacionados: data.relacionados || [], preguntas: data.preguntas || [], rel, tipo, seccion: partes.length > 2 ? partes[1] : null, url, html, toc, body });
    }
  };
  recorrer(CONTENT);
  return paginas;
}

// ---------- plantillas ----------
const NAV = [
  ['/proyecto/', 'Conoce el proyecto'],
  ['/funcionalidades/', 'Funcionalidades'],
  ['/documentacion/', 'Documentación'],
  ['/tutoriales/', 'Tutoriales'],
  ['/ayuda/', 'Ayuda'],
];

function layout({ titulo, descripcion, url, cuerpo, migas = [], clase = '' }) {
  const actual = (href) => (url.startsWith(href) ? ' aria-current="page"' : '');
  const migasHtml = migas.length
    ? `<nav class="migas" aria-label="Estás en"><ol><li><a href="/">Inicio</a></li>${migas.map(([href, t], i) => (i === migas.length - 1 ? `<li><span aria-current="page">${esc(t)}</span></li>` : `<li><a href="${href}">${esc(t)}</a></li>`)).join('')}</ol></nav>`
    : '';
  return `<!doctype html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo === config.nombre ? `${config.nombre} · Portal de documentación y ayuda` : `${titulo} · ${config.nombre}`)}</title>
<meta name="description" content="${esc(descripcion)}">
<meta name="theme-color" content="#193B35">
${url === '/404' ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(config.siteUrl + url)}">`}
<meta property="og:type" content="website">
<meta property="og:locale" content="es_CO">
<meta property="og:site_name" content="${esc(config.nombre)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${esc(config.siteUrl + url)}">
<meta property="og:image" content="${esc(config.siteUrl)}/img/compartir.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/icono.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/public-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/portal.css">
<script src="/js/js.js"></script>
<script type="module" src="/js/portal.js"></script>
</head>
<body class="${clase}">
<a class="saltar" href="#contenido">Saltar al contenido</a>
<header class="cabecera">
  <div class="cabecera-in">
    <a class="marca" href="/"><span class="marca-nombre">${esc(config.nombre)}</span><span class="marca-sub">Portal de documentación y ayuda</span></a>
    <button class="btn-menu" type="button" aria-expanded="false" aria-controls="menu">${icono('menu')}<span>Menú</span></button>
    <nav id="menu" class="nav" aria-label="Principal">
      <ul>${NAV.map(([href, t]) => `<li><a href="${href}"${actual(href)}>${t}</a></li>`).join('')}</ul>
      <a class="nav-buscar" href="/buscar/"${actual('/buscar/')}>${icono('buscar')}<span>Buscar</span></a>
      <a class="btn btn-primario" href="${esc(appUrl())}">Ingresar a ${esc(config.nombre)}</a>
    </nav>
  </div>
</header>
<main id="contenido" tabindex="-1">
${migasHtml}
${cuerpo}
</main>
<footer class="pie">
  <div class="pie-in">
    <div>
      <p class="pie-marca">${esc(config.nombre)}</p>
      <p>Aplicación web de gestión documental para la ${esc(config.entidad)}.</p>
      <p class="pie-nota">Este portal explica el aplicativo y no es un sitio oficial de la Alcaldía de Medellín. Las imágenes usan datos de prueba: ninguna muestra información de ciudadanos.</p>
    </div>
    <nav aria-label="Pie de página"><ul>
      <li><a href="${esc(appUrl())}">Ingresar al aplicativo</a></li>
      <li><a href="/ayuda/">Centro de ayuda</a></li>
      <li><a href="/documentacion/tecnica/">Documentación técnica</a></li>
      <li><a href="/estado-del-contenido/">Estado del contenido</a></li>
    </ul></nav>
    <p class="pie-version">Contenido válido para la versión de ${esc(config.versionApp)}.</p>
  </div>
</footer>
</body>
</html>
`;
}

const insignia = (estado) => {
  const [tono, texto, ayuda] = ESTADOS[estado] || ESTADOS.implementado;
  return `<span class="insignia insignia-${tono}" title="${esc(ayuda)}">${texto}</span>`;
};
const rolesTexto = (roles) => (roles.includes('todos') || roles.length === 0 ? 'Todos los roles' : roles.map((r) => ROLES[r]?.nombre || r).join(', '));
// Barra de etapas (patrón «etapas» de la web de proyectos). `etapa` en los metadatos marca la actual.
const ETAPAS = ['Idea', 'Prototipo', 'Desarrollo y ajustes', 'En uso estable'];
const etapas = (actual) => `<ol class="etapas" aria-label="Etapa del proyecto">${ETAPAS.map((e, i) => {
  const estado = i < actual - 1 ? 'hecha' : i === actual - 1 ? 'actual' : '';
  return `<li class="${estado}"${estado === 'actual' ? ' aria-current="step"' : ''}><span aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>${e}${estado === 'hecha' ? '<span class="sr-only"> (cumplida)</span>' : ''}</li>`;
}).join('')}</ol>`;
const tarjetaEnlace = (p) => `<li><a class="ficha-enlace" href="${p.url}"><span class="ficha-titulo">${esc(p.titulo)}</span><span class="ficha-desc">${esc(p.descripcion)}</span></a></li>`;

function paginaContenido(p, porUrl) {
  const relacionados = p.relacionados.map((u) => porUrl[u] || (errores.push(`${p.rel}: relacionado inexistente ${u}`), null)).filter(Boolean);
  const migas = p.tipo === 'pagina' ? [[p.url, p.titulo]]
    : p.tipo === 'documentacion' ? [['/documentacion/', 'Documentación'], [`/documentacion/${p.seccion}/`, SECCIONES_DOC[p.seccion]?.[0] || p.seccion], [p.url, p.titulo]]
    : p.tipo === 'tutoriales' ? [['/tutoriales/', 'Tutoriales'], [p.url, p.titulo]]
    : [['/ayuda/', 'Ayuda'], [p.url, p.titulo]];
  const video = p.tipo === 'tutoriales'
    ? (p.video === 'disponible' && p.video_archivo
      ? `<div class="video"><video controls preload="none" src="${esc(p.video_archivo)}">${p.video_subtitulos ? `<track kind="captions" srclang="es" label="Español" src="${esc(p.video_subtitulos)}" default>` : ''}</video></div>`
      : `<div class="aviso aviso-muted video-pendiente">${icono('video')}<div><p><strong>Video en preparación.</strong> Los videos grabados hasta ahora muestran la interfaz anterior, así que no se publican aquí. Mientras tanto, los pasos y las capturas de esta página corresponden a la versión actual. El guion del video está al final.</p></div></div>`)
    : '';
  const meta = `<dl class="meta">
    <div><dt>Para</dt><dd>${esc(rolesTexto(p.roles))}</dd></div>
    <div><dt>Estado</dt><dd>${insignia(p.estado)}</dd></div>
    <div><dt>Actualizado</dt><dd><time datetime="${p.actualizado}">${fecha(p.actualizado)}</time></dd></div>
  </dl>`;
  const toc = p.toc.length >= 3
    ? `<nav class="indice" aria-labelledby="indice-t"><p id="indice-t" class="rotulo">En esta página</p><ol>${p.toc.map((t) => `<li><a href="#${t.id}">${esc(t.texto)}</a></li>`).join('')}</ol></nav>`
    : '';
  const rel = relacionados.length
    ? `<section class="relacionados" aria-labelledby="rel-t"><h2 id="rel-t">Temas relacionados</h2><ul class="lista-fichas">${relacionados.map(tarjetaEnlace).join('')}</ul></section>`
    : '';
  const cuerpo = `<div class="doc">
  <article class="doc-cuerpo">
    <header class="doc-cabecera">
      <p class="rotulo">${esc(p.categoria || (p.tipo === 'documentacion' ? SECCIONES_DOC[p.seccion]?.[0] : p.tipo === 'ayuda' ? 'Centro de ayuda' : p.tipo === 'tutoriales' ? 'Tutorial' : 'Gestor JAL'))}</p>
      <h1>${esc(p.titulo)}</h1>
      <p class="entradilla">${esc(p.descripcion)}</p>
      ${meta}
      ${p.etapa ? etapas(p.etapa) : ''}
    </header>
    ${video}
    <div class="prosa">${p.html}</div>
    ${rel}
    <div class="otra-ayuda"><p><strong>¿No resolviste tu duda?</strong> <a href="/buscar/">Busca con otras palabras</a>, revisa las <a href="/ayuda/preguntas-frecuentes/">preguntas frecuentes</a> o ${esc(config.soporte.charAt(0).toLowerCase() + config.soporte.slice(1))}</p></div>
  </article>
  ${toc ? `<div class="doc-lateral">${toc}</div>` : ''}
</div>`;
  return layout({ titulo: p.titulo, descripcion: p.descripcion, url: p.url, cuerpo, migas, clase: p.tipo === 'pagina' ? `pagina-${slug(p.titulo)}` : '' });
}

// ---------- páginas generadas ----------
function cajaBusqueda({ grande = false, id = 'q' } = {}) {
  return `<form class="busqueda${grande ? ' busqueda-grande' : ''}" action="/buscar/" method="get" role="search">
    <label for="${id}">Escribe tu pregunta</label>
    <div class="busqueda-fila"><input id="${id}" name="q" type="search" autocomplete="off" placeholder="Por ejemplo: ¿dónde subo mi firma?" aria-describedby="${id}-ayuda">
    <button class="btn btn-primario" type="submit">${icono('buscar')}<span>Buscar</span></button></div>
    <p class="hint" id="${id}-ayuda">Puedes escribir como hablas. La búsqueda se hace en este equipo; lo que escribes no se envía a ninguna parte.</p>
  </form>`;
}
const EJEMPLOS = ['¿Cómo hago un certificado?', '¿Dónde subo mi firma?', '¿Cómo encuentro un documento antiguo?', '¿Cómo creo un usuario?', '¿Qué hago si se vence la sesión?', 'No tengo internet'];
const chips = () => `<ul class="chips" aria-label="Preguntas de ejemplo">${EJEMPLOS.map((e) => `<li><a href="/buscar/?q=${encodeURIComponent(e)}">${esc(e)}</a></li>`).join('')}</ul>`;

function paginaInicio(funcs, paginas) {
  const t = (u) => paginas.find((p) => p.url === u) || (errores.push(`inicio: enlace a ${u} sin página`), { titulo: u, descripcion: '' });
  // Índice de la portada (patrón «hero__index» de la web de proyectos): las tareas más pedidas.
  const tareas = ['/tutoriales/crear-documento/', '/tutoriales/registrar-firma/', '/tutoriales/buscar-y-revisar/', '/ayuda/no-puedo-iniciar-sesion/'];
  const pasos = [
    ['Documento', 'Eliges qué documento necesitas: certificado, constancia, citación o comunicado. Cada uno es una ficha.', 'crear-elegir'],
    ['Datos', 'Escribes solo los datos que lleva. Si la persona ya vino antes, el sistema ofrece usar sus datos.', 'crear-datos'],
    ['Revisión', 'Lees todo en una hoja de borrador, todavía sin radicar. Si algo está mal, lo corriges.', 'crear-revision'],
    ['Listo', 'Recibe su radicado y lo descargas en PDF para imprimir o en Word para editar.', 'crear-listo'],
  ];
  const destacadas = ['crear-documentos', 'radicados', 'busqueda', 'roles', 'auditoria', 'sin-conexion'].map((id) => funcs.find((f) => f.id === id));
  const porRol = {
    auxiliar: ['/tutoriales/primer-ingreso/', '/tutoriales/registrar-firma/', '/tutoriales/crear-documento/', '/tutoriales/a-nombre-de-un-edil/'],
    edil: ['/tutoriales/registrar-firma/', '/tutoriales/buscar-y-revisar/', '/tutoriales/reportes/', '/documentacion/administracion/reportes-y-auditoria/'],
    administrador: ['/documentacion/administracion/antes-de-empezar/', '/tutoriales/agregar-usuarios/', '/tutoriales/tipos-de-documento/', '/documentacion/administracion/copias-y-almacenamiento/'],
  };
  const guias = [
    ['Manual', '/documentacion/usuarios/'],
    ['Guía', '/documentacion/administracion/antes-de-empezar/'],
    ['Referencia', '/documentacion/usuarios/mensajes-del-sistema/'],
    ['Técnica', '/documentacion/tecnica/arquitectura/'],
  ];
  const historia = [
    ['2026-05-14', 'Versión 2.0', 'Aplicación web con generación sin conexión, roles y radicado. Reemplaza al programa de escritorio anterior.'],
    ['2026-08-21', 'En la nube', 'Se publica en internet para usarla desde la sede de la JAL o desde casa.'],
    ['2026-10-29', 'Rediseño', 'Nueva interfaz «El archivo vivo de la comunidad», pensada para personas con poca experiencia digital.'],
    ['2026-11-05', 'Auditoría', 'Correcciones de seguridad y estabilidad, prueba automática del flujo completo y respaldo diario verificado.'],
    ['2026-11-16', 'Almacenamiento', 'Los documentos se guardan en Google Drive con copias verificadas; el aplicativo se sirve desde Cloudflare Pages.'],
  ];
  const cuerpo = `
<section class="portada">
  <div class="portada-in">
    <div class="portada-texto">
      <p class="rotulo">${esc(config.entidad)}</p>
      <h1>Los documentos de la JAL, <em>con radicado, firma y memoria.</em></h1>
      <p class="entradilla">${esc(config.nombre)} es la aplicación web con la que el equipo de la Junta Administradora Local elabora certificados, constancias, citaciones y comunicados desde sus plantillas, los descarga en PDF y Word y los vuelve a encontrar cuando los necesita.</p>
      <div class="acciones">
        <a class="btn btn-primario btn-grande" href="${esc(appUrl())}">Ingresar a ${esc(config.nombre)} <span class="flecha" aria-hidden="true">→</span></a>
        <a class="btn btn-secundario btn-grande" href="/documentacion/">Explorar la documentación</a>
        <a class="btn btn-texto btn-grande" href="/tutoriales/">Ver tutoriales</a>
      </div>
      <p class="nota-acceso">${icono('llave')} El aplicativo es solo para el personal de la JAL con un usuario asignado. Este portal es público y no pide iniciar sesión.</p>
    </div>
    <div class="portada-visual">
      <div class="hoja"><span class="hoja-pestana" aria-hidden="true">Folio 01</span>${figura('inicio', 'Pantalla de Inicio del Gestor JAL: pregunta qué documento necesitas hacer, muestra fichas de documentos y la lista de documentos recientes con su radicado.', 'Inicio del aplicativo: cada ficha es un tipo de documento.')}</div>
      <ol class="portada-indice" aria-label="Lo que más se consulta">
        ${tareas.map((u, i) => `<li><a href="${u}"><span class="indice-num">${String(i + 1).padStart(2, '0')}</span><span class="indice-nombre">${esc(t(u).titulo)}</span><span class="flecha" aria-hidden="true">→</span></a></li>`).join('')}
      </ol>
    </div>
  </div>
</section>

<section class="contenedor seccion trailer" aria-labelledby="trailer-t">
  <div class="trailer-intro aparece">
    <p class="rotulo">Tráiler · 45 segundos</p>
    <h2 id="trailer-t" class="titulo-seccion">Míralo funcionando</h2>
    <p class="entradilla">Un recorrido corto por el aplicativo: entrar, elegir el documento, escribir la cédula, revisar y obtener el radicado. Después, quien revisa lo marca desde su cuenta y los reportes muestran lo que se ha hecho.</p>
    <p class="nota-trailer">Las personas, cédulas y documentos del video son de prueba.</p>
  </div>
  <div class="trailer-video aparece">
    <video controls playsinline preload="none" width="1280" height="720" poster="/video/trailer-gestor-jal.webp" aria-label="Tráiler del Gestor JAL, 45 segundos, con voz en off">
      <source src="/video/trailer-gestor-jal.mp4" type="video/mp4">
      <p>Tu navegador no puede reproducir el video. <a href="/video/trailer-gestor-jal.mp4">Descárgalo aquí (MP4, 2,3 MB)</a>.</p>
    </video>
  </div>
</section>

<section class="banda-verde" aria-labelledby="windows-t">
  <div class="contenedor seccion dos-columnas">
    <div>
      <p class="rotulo">Versión para Windows · gratis</p>
      <h2 id="windows-t" class="titulo-seccion">¿Sin internet en la sede? Instálalo en un computador</h2>
    </div>
    <div class="prosa">
      <p>El mismo ${esc(config.nombre)} funciona en un computador con Windows 10 u 11, sin internet. Los demás equipos de la oficina entran por la red local, hace copias de seguridad solas y guarda copias cifradas en una memoria USB. No pide permisos de administrador.</p>
      <div class="acciones">
        <a class="btn btn-claro btn-grande" href="${esc(config.descargaWindows)}" rel="noopener">Descargar para Windows <span class="flecha" aria-hidden="true">↓</span></a>
        <a class="btn btn-linea btn-grande" href="/documentacion/administracion/version-para-windows/">Cómo instalarlo</a>
      </div>
      <p>Pesa unos 75 MB. Windows mostrará un aviso porque el instalador no tiene firma comprada: <a href="/documentacion/administracion/version-para-windows/#el-aviso-windows-protegio-su-pc">así se continúa</a>.</p>
    </div>
  </div>
</section>

<section class="banda banda-busqueda" aria-labelledby="ayuda-t">
  <div class="contenedor estrecho">
    <h2 id="ayuda-t">¿Qué necesitas hacer?</h2>
    ${cajaBusqueda({ grande: true, id: 'q-inicio' })}
    ${chips()}
  </div>
</section>

<section class="seccion contenedor ciclo" aria-labelledby="pasos-t">
  <div class="ciclo-intro aparece">
    <p class="rotulo">Cómo se hace un documento</p>
    <h2 id="pasos-t" class="titulo-seccion">Cuatro pasos, siempre los mismos</h2>
    <p class="entradilla">El aplicativo pide una sola cosa por pantalla y dice siempre cuál es el siguiente paso. Nada se crea sin que lo hayas revisado.</p>
    <a class="enlace-flecha" href="/tutoriales/crear-documento/">Tutorial completo <span class="flecha" aria-hidden="true">→</span></a>
  </div>
  <ol class="ciclo-pasos">${pasos.map(([n, d, img], i) => `<li class="ciclo-paso aparece"><span class="ciclo-num" aria-hidden="true">0${i + 1}</span><div><h3>${n}</h3><p>${d}</p>${figura(img, `Paso ${i + 1}, ${n}: ${capturas[img].descripcion}`)}</div></li>`).join('')}</ol>
</section>

<section class="banda" aria-labelledby="func-t">
  <div class="contenedor seccion">
    <div class="cabecera-seccion aparece">
      <div><p class="rotulo">Qué permite hacer</p><h2 id="func-t" class="titulo-seccion">Hecho para el trabajo diario de la JAL</h2></div>
      <a class="btn btn-secundario btn-sm" href="/funcionalidades/">Todas las funcionalidades <span class="flecha" aria-hidden="true">→</span></a>
    </div>
    <ul class="rejilla-func">${destacadas.map((f) => `<li class="func aparece"><span class="func-ico">${icono(f.icono)}</span><h3><a href="/funcionalidades/#${f.id}">${esc(f.titulo)}</a></h3><p>${esc(f.resumen)}</p>${insignia(f.estado)}</li>`).join('')}</ul>
  </div>
</section>

<section class="contenedor seccion" aria-labelledby="rol-t">
  <div class="cabecera-seccion aparece"><div><p class="rotulo">Por dónde empezar</p><h2 id="rol-t" class="titulo-seccion">Según lo que haces en la JAL</h2></div></div>
  <ul class="rejilla-roles">${Object.entries(porRol).map(([rol, urls]) => `<li class="ficha-rol aparece"><span class="ficha-muesca" aria-hidden="true"></span><h3><a href="/documentacion/roles/${rol}/">${ROLES[rol].nombre}</a></h3><p>${ROLES[rol].desc}</p><ul>${urls.map((u) => `<li><a href="${u}">${esc(t(u).titulo)}</a></li>`).join('')}</ul></li>`).join('')}</ul>
</section>

<section class="banda" aria-labelledby="doc-t">
  <div class="contenedor seccion">
    <div class="cabecera-seccion aparece">
      <div><p class="rotulo">Documentación</p><h2 id="doc-t" class="titulo-seccion">Manuales, guías y referencia técnica</h2></div>
      <a class="btn btn-secundario btn-sm" href="/documentacion/">Centro de documentación <span class="flecha" aria-hidden="true">→</span></a>
    </div>
    <div class="filas">${guias.map(([tipo, u]) => {
      const p = u.split('/').length === 4 ? { titulo: 'Guías para usuarios', descripcion: SECCIONES_DOC.usuarios[1] } : t(u);
      return `<a class="fila" href="${u}"><span class="fila-tipo">${tipo}</span><span class="fila-nombre">${esc(p.titulo)}<small>${esc(p.descripcion)}</small></span><span class="flecha" aria-hidden="true">→</span></a>`;
    }).join('')}</div>
  </div>
</section>

<section class="banda-verde" aria-labelledby="porque-t">
  <div class="contenedor seccion dos-columnas">
    <div>
      <p class="rotulo">Por qué existe</p>
      <h2 id="porque-t" class="titulo-seccion">La memoria del barrio no debería depender de una carpeta en un computador</h2>
    </div>
    <div class="prosa">
      <p>Antes, cada documento de la JAL se hacía copiando una plantilla de Word, llenándola a mano y guardándola donde se pudiera. Así se acumulaban plantillas desactualizadas, documentos sin número consecutivo, archivos difíciles de encontrar y ningún registro de quién expidió qué.</p>
      <p>${esc(config.nombre)} ordena ese trabajo: una plantilla por documento, un radicado para cada uno, la firma de quien responde y un registro que se puede consultar. Está pensado para personas que casi no usan aplicaciones y para una sede donde internet a veces falla.</p>
      <p><a class="enlace-flecha" href="/proyecto/">Conoce el origen y el estado del proyecto <span class="flecha" aria-hidden="true">→</span></a></p>
    </div>
  </div>
</section>

<section class="contenedor seccion" aria-labelledby="hist-t">
  <div class="cabecera-seccion aparece">
    <div><p class="rotulo">Libro de registro</p><h2 id="hist-t" class="titulo-seccion">Cómo ha avanzado</h2></div>
    <a class="btn btn-secundario btn-sm" href="/documentacion/tecnica/versiones/">Historial de versiones <span class="flecha" aria-hidden="true">→</span></a>
  </div>
  <ol class="libro">${historia.map(([d, ti, x]) => { const f = new Date(`${d}T12:00:00`); return `<li class="aparece"><time datetime="${d}" class="libro-fecha"><span>${f.getDate()}</span><span>${f.toLocaleDateString('es-CO', { month: 'short' }).replace('.', '')} ${f.getFullYear()}</span></time><div><h3>${ti}</h3><p>${x}</p></div></li>`; }).join('')}</ol>
</section>

<section class="banda-final" aria-labelledby="final-t">
  <div class="contenedor banda-final-in">
    <h2 id="final-t">¿Ya tienes tu usuario? El siguiente documento empieza aquí.</h2>
    <div class="acciones">
      <a class="btn btn-claro btn-grande" href="${esc(appUrl())}">Ingresar a ${esc(config.nombre)} <span class="flecha" aria-hidden="true">→</span></a>
      <a class="btn btn-linea btn-grande" href="/ayuda/">Centro de ayuda</a>
    </div>
  </div>
</section>`;
  return layout({ titulo: config.nombre, descripcion: `${config.nombre}: qué es, cómo se usa, tutoriales, documentación y ayuda para el personal de la Junta Administradora Local.`, url: '/', cuerpo, clase: 'pagina-inicio' });
}

function cabecera(rotulo, titulo, texto) {
  return `<header class="contenedor cabecera-pagina aparece"><p class="rotulo">${esc(rotulo)}</p><h1>${esc(titulo)}</h1><p class="entradilla">${texto}</p></header>`;
}

function paginaFuncionalidades(funcs, porUrl) {
  const grupos = [...new Set(funcs.map((f) => f.grupo))];
  const cuerpo = `${cabecera('Funcionalidades', 'Lo que hace el Gestor JAL hoy', 'Cada función lleva su estado real. <strong>Verificado</strong> significa que se comprobó de punta a punta con datos de prueba; <strong>Implementado</strong>, que existe y tiene pruebas automáticas; <strong>Requiere configuración</strong>, que depende de conectar un servicio. Lo que todavía no existe está al final, separado.')}
<div class="contenedor">
${grupos.map((g) => `<section class="seccion-func" aria-labelledby="g-${slug(g)}"><h2 id="g-${slug(g)}">${esc(g)}</h2>
<div class="lista-func">${funcs.filter((f) => f.grupo === g).map((f) => {
    const enl = (f.enlaces || []).map((u) => (porUrl[u] ? `<a href="${u}">${esc(porUrl[u].titulo)}</a>` : (errores.push(`funcionalidades: ${f.id} enlaza a ${u} sin página`), ''))).join(' · ');
    return `<article class="func-fila" id="${f.id}"><div class="func-texto"><h3>${icono(f.icono)}${esc(f.titulo)}</h3>${insignia(f.estado)}<p>${esc(f.descripcion)}</p>${f.nota ? `<p class="func-nota">${esc(f.nota)}</p>` : ''}<p class="func-roles">${esc(rolesTexto(f.roles || []))}</p>${enl ? `<p class="func-enlaces">Aprende: ${enl}</p>` : ''}</div>${f.captura ? figura(f.captura) : ''}</article>`;
  }).join('')}</div></section>`).join('')}
</div>`;
  return layout({ titulo: 'Funcionalidades', descripcion: 'Catálogo de funciones del Gestor JAL con su estado de verificación.', url: '/funcionalidades/', cuerpo, migas: [['/funcionalidades/', 'Funcionalidades']] });
}

function paginaDocumentacion(paginas) {
  const tutos = paginas.filter((p) => p.tipo === 'tutoriales');
  const cuerpo = `${cabecera('Centro de documentación', 'Documentación', 'Organizada en tres niveles: el uso diario, la administración y lo técnico. Si buscas un procedimiento concreto, los <a href="/tutoriales/">tutoriales</a> lo explican paso a paso.')}
<div class="contenedor">
  ${cajaBusqueda({ id: 'q-doc' })}
  <section class="seccion" aria-labelledby="roles-t"><h2 id="roles-t">Por rol</h2>
  <ul class="rejilla-roles">${Object.entries(ROLES).map(([k, r]) => `<li class="ficha-rol"><span class="ficha-muesca" aria-hidden="true"></span><h3><a href="/documentacion/roles/${k}/">${r.nombre}</a></h3><p>${r.desc}</p></li>`).join('')}</ul></section>
  ${Object.entries(SECCIONES_DOC).map(([k, [t, d]]) => {
    const extra = k === 'usuarios' ? tutos.filter((p) => p.seccion_doc !== 'administracion') : k === 'administracion' ? tutos.filter((p) => p.seccion_doc === 'administracion') : [];
    const propias = paginas.filter((p) => p.tipo === 'documentacion' && p.seccion === k).sort((a, b) => (a.orden || 99) - (b.orden || 99));
    return `<section class="seccion" aria-labelledby="s-${k}"><h2 id="s-${k}"><a href="/documentacion/${k}/">${t}</a></h2><p>${d}</p><ul class="lista-fichas">${[...extra, ...propias].map(tarjetaEnlace).join('')}</ul></section>`;
  }).join('')}
</div>`;
  return layout({ titulo: 'Documentación', descripcion: 'Documentación del Gestor JAL para usuarios, administración y equipo técnico.', url: '/documentacion/', cuerpo, migas: [['/documentacion/', 'Documentación']] });
}

function paginaSeccionDoc(k, paginas) {
  const [t, d] = SECCIONES_DOC[k];
  const tutos = paginas.filter((p) => p.tipo === 'tutoriales' && (k === 'administracion' ? p.seccion_doc === 'administracion' : k === 'usuarios' && p.seccion_doc !== 'administracion'));
  const propias = paginas.filter((p) => p.tipo === 'documentacion' && p.seccion === k).sort((a, b) => (a.orden || 99) - (b.orden || 99));
  const bloque = (titulo, lista) => (lista.length ? `<section class="seccion"><h2>${titulo}</h2><ul class="lista-fichas">${lista.map(tarjetaEnlace).join('')}</ul></section>` : '');
  const cuerpo = `${cabecera('Documentación', t, d)}<div class="contenedor">${bloque('Guías de referencia', propias)}${bloque('Procedimientos paso a paso', tutos)}</div>`;
  return layout({ titulo: t, descripcion: d, url: `/documentacion/${k}/`, cuerpo, migas: [['/documentacion/', 'Documentación'], [`/documentacion/${k}/`, t]] });
}

function paginaRol(rol, paginas) {
  const r = ROLES[rol];
  const aplica = (p) => p.roles.includes(rol) || p.roles.includes('todos');
  const grupo = (titulo, lista) => (lista.length ? `<section class="seccion"><h2>${titulo}</h2><ul class="lista-fichas">${lista.map(tarjetaEnlace).join('')}</ul></section>` : '');
  const cuerpo = `${cabecera('Documentación por rol', `Si eres ${r.nombre.toLowerCase()}`, esc(r.desc) + ' Esta lista se arma sola a partir de los temas marcados para tu rol.')}
<div class="contenedor">
${grupo('Tutoriales para tu rol', paginas.filter((p) => p.tipo === 'tutoriales' && aplica(p)))}
${grupo('Guías de referencia', paginas.filter((p) => p.tipo === 'documentacion' && p.seccion !== 'tecnica' && aplica(p)))}
${grupo('Soluciones a problemas', paginas.filter((p) => p.tipo === 'ayuda' && aplica(p)))}
</div>`;
  return layout({ titulo: `Documentación para ${r.nombre.toLowerCase()}`, descripcion: r.desc, url: `/documentacion/roles/${rol}/`, cuerpo, migas: [['/documentacion/', 'Documentación'], [`/documentacion/roles/${rol}/`, r.nombre]] });
}

function paginaTutoriales(paginas) {
  const tutos = paginas.filter((p) => p.tipo === 'tutoriales').sort((a, b) => (a.orden || 99) - (b.orden || 99));
  const categorias = [...new Set(tutos.map((p) => p.categoria))];
  const cuerpo = `${cabecera('Biblioteca de aprendizaje', 'Tutoriales', 'Cada tutorial explica una tarea con requisitos, pasos, capturas de la versión actual y errores frecuentes. Filtra por tu rol para ver solo lo tuyo.')}
<div class="contenedor">
  <div class="aviso aviso-info"><p><strong>Sobre los videos.</strong> Existen 12 grabaciones cortas, pero muestran la interfaz anterior al rediseño de octubre de 2026 y no tienen voz ni subtítulos, así que no se publican como si fueran actuales. Cada tutorial trae su guion listo para grabar la nueva serie.</p></div>
  <fieldset class="filtro" data-filtro hidden><legend>Mostrar tutoriales para</legend>
    ${[['', 'Todos'], ...Object.entries(ROLES).map(([k, v]) => [k, v.nombre])].map(([v, t], i) => `<label><input type="radio" name="rol" value="${v}"${i === 0 ? ' checked' : ''}> ${t}</label>`).join('')}
  </fieldset>
  <p class="filtro-estado" role="status" aria-live="polite"></p>
  ${categorias.map((c) => `<section class="seccion" aria-labelledby="c-${slug(c)}"><h2 id="c-${slug(c)}">${esc(c)}</h2><ul class="rejilla-tutos">${tutos.filter((p) => p.categoria === c).map((p) => `<li data-roles="${p.roles.join(' ')}"><a class="tuto" href="${p.url}">${p.captura_portada ? `<img src="/img/capturas/${p.captura_portada}.webp" alt="" width="${capturas[p.captura_portada].ancho}" height="${capturas[p.captura_portada].alto}" loading="lazy">` : ''}<span class="tuto-texto"><span class="ficha-titulo">${esc(p.titulo)}</span><span class="ficha-desc">${esc(p.descripcion)}</span><span class="tuto-meta">${esc(rolesTexto(p.roles))} · ${p.duracion || ''} de lectura</span></span></a></li>`).join('')}</ul></section>`).join('')}
</div>`;
  return layout({ titulo: 'Tutoriales', descripcion: 'Tutoriales paso a paso del Gestor JAL, por tarea y por rol.', url: '/tutoriales/', cuerpo, migas: [['/tutoriales/', 'Tutoriales']] });
}

function paginaAyuda(paginas) {
  const guias = paginas.filter((p) => p.tipo === 'ayuda' && p.url !== '/ayuda/preguntas-frecuentes/').sort((a, b) => (a.orden || 99) - (b.orden || 99));
  const cuerpo = `${cabecera('Centro de ayuda', '¿En qué te ayudamos?', 'Escribe tu duda con tus palabras o elige el problema que tienes. Cada respuesta dice de qué documento sale.')}
<div class="contenedor">
  ${cajaBusqueda({ grande: true, id: 'q-ayuda' })}
  ${chips()}
  <section class="seccion" aria-labelledby="prob-t"><h2 id="prob-t">Guías por problema</h2>
  <ul class="rejilla-problemas">${guias.map((p) => `<li><a class="problema" href="${p.url}">${icono(p.icono || 'ayuda')}<span><span class="ficha-titulo">${esc(p.titulo)}</span><span class="ficha-desc">${esc(p.descripcion)}</span></span></a></li>`).join('')}</ul></section>
  <section class="seccion" aria-labelledby="faq-t"><h2 id="faq-t"><a href="/ayuda/preguntas-frecuentes/">Preguntas frecuentes</a></h2><p>Respuestas cortas a lo que más se pregunta.</p></section>
  <section class="seccion aviso aviso-info" aria-labelledby="asis-t"><h2 id="asis-t">Si necesitas asistencia</h2><p>${esc(config.soporte)} Cuando pidas ayuda, di qué estabas haciendo, qué mensaje apareció (con sus palabras exactas) y a qué hora. <strong>No envíes tu contraseña ni datos de ciudadanos</strong> por chat o correo.</p></section>
</div>`;
  return layout({ titulo: 'Centro de ayuda', descripcion: 'Soluciones a los problemas más comunes del Gestor JAL y buscador de documentación.', url: '/ayuda/', cuerpo, migas: [['/ayuda/', 'Ayuda']] });
}

function paginaBuscar() {
  const cuerpo = `${cabecera('Buscar', 'Buscar en la documentación', 'Escribe una pregunta o unas palabras. Te mostramos las páginas que mejor responden y de dónde sale cada respuesta.')}
<div class="contenedor estrecho">
  ${cajaBusqueda({ grande: true, id: 'q-buscar' })}
  <noscript><div class="aviso aviso-warn"><p>Para buscar hace falta JavaScript. Puedes recorrer el <a href="/documentacion/">índice de la documentación</a> o el <a href="/ayuda/">centro de ayuda</a>.</p></div></noscript>
  <div id="resultados" class="resultados" aria-live="polite"></div>
  <div id="sin-resultados" class="aviso aviso-muted" hidden>
    <p><strong>No encontramos una respuesta con esas palabras.</strong></p>
    <ul><li>Prueba con otras palabras, por ejemplo «firma», «radicado» o «contraseña».</li><li>Mira las <a href="/ayuda/">guías por problema</a> o las <a href="/ayuda/preguntas-frecuentes/">preguntas frecuentes</a>.</li><li>${esc(config.soporte)}</li></ul>
  </div>
  ${chips()}
</div>`;
  return layout({ titulo: 'Buscar', descripcion: 'Buscador de la documentación del Gestor JAL.', url: '/buscar/', cuerpo, migas: [['/buscar/', 'Buscar']] });
}

function paginaEstado(paginas) {
  const filas = [...paginas].sort((a, b) => a.actualizado.localeCompare(b.actualizado));
  const cuerpo = `${cabecera('Mantenimiento', 'Estado del contenido', 'Cada página del portal dice para qué rol es, qué tan verificado está lo que describe y cuándo se revisó por última vez. Las más antiguas aparecen primero: son las primeras que hay que revisar cuando cambie el aplicativo.')}
<div class="contenedor"><div class="tabla" role="region" tabindex="0" aria-label="Estado de cada página"><table><thead><tr><th scope="col">Página</th><th scope="col">Tipo</th><th scope="col">Rol</th><th scope="col">Estado</th><th scope="col">Revisada</th><th scope="col">Fuente</th></tr></thead><tbody>
${filas.map((p) => `<tr><td><a href="${p.url}">${esc(p.titulo)}</a></td><td>${esc(p.tipo)}</td><td>${esc(rolesTexto(p.roles))}</td><td>${insignia(p.estado)}</td><td><time datetime="${p.actualizado}">${p.actualizado}</time></td><td>${esc(p.fuente || '')}</td></tr>`).join('')}
</tbody></table></div></div>`;
  return layout({ titulo: 'Estado del contenido', descripcion: 'Fecha de revisión y estado de verificación de cada página del portal.', url: '/estado-del-contenido/', cuerpo, migas: [['/estado-del-contenido/', 'Estado del contenido']] });
}

// ---------- índice de búsqueda ----------
function indiceBusqueda(paginas, funcs) {
  const entradas = [];
  const tipoTexto = { tutoriales: 'Tutorial', ayuda: 'Ayuda', documentacion: 'Documentación', pagina: 'Portal' };
  for (const p of paginas) {
    // Se divide por títulos de nivel 2 y 3: cada sección es una respuesta posible.
    const partes = p.html.split(/(?=<h[23] id=")/);
    partes.forEach((parte, i) => {
      const m = parte.match(/^<h[23] id="([^"]+)">(.*?)<\/h[23]>/);
      const seccion = m ? textoPlano(m[2]) : '';
      const cuerpo = textoPlano(m ? parte.slice(m[0].length) : parte);
      if (!cuerpo && !seccion) return;
      const e = {
        url: p.url + (m ? `#${m[1]}` : ''), pagina: p.url, titulo: p.titulo, seccion, tipo: tipoTexto[p.tipo], roles: p.roles,
        extracto: cuerpo.slice(0, 220),
        preguntas: i === 0 ? p.preguntas.join(' ') : '', descripcion: i === 0 ? p.descripcion : '', cuerpo,
      };
      entradas.push(e);
    });
  }
  for (const f of funcs) {
    entradas.push({ url: `/funcionalidades/#${f.id}`, pagina: `/funcionalidades/#${f.id}`, titulo: f.titulo, seccion: 'Funcionalidad', tipo: 'Funcionalidad', roles: f.roles || [], extracto: f.descripcion, preguntas: '', descripcion: f.resumen, cuerpo: `${f.descripcion} ${f.nota || ''}` });
  }
  return entradas.map((e) => ({
    url: e.url, pagina: e.pagina, titulo: e.titulo, seccion: e.seccion, tipo: e.tipo, roles: e.roles, extracto: e.extracto,
    pn: e.preguntas ? paginas.find((p) => p.url === e.pagina)?.preguntas.map(normalizar) : undefined,
    z: prepararEntrada({ titulo: e.titulo, seccion: e.seccion, preguntas: e.preguntas, descripcion: e.descripcion, cuerpo: e.cuerpo }),
  }));
}

// ---------- revisiones ----------
function revisarEnlaces(archivos) {
  const ids = {};
  for (const [url, html] of Object.entries(archivos)) ids[url] = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  for (const [url, html] of Object.entries(archivos)) {
    for (const [, href] of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|data:)/.test(href) || href.startsWith('?')) continue;
      const [ruta, ancla] = href.split('#');
      const destino = ruta === '' ? url : ruta.split('?')[0];
      if (destino.startsWith('/') && !destino.endsWith('/')) {
        if (!fs.existsSync(path.join(DIST, destino))) errores.push(`${url}: recurso roto ${href}`);
        continue;
      }
      if (!ids[destino]) { errores.push(`${url}: enlace roto ${href}`); continue; }
      if (ancla && !ids[destino].has(ancla)) errores.push(`${url}: ancla inexistente ${href}`);
    }
  }
}

// Lo que nunca debe salir publicado. Si una regla da un falso positivo, ajusta el texto, no la regla.
const SENSIBLE = [
  [/[A-Za-z0-9._%+-]+@(?!ejemplo\.test\b)[A-Za-z0-9.-]+\.[a-z]{2,}/g, 'correo electrónico real'],
  [/\b\d{8,10}\b/g, 'número que parece una cédula o un teléfono'],
  [/eyJ[A-Za-z0-9_-]{10,}/g, 'token JWT'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY/g, 'clave privada'],
  [/\b(?:sk|pk|ghp|gho|xox[bp])[-_][A-Za-z0-9]{12,}/g, 'clave de API'],
  [/onrender\.com|supabase\.co|ngrok|trycloudflare|tailscale\.net/gi, 'dirección interna de un servicio'],
  [/(?:password|contrase[ñn]a|clave)\s*[:=]\s*\S+/gi, 'contraseña escrita'],
];
const PERMITIDOS = [/^1000000001$/, /^1000000002$/]; // cédulas ficticias de los tutoriales
function revisarSensibles(archivos) {
  for (const [url, contenido] of Object.entries(archivos)) {
    const texto = textoPlano(contenido.replace(/<svg[\s\S]*?<\/svg>/g, ''));
    for (const [re, que] of SENSIBLE) {
      for (const m of texto.matchAll(re)) if (!PERMITIDOS.some((p) => p.test(m[0]))) errores.push(`${url}: posible ${que}: «${m[0]}»`);
    }
  }
}

// ---------- principal ----------
// Prefijo para publicar en una subcarpeta (dentro de la app: PORTAL_BASE=/portal).
const BASE = (process.env.PORTAL_BASE || '').replace(/\/+$/, '');
const conBase = (html) => (BASE ? html.replace(/(\s(?:href|src|action|poster)=")\/(?!\/)/g, `$1${BASE}/`) : html);

function escribir(url, html) {
  html = conBase(html);
  const destino = url.endsWith('/') ? path.join(DIST, url, 'index.html') : path.join(DIST, url);
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, html);
}

function copiar(origen, destino) {
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.cpSync(origen, destino, { recursive: true });
}

function main() {
  fs.rmSync(DIST, { recursive: true, force: true });
  copiar(path.join(RAIZ, 'static'), DIST);
  fs.rmSync(path.join(DIST, 'img/capturas/capturas.json'));
  const fuentes = path.join(RAIZ, 'node_modules/@fontsource-variable');
  copiar(path.join(fuentes, 'public-sans/files/public-sans-latin-wght-normal.woff2'), path.join(DIST, 'fonts/public-sans.woff2'));
  copiar(path.join(fuentes, 'public-sans/files/public-sans-latin-wght-italic.woff2'), path.join(DIST, 'fonts/public-sans-italic.woff2'));
  copiar(path.join(fuentes, 'source-serif-4/files/source-serif-4-latin-wght-normal.woff2'), path.join(DIST, 'fonts/source-serif-4.woff2'));
  copiar(path.join(fuentes, 'source-serif-4/files/source-serif-4-latin-wght-italic.woff2'), path.join(DIST, 'fonts/source-serif-4-italic.woff2'));
  copiar(path.join(fuentes, 'public-sans/LICENSE'), path.join(DIST, 'fonts/LICENCIA-public-sans.txt'));
  copiar(path.join(fuentes, 'source-serif-4/LICENSE'), path.join(DIST, 'fonts/LICENCIA-source-serif-4.txt'));

  copiar(path.join(RAIZ, 'lib/buscador.mjs'), path.join(DIST, 'js/buscador.mjs'));
  const paginas = leerContenido();
  const funcs = JSON.parse(fs.readFileSync(path.join(RAIZ, 'funcionalidades.json'), 'utf8'));
  for (const f of funcs) if (f.captura && !capturas[f.captura]) errores.push(`funcionalidades: captura inexistente ${f.captura}`);
  const porUrl = Object.fromEntries(paginas.map((p) => [p.url, p]));
  const archivos = {};
  const add = (url, html) => { archivos[url] = html; };

  add('/', paginaInicio(funcs, paginas));
  for (const p of paginas) add(p.url, paginaContenido(p, porUrl));
  add('/funcionalidades/', paginaFuncionalidades(funcs, porUrl));
  add('/documentacion/', paginaDocumentacion(paginas));
  for (const k of Object.keys(SECCIONES_DOC)) add(`/documentacion/${k}/`, paginaSeccionDoc(k, paginas));
  for (const r of Object.keys(ROLES)) add(`/documentacion/roles/${r}/`, paginaRol(r, paginas));
  add('/tutoriales/', paginaTutoriales(paginas));
  add('/ayuda/', paginaAyuda(paginas));
  add('/buscar/', paginaBuscar());
  add('/estado-del-contenido/', paginaEstado(paginas));
  add('/404.html', layout({ titulo: 'Página no encontrada', descripcion: 'La página no existe.', url: '/404', cuerpo: `${cabecera('Error 404', 'No encontramos esa página', 'Puede que la dirección haya cambiado. Busca lo que necesitas o vuelve al inicio.')}<div class="contenedor estrecho">${cajaBusqueda({ id: 'q-404' })}<p><a href="/">Volver al inicio</a></p></div>` }));

  for (const [url, html] of Object.entries(archivos)) escribir(url, html);
  const indice = indiceBusqueda(paginas, funcs);
  fs.writeFileSync(path.join(DIST, 'buscador.json'), JSON.stringify(indice));
  // Direcciones absolutas: es el formato que aceptan los buscadores para un sitemap de texto.
  fs.writeFileSync(path.join(DIST, 'sitemap.txt'), Object.keys(archivos).filter((u) => u.endsWith('/')).map((u) => config.siteUrl + u).join('\n') + '\n');

  revisarEnlaces(archivos);
  revisarSensibles(archivos);
  for (const a of avisos) console.warn(`aviso: ${a}`);
  if (errores.length) {
    console.error(`\n${errores.length} problema(s):\n- ${errores.join('\n- ')}`);
    process.exit(1);
  }
  const kb = Math.round(fs.statSync(path.join(DIST, 'buscador.json')).size / 1024);
  console.log(`Portal generado en dist/: ${Object.keys(archivos).length} páginas, ${indice.length} entradas de búsqueda (${kb} KB).`);
}

main();
