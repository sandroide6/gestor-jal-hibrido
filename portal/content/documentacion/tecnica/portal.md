---
titulo: Mantener este portal
descripcion: Cómo se agrega o corrige contenido, cómo se publica el portal y cómo se conecta con el aplicativo.
orden: 9
roles: [administrador]
actualizado: 2026-11-16
estado: implementado
fuente: portal/README.md, portal/build.mjs, portal/portal.config.json
relacionados:
  - /documentacion/tecnica/arquitectura/
  - /documentacion/tecnica/instalacion-y-despliegue/
preguntas:
  - cómo edito el portal
  - cómo agrego un tutorial
  - cómo se publica el portal
  - dirección del portal
  - dominio del portal
---

## Cómo se agrega contenido

Cada página es un archivo Markdown en `portal/content/`. La carpeta define la sección: `tutoriales/`, `ayuda/`, `documentacion/usuarios/`, `documentacion/administracion/` o `documentacion/tecnica/`.

Cada archivo empieza con sus metadatos:

```yaml
---
titulo: Crear un documento
descripcion: Una frase que explica para qué sirve.
roles: [auxiliar, edil]
actualizado: 2026-11-16
estado: verificado
fuente: frontend/src/pages/GeneratorPage.jsx
relacionados:
  - /ayuda/no-puedo-crear-un-documento/
preguntas:
  - cómo hago un certificado
---
```

`estado` es uno de `verificado`, `implementado`, `configuracion` o `pendiente`. `preguntas` alimenta el buscador. Para una captura se usa `![texto](captura:nombre "pie")` y para enlazar al aplicativo `[texto](app:)`.

## Compilar y revisar

```sh
cd portal
npm ci
npm run verify
```

La compilación falla si falta un metadato obligatorio, si un enlace interno está roto o si encuentra algo que parece un dato sensible (correos reales, números de identificación, claves, direcciones de servidores). Avisa cuando una página lleva más de seis meses sin revisarse.

## Publicación

El portal se publica en **GitHub Pages** con el flujo `.github/workflows/portal.yml`: cada cambio en `portal/` que llega a `main` se compila, se prueba y se publica solo. La dirección es `https://sandroide6.github.io/gestor-jal-hibrido/`. Las pull requests solo compilan y prueban.

Para publicar en una subcarpeta, la compilación usa la variable `PORTAL_BASE` (en GitHub Pages, `/gestor-jal-hibrido`). Sin ella, el sitio queda listo para la raíz de un dominio.

Alternativa sin costo: un proyecto de Cloudflare Pages separado del aplicativo, con raíz `portal`, compilación `npm ci && npm run build` y salida `dist`. Un dominio propio (por ejemplo, `ayuda.` y `app.` como subdominios de un mismo dominio) es opcional, tiene costo anual y requiere una decisión de la JAL.

## Conexión con el aplicativo

El portal solo **enlaza** al aplicativo. La dirección está en `portal/portal.config.json` (`appUrl`). No hay inicio de sesión en el portal ni se comparten cookies: cambiar la dirección del aplicativo es cambiar ese valor y volver a compilar.
