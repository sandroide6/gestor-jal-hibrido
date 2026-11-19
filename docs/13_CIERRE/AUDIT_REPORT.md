# Informe de auditoría integral — Gestor JAL 2.1.0

**Fecha:** 17 de noviembre de 2026 · **Base revisada:** `main` en `6509256` (PR #38) más los cambios de la versión candidata 2.1.0 · **Punto de restauración previo:** commit `6509256` de `main` (etiqueta prevista `pre-cierre-2026-11-17`).

Este informe continúa las auditorías anteriores y no las repite: la de octubre ([`docs/AUDITORIA_2026-10.md`](../AUDITORIA_2026-10.md) y [`00_LEEME/ESTADO_REAL_DEL_PROYECTO.md`](../00_LEEME/ESTADO_REAL_DEL_PROYECTO.md)) y la de producción del 5 de noviembre con sus correcciones (copias en la carpeta de entrega del proyecto: `auditoria/AUDITORIA_PRODUCCION_2026-11-05.md` y `auditoria/CORRECCIONES_2026-11.md`). Todo lo que aquí se afirma se volvió a comprobar hoy, salvo donde se dice lo contrario.

## 1. Cómo se hizo

| Qué | Cómo | Evidencia |
|---|---|---|
| Repositorio e historial | Lectura del código, 93 commits, 38 PR, documentación y auditorías previas | — |
| Pruebas | Lint, pruebas unitarias e integración con PostgreSQL 16, build, E2E en Chromium, accesibilidad con axe-core en 30 pantallas, respaldo y restauración, portal | [TEST_REPORT.md](TEST_REPORT.md) |
| Producción | Solo lectura: navegador integrado del equipo del desarrollador (app y portal), registros y despliegues de Render, conteos y asesores de Supabase, ejecuciones de GitHub Actions. No se inició sesión ni se modificó nada | [`evidencias/2026-11-17/produccion-solo-lectura.txt`](../11_CALIDAD/evidencias/2026-11-17/produccion-solo-lectura.txt) |
| Seguridad | Revisión OWASP Top 10 2021 y ASVS nivel 1 aplicables, búsqueda de secretos en todo el historial de Git, `npm audit`, cabeceras | [SECURITY_REPORT.md](SECURITY_REPORT.md) |
| Legal | Normas colombianas y andinas desde fuentes oficiales; sin decidir nada | [LEGAL_AND_LICENSING.md](LEGAL_AND_LICENSING.md) |

Límites: no se probó con lectores de pantalla ni con personas de la JAL, no se ejecutó carga contra Render (el plan gratuito es compartido y es producción), no se construyó la imagen Docker localmente (la CI la construye y prueba en cada PR) y no se leyeron los contratos.

## 2. Hallazgos

Prioridad: **Crítico** impide usar o entregar con seguridad · **Alto** debe resolverse pronto · **Medio** conviene resolver · **Bajo** mejora · **Opcional** solo si se necesita.

| # | Prioridad | Hallazgo | Evidencia | Estado |
|---|---|---|---|---|
| C-01 | **Crítico (institucional)** | El sistema trata datos de ciudadanos (nombre, cédula, dirección) sin un responsable del tratamiento designado ni autorización o aviso documentados (Ley 1581 de 2012). La política que aceptan los usuarios internos no cubre a los ciudadanos | `docs/09_SEGURIDAD_Y_PRIVACIDAD/PROTECCION_DE_DATOS.md`; DJ-05 y DJ-06 | **Pendiente de la JAL y el Distrito**. No es corregible con código |
| A-01 | Alto | El respaldo diario automático de la base **nunca ha corrido por horario**: solo hay 3 ejecuciones manuales del 16-11 (1 fallida, 2 correctas). GitHub omitió los horarios; la PR #36 (hoy) los movió a 02:47 y 13:13 de Colombia | GitHub Actions, «Respaldo diario» | **No verificado.** Primer horario: hoy 13:13 (Colombia) |
| A-02 | Alto | El límite de 10 intentos de inicio de sesión cuenta por una IP **interna** de Render, no por la del usuario: `TRUST_PROXY_HOPS=1` con 4 saltos reales. Unos pocos errores de cualquiera bloquean el inicio de sesión de otros durante 15 min | Log «Diagnóstico de proxy»: `saltos_x_forwarded_for=4`, `req_ip=10.193.253.55`; todos los logins de la semana con IP 10.x | **Aplicado el 17-11** con autorización: `TRUST_PROXY_HOPS=4` en Render |
| A-03 | Alto | Ningún usuario tiene activada la verificación en dos pasos, tampoco el administrador | Supabase: 0 de 3 | Paso de Albert |
| A-04 | Alto | Repositorio **público** con aviso «todos los derechos reservados». Cualquiera puede leer y copiar el código, las plantillas (con escudos y teléfonos de la JAL) y la documentación interna. Contradice el objetivo de proteger la obra | GitHub: `visibility: public` | **Decisión de Albert** (ver legal) |
| A-05 | Alto | Titularidad de los derechos patrimoniales sin resolver: desarrollo dentro del contrato PS 2779 sin conocer su cláusula de propiedad intelectual | DJ-01 a DJ-04 | Decisión jurídica |
| A-06 | Alto | Todas las cuentas (GitHub, Render, Supabase, Cloudflare, Google) son personales; si el desarrollador no está, nadie más puede operar | Guía de transferencia | Decisión institucional |
| A-07 | Alto | Sin canal de avisos de fallas (`ALERT_WEBHOOK_URL` vacío, decisión de Albert del 17-11). El monitor de GitHub, programado cada 10 min, corrió 7 veces en 12 días | GitHub Actions | Aceptado por Albert; riesgo residual |
| M-01 | Medio | El aplicativo publicado no enviaba `Content-Security-Policy`: un XSS no tendría freno | Cabeceras de `gestor-jal.pages.dev` | **Corregido**: CSP en `frontend/public/_headers`, aplicada también en la E2E |
| M-02 | Medio | El chat enviaba al modelo (Ollama en un equipo personal) los nombres de los beneficiarios de los últimos documentos; la petición no tenía tiempo límite; el botón se mostraba a todos aunque el chat solo responde si ese equipo está encendido. Sin uso registrado en los logs de Render | `routes/chat.js`; logs de Render desde el 20-10 | **Corregido**: sin nombres, límite de 60 s, botón oculto salvo `VITE_CHAT_ENABLED=true` |
| M-03 | Medio | Tailscale corre dentro del contenedor de producción y lo une a una red personal (`TS_AUTHKEY`), solo para el chat | Logs de Render | **Aplicado el 17-11** con autorización: `TS_AUTHKEY` y `OLLAMA_URL` vaciados en Render; el chat queda apagado |
| M-04 | Medio | README y arquitectura describían Vercel, ngrok y el chat como el modo principal | README, `ARQUITECTURA_GENERAL.md`, `INSTALACION_Y_DESPLIEGUE.md` | **Corregido** |
| M-05 | Medio | `/health` siempre decía versión `0.1.0`; no había etiquetas ni releases; versiones distintas en cada `package.json` | `routes/health.js`; `git tag` vacío | **Corregido**: 2.1.0 en todo y versión real en `/health`. Etiquetas: por crear (ver PROJECT_STATUS) |
| M-06 | Medio | Render gratuito: 750 h/mes compartidas con otros 2 servicios de la misma cuenta (SportPyramid, lama-backend), arranque en frío y 1 a 2 min de `502` durante cada despliegue | Render | Aceptado (sin costo). Ver [PRODUCTION_READINESS.md](PRODUCTION_READINESS.md) |
| M-07 | Medio | Copia de documentos en el equipo de la JAL pendiente (agente sin credencial). Hoy cada documento nuevo tiene 2 copias (Drive y temporal) | Supabase: `local pendiente 2` | Pendiente a propósito (Albert) |
| M-08 | Medio | El portal no tenía vista previa al compartir (Open Graph), dirección canónica ni un sitemap válido | Portal en vivo | **Corregido** |
| M-09 | Medio | 24 ramas además de `main` (13 ya fusionadas, 6 de trabajos con cambios sin fusionar, 7 de Dependabot); la descripción del repositorio está vacía y su sitio apunta a la dirección vieja de Vercel | GitHub | **Necesita autorización** (borrar ramas, editar la ficha) |
| B-01 | Bajo | 2 avisos de lint en pruebas del backend | `npm run lint` | **Corregido** |
| B-02 | Bajo | Bloque desplazable sin foco de teclado en Copias de seguridad (celular) | axe-core, `scrollable-region-focusable` | **Corregido** |
| B-03 | Bajo | El aplicativo podía aparecer en buscadores | Sin `noindex` | **Corregido** (`X-Robots-Tag: noindex`; lo público es el portal) |
| B-04 | Bajo | Bloque `docs` de 1 MB y precarga del service worker de 1,6 MB (meta 1 MB) | Build | Aceptado: solo para el modo sin conexión |
| B-05 | Bajo | 5 avisos moderados en la cadena de `sequelize-cli` (herramienta de migraciones) | `npm audit --omit=dev` | Aceptado; sin uso de entradas externas |
| B-06 | Bajo | El secreto de la verificación en dos pasos se guarda sin cifrar (P-18) y la aceptación de la política solo se exige en la interfaz (P-19) | `twoFAController.js`, `authController.js` | Pendiente, bajo impacto |
| B-07 | Bajo | Plantillas con números de celular institucionales en un repositorio público | `backend/plantillas/` | Ligado a A-04 |
| O-01 | Opcional | Sentry y staging preparados pero sin crear | `docs/06_DESPLIEGUE/STAGING.md` | Opcional |
| O-02 | Opcional | Otras JAL: el radicado choca si dos JAL usan el mismo código (MJ-02) | `ESTRATEGIA_MULTIJAL.md` | Solo si se replica |

No se encontraron secretos en el historial de Git (búsqueda de claves privadas, tokens de GitHub, Google, Tailscale, ngrok, JWT y cadenas de conexión con contraseña: solo marcadores `XXXX`).

## 3. Calificación por área (0 a 100)

Criterio: se parte de 100 y se descuenta por cada hallazgo abierto según su prioridad (crítico 25, alto 10, medio 5, bajo 2) y por lo que no se pudo verificar. Las cifras son un resumen; lo que decide es la lista de hallazgos.

| Área | Nota | Por qué |
|---|---|---|
| A. Arquitectura | **82** | Capas claras (rutas → controladores → servicios → modelos), cola persistente de copias, migraciones reversibles. Resta: tres modalidades de despliegue que mantener, chat y Tailscale dentro del backend, archivos en la base para documentos anteriores |
| B. Calidad del código | **85** | 0 errores y 0 avisos de lint, 522 + 136 pruebas, 77 % de cobertura de líneas en backend. Resta: módulo de imágenes sin mantenimiento, scripts Python sin pruebas |
| C. Funcionalidades | **84** | Flujo principal verificado de punta a punta con PDF real. Resta: chat dependiente de un equipo personal, modo sin conexión no probado en un navegador real sin red, alta de otras JAL solo por SQL |
| D. Seguridad | **76** | Cookies httpOnly + CSRF, RS256, revocación de sesiones, aislamiento por JAL, CSP nueva. A-02 y M-03 aplicados el 17-11. Resta: A-03, B-06 |
| E. Información y almacenamiento | **70** | 3 destinos con huella, restauración probada. Resta: C-01, A-01 sin verificar, retención documental sin definir, copia local pendiente |
| F. Diseño, UX y UI | **88** | Sistema visual institucional coherente, 0 violaciones WCAG 2.2 AA automáticas en 30 pantallas. Resta: sin prueba con usuarios reales ni lectores de pantalla |
| G. Portal | **86** | 54 páginas, sin enlaces rotos, coherente con la app. Resta: tutoriales en video sin voz ni subtítulos |
| H. Rendimiento | **74** | Página de inicio de sesión en ~80 ms desde Pages, API en 3 ms con la base despierta. Resta: arranque en frío de Render, 0,1 CPU, precarga de 1,6 MB, carga no medida en Render |
| I. Infraestructura y despliegue | **66** | Despliegue automático con migraciones y vuelta atrás de Render, CI de 6 trabajos. Resta: A-01, A-06, A-07, M-06, cron de GitHub poco fiable |
| J. Repositorio | **72** | Commits convencionales, CHANGELOG, plantillas de configuración, Dependabot, ahora SECURITY.md. Resta: sin etiquetas todavía, A-04, M-09, sin LICENSE definitiva |
| K. Documentación | **84** | Completa y con evidencias; ahora consolidada y al día. Resta: volumen alto, varios documentos con fecha de octubre |
| L. Legal y PI | **40** | El análisis existe, pero nada está resuelto: titularidad, licencia, datos personales, repositorio público, escudos en plantillas |
| M. Entrega institucional | **62** | Inventario, manuales, videos y evidencias listos. Resta: acta, cuentas institucionales, capacitación con evidencia, decisiones legales |
| N. Mantenimiento y sostenibilidad | **70** | Guía única de mantenimiento, Dependabot, runbook. Resta: dependencia de una persona y de cuentas personales; GitHub desactiva los cron tras 60 días sin actividad |

## 4. Resumen

**Qué estaba mal:** C-01, A-01 a A-07, M-01 a M-09 y B-01 a B-07 (tabla de la sección 2).

**Qué se corrigió en esta versión (2.1.0):** M-01, M-02, M-04, M-05, M-08, B-01, B-02, B-03. Detalle en el [CHANGELOG](../../CHANGELOG.md).

**Qué se conservó:** todo lo demás. La arquitectura, el sistema visual, la lógica de radicados, el sistema de copias y la seguridad de sesiones están bien construidos y se comprobaron funcionando; no había motivo para cambiarlos.

**Qué se optimizó:** la página publicada ya no muestra un asistente que casi nunca responde; el chat ya no hace esperas indefinidas; el portal se ve bien al compartirlo.

**Qué queda pendiente, qué necesita autorización, qué no pudo verificarse y qué riesgos permanecen:** [PROJECT_STATUS.md](PROJECT_STATUS.md) y [PRODUCTION_READINESS.md](PRODUCTION_READINESS.md).
