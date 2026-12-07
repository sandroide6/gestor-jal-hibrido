# Inventario de infraestructura del Gestor JAL

**Fecha de corte:** 30-11-2026 · **Instalación:** JAL de la Comuna 12 La América, Medellín · **Versión del aplicativo:** 2.1.0

Este documento dice **qué servicios usa el Gestor, a nombre de quién están hoy, qué límites tienen y qué pasa si fallan**. No contiene contraseñas, claves, tokens ni correos personales. Los identificadores van abreviados (primeros caracteres y «…»).

Documentos en los que se apoya (no se repiten aquí):

- [Traspaso de cuentas a la JAL](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md) (PR 64): decisión, pasos por servicio, plan de salida y plantilla de cuentas.
- [Guía de transferencia técnica](../../12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md): lista de secretos y sesión de transferencia.
- [Respaldo y restauración](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md), [Runbook de incidentes](../../07_OPERACION/RUNBOOK_INCIDENTES.md), [Traslado y restauración entre entornos](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md).
- Configuración real: [`render.yaml`](../../../render.yaml), [`frontend/wrangler.toml`](../../../frontend/wrangler.toml), [`.github/workflows/`](../../../.github/workflows/).

Los límites de cada plan gratuito y sus fuentes oficiales están en la [Auditoría de costo cero](../11-Limitaciones-y-Costos/AUDITORIA_COSTO_CERO.md#2-límites-verificados-en-la-documentación-oficial-30-11-2026). Aquí se resumen.

## 1. Cómo se conectan las piezas

```
Persona (navegador o celular)
   │  https://gestor-jal.pages.dev   (app + portal /portal/)
   ▼
Cloudflare Pages ── Functions reenvían /v1 y /health (con clave compartida del proxy)
   ▼
Render: servicio web «gestor-jal-backend» (Docker: Node + LibreOffice), región Oregón
   ├── Supabase: PostgreSQL 17 (todos los datos) + Storage «documentos-temporales» (bandeja temporal)
   ├── Google Drive de la JAL: PDF y DOCX definitivos (permiso drive.file)
   ├── Google: «Continuar con Google» (solo verifica identidad)
   └── Webhook de avisos (opcional) y Sentry (opcional, hoy sin evidencia de uso)
GitHub (repositorio privado): código, pruebas, respaldo diario cifrado, monitor, instalador
cron-job.org: despertador diario que llama al Deploy Hook de Render
GitHub (repositorio público de descargas): instalador de Windows v2.1.0
```

## 2. Estado real consultado el 30-11-2026 (solo lectura)

Se consultaron en vivo, sin cambiar nada, el panel de Render y el de Supabase con las herramientas de lectura disponibles.

| Dato | Valor encontrado | Consecuencia |
|---|---|---|
| Render: servicio | `gestor-jal-backend` (srv-d80q…), plan **free**, región **oregon**, Docker, verificación de salud `/health/live`, despliegue automático al cambiar `main`, **no suspendido** | Coincide con `render.yaml` |
| Render: espacio de trabajo | Uno solo («My Workspace», tea-d44n…), a nombre de un **correo personal** | Titular: cuenta personal |
| Render: otros servicios en el mismo espacio | **Dos servicios gratuitos personales ajenos al Gestor** (otros proyectos del titular, región Ohio) | **Comparten las 750 horas gratuitas del mes con el Gestor.** Hoy no se cumple la condición «espacio exclusivo» de [Gratuidad y sostenibilidad §4](../../17_PAQUETE_DE_ENTREGA/05_GRATUIDAD_Y_SOSTENIBILIDAD.md) |
| Render: despliegues recientes | Uno al día hacia las 6:00 a. m. (Deploy Hook del despertador) y uno por cada fusión a `main`. Cada compilación tarda entre 30 y 65 segundos | Consumo de minutos de compilación bajo (sección 4 de la auditoría) |
| Supabase: organización | «sandroide6's Org» (jhgx…), plan **free** | Titular: cuenta personal |
| Supabase: proyecto del Gestor | `gestor-jal` (miwf…), región **us-west-2**, PostgreSQL 17, **activo** | Coincide con [Despliegue híbrido](../../DESPLIEGUE_HIBRIDO.md) |
| Supabase: otros proyectos en la misma organización | Tres proyectos **pausados**: dos con nombres del Gestor (anteriores, «Gestor Jal» y «Proyecto_Jal») y uno de otro proyecto personal | No se debe dar a la JAL acceso a esa organización completa (ver [Procedimiento de transferencia, fase 3](PROCEDIMIENTO_DE_TRANSFERENCIA.md#fase-3-supabase)). Los dos proyectos viejos del Gestor pueden tener datos de prueba o reales: **revisarlos y borrarlos con constancia** en el plan de salida |

No se consultaron Cloudflare, GitHub ni Google Cloud en vivo (no había herramienta de lectura disponible). Lo que se dice de ellos sale del repositorio y de la documentación del proyecto.

## 3. Inventario por plataforma

Para todas las filas, **titular actual = cuenta personal del desarrollador**, salvo que se indique otra cosa. Ninguna cuenta está todavía a nombre de la JAL. **Administradores actuales:** solo el titular, salvo que se indique otra cosa; no hay evidencia de un segundo administrador en ningún servicio.

### 3.1 Cloudflare Pages (aplicación, portal y proxy)

| Campo | Detalle |
|---|---|
| Función | Sirve la aplicación (PWA) y el portal en `gestor-jal.pages.dev`; sus Functions reenvían `/v1/*` y `/health` al backend con la cabecera del proxy. Archivos: `frontend/functions/`, `frontend/cloudflare/proxy.js`, `frontend/wrangler.toml` |
| Titular | Cuenta personal del desarrollador [Documentado en el proyecto; no consultado en vivo] |
| Depende de | GitHub (compila desde `main`), Render (destino del proxy, `BACKEND_URL`) |
| Dependen de él | Todos los usuarios; el monitor de GitHub (`/v1/health`); el inicio de sesión con Google (origen autorizado) |
| Plan | Gratuito |
| Límites verificados | 500 compilaciones al mes, 1 a la vez, 20 min cada una; 20 000 archivos por sitio; 25 MiB por archivo. Functions: 100 000 peticiones al día (se reinicia a las 7:00 p. m. hora de Colombia), 10 ms de CPU por petición; subidas de hasta 100 MB por el plan del dominio |
| Riesgo de interrupción | Pasar las 100 000 peticiones diarias: error 1027 hasta la medianoche UTC. Compilación fallida: queda la versión anterior publicada |
| Recuperación de cuenta | Correo del titular + segundo factor. Sin ellos, solo el soporte de Cloudflare |
| Copias de seguridad | No guarda datos. El código está en GitHub; cada despliegue anterior queda en *Deployments* |
| Reversión | *Deployments › Rollback* (instantáneo). Ver [Runbook §6](../../07_OPERACION/RUNBOOK_INCIDENTES.md) |

### 3.2 Render (backend)

| Campo | Detalle |
|---|---|
| Función | Ejecuta el servidor Node/Express con LibreOffice (conversión DOCX → PDF) dentro de Docker (`deploy/render/Dockerfile.backend`). Aplica migraciones al arrancar (`RUN_MIGRATIONS=true`). Se mantiene despierto de 6 a. m. a 11 p. m. con `backend/src/services/selfKeepalive.js` |
| Titular | Cuenta personal del desarrollador [Verificado en vivo] |
| Depende de | GitHub (código; despliega en cada cambio de `main`), Supabase (base y Storage), Google (Drive y login), Docker Hub (imagen base `node:24-slim`), repositorios de Debian (LibreOffice) y npm durante la compilación |
| Dependen de él | Toda la aplicación; el respaldo diario **no** (va directo a Supabase) |
| Plan | Free, espacio de trabajo Hobby |
| Límites verificados | 750 horas gratis **por espacio de trabajo** al mes (sin acumulación); se duerme a los 15 minutos sin tráfico y tarda «alrededor de un minuto» en despertar; 512 MB de RAM; disco efímero; puede reiniciarse en cualquier momento; 5 GB de salida y 500 minutos de compilación al mes en Hobby; Hobby **no admite más miembros** |
| Riesgo de interrupción | Horas agotadas (compartidas hoy con dos servicios ajenos): **todos** los servicios gratuitos del espacio se suspenden hasta el mes siguiente. Salida agotada sin método de pago: suspensión hasta el mes siguiente. Minutos agotados: no compila, pero sigue sirviendo. Dormido tras la verificación anti-bots: solo el Deploy Hook lo despierta (guía del despertador `GUIA_DESPERTADOR.md`, en la carpeta compartida del proyecto `vigilante-2026-11-19/`, fuera del repositorio) |
| Recuperación de cuenta | Correo del titular + segundo factor. Sin ellos, soporte de Render |
| Copias de seguridad | No guarda datos persistentes. Las variables de entorno **solo están en el panel**: deben quedar copiadas en el gestor de contraseñas de la JAL (lista en [`render.yaml`](../../../render.yaml)) |
| Reversión | *Events › Rollback* a un despliegue anterior. Si hubo migraciones, ver [Runbook §6](../../07_OPERACION/RUNBOOK_INCIDENTES.md) |

### 3.3 Supabase (base de datos y depósito temporal)

| Campo | Detalle |
|---|---|
| Función | PostgreSQL 17 con **todos los datos de la JAL**: usuarios, documentos emitidos, radicados, auditoría, configuración. Storage: bandeja `documentos-temporales` donde los PDF y DOCX esperan hasta llegar a Drive y al equipo de respaldo |
| Titular | Cuenta personal del desarrollador [Verificado en vivo] |
| Depende de | Nada externo |
| Dependen de él | Render (`DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`); GitHub Actions (`SUPABASE_DB_URL` del respaldo) |
| Plan | Free |
| Límites verificados | 500 MB de base por proyecto; 1 GB de Storage (subida máx. 50 MB); 5 GB de egress + 5 GB en caché; 2 proyectos activos (cuentan los de todas las organizaciones donde la persona es Owner o Admin); pausa por baja actividad en 7 días; **sin copias automáticas**; registros de 1 día; solo soporte de comunidad |
| Riesgo de interrupción | Pausa por inactividad (la evita el tráfico diario y el monitor); al superar cuotas: base en solo lectura, pausa o error 402 hasta el ciclo siguiente |
| Recuperación de cuenta | Correo del titular + segundo factor |
| Copias de seguridad | Las da el proyecto, no Supabase: respaldo diario cifrado en GitHub Actions con restauración de prueba (30 días). Ver [Respaldo y restauración §1](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md#1-respaldo-diario-cifrado-recomendado) |
| Reversión | Restaurar un respaldo con `deploy/backup/restaurar.sh` ([Runbook §4](../../07_OPERACION/RUNBOOK_INCIDENTES.md)). Una transferencia de proyecto **no tiene deshacer** (se vuelve a transferir) |

### 3.4 GitHub (código, automatizaciones y secretos)

| Campo | Detalle |
|---|---|
| Función | Repositorio privado `sandroide6/gestor-jal-hibrido` y sus flujos: `ci` (pruebas en cada PR), `respaldo-diario` (02:47 y 13:13 hora de Colombia), `keepalive` (cada hora de 6 a. m. a 10:59 p. m. y dos veces a las 6 a. m.), `portal` (compila el portal), `instalador-windows` (arma el `.exe` a pedido). Secretos: `SUPABASE_DB_URL`, `BACKUP_PASSPHRASE`, `RENDER_DEPLOY_HOOK`, `ALERT_WEBHOOK_URL`. Variables: `FRONTEND_URL`, `HEALTH_URL`, `DB_SIZE_ALERT_MB` |
| Titular | Cuenta personal del desarrollador [Documentado en el proyecto] |
| Depende de | Supabase (respaldo), Render (Deploy Hook), Cloudflare (URL del monitor) |
| Dependen de él | Render y Cloudflare compilan desde aquí; los respaldos se guardan aquí |
| Plan | GitHub Free, repositorio privado |
| Límites verificados | 12 USD de cómputo incluido al mes, que equivalen a 2 000 minutos de Linux de 2 núcleos (0,006 USD/min); cada trabajo se redondea al minuto; 500 MB de artefactos (compartidos con Packages); 10 GB de caché por repositorio; sin método de pago, al agotarse **se bloquea** |
| Riesgo de interrupción | Minutos o artefactos agotados: se detienen respaldo y monitor. Los cron pueden retrasarse u omitirse (documentado en `keepalive.yml`). En repositorios **públicos**, GitHub desactiva los cron tras 60 días sin actividad; para privados la documentación no lo dice |
| Recuperación de cuenta | Correo del titular + segundo factor + códigos de recuperación |
| Copias de seguridad | Cualquier clon completo del repositorio es una copia. Recomendado: un clon o un `git bundle` mensual guardado por la JAL |
| Reversión | Revertir el cambio con un PR; los secretos no tienen historial: guardarlos en el gestor de contraseñas |

### 3.5 GitHub: repositorio público de descargas

| Campo | Detalle |
|---|---|
| Función | `sandroide6/gestor-jal-descargas` publica en *Releases* el instalador de Windows **v2.1.0** (`GestorJAL-Instalador.exe` y su huella SHA-256). El portal lo enlaza en `portal/portal.config.json` (`releases/latest/download/...`) |
| Titular | Cuenta personal del desarrollador |
| Riesgo | Si la cuenta se cierra o el repositorio se borra, el botón «Descargar para Windows» del portal deja de funcionar. El repositorio no tiene licencia publicada (ver [Plan de distribución](../10-Distribucion/PLAN_DE_DISTRIBUCION_ACTUALIZADO.md#4-licencia-pendiente)) |
| Respaldo | Guardar el `.exe` y su `.sha256` con la JAL (memoria USB o Drive) |
| Reversión | Volver a publicar la versión anterior en *Releases* |

### 3.6 Google Cloud y Google Drive

| Campo | Detalle |
|---|---|
| Función | Proyecto de Google Cloud con dos clientes OAuth: «Continuar con Google» (`GOOGLE_LOGIN_CLIENT_ID`, solo `openid`, correo y perfil) y conexión a Drive (`GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, permiso `drive.file`). Drive guarda los PDF y DOCX definitivos |
| Titular | Cuenta personal del desarrollador [Documentado en PR 64]. **Cuenta de Drive conectada: no verificada** (debe confirmarse en *Configuración › Copias de seguridad*) |
| Plan | Gratuito |
| Límites verificados | 15 GB por cuenta gratuita, compartidos con Gmail y Fotos. `drive.file` es un permiso **no sensible** (no exige verificación de Google). En estado de publicación **«Testing»**, las autorizaciones vencen a los **7 días** y hay máximo 100 usuarios de prueba |
| Riesgo de interrupción | Si la pantalla de consentimiento queda en «Testing», la conexión a Drive se cae cada semana. Si la cuenta de Drive se llena, Drive solo deja descargar y borrar. Si se cambia de proyecto de Google Cloud, la app **deja de ver** los archivos que subió con el proyecto anterior (así funciona `drive.file`) |
| Recuperación de cuenta | Correo y teléfono de recuperación de la cuenta dueña |
| Copias de seguridad | Los documentos están también en el equipo con el [programa de respaldo de Windows](../../07_OPERACION/PROGRAMA_DE_RESPALDO_WINDOWS.md), si está instalado |
| Reversión | Reconectar Drive desde la app; volver a habilitar el cliente anterior en Google Cloud |

### 3.7 Otras dependencias encontradas en el código y los flujos

| Dependencia | Para qué | ¿Obligatoria? | Titular | Riesgo y acción |
|---|---|---|---|---|
| **cron-job.org** | Despertador: llama al Deploy Hook de Render a las 6:00 y 6:30 a. m. | No, pero sin él el servidor puede amanecer dormido y bloqueado | Cuenta personal (creada según la guía del despertador) | Gratis; desactiva un trabajo tras más de 25 fallos seguidos; tiempo máximo 30 s. Pasarlo a la cuenta de la JAL |
| **Webhook de avisos** (`ALERT_WEBHOOK_URL`: ntfy.sh, Slack o Discord) | Avisos de caída, error 5xx, falla de respaldo y tamaño de base | Opcional | Desconocido [no verificado] | Si es un tema de ntfy.sh, quien adivine el nombre lee los avisos: nombre largo y aleatorio; rotar en el traspaso |
| **Monitor externo** (UptimeRobot o Better Stack, sugerido en `keepalive.yml`) | Avisos al minuto | Opcional | Sin evidencia de que exista | Si existe, anotarlo en la plantilla de cuentas |
| **Sentry** (`SENTRY_DSN`, `VITE_SENTRY_DSN`) | Registro de errores | Opcional; inactivo si la variable está vacía | Sin evidencia de uso | Si se activa, usar cuenta de la JAL; revisar que no registre datos personales |
| **LibreOffice** | DOCX → PDF con diseño (Docker en Render; en Windows, instalador oficial de The Document Foundation) | Recomendado | Software libre | Sin él el PDF sale en formato simple |
| **Docker Hub, Debian, npm** | Imágenes y paquetes que se descargan al compilar | Sí, al compilar | Terceros | Si fallan, no hay despliegue nuevo; el servicio en marcha sigue |
| **Tailscale, ngrok, Ollama, PC del receptor local** | Modalidad local antigua y chat IA | No. El chat se retiró el 19-11-2026 | Personal | Decidir si se cierran; revocar sus tokens (PR 64 §3.6) |
| **Vercel** | Frontend anterior | No; dirección bloqueada en el servidor | Personal | Borrar el proyecto viejo |
| **Instalador local de Windows** (`deploy/windows-local/`) | Alternativa sin internet: PostgreSQL portátil, copias cifradas a USB | Alternativa | Se instala en el equipo de la JAL | Ver [LEEME](../../../deploy/windows-local/LEEME.md) |

## 4. Secretos y variables: dónde vive cada uno

La lista completa y el efecto de cambiar cada uno están en la [Guía de transferencia técnica §2](../../12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md#2-secretos-que-se-deben-entregar-o-regenerar) y en [PR 64 §3.6](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md#36-rotación-de-claves-y-tokens-al-terminar-el-traspaso). Falta en esas listas:

| Secreto | Dónde | Nota |
|---|---|---|
| `PROXY_SHARED_SECRET` | Render **y** Cloudflare (mismo valor) | Si no coinciden, todo responde 403 |
| `RENDER_DEPLOY_HOOK` | GitHub **y** cron-job.org | Quien lo tenga puede redesplegar el servicio |
| `DB_SSL_CA` | Render | Certificado público de Supabase; no es secreto pero hace falta |
| `TRASLADO_CLAVE` y clave del paquete `.gjal` | Nunca se guarda en el servidor | La elige el administrador en cada traslado |
| Claves de copias cifradas a USB (instalador local) | Nunca se guarda | Si se pierde, la copia no se recupera |

## 5. Contradicciones detectadas

| Archivo | Qué dice | Qué es correcto | Fuente |
|---|---|---|---|
| [`12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md`](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md) §3.3 paso 2 | «Invitar al correo titular al espacio de trabajo actual… luego pasarle la propiedad» | En el plan Hobby (gratis) **no se pueden agregar miembros**, y Render no ofrece traspaso de servicios entre espacios de trabajo. La vía real es el paso 3 de esa misma sección: **crear el servicio de nuevo** en la cuenta de la JAL con el Blueprint | https://render.com/docs/team-members ; respuesta del personal de Render en https://community.render.com/t/possible-to-transfer-a-service-to-another-team/1776 (consultados el 30-11-2026) |
| `TRASPASO_DE_CUENTAS_A_LA_JAL.md` §3.2 paso 2 (opción alterna) | Invitar al correo titular como Owner de la organización actual | La organización actual tiene otros tres proyectos (uno ajeno al Gestor). La JAL vería proyectos que no son suyos. Solo es aceptable **transferir el proyecto** a una organización de la JAL | Consulta en vivo de Supabase, 30-11-2026 |
| [`15_DISTRIBUCION/05_INFRAESTRUCTURA_GRATUITA.md`](../../15_DISTRIBUCION/05_INFRAESTRUCTURA_GRATUITA.md) §3 y [`07_PROTOCOLO_DE_INCORPORACION.md`](../../15_DISTRIBUCION/07_PROTOCOLO_DE_INCORPORACION.md) etapa 6 | «Coordinación invitada como miembro» en cada cuenta | Vale para GitHub, Supabase y Cloudflare. **En Render Hobby no hay miembros**: la coordinación solo puede ayudar con acceso del titular de la JAL o con un plan de pago | https://render.com/docs/team-members |
| [`17_PAQUETE_DE_ENTREGA/05_GRATUIDAD_Y_SOSTENIBILIDAD.md`](../../17_PAQUETE_DE_ENTREGA/05_GRATUIDAD_Y_SOSTENIBILIDAD.md) §2 y §4.2 | «≈ 220 h [de margen] si el workspace es exclusivo»; condición «cuentas exclusivas» | Hoy el espacio de Render **no es exclusivo**: tiene dos servicios gratuitos ajenos | Consulta en vivo de Render, 30-11-2026 |
| [`07_OPERACION/RUNBOOK_INCIDENTES.md`](../../07_OPERACION/RUNBOOK_INCIDENTES.md) §1 paso 4 y §2 paso 4 | «El monitor cada 10 minutos»; «reduce el ritmo de 02:00 a 10:00 UTC» | El monitor corre **una vez por hora de 6:00 a. m. a 10:59 p. m.** (hora de Colombia) y no corre de noche | `.github/workflows/keepalive.yml` |
| [`07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md`](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md), tabla de respaldos | Respaldo diario «a las 2:30 a. m.» | Dos corridas: **02:47 y 13:13** hora de Colombia | `.github/workflows/respaldo-diario.yml` |
| `RUNBOOK_INCIDENTES.md` §3 paso 2 | «Los PDF y DOCX se guardan dentro de la base» | Desde que Drive está conectado, los archivos nuevos van a Drive y a la bandeja temporal; en la base quedan solo los que llegan por traslado o los anteriores sin migrar | [Respaldo y restauración §6](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md#6-archivos-de-los-documentos) |
| [`12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md`](../../12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md) §1 | Google Cloud/Drive «Por configurar»; PC con Ollama como servicio vigente | Google ya está configurado (login y Drive). Ollama se retiró el 19-11-2026 | PR 55 (ingreso con Google); [05_INFRAESTRUCTURA_GRATUITA §5](../../15_DISTRIBUCION/05_INFRAESTRUCTURA_GRATUITA.md) |
| [`15_DISTRIBUCION/06_CAPACIDAD_Y_ESCALABILIDAD.md`](../../15_DISTRIBUCION/06_CAPACIDAD_Y_ESCALABILIDAD.md) §2 | «≈ 60 compilaciones del despertador [al mes]; pendiente medir duración» | En los registros hay **una** compilación del despertador al día (≈ 30 al mes), de 30 a 65 segundos cada una | Lista de despliegues de Render, consulta del 30-11-2026 |
| [`06_DESPLIEGUE/INGRESO_CON_GOOGLE.md`](../../06_DESPLIEGUE/INGRESO_CON_GOOGLE.md) §2 paso 4 | «Publicar la app… no exige verificación» (correcto) | Falta advertir que **si queda en «Testing» la conexión a Drive vence a los 7 días** | https://support.google.com/cloud/answer/15549945 |
