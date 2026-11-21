# Portal de Gestor JAL

Sitio público de presentación, documentación, tutoriales y ayuda del Gestor JAL. Es un sitio **estático e independiente**: no comparte código, base de datos ni sesión con el aplicativo; solo enlaza a él (`appUrl` en `portal.config.json`).

## Uso

```sh
npm ci
npm run build    # genera dist/
npm test         # pruebas sobre dist/
npm run verify   # las dos cosas
```

Para verlo en local: `cd dist && python3 -m http.server 8765`.

## Estructura

| Ruta | Qué es |
|---|---|
| `content/` | Páginas en Markdown con metadatos (la carpeta define la sección) |
| `funcionalidades.json` | Catálogo de funcionalidades con su estado real |
| `portal.config.json` | Nombre, entidad, dirección del aplicativo y texto de soporte |
| `build.mjs` | Generador: Markdown → HTML, índice de búsqueda, validaciones |
| `lib/` | Lector de metadatos y buscador (el mismo código corre en Node y en el navegador) |
| `static/` | CSS, JS, iconos, capturas (`img/capturas/`) y cabeceras `_headers` |
| `scripts/preparar_capturas.py` | Convierte las capturas de prueba del rediseño a WebP |
| `test/` | Pruebas con `node:test` |

La guía para agregar contenido, las validaciones y la publicación está en `content/documentacion/tecnica/portal.md` (página «Mantener este portal»).

## Validaciones de la compilación

Falla si falta `titulo`, `descripcion`, `actualizado` o `estado`; si un enlace interno, ancla, captura o relacionado no existe; o si encuentra algo que parece dato sensible (correos reales salvo `@ejemplo.test`, números de 8 a 10 dígitos, tokens, claves, direcciones de servicios internos). Avisa de páginas con más de 180 días sin revisar.

## Publicación

**Dentro de la app, en Cloudflare Pages:** `https://gestor-jal.pages.dev/portal/`. No es un proyecto aparte: `npm run build` del frontend corre `frontend/scripts/portal.mjs` después de Vite, que compila el portal con `PORTAL_BASE=/portal` y lo copia en `frontend/dist/portal/`. Así se publica solo con cada cambio en `main`, igual que la app, también con el repositorio privado.

Las cabeceras de `static/_headers` se pasan al `_headers` de la app con el prefijo `/portal` (la CSP y el `noindex` de la app no se aplican al portal). El service worker de la app no atiende las páginas de `/portal`. La app enlaza al portal desde el inicio de sesión y desde Ayuda.

`.github/workflows/portal.yml` compila y prueba el portal en cada pull request. Mientras dura la migración también lo sigue publicando en GitHub Pages (`https://sandroide6.github.io/gestor-jal-hibrido/`, con `PORTAL_BASE=/gestor-jal-hibrido`). Cuando el portal de Cloudflare esté verificado, se quita esa publicación y se apaga GitHub Pages (*Settings → Pages → Unpublish site*) antes de pasar el repositorio a privado.

## Inventario de material audiovisual

| Material | Clasificación | Uso en el portal |
|---|---|---|
| Capturas `rediseno-v2` (29-10-2026, datos de prueba) | Listo | Publicadas como WebP |
| Captura de Copias de seguridad previa a la PR #31 | Necesita actualizarse | No publicada |
| 12 videos de `tutoriales/` (interfaz anterior, sin voz ni subtítulos) | Referencia histórica; necesitan regrabarse | No publicados; cada tutorial trae el guion y las capturas necesarias |
| Imágenes de `frontend/public/ayuda/` | Interfaz anterior; reutilizable con ajustes | No publicadas |
| Pantallazos de septiembre de 2026 en Drive | Referencia histórica | No publicados |
| Versión de escritorio previa | Referencia histórica | Mencionada en Versiones |

Cuando un video esté grabado con la interfaz actual: copiarlo a `static/video/`, poner en la página `video: disponible`, `video_archivo` y `video_subtitulos` (WebVTT).
