# Informe de seguridad — Gestor JAL 2.1.0

**Fecha:** 17-11-2026 · Alcance: código del repositorio, configuración de despliegue y, en solo lectura, la instalación de producción. No se hicieron pruebas intrusivas contra producción. Complementa [`09_SEGURIDAD_Y_PRIVACIDAD/REVISION_DE_SEGURIDAD.md`](../09_SEGURIDAD_Y_PRIVACIDAD/REVISION_DE_SEGURIDAD.md) (octubre) y las correcciones del 5 y 6 de noviembre.

## 1. Controles verificados

| Control | Cómo está hecho | Verificado con |
|---|---|---|
| Autenticación | Contraseñas con bcrypt; JWT RS256 en producción en cookies `httpOnly`, `Secure`, `SameSite=Lax`; renovación con refresh token | Pruebas `authService`, `authCookies`; E2E |
| Contraseña inicial | Obligatorio cambiarla antes de usar la API (403 `PASSWORD_CHANGE_REQUIRED`); el seeder se niega a correr en producción sin `ADMIN_INITIAL_PASSWORD` | E2E pasos 2–4 y 9; producción: 0 pendientes |
| Bloqueo por intentos | 10 fallos bloquean la cuenta 15 min, sin que un tercero pueda bloquear a otro de forma indefinida | Pruebas `authService` |
| Verificación en dos pasos | TOTP opcional por usuario | Pruebas unitarias; **nadie la usa en producción** |
| CSRF | Token doble (cookie + cabecera) en toda petición que cambia datos | `securityHardening.test.js` |
| Autorización | Roles administrador, edil y auxiliar en cada ruta (`authorize`), datos filtrados por JAL | Pruebas de rutas; aislamiento entre JAL probado en octubre |
| Sesiones | Revocación al cambiar contraseña, rol o correo, y al desactivar; no se puede quitar el último administrador | Pruebas de integración |
| CORS | Solo `ALLOWED_ORIGINS` o mismo origen; túneles públicos apagados; dirección vieja de Vercel bloqueada (403) | `cors.test.js`, `blockedHosts` |
| Base de datos caída | `authenticate` falla cerrado (503), no confía en el token | Prueba de integración |
| Entradas | Validación con Joi en cada ruta y `sanitize`; consultas parametrizadas por Sequelize; plantillas `.docx` validadas | Pruebas de rutas |
| Cabeceras del API | helmet con CSP estricta, HSTS, sin `x-powered-by` | `app.js` |
| Cabeceras de la app | `nosniff`, `X-Frame-Options DENY`, `Referrer-Policy`, `Permissions-Policy` y, **desde 2.1.0, CSP** y `noindex` | `frontend/public/_headers`; E2E con la CSP activa |
| Límite de peticiones | 300/min por usuario autenticado; propio para login, renovación, TOTP y consulta por cédula | Pruebas; ver A-02 |
| Datos personales en el registro | Los avisos por webhook y Sentry van sin cédulas ni correos; la consulta por cédula queda en auditoría | `alertService`, `errorTracking` |
| Conexión a la base | TLS verificado con la CA de Supabase | Log de arranque de Render |
| API pública de Supabase | RLS activado sin políticas: la API REST de Supabase no lee ninguna tabla; solo el backend accede | Asesor de Supabase (solo avisos INFO esperados) |
| Secretos | Ninguno en el repositorio ni en el historial; `.env` ignorados; variables `sync: false` en `render.yaml` | Búsqueda en todo `git log -p` |
| Métricas | `/metrics` responde 404 en producción salvo token | `app.js` |

## 2. OWASP Top 10 (2021)

| Riesgo | Situación |
|---|---|
| A01 Control de acceso roto | Controlado (roles, JAL, revocación). Sin hallazgos nuevos |
| A02 Fallas criptográficas | Controlado. Pendiente bajo: el secreto TOTP se guarda sin cifrar (B-06) |
| A03 Inyección | Controlado (ORM parametrizado, Joi). El chat limita longitud y número de mensajes; su contexto ya no lleva nombres de ciudadanos |
| A04 Diseño inseguro | Aceptable. El chat dependía de un equipo personal unido por Tailscale (M-03, retirado el 17-11) |
| A05 Configuración insegura | A-02 (`TRUST_PROXY_HOPS=4`) aplicado el 17-11; CSP de la app corregida |
| A06 Componentes vulnerables | `npm audit --omit=dev`: backend 5 moderadas en la cadena de `sequelize-cli` (sin entradas externas), frontend 0. Las PR de Dependabot pendientes las atiende otro trabajo |
| A07 Fallas de identificación | Controlado; **A-03**: nadie usa la verificación en dos pasos |
| A08 Integridad de software y datos | CI en cada PR, huella SHA-256 de cada archivo emitido, lockfiles. Las acciones de GitHub se usan por versión mayor, no por hash |
| A09 Registro y monitoreo | Logs estructurados con id de petición, auditoría en la base; **A-07**: sin canal de avisos inmediato |
| A10 SSRF | El backend solo llama a destinos fijados por configuración (Drive, Supabase, Ollama) |

## 3. Riesgos abiertos

| # | Riesgo | Prioridad | Qué hacer | Quién |
|---|---|---|---|---|
| A-02 | El límite de intentos de inicio de sesión se reparte entre todos (IP interna) | Alto | En Render: `TRUST_PROXY_HOPS=4`. Luego revisar en el log «Diagnóstico de proxy» que `req_ip` ya no empiece por `10.` | **Aplicado el 17-11** |
| A-03 | Sin verificación en dos pasos | Alto | Mi perfil › Verificación en dos pasos, empezando por el administrador | Albert |
| M-03 | Tailscale en producción unido a una red personal | Medio | `TS_AUTHKEY` y `OLLAMA_URL` vaciados en Render; el contenedor arranca sin Tailscale | **Aplicado el 17-11** |
| A-07 | Fallas sin aviso inmediato | Alto (aceptado) | Cuando quieras: tema de ntfy.sh en `ALERT_WEBHOOK_URL` (Render y GitHub) | Albert |
| B-06 | Secreto TOTP sin cifrar; política aceptada solo en la interfaz | Bajo | Cifrar con `ENCRYPTION_KEY`; exigir la aceptación en el backend | Próximo desarrollo |
| — | Reportes privados de vulnerabilidades | Bajo | Activar *Settings › Code security › Private vulnerability reporting* para que funcione `SECURITY.md` | Albert |

## 4. Recomendación sobre `TRUST_PROXY_HOPS`

El proxy de Cloudflare Pages **sobrescribe** `X-Forwarded-For` con la IP real del visitante, y Render añade 3 saltos propios, por eso llegan 4 direcciones. Con `TRUST_PROXY_HOPS=4`, `req.ip` es la del visitante. Quien llame directo a `gestor-jal-backend.onrender.com` podría inventar una IP para saltarse el límite por IP, pero sigue frenado por el bloqueo por cuenta (10 intentos). Hoy, en cambio, cualquier persona puede dejar sin inicio de sesión a los demás. Por eso el cambio mejora la situación.
