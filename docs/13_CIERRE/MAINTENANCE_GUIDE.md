# Guía de mantenimiento — Gestor JAL

Para quien mantenga el sistema, incluido el autor al volver después de meses. Es el punto de entrada; el detalle vive en los documentos enlazados.

## 1. Mapa rápido

| Pieza | Dónde está | Cuenta | Cómo se publica |
|---|---|---|---|
| Código | GitHub `sandroide6/gestor-jal-hibrido`, rama `main` | GitHub personal | — |
| Frontend | Cloudflare Pages, proyecto `gestor-jal` → https://gestor-jal.pages.dev | Cloudflare personal | Solo, al fusionar en `main` |
| Backend | Render, servicio `gestor-jal-backend` (Docker, plan free, Oregon) | Render personal | Solo, al fusionar en `main` (migraciones al arrancar) |
| Base de datos y depósito temporal | Supabase, proyecto `gestor-jal` (us-west-2) | Supabase personal | Migraciones desde Render |
| Documentos definitivos | Google Drive de la JAL (conectado desde la app) | Google | — |
| Ingreso con Google (opcional) | Google Cloud › Google Auth Platform, cliente «Gestor JAL - ingreso»; variable `GOOGLE_LOGIN_CLIENT_ID` en Render | Google de la JAL | Al cambiar la variable, Render reinicia solo. Guía: [Ingreso con Google](../06_DESPLIEGUE/INGRESO_CON_GOOGLE.md) |
| Portal | Dentro del frontend en Cloudflare Pages → https://gestor-jal.pages.dev/portal/ (`frontend/scripts/portal.mjs`) | Cloudflare personal | Junto con el frontend, al fusionar en `main` (el workflow «Portal» solo compila y prueba) |
| Tareas automáticas | GitHub Actions: CI, Respaldo diario (02:47 y 13:13), Monitor y keepalive, Portal | GitHub | — |

Variables y secretos: los nombres están en [`render.yaml`](../../render.yaml), [`deploy/render/.env.example`](../../deploy/render/.env.example) y [`frontend/.env.example`](../../frontend/.env.example). Los valores **no** están en el repositorio: guárdalos en un gestor de contraseñas, junto con la frase `BACKUP_PASSPHRASE` (sin ella ningún respaldo se puede abrir).

## 2. Rutina

