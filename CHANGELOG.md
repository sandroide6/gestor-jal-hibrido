# Changelog

Todos los cambios notables de este proyecto se documentan aquí.
Formato basado en [Keep a Changelog](https://keepachangelog.com/es/1.0.0/).

---

## [Sin publicar] — Cierre y expediente de entrega oficial (30-11-2026)

### Agregado
- `docs/ENTREGA-OFICIAL/`: expediente de entrega en 15 carpetas (informe ejecutivo, auditoría técnica, jurídico, datos personales, gestión documental, infraestructura, pruebas y evidencias, manuales, capacitación, material audiovisual, distribución, costos, actas y formatos, mantenimiento y cierre), con `INFORME_FINAL_DE_CIERRE.md` y `PENDIENTES_ACCION_HUMANA.md`
- Se integran los documentos de las PR 64 (traspaso de cuentas), 59 (paquete de entrega) y 58 (plan de distribución)
- Evidencias del 30-11-2026: backend 618/618, frontend 165/165, portal 15/15, lanzador 21/21, flujo completo en navegador 10/10 y capturas actuales de las 14 pantallas

### Corregido
- Política de privacidad en pantalla: ya no llama «firma digital» a la imagen escaneada, cita el Decreto 1074 de 2015, informa del alojamiento en proveedores fuera de Colombia y no afirma una base legal que aún no definió el responsable del tratamiento (retomado de la PR 47)
- El navegador borra al iniciar las copias locales de documentos que ya están en el servidor y no deja duplicado el registro con id local (retomado de la PR 47)

## [Sin publicar] — Instalador de Windows completo

### Agregado
- El instalador de Windows trae el botón **Trasladar la JAL** (se unieron las ramas del instalador y del traslado)
- **Copias cifradas en la memoria USB**: el centro de control pide una clave (mínimo 12 caracteres) y deja un solo archivo `.gjalcopia` cifrado con AES-256-GCM (mismo contenedor que el paquete de traslado). Se comprueba al escribir y al recuperar; clave equivocada o archivo dañado no tocan nada. Las carpetas sin cifrar de versiones anteriores se siguen pudiendo recuperar
- **Copia obligatoria al actualizar**: si cambió la versión, el lanzador hace una copia antes de migrar aunque la última sea reciente; si no puede, no enciende
- **Bloqueo de versiones más nuevas**: no abre una base con migraciones que el programa no conoce ni recupera una copia de una versión más nueva
- Portal: sección «¿Sin internet en la sede?» en el inicio con el botón **Descargar para Windows** (Releases del repositorio público `gestor-jal-descargas`) y la guía «Gestor JAL en un computador con Windows» (aviso de Windows, huella SHA-256, copias, actualizar)
- Flujo `.github/workflows/instalador-windows.yml`: pruebas del lanzador en los PR y armado del `.exe` a mano

### Corregido
- Al instalar encima se borran las carpetas viejas del programa (no los datos ni LibreOffice): no quedan archivos de la versión anterior
- En Linux, apagar una base que no llegó a encender ya no se queda esperando para siempre (límite de 15 s y `pg_ctl`)
- `LICENCIAS-DE-TERCEROS.txt` decía que LibreOffice no se incluía; ahora explica que el asistente lo instala desde el instalador oficial y su licencia MPL 2.0

## [Sin publicar] — Versión local para Windows

### Agregado
- Versión local completa en `deploy/windows-local/` (desarrollada por Santiago Andrés Echeverri):
  - Centro de control en `http://127.0.0.1:3010` (solo en el propio equipo, con clave de sesión): estado, copia a pedido, copia verificada a memoria USB o disco externo, recuperar una copia con vuelta atrás automática, apagar
  - Copias de seguridad con manifiesto SHA-256, copia al encender y nocturna, se guardan las últimas 7
  - LibreOffice dentro del instalador: usa el instalador oficial que esté junto al .exe (kit USB) o lo descarga, verifica la firma de The Document Foundation y lo extrae sin administrador
  - Instalador con diseño propio (imágenes con los colores y letras del Gestor) y autoría en la bienvenida, en las propiedades del .exe y en «Aplicaciones instaladas»
  - Se abre sin ventana negra; un segundo doble clic mientras enciende espera y abre el navegador; la primera vez muestra la clave inicial
  - 14 pruebas del lanzador (`npm run prueba`) y prueba de extremo a extremo de copias y recuperación
- `deploy/windows-local/`: prototipo de instalador para Windows (NSIS, por usuario, sin administrador) con Node y PostgreSQL 17 portátiles. Un lanzador crea la base y las claves propias de la instalación, aplica migraciones, enciende el servidor, abre el navegador, hace un respaldo diario en frío y se recupera de un apagado brusco. Informe en `deploy/windows-local/INFORME_DEL_PROTOTIPO.md`

### Cambiado
- Con `GESTOR_MODO_LOCAL=true` (solo la versión local) no se mandan `upgrade-insecure-requests` ni HSTS: en la red de la sede se entra por http. En la nube no cambia nada
- LibreOffice recibe su carpeta temporal como `file:///C:/…` en Windows; en Linux, igual que antes

## [Sin publicar] — Botón «Trasladar la JAL»

### Agregado
- **Administración › Trasladar la JAL**: pasa la JAL completa de un Gestor a otro (nube → computador, computador → nube, nube → nube) con un paquete `.gjal` cifrado con una clave que elige el administrador (AES-256-GCM por registros, clave derivada con scrypt). Lleva usuarios con su contraseña y firma, tipos y plantillas, documentos con su PDF y Word (también los que están en Drive o en el depósito temporal, comprobados por huella), consecutivos del radicado, configuración y auditoría. No lleva tokens de Drive, el secreto de dos pasos ni variables del servidor
- Al descargar el paquete el Gestor de origen queda en **solo lectura** (423 `JAL_TRASLADADA` en cualquier cambio, radicado bloqueado con `FOR SHARE` sobre la JAL; el cierre espera al documento en curso) y todos ven un aviso. Se puede **reabrir** con motivo, queda en la auditoría
- Carga en una sola transacción con **ensayo** previo que no cambia nada. Solo reemplaza datos si no se pierde ninguno: destino sin documentos, o cerrado por un traslado y con todos sus radicados en el paquete (volver al entorno anterior)
- `backend/scripts/trasladar.js` para paquetes de más de 100 MB (límite de Cloudflare) o ensayos entre bases
- Rutas `GET /v1/traslado/estado`, `GET /v1/traslado/resumen`, `POST /v1/traslado/exportar`, `POST /v1/traslado/importar[?ensayo=1]`, `POST /v1/traslado/reabrir`
- Manual actualizado: `docs/07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md`

## [Sin publicar] — Tráiler en el portal

### Agregado
- Sección «Míralo funcionando» en el inicio del portal con el tráiler de 45 s: reproductor nativo sin autoplay, `preload="none"` y portada WebP de 37 KB; el video (copia web de 2,3 MB) se sirve desde el mismo sitio, sin servicios externos ni cambios en la CSP

## [Sin publicar] — Ingreso con Google

### Agregado
- Botón «Continuar con Google» en la pantalla de ingreso (Google Identity Services), opcional y apagado mientras no se configure `GOOGLE_LOGIN_CLIENT_ID`. El servidor verifica el comprobante con `google-auth-library` y solo deja entrar a cuentas **activas que ya existen** con ese correo; nunca crea usuarios. Mismas reglas y sesión que con contraseña (bloqueo, 2FA, cambio de contraseña inicial, política de datos, cookies `HttpOnly`) y auditoría con `method: google`. Rutas `GET /v1/auth/google/config` y `POST /v1/auth/google`. Guía: `docs/06_DESPLIEGUE/INGRESO_CON_GOOGLE.md`
- CSP abierta solo para `https://accounts.google.com/gsi/` y `Cross-Origin-Opener-Policy: same-origin-allow-popups` en el backend

### Corregido
- Tras la verificación en dos pasos, quien no había aceptado la política de datos iba directo al Inicio; ahora pasa primero por esa pantalla

## [Sin publicar] — Configuración institucional

### Agregado
- Datos de contacto de la JAL en «Configuración» (`jals.config.institucion`): nombre corto, ciudad, dirección, teléfono, correo institucional y sitio web, disponibles en las plantillas como `{jal_*}`
- El administrador asigna el cargo de cada usuario (sale bajo la firma)
- `backend/scripts/configurar-jal.js`: configura datos de la JAL, tipos y usuarios desde un JSON privado, con revisión previa, respaldo, transacción única y contraseñas temporales en archivo privado. Ejemplo en `backend/config-jal/ejemplo.json`
- `VITE_JAL_CIUDAD` para los documentos preparados sin conexión
- Documentación en `docs/14_CONFIGURACION_INSTITUCIONAL/` (configuración y pendientes)

- Radicado según el Acuerdo AGN 001 de 2024 (art. 4.2.3 a 4.2.7): **anulación** con motivo en lugar de borrado (`POST /v1/documents/:id/anular`, migración 34, reversible), **libro de radicación** anual en Excel con el control del consecutivo (`GET /v1/reports/libro-radicacion`, en «Reportes») y variable `{fecha_hora_radicado}` para las plantillas. El reporte de documentos trae ahora el radicado y su estado

### Cambiado
- Un documento emitido ya no se elimina: `DELETE /v1/documents/:id` responde 410 y pide usar «Anular»
- El radicado sale impreso («Radicado No. …») en las 5 plantillas oficiales
- Radicado replicable en cualquier comuna: único por JAL (migración 33, cierra MJ-02), dos JAL de una misma base no pueden usar el mismo código, y el año y la fecha de expedición se toman en hora de Colombia (`JAL_ZONA_HORARIA`). Guía: `docs/14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md`
- Plantillas de Certificado de Residencia y Certificado Labor Social reemplazadas por la versión vigente de la JAL (convertidas a plantilla sin datos personales). La labor social ya no pide dirección ni lugar del servicio (migración 32, reversible)

### Corregido
- Citación a Sesión: el bloque del destinatario mostraba el cargo de quien firma; ahora usa el campo nuevo «Cargo del citado» (migración 31, reversible). El marcador `XXXXX@XXXXXX` del correo institucional ahora es `{jal_correo}`
- La ciudad «Medellín» ya no está fija en el código de los documentos sin plantilla (sigue siendo el valor por defecto)

## [Sin publicar] — Simplificación

### Eliminado
- Asistente de chat (Ollama) y Tailscale: la ruta `/v1/chat`, el botón del chat, Tailscale y su proxy SOCKS en la imagen de Render (dependencia `socks`) y las variables `TS_*`, `PROXY_TARGET_HOST`, `OLLAMA_*` y `VITE_CHAT_ENABLED`. Desde el 17-11 estaban apagados en producción
- Modalidad Windows local: `gestor.py`, `scripts/*.py`, los `.bat` de la raíz, `ecosystem.config.js` (PM2), `deploy/permisos-windows.ps1`, la conversión a PDF con Word (`wordConverter.js`, `word_server.ps1`) y el botón «Abrir carpeta» (`POST /v1/backup/drive/open-folder`). El PDF se genera siempre con LibreOffice. El agente de respaldo (`scripts/agente_respaldo_local.js` y `scripts/windows/`) se conserva
- Staging (`deploy/staging/`, su job de CI y `STAGING.md`; nunca se creó en Render) y Docker Compose con nginx (`deploy/docker-compose.yml`, `nginx.conf`, `Dockerfile.backend/frontend`, `.env.example`, `ACTUALIZACION.md`; nunca se probó)
- Copias zip en el disco del servidor (sección «Copias en el equipo del servidor», `GET /v1/backup/drive/local-files`, `BACKUPS_LOCAL_PATH`; en Render el disco se borra en cada despliegue) y la copia automática programada a Drive (`PUT /v1/backup/drive/config`, `checkAutoBackups`; dependía de que Render estuviera despierto a la hora). Queda «Hacer una copia ahora» (guarda las 10 más recientes en Drive), la copia de cada documento y el respaldo diario cifrado
- `frontend/vercel.json` (Vercel retirado), `scripts/generate-icons.js` (duplicado), `backend/test_documentos.js` y `usersService.reactivateUser`
- Código sin uso: dos hooks y seis funciones del frontend, dos métricas Prometheus que nunca cambiaban, la cabecera `ngrok-skip-browser-warning`

## [2.1.0-rc.1] — 2026-11-17 · Auditoría integral y versión candidata de cierre

Informe completo y estado del proyecto en [`docs/13_CIERRE/`](docs/13_CIERRE/). Sin migraciones nuevas.

### Seguridad
- El aplicativo publicado envía `Content-Security-Policy` (`frontend/public/_headers`); `vite preview` aplica la misma política y la prueba E2E falla si algo la viola
- El chat ya no envía al modelo los nombres de los beneficiarios de los documentos y corta la espera a los 60 s (`OLLAMA_TIMEOUT_MS`)
- `SECURITY.md` con la forma de reportar vulnerabilidades en privado

### Cambiado
- El asistente de chat queda oculto salvo que se compile con `VITE_CHAT_ENABLED=true`: depende de Ollama en un equipo externo y casi nunca estaba disponible
- El aplicativo pide no ser indexado (`X-Robots-Tag: noindex`); lo público es el portal
- Versión 2.1.0 en todos los `package.json`; `/health` muestra la versión real (antes siempre `0.1.0`)

### Agregado
- Portal: vista previa al compartir (Open Graph y Twitter), dirección canónica y `sitemap.txt` con direcciones completas

### Corregido
- Accesibilidad: el bloque de variables de Google en Copias de seguridad se puede recorrer con el teclado en celular
- 2 avisos de lint en pruebas del backend

### Documentación
- README reescrito según la arquitectura real (Cloudflare Pages, Render, Supabase, Drive)
- Documentos de cierre: `AUDIT_REPORT`, `PRODUCTION_READINESS`, `SECURITY_REPORT`, `LEGAL_AND_LICENSING`, `MAINTENANCE_GUIDE`, `DELIVERY_CHECKLIST`, `TEST_REPORT`, `PROJECT_STATUS`
- Arquitectura, instalación y transferencia actualizadas de Vercel a Cloudflare Pages

## [Sin publicar] — 2026-11-05 · Correcciones de la auditoría de producción

Detalle, comandos y evidencias antes/después de cada punto en `auditoria/CORRECCIONES_2026-11.md` (carpeta de entrega del proyecto).

### Corregido
- **Radicados duplicados por la sincronización sin conexión (P0-2):** cada documento lleva un `client_local_id` generado en el navegador; crear dos veces con el mismo id devuelve el documento existente (también si dos peticiones llegan a la vez). La cola sin conexión ahora pasa por el mismo `createDocument` que el modo en línea. Migración `20260101000027`
- La revocación de sesiones comparaba milisegundos con segundos: un token emitido en el mismo segundo de un cambio de contraseña quedaba revocado (`utils/tokenRevocation.js`)
- El respaldo automático a Drive ya no se queda «en curso» para siempre si el proceso muere a mitad (caduca a las 2 h)
- Tras el cambio obligatorio de contraseña, la página vuelve a cargar sus datos en vez de quedarse con los errores de las peticiones bloqueadas (encontrado por la prueba E2E)

### Seguridad
- CORS: los orígenes de túneles (ngrok, Cloudflare, Tailscale) ya no se aceptan por defecto (`ALLOW_TUNNEL_ORIGINS`); las peticiones del mismo origen se aceptan sin lista
- Cookies de sesión con `SameSite=Lax` por defecto (`COOKIE_SAMESITE`)
- **Contraseña inicial obligatoria de cambiar:** los usuarios con la contraseña de ejemplo o recién creados por el administrador deben cambiarla antes de usar la API (403 `PASSWORD_CHANGE_REQUIRED`). El seeder se niega a correr en producción sin `ADMIN_INITIAL_PASSWORD`. Migración `20260101000028`
- Cambiar el rol o el correo de un usuario cierra sus sesiones; no se puede quitar el último administrador activo
- TLS verificado hacia la base con `DB_SSL_CA` o `DB_SSL_VERIFY`
- Las respuestas de error 4xx ya no incluyen la traza fuera de producción
- Con la base caída, `authenticate` ya no confía en el token (dejaba pasar a usuarios desactivados, sesiones revocadas y contraseñas pendientes de cambio): responde 503 `DB_UNAVAILABLE`
- Dependabot mensual para backend, frontend y GitHub Actions
- joi 17.13.9 y multer 2.x. Quedan 5 avisos moderados solo de desarrollo (sequelize-cli → js-beautify), aceptados y documentados

### Agregado
- **Respaldo diario cifrado y verificado** de Supabase (`deploy/backup/`, workflow «Respaldo diario»): pg_dump cifrado, restauración de prueba con comparación de filas, alerta de tamaño de la base y aviso si falla
- Avisos por webhook (`ALERT_WEBHOOK_URL`: ntfy.sh, Slack o Discord) para errores 5xx, base caída y caídas del proceso, sin datos personales
- Monitor externo cada 10 minutos (workflow «Monitor y keepalive») que avisa tras 3 fallos seguidos
- `/health/live` (sin base) para el health check de Render
- Migraciones automáticas al arrancar en Render (`RUN_MIGRATIONS`)
- CI: ensayo de respaldo y restauración con PostgreSQL 17, prueba de humo de la imagen Docker de Render (incluido un PDF generado por LibreOffice) y prueba E2E en Chromium del flujo principal (`e2e/flujo-principal.mjs`)
- [Runbook de incidentes](docs/07_OPERACION/RUNBOOK_INCIDENTES.md)

### Cambiado
- Base caída → 503 `DB_UNAVAILABLE` con `Retry-After` en lugar de 500
- Conversiones DOCX→PDF en cola (`LIBREOFFICE_MAX_CONCURRENCY`, 1 por defecto) para no agotar la RAM de Render
- Límite de peticiones por usuario autenticado (`RATE_LIMIT_PER_MIN`, 300) en vez de por IP: una oficina detrás de una sola IP ya no se bloquea entera
- Errores no controlados (`unhandledRejection`, `uncaughtException`) se registran, avisan y reinician el proceso con código 1
- Service worker: precarga de 2,1 MB a 1,6 MB (reportes y alfabetos no latinos se cargan al usarlos)

## [Sin publicar] — 2026-10-29

### Cambiado
- **Rediseño integral del frontend** «El archivo vivo de la comunidad»: nuevo sistema visual, navegación con barra inferior en celular, Crear documento por pasos, Buscar con filtros a un clic, diálogos accesibles en lugar de `confirm()`, movimiento con `prefers-reduced-motion` y WCAG 2.2 AA verificado con axe-core. Detalle en [`docs/design/CHANGELOG.md`](docs/design/CHANGELOG.md). Sin cambios en backend, rutas ni pruebas.

## [Sin publicar] — 2026-10-27

### Seguridad
- Backend sin vulnerabilidades en producción (`npm audit --omit=dev`): `xmldom` del módulo de imágenes reemplazado por `@xmldom/xmldom` 0.8 vía `overrides` y `uuid` 11 (también para sequelize y exceljs)
- Frontend: React Router 7 (`react-router-dom@7.18`), sin vulnerabilidades en producción

### Corregido
- Los backups (descarga del admin y Drive) incluyen las plantillas subidas desde el panel, que solo están en la BD. El armado de tipos y plantillas queda en un único `addDocTypesToZip`

### Agregado
- **Buscar a la persona por cédula**: al escribir un número ya atendido en la JAL, el formulario ofrece «Usar sus datos» y llena nombre, tipo y lugar de expedición del documento (solo campos vacíos). `GET /v1/documents/person?cedula=`, limitado a la JAL del usuario, solo datos de identidad y con registro en auditoría (`document.person_lookup`)

### Cambiado
- Las fechas del formulario salen en formato largo en el documento («26 de octubre de 2026»), también en la generación sin conexión. En la BD se siguen guardando como AAAA-MM-DD
- `trust proxy` configurable con `TRUST_PROXY_HOPS` (por defecto 1) y el log de peticiones en producción incluye la IP del cliente, para verificar el límite de intentos de login detrás de Vercel → Render

## [Sin publicar] — 2026-10-26

### Seguridad
- `authenticate` solo acepta access tokens: el token temporal `2fa_pending` y el refresh token ya no sirven como sesión (permitían operar sin el segundo factor)
- Backups locales aislados por JAL (nombre `backup_jal_<jal_id>_...`): un admin ya no puede listar ni descargar los de otra JAL
- `GET /metrics` responde 404 en producción salvo `Authorization: Bearer $METRICS_TOKEN`
- Los 5xx en producción ya no devuelven el mensaje interno del error
- Dependencias vulnerables actualizadas dentro de su rango semver (proxy-addr, body-parser, qs, joi, @xmldom/xmldom, nanoid, react-router…)

### Agregado
- **Pantalla de Inicio por tareas** (`/inicio`, destino tras iniciar sesión para todos los roles): un botón por tipo de documento, aviso si falta registrar la firma, acceso a revisión para edil/administrador y **Mis documentos recientes** con descarga PDF/Word (la auxiliar no tenía forma de volver a encontrar lo que creó; usa `GET /documents/my`, que ya existía)
- **Revisión antes de emitir**: resumen de los datos con «Sí, crear el documento» / «Corregir datos» antes de asignar el radicado
- Workflow de CI (`.github/workflows/ci.yml`): lint, migraciones, tests y build
- `ADMIN_INITIAL_PASSWORD` para el seeder del administrador

### Cambiado
- Generador: un clic en el tipo abre el formulario (sin «Continuar»), la fecha de expedición se precarga con hoy, la selección de edil pasa al formulario, foco al primer campo con error, mensajes que dicen qué pasó y que los datos siguen ahí, y al terminar se indica dónde quedó guardado
- Legibilidad: botones y campos de 44 px y texto de 16 px, etiquetas de menú comprensibles («Crear documento», «Buscar documentos», «Copias de seguridad»), barra lateral sin textos cortados
- La subida de firma en Mi perfil se puede usar con teclado

### Corregido
- **El Certificado de Residencia salía con «La ciudadana undefined, identificada con undefined»**: la plantilla usa `{Nombre}` y `{tipodeidentificacion}` y el tipo sembrado no los pedía. Ahora las etiquetas se emparejan sin distinguir mayúsculas ni tildes, y si una plantilla pide un dato que ningún campo llena, el documento no se emite (422) y el mensaje dice qué campo agregar
- Icono roto de «Generar documento» en el menú
- El aviso al administrador de «variables en la plantilla sin campo definido» nunca salía: buscaba `{{variable}}` y las plantillas usan `{variable}`. Ahora detecta las reales y empareja igual que al generar (sin distinguir mayúsculas ni tildes)
- La retención de backups en Drive podía borrar permanentemente la carpeta "Documentos generados" (ahora solo cuenta los zips de backup)
- `PUT /v1/backup/drive/config` valida sus campos; un `retention_count` negativo borraba todos los backups
- `POST /v1/backup/drive/open-folder` responde 501 fuera de Windows en vez de tumbar el proceso
- Backups y exportación incluyen los archivos desde la copia en BD cuando no están en disco (Render)
- 14 suites de tests del backend no cargaban por falta de `DATABASE_URL`; lockfiles desincronizados hacían fallar `npm ci`
- Lint de backend y frontend sin errores

### Rendimiento
- Exportación Excel de documentos sin cargar las columnas BYTEA (300 documentos: ~700 ms → ~25 ms)

---

## [2.0.0] — 2026-05-14

### Agregado
- **API v2 con prefijo `/v1/`** — todas las rutas REST bajo `/api/v1/`
- **Autenticación JWT RS256** — claves asimétricas en producción, fallback HS256 en desarrollo
- **Refresh token rotation** — nuevo refresh token emitido en cada renovación de sesión
- **Rate limiting específico** — `/auth/login` 10 req/15 min; `/auth/refresh` 30 req/15 min; `/2fa/validate` 5 req/5 min
- **Error codes estructurados** — campo `code` en todas las respuestas de error (`AUTH_INVALID_CREDENTIALS`, `FORBIDDEN`, etc.)
- **Paginación** en `GET /v1/users` y `GET /v1/documents` — parámetros `page`/`limit`, respuesta `{ data, total, page, pages }`
- **Swagger/OpenAPI 3.0** — anotaciones en rutas `auth`, `users`, `documents`, `docTypes`; UI disponible en `/docs`
- **Sistema de toasts** — `toastStore` (Zustand) + `ToastContainer`; eliminados `useState` de success/error en páginas
- **Skeletons de carga** — componentes `SkeletonCard`, `SkeletonTable`, `SkeletonText` en todas las vistas con estado loading
- **`formatDateTime` / `formatDateLong`** — nuevas utilidades de formato de fecha en `utils/format.js`
- **Tests de integración de rutas** — `authRoutes.test.js` (PT-11) y `docTypesRoutes.test.js` (PT-12)
- **Tests de hooks frontend** — `useAsync` (PT-13), `RoleGuard` (PT-14), `useDocTypes/useUsers/useAdminStats` (PT-15)
- **CI/CD con GitHub Actions** — pipeline `.github/workflows/ci.yml` con PostgreSQL de servicio, migraciones y cobertura
- **`ecosystem.config.js`** — arranque reproducible con PM2 para producción y desarrollo
- **`src/app.js`** separado de `src/index.js` — Express app configurable sin arrancar servidor (necesario para tests)
- **`utils/request.js`** — helper `getIp` centralizado (eliminada duplicación en 9 controladores)

### Cambiado
- **`GET /v1/users`** — ahora requiere rol `administrador` (seguridad corregida)
- **`errorHandler`** usa `logger.error` para 5xx y `logger.warn` para 4xx
- **`useUsers` hook** extrae automáticamente `.data` del shape paginado; acepta `params` opcionales
- **`api.js` cliente** soporta parámetro `params` (query string) en todas las peticiones GET
- **`JalConfigPage`, `ReportsPage`, `UsersPage`** migrados de `useState` error/success a toasts

### Seguridad
- Tokens expirados y revocados devuelven `code: AUTH_TOKEN_EXPIRED` / `AUTH_TOKEN_REVOKED`
- Credenciales incorrectas devuelven `code: AUTH_INVALID_CREDENTIALS` (misma respuesta para usuario no encontrado y contraseña incorrecta — evita enumeración de usuarios)
- `GET /v1/users` protegido con `authorize('administrador')`

---

## [1.x.x] — Historia previa

Sistema inicial con rutas sin versión, autenticación básica y generación de documentos DOCX.
