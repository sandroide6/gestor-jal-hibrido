# Manual de instalación de un nodo

**Para:** el responsable técnico (RT) que abre un nodo nuevo, en Medellín o en otro municipio. **Requisitos de quien lo usa:** saber usar Git, una terminal y los paneles web de Cloudflare, Render, Supabase y GitHub. **No necesita** al desarrollador original.

El paso a paso técnico de cada servicio ya está escrito y probado; este manual da el **orden** y lo que cambia al ser un nodo institucional.

| Paso | Qué hacer | Detalle en |
|---|---|---|
| 0 | Confirmar que el software tiene licencia publicada y que existe autorización del responsable del tratamiento para el nodo | [Plan maestro](../01_PLAN_MAESTRO_DE_DISTRIBUCION.md), D-02 y D-03 |
| 1 | Crear las cuentas institucionales del nodo (correo institucional, 2FA, **dos administradores**, **sin tarjeta**): GitHub (organización), Cloudflare, Render (workspace solo para el nodo), Supabase (organización; máximo 2 proyectos activos por Owner), Google Cloud (OAuth) y cron-job.org | [Infraestructura gratuita](../05_INFRAESTRUCTURA_GRATUITA.md) |
| 2 | Obtener el código de la versión estable (última etiqueta `vX.Y.Z`) en el repositorio de la organización del operador | [Versiones](../09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md) §4 |
| 3 | Generar claves propias del nodo: `node deploy/generar-claves.js`. **Nunca** reutilizar claves de otro nodo | [Instalación y despliegue](../../06_DESPLIEGUE/INSTALACION_Y_DESPLIEGUE.md) §2 |
| 4 | Supabase: crear el proyecto (región más cercana disponible), copiar la cadena del *session pooler* como `DATABASE_URL`, `DB_SSL=true`, certificado como `DB_SSL_CA`; crear el bucket `documentos-temporales` | Ídem §3 y [Respaldo](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md) |
| 5 | Render: crear el servicio desde `render.yaml` y cargar los secretos marcados `sync: false`. Fijar `ADMIN_INITIAL_PASSWORD` solo para el primer arranque | Ídem §3–4 |
| 6 | Cloudflare Pages: proyecto con raíz `frontend/`; cambiar `BACKEND_URL` en `frontend/wrangler.toml` por la dirección del Render del nodo; `PROXY_SHARED_SECRET` igual en Pages y en Render | [Cloudflare Pages](../../06_DESPLIEGUE/CLOUDFLARE_PAGES.md) |
| 7 | GitHub Actions del nodo: secretos `SUPABASE_DB_URL`, `BACKUP_PASSPHRASE` (guardada también fuera de GitHub), `ALERT_WEBHOOK_URL`, `RENDER_DEPLOY_HOOK`; variable `DB_SIZE_ALERT_MB=250`; lanzar «Respaldo diario» a mano y comprobar que sale verde | [Respaldo](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md) |
| 8 | cron-job.org: despertador a las 6:00 y 6:30 a. m. | [Runbook](../../07_OPERACION/RUNBOOK_INCIDENTES.md) §5 |
| 9 | Google: cliente OAuth del nodo para Drive y, si se usa, para el ingreso con Google, con la pantalla de consentimiento a nombre de la entidad | [Ingreso con Google](../../06_DESPLIEGUE/INGRESO_CON_GOOGLE.md) |
| 10 | Verificar: `https://<nodo>.pages.dev/v1/health` en `ok` con la versión; el acceso directo a Render responde 403; inicio de sesión del administrador inicial; cambio obligatorio de contraseña | [Lista de verificación](../formatos/LISTA_DE_VERIFICACION_PREVIA_A_PRODUCCION.md) |
| 11 | Ensayo de restauración del primer respaldo en una base vacía | `deploy/backup/restaurar.sh` |
| 12 | Registrar el nodo: nombre, cuentas (sin contraseñas), responsables, fecha y versión, en el acta de entrega del nodo | [Acta de entrega](../formatos/ACTA_DE_ENTREGA.md) |

Después, cada JAL se incorpora con el [protocolo](../07_PROTOCOLO_DE_INCORPORACION.md) y el [manual de configuración](MANUAL_DE_CONFIGURACION.md).

**Instalación autogestionada en un servidor propio (Modelo D):** el backend es una imagen Docker (`deploy/render/Dockerfile.backend`) con LibreOffice; necesita PostgreSQL 14 o superior y HTTPS delante. El frontend es un sitio estático (`frontend/dist`) más un proxy de `/v1`. Esta modalidad no se ha probado fuera de Render y Cloudflare [Pendiente].