| Cada | Qué revisar | Dónde | Si algo falla |
|---|---|---|---|
| Semana | Que «Respaldo diario» tenga al menos una ejecución verde en los últimos 2 días | GitHub › Actions | Lánzalo a mano (*Run workflow*); si falla, mira el paso rojo |
| Semana | Que la app abra e inicie sesión | https://gestor-jal.pages.dev | [Runbook](../07_OPERACION/RUNBOOK_INCIDENTES.md) |
| Mes | PR de Dependabot: fusionar las que pasen la CI; las que fallen, dejarlas | GitHub › Pull requests | No fusionar nada en rojo |
| Mes | Horas de Render usadas (750 h por cuenta, compartidas con otros servicios tuyos) | Render › Billing | Ver [PRODUCTION_READINESS.md](PRODUCTION_READINESS.md#4-costos-y-límites-de-los-planes-gratuitos) |
| Mes | Tamaño de la base (alerta a 350 MB) y documentos con copia pendiente | Supabase › Database; app › Copias de seguridad | Reconectar Drive si está en «atención» |
| 3 meses | Ensayo de restauración en una base vacía | `deploy/backup/restaurar.sh` | [Respaldo y restauración](../07_OPERACION/RESPALDO_Y_RESTAURACION.md) |
| Año | Renovar el certificado CA de Supabase si cambia; revisar cuentas y accesos | Supabase, Render | — |

**Si pasas más de 60 días sin hacer commits**, GitHub desactiva los workflows programados (respaldo y monitor). Al volver: *Actions*, abre cada workflow desactivado y pulsa *Enable workflow*. Un commit cualquiera también los mantiene vivos.

## 3. Hacer un cambio

1. Rama nueva desde `main`. Commits con el formato convencional (`fix:`, `feat:`, `docs:`; ver `commitlint.config.js`).
2. Pruebas locales (ver [README](../../README.md#pruebas)). Para la base de pruebas: `createdb gestor_jal_test`, migrar y sembrar.
3. Abrir PR. La CI corre 6 trabajos; no fusionar en rojo.
4. Fusionar. Render y Cloudflare publican solos en 2 a 5 minutos; hay 1 a 2 minutos de «servidor despertando» durante el despliegue del backend.
5. Comprobar `https://gestor-jal.pages.dev/v1/health` (debe decir `"status":"ok"` y la versión nueva).
6. Subir la versión en `backend/package.json`, `frontend/package.json` y `package.json`, anotar en `CHANGELOG.md` y crear la etiqueta `vX.Y.Z`.

Migraciones: siempre reversibles (`down`), nunca editar una ya aplicada. Se aplican solas al arrancar en Render; si una falla, Render mantiene la versión anterior.

## 4. Volver atrás

| Problema | Acción |
|---|---|
| La versión nueva del backend falla | Render › *Deploys* › la anterior › *Rollback* |
| La versión nueva del frontend falla | Cloudflare › Pages › gestor-jal › *Deployments* › la anterior › *Rollback to this deployment* |
| Hay que deshacer código | `git revert <commit>` en una rama y PR (no reescribir `main`) |
| Datos dañados | Restaurar el último respaldo en una base **nueva**, comprobar y luego cambiar `DATABASE_URL` en Render |

## 5. Problemas frecuentes

| Síntoma | Causa probable | Solución |
|---|---|---|
| «El servidor se está despertando» más de 2 minutos | Render sin horas o caído | Render › Events/Logs; ver horas del mes |
| «La base de datos no responde» | Supabase pausado | Supabase › *Restore project* |
| No deja iniciar sesión a nadie durante 15 min | Límite por IP compartido (A-02) | Esperar 15 min; comprobar en Render que `TRUST_PROXY_HOPS` siga en 4 |
| Documentos «en atención» en Copias de seguridad | Drive desconectado o sin cuota | Reconectar Drive desde la app |
| Respaldo diario en rojo | Secreto `SUPABASE_DB_URL` o `BACKUP_PASSPHRASE` cambiado | GitHub › Settings › Secrets |
| No aparece «Continuar con Google» o la ventana dice `origin_mismatch` | Variable vacía, o la dirección de la app no está en los orígenes autorizados del cliente | [Ingreso con Google, sección 6](../06_DESPLIEGUE/INGRESO_CON_GOOGLE.md#6-problemas-frecuentes) |
| La app no muestra un cambio publicado | Service worker con la versión anterior | Recargar dos veces o cerrar y abrir la pestaña |

Más casos: [Runbook de incidentes](../07_OPERACION/RUNBOOK_INCIDENTES.md).

## 6. Sostenibilidad y riesgos de largo plazo

| Riesgo | Situación | Mitigación |
|---|---|---|
| Dependencia del desarrollador | Todo el conocimiento y las cuentas están en una persona | Esta guía; transferir cuentas ([transferencia técnica](../12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md)) |
| Obsolescencia | Node 20+, React 18, Express 4 y Sequelize 6 tienen soporte por varios años; ESLint 8 ya no tiene soporte (solo afecta al desarrollo) | Dependabot mensual; subir de versión mayor solo con la CI en verde |
| `docxtemplater-image-module-free` sin mantenimiento | Funciona y está cubierto por pruebas | Si un día falla, reemplazarlo por el módulo de imágenes oficial (de pago) o por inserción manual |
| Cambios en los planes gratuitos | Render, Supabase o GitHub pueden cambiar condiciones | Revisar avisos por correo de esos servicios |
| Cambios en Google Identity Services | Google cambia a veces el botón o el navegador (FedCM, cookies de terceros) | El ingreso con contraseña no depende de Google; si el botón falla, se quita `GOOGLE_LOGIN_CLIENT_ID` y se revisa la guía de Google |
| Cron de GitHub poco fiable | Ejecuta mucho menos de lo programado | Dos horarios de respaldo; revisión semanal (sección 2) |

## 7. Para un desarrollador nuevo

Lee en este orden: [README](../../README.md) → [arquitectura](../03_ARQUITECTURA/ARQUITECTURA_GENERAL.md) → [modelo de datos](../03_ARQUITECTURA/MODELO_DE_DATOS.md) → [decisiones](../03_ARQUITECTURA/DECISIONES_ARQUITECTONICAS.md) → [estado del proyecto](PROJECT_STATUS.md). Con eso puede levantar el entorno, correr las pruebas y entender por qué las cosas son como son. Las reglas de diseño visual están en [`docs/design/`](../design/).
