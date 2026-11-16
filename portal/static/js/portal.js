// Interacción del portal: menú en pantallas pequeñas, buscador y filtro de tutoriales.
// Todo funciona sin JavaScript salvo el buscador, que lo avisa.
import { buscar } from './buscador.mjs';

// Raíz del sitio, para que funcione también publicado en una subcarpeta.
const BASE = new URL('..', import.meta.url).pathname.replace(/\/$/, '');

// Menú: en celular se pliega tras un botón.
const btnMenu = document.querySelector('.btn-menu');
const menu = document.getElementById('menu');
if (btnMenu && menu) {
  const cerrar = () => { btnMenu.setAttribute('aria-expanded', 'false'); menu.classList.remove('abierto'); };
  btnMenu.addEventListener('click', () => {
    const abrir = btnMenu.getAttribute('aria-expanded') !== 'true';
    btnMenu.setAttribute('aria-expanded', String(abrir));
    menu.classList.toggle('abierto', abrir);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('abierto')) { cerrar(); btnMenu.focus(); } });
}

// Buscador (página /buscar/).
const resultados = document.getElementById('resultados');
if (resultados) {
  const input = document.getElementById('q-buscar');
  const vacio = document.getElementById('sin-resultados');
  const q = new URLSearchParams(location.search).get('q') || '';
  input.value = q;
  let indice = null;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  async function mostrar(consulta) {
    vacio.hidden = true;
    if (!consulta.trim()) { resultados.innerHTML = ''; return; }
    if (!indice) {
      resultados.innerHTML = '<p role="status">Buscando…</p>';
      try { indice = await (await fetch(`${BASE}/buscador.json`)).json(); }
      catch { resultados.innerHTML = `<div class="aviso aviso-danger"><p>No se pudo cargar el buscador. Revisa tu conexión y vuelve a intentar, o usa el <a href="${BASE}/ayuda/">centro de ayuda</a>.</p></div>`; return; }
    }
    const r = buscar(indice, consulta);
    if (!r.length) { resultados.innerHTML = '<p class="sr-only">Sin resultados.</p>'; vacio.hidden = false; return; }
    resultados.innerHTML = `<h2 class="resultados-t">${r.length === 1 ? '1 respuesta' : `${r.length} respuestas`} para «${esc(consulta)}»</h2><ol class="lista-resultados">${r.map(({ e }, i) => `
      <li class="resultado${i === 0 ? ' resultado-mejor' : ''}">
        ${i === 0 ? '<p class="rotulo">La mejor respuesta</p>' : ''}
        <h3><a href="${esc(BASE + e.url)}">${esc(e.seccion && e.seccion !== e.titulo ? `${e.titulo} › ${e.seccion}` : e.titulo)}</a></h3>
        <p>${esc(e.extracto)}${e.extracto.length >= 220 ? '…' : ''}</p>
        <p class="resultado-fuente">Fuente: ${esc(e.tipo)} · <a href="${esc(BASE + e.url)}">${esc(e.titulo)}</a></p>
      </li>`).join('')}</ol>`;
  }
  mostrar(q);
  input.form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    history.replaceState(null, '', `?q=${encodeURIComponent(input.value)}`);
    mostrar(input.value);
  });
}

// Filtro de tutoriales por rol.
const filtro = document.querySelector('[data-filtro]');
if (filtro) {
  filtro.hidden = false;
  const estado = document.querySelector('.filtro-estado');
  filtro.addEventListener('change', (ev) => {
    const rol = ev.target.value;
    let n = 0;
    document.querySelectorAll('.rejilla-tutos > li').forEach((li) => {
      const ok = !rol || li.dataset.roles.split(' ').some((r) => r === rol || r === 'todos');
      li.hidden = !ok;
      if (ok) n += 1;
    });
    document.querySelectorAll('.rejilla-tutos').forEach((ul) => { ul.closest('section').hidden = ![...ul.children].some((li) => !li.hidden); });
    estado.textContent = `${n} tutoriales${rol ? ` para ${ev.target.parentElement.textContent.trim().toLowerCase()}` : ''}.`;
  });
}

// Aparición al desplazarse (adaptado de initReveal de la web de proyectos).
const aparecen = document.querySelectorAll('.aparece');
if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
  aparecen.forEach((el) => el.classList.add('visible'));
} else {
  // La clase la pone este archivo: si no carga, nada queda oculto.
  document.documentElement.classList.add('animar');
  const obs = new IntersectionObserver((entradas) => entradas.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
  }), { threshold: 0.12 });
  aparecen.forEach((el) => obs.observe(el));
}
