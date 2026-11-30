# Manual de instalación de una JAL

**Para:** el responsable técnico (RT) que instala el Gestor JAL para una JAL nueva, en Medellín o en otro municipio. **Modelo:** cada JAL tiene **su propia instalación y sus propias cuentas** ([modelo](../04_MODELO_DE_DISTRIBUCION.md)). **Requisitos de quien lo usa:** saber usar Git, una terminal y los paneles web de Cloudflare, Render, Supabase y GitHub. **No necesita** al desarrollador original.

El paso a paso técnico de cada servicio ya está escrito y probado; este manual da el **orden** y lo que cambia al instalar con las cuentas de una JAL.

| Paso | Qué hacer | Detalle en |
|---|---|---|
| 0 | Confirmar que el software tiene licencia publicada y que existe autorización del responsable del tratamiento para la JAL | [Plan maestro](../01_PLAN_MAESTRO_DE_DISTRIBUCION.md), D-02 y D-03 |
| 1 | **La JAL** abre sus cuentas con **el correo de la JAL** (no el de un edil), 2FA, **dos administradores de la JAL** y **sin tarjeta**: GitHub (organización), Cloudflare, Render (workspace solo para el Gestor), Supabase (organización; la JAL es Owner), Google Cloud (OAuth) y cron-job.org. **Cuentas distintas de las de cualquier otra JAL**: Supabase permite 2 proyectos gratuitos activos por persona Owner o Administrador | [Infraestructura gratuita](../05_INFRAESTRUCTURA_GRATUITA.md) §3 |
| 2 | La JAL invita a la coordinación como miembro en GitHub, Render y Cloudflare, y en Supabase como **Developer** (para no gastar el cupo de proyectos de la coordinación). El RT trabaja desde ese acceso, sin pedir contraseñas | [Modelo](../04_MODELO_DE_DISTRIBUCION.md) §4 |
| 3 | Copia del código: en la organización de GitHub de la JAL, una copia del repositorio oficial en la última etiqueta estable `vX.Y.Z`, con su rama `estable` | [Versiones](../09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md) §4 |
| 4 | Generar claves propias de la instalación: `node deploy/generar-claves.js`. **Nunca** reutilizar claves de otra JAL | [Instalación y despliegue](../../06_DESPLIEGUE/INSTALACION_Y_DESPLIEGUE.md) §2 |
| 5 | Supabase: crear el proyecto (región más cercana disponible), copiar la cadena del *session pooler* como `DATABASE_URL`, `DB_SSL=true`, certificado como `DB_SSL_CA`; crear el bucket `documentos-temporales` | Ídem §3 y [Respaldo](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md) |
| 6 | Render: crear el servicio desde `render.yaml` de la copia de la JAL (rama `estable`) y cargar los secretos marcados `sync: false`. Fijar `ADMIN_INITIAL_PASSWORD` solo para el primer arranque; el seeder inicial crea la JAL | Ídem §3–4 |
| 7 | Cloudflare Pages: proyecto con raíz `frontend/` desde la rama `estable`; `VITE_JAL_NOMBRE` y `VITE_JAL_CIUDAD` con los datos de la JAL; `BACKEND_URL` con la dirección del Render de la JAL (hoy se cambia en `frontend/wrangler.toml`; con M-12, como variable); `PROXY_SHARED_SECRET` igual en Pages y en Render | [Cloudflare Pages](../../06_DESPLIEGUE/CLOUDFLARE_PAGES.md) |
| 8 | GitHub Actions de la copia de la JAL: secretos `SUPABASE_DB_URL`, `BACKUP_PASSPHRASE` (guardada también fuera de GitHub), `ALERT_WEBHOOK_URL`, `RENDER_DEPLOY_HOOK`; variables `DB_SIZE_ALERT_MB=250` y `FRONTEND_URL`; lanzar «Respaldo diario» a mano y comprobar que sale verde. El despertador y el respaldo además evitan que Supabase se pause por inactividad | [Respaldo](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md) |
| 9 | cron-job.org: despertador a las 6:00 y 6:30 a. m. | [Runbook](../../07_OPERACION/RUNBOOK_INCIDENTES.md) §5 |
| 10 | Google: cliente OAuth de la JAL para Drive y, si se usa, para el ingreso con Google, con la pantalla de consentimiento a nombre de la JAL | [Ingreso con Google](../../06_DESPLIEGUE/INGRESO_CON_GOOGLE.md) |
| 11 | Verificar: `https://<jal>.pages.dev/v1/health` en `ok`; commit desplegado en Render igual al de la etiqueta (la salud ya no muestra la versión, PR #56); el acceso directo a Render responde 403; inicio de sesión del administrador inicial; cambio obligatorio de contraseña | [Lista de verificación](../formatos/LISTA_DE_VERIFICACION_PREVIA_A_PRODUCCION.md) |
| 12 | Ensayo de restauración del primer respaldo en una base vacía | `deploy/backup/restaurar.sh` |
| 13 | Registrar la instalación: JAL, dirección, cuentas (sin contraseñas), responsables, fecha y versión, en el acta de entrega y en la lista de estado de la coordinación (M-13) | [Acta de entrega](../formatos/ACTA_DE_ENTREGA.md) |

Después, la JAL se configura con el [protocolo](../07_PROTOCOLO_DE_INCORPORACION.md) y el [manual de configuración](MANUAL_DE_CONFIGURACION.md).

**Instalación autogestionada en un servidor propio (Modelo D):** el backend es una imagen Docker (`deploy/render/Dockerfile.backend`) con LibreOffice; necesita PostgreSQL 14 o superior y HTTPS delante. El frontend es un sitio estático (`frontend/dist`) más un proxy de `/v1`. Esta modalidad no se ha probado fuera de Render y Cloudflare [Pendiente].
