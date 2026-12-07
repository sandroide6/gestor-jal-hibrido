# Procedimiento de transferencia a cuentas institucionales

**Fecha:** 30-11-2026 · **Decisión que ejecuta:** las cuentas del Gestor JAL pasan a nombre de la JAL de la Comuna 12; cada otra JAL tendrá sus propias cuentas.

Este procedimiento **se construye sobre** [Traspaso de cuentas a la JAL](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md) (PR 64). No repite sus pasos: los cita por sección y agrega lo que faltaba: **orden, ventanas, preverificaciones, puntos de no retorno, prueba de humo, reversión y evidencia**. También corrige dos pasos de PR 64 que no se pueden hacer en los planes gratuitos (ver fases 3 y 4).

> No escriba contraseñas, claves ni correos personales en este documento ni en el repositorio. La evidencia va en el acta y en la plantilla de PR 64 §5, que se guardan fuera del repositorio.

## Quién participa

| Rol | Hace |
|---|---|
| **Titular saliente** (desarrollador) | Entrega accesos, ejecuta los pasos que solo él puede hacer (transferir repositorio y proyecto), firma la constancia de borrado |
| **Responsable receptor** (responsable técnico de la JAL) | Crea los servicios nuevos, verifica, hace la prueba de humo y la restauración de ensayo |
| **Custodios** (2, designados por escrito, PR 64 §2.4) | Reciben y guardan credenciales y códigos de respaldo |
| **Presidencia de la JAL** | Autoriza el inicio, la ventana de corte y firma el acta |

## Resumen de fases

| Fase | Qué | Ventana | Corte para usuarios | ¿Punto de no retorno? |
|---|---|---|---|---|
| 0 | Preverificaciones y preparación | 1 a 2 semanas antes | No | No |
| 1 | Respaldo completo y congelamiento de cambios | Día D, inicio | No | No |
| 2 | GitHub | Día D | No | Parcial (redirecciones) |
| 3 | Supabase | Día D | Posible, minutos | **Sí: la transferencia no tiene deshacer** (solo transferir de vuelta) |
| 4 | Render (servicio nuevo) | Día D, horario de poco uso | Sí, 5 a 15 min al cambiar la dirección | Al borrar el servicio viejo (día D + 30) |
| 5 | Cloudflare | Día D | Posible, minutos | Al borrar el proyecto viejo, si se crea otro |
| 6 | Google Cloud y Drive | Día D | No (Drive se reconecta) | Al borrar el proyecto de Google viejo: **nunca** |
| 7 | Servicios auxiliares | Día D | No | No |
| 8 | Rotación de secretos | Día D, al final | Sí: se cierran sesiones | **Sí para `BACKUP_PASSPHRASE`** si no se guarda la vieja |
| 9 | Prueba de humo y restauración de ensayo | Día D y D + 1 | No | No |
| 10 | Retiro del titular saliente y borrado | D + 7 a D + 30 | No | **Sí** |

Ventana recomendada para el día D: un día hábil después de las 5 p. m. o un sábado en la mañana, con aviso a los usuarios 3 días antes ([regla de oro de un solo entorno](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#la-regla-de-oro-un-solo-entorno-oficial)). Duración estimada: 4 a 6 horas el día D [Estimación].

## Fase 0. Preverificaciones

Todo debe estar en «sí» antes del día D.

| # | Verificación | Cómo | Evidencia |
|---|---|---|---|
| 0.1 | Correo titular de la JAL creado, con dos pasos y datos de recuperación de la JAL | PR 64 §2.1 a §2.3 | Captura de la pantalla de seguridad (sin datos sensibles) |
| 0.2 | Dos custodios designados por escrito | PR 64 §2.4 | Acta interna |
| 0.3 | Cuentas de la JAL creadas en GitHub, Supabase, Render, Cloudflare y cron-job.org, con dos pasos y **sin tarjeta** | PR 64 §3.x paso 1 | Plantilla PR 64 §5 |
| 0.4 | Organización gratuita de GitHub y organización gratuita de Supabase de la JAL creadas | PR 64 §3.1.2 y §3.2.2 | Nombre de cada una en la plantilla |
| 0.5 | El último «Respaldo diario» está en verde y el responsable receptor ya hizo **una restauración de ensayo** por su cuenta | [Respaldo y restauración §3](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md) | Salida «restauración verificada» |
| 0.6 | Copia de **todas** las variables de Render en el gestor de contraseñas de la JAL (lista de `render.yaml`) | Render › servicio › *Environment* | Lista de nombres (no valores) firmada por un custodio |
| 0.7 | Copia de las variables `VITE_*` de Cloudflare y de los secretos y variables de GitHub (nombres en el [inventario §3.4](INVENTARIO_DE_INFRAESTRUCTURA.md#34-github-código-automatizaciones-y-secretos)) | Paneles respectivos | Lista de nombres |
| 0.8 | El proyecto de Supabase **no tiene conexión con GitHub** (si la tiene, la transferencia queda bloqueada) | Supabase › *Project Settings › Integrations* | Captura |
| 0.9 | El proyecto de Supabase no tiene facturas vencidas ni restricciones de uso | Supabase › *Organization › Billing* | Captura |
| 0.10 | La pantalla de consentimiento de Google está **«En producción»**, no «Testing» | Google Cloud › *Google Auth Platform › Público* | Captura |
| 0.11 | Saber qué cuenta de Google tiene conectado Drive en la app | App › *Configuración › Copias de seguridad* | Anotar «cuenta de la JAL» o «cuenta personal» |
| 0.12 | El código no tiene cambios pendientes por fusionar que deban salir antes | GitHub › *Pull requests* | Lista |
| 0.13 | Libro de radicación descargado (último radicado anotado) | App › *Reportes › Libro de radicación* | Archivo Excel guardado por la JAL |

**Si 0.5 falla, no se empieza.** Sin una restauración probada no hay reversión real.

## Fase 1. Respaldo y congelamiento

1. Avisar a los usuarios la hora de inicio.
2. GitHub › *Actions › Respaldo diario › Run workflow*. Esperar verde. Descargar el artefacto y entregarlo a un custodio (con su `.sha256`).
3. Descargar el libro de radicación otra vez y anotar el último radicado.
4. Desde aquí y hasta el fin de la fase 9, **nadie fusiona cambios a `main`** (cada fusión redespliega Render y Cloudflare).

Evidencia: número de la ejecución del respaldo, huella SHA-256 del archivo, último radicado.

## Fase 2. GitHub

Pasos: PR 64 §3.1. Además:

1. Transferir **también** `gestor-jal-descargas` a la organización de la JAL (o a la de la coordinación, si así se decide). Después, actualizar el enlace `descargaWindows` en `portal/portal.config.json` con un PR (GitHub redirige los enlaces viejos, pero la redirección se pierde si alguien vuelve a crear un repositorio con el nombre viejo).
2. Comprobar en la organización: *Settings › Secrets and variables › Actions*. Según la documentación de GitHub, los secretos siguen asociados después de la transferencia; si falta alguno, cargarlo con la copia de 0.7.
3. Comprobar en *Actions* que los cinco flujos aparecen y están habilitados. Lanzar a mano «Monitor y keepalive» y «Respaldo diario».
4. Comprobar que la organización usa su propia cuota gratuita: *Settings › Billing* sin tarjeta.

**Cuidado con el orden:** el servicio viejo de Render compila desde el repositorio. Después de transferirlo, ese servicio puede perder el acceso, y entonces el despertador (que redespliega) fallaría a la mañana siguiente [Inferencia; no verificado en la documentación de Render]. Por eso las fases 2 y 4 se hacen **el mismo día**.

**Reversión:** transferir el repositorio de vuelta a la cuenta original (mismo menú). Los secretos siguen con el repositorio.

**Punto de no retorno parcial:** si alguien crea un repositorio con el nombre viejo, las redirecciones se pierden para siempre.

## Fase 3. Supabase

PR 64 §3.2 da dos opciones. **Solo la opción recomendada (transferir el proyecto) es aceptable**: la organización actual tiene otros proyectos, uno de ellos ajeno al Gestor ([inventario §2](INVENTARIO_DE_INFRAESTRUCTURA.md#2-estado-real-consultado-el-30-11-2026-solo-lectura)).

Requisitos según la documentación oficial (https://supabase.com/docs/guides/platform/project-transfer, consultada el 30-11-2026):

- Quien transfiere debe ser **Owner** de la organización de origen y miembro con rol de organización en la de destino, **con la misma cuenta**. Por eso el titular saliente debe estar invitado temporalmente a la organización de la JAL.
- Bloquean la transferencia: conexión con GitHub, factura vencida, o que el destino no tenga una función que el proyecto usa.
- El proyecto **conserva datos, dirección y claves**. Al pasar a una organización gratuita se pierden los complementos («add-ons») y no vuelven.
- **No tiene deshacer**: volver atrás es transferir otra vez, con las mismas verificaciones.
- Cupo: cada Owner o Admin tiene 2 proyectos gratuitos activos, contados en todas sus organizaciones. El titular saliente, invitado como miembro de la organización de la JAL, podría consumir el cupo de esa organización: **invitarlo con rol «Developer»** si el panel lo permite para la transferencia; si exige más, retirarlo apenas termine (fase 10).

Pasos:

1. La JAL invita al titular saliente a su organización. Él acepta.
2. El titular saliente: proyecto `gestor-jal` › *Project Settings › General › Transfer project* › organización de la JAL. Esperar a que termine.
3. Comprobar en la organización de la JAL: proyecto activo, región us-west-2, plan Free.
4. Comprobar `https://gestor-jal.pages.dev/v1/health` → 200. Como la dirección y las claves no cambian, Render sigue funcionando sin tocarlo.
5. Las claves y la contraseña de la base **se cambian en la fase 8**, no ahora.

**Reversión:** transferir de vuelta a la organización original (mismo proceso). Si el proyecto quedó dañado: restaurar el respaldo de la fase 1 en un proyecto nuevo de la JAL ([Traslado, caso A](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#a-de-la-nube-a-otras-cuentas-gratuitas)).

## Fase 4. Render

PR 64 §3.3 paso 2 **no es posible**: los espacios Hobby (gratis) no admiten miembros (https://render.com/docs/team-members) y Render no ofrece traspaso de servicios entre espacios (respuesta del personal de Render, https://community.render.com/t/possible-to-transfer-a-service-to-another-team/1776). Se usa el **paso 3 de PR 64 §3.3: servicio nuevo en la cuenta de la JAL**, con el servicio viejo como reversión.

1. En la cuenta de Render de la JAL: *New › Blueprint* › autorizar la aplicación de Render sobre la organización de GitHub de la JAL › repositorio transferido. Render lee `render.yaml`.
2. Cargar las variables con la copia de 0.6, **con los mismos valores** que el servicio viejo (incluidos `JWT_*`, `ENCRYPTION_KEY` y `PROXY_SHARED_SECRET`). Así las sesiones y Drive siguen funcionando; se rotan en la fase 8.
3. Esperar el primer despliegue. Anotar la dirección nueva (`https://<nombre>.onrender.com`). Si el nombre `gestor-jal-backend` está ocupado, Render agrega un sufijo.
4. Comprobar `https://<nueva>.onrender.com/health/live` → 200 (sin pasar por el proxy) y revisar en *Logs* que las migraciones no hicieron nada nuevo.
5. **Cambio de dirección (aquí empieza el corte corto):** `BACKEND_URL` vive en `frontend/wrangler.toml`. Cambiarla con un PR y fusionarlo (única excepción al congelamiento). Cloudflare redespliega en 2 a 4 minutos.
6. Comprobar `https://gestor-jal.pages.dev/v1/health` → 200 e iniciar sesión.
7. **Suspender** (no borrar) el servicio viejo en la cuenta original: *Settings › Suspend*. Así no hay dos servidores trabajando a la vez sobre la misma base (los dos procesarían la cola de copias).
8. Crear el Deploy Hook del servicio nuevo (*Settings › Deploy Hook*) y guardarlo en GitHub (`RENDER_DEPLOY_HOOK`) y en el cron-job.org de la JAL (fase 7).
9. En el espacio de la JAL **no poner ningún otro servicio**: las 750 horas son por espacio.

**Reversión (hasta D + 30):** reanudar el servicio viejo y devolver `BACKEND_URL` a la dirección anterior con otro PR. Funciona mientras no se haya cambiado la contraseña de la base ni las claves (fase 8); después, también hay que poner los valores nuevos en el servicio viejo.

**Punto de no retorno:** borrar el servicio viejo. Hacerlo solo en la fase 10.

## Fase 5. Cloudflare

Pasos: PR 64 §3.4. Precisiones:

1. **Si la cuenta de Cloudflare del titular se usa solo para el Gestor:** invitar al correo titular de la JAL como *Super Administrator* (*Manage Account › Members*). La documentación oficial (https://developers.cloudflare.com/fundamentals/manage-members/manage/) describe invitar y retirar miembros y dice que la cuenta sigue en manos de los otros Super Administrators si uno se va. **No dice expresamente** si esto aplica a cuentas gratuitas: comprobarlo en el panel. Se conserva `gestor-jal.pages.dev` y nada más cambia.
2. **Si la cuenta tiene otros proyectos personales:** crear el proyecto de Pages en la cuenta de la JAL siguiendo [Cloudflare Pages](../../06_DESPLIEGUE/CLOUDFLARE_PAGES.md). No se encontró en la documentación oficial una función para **transferir** un proyecto de Pages entre cuentas. La dirección `*.pages.dev` cambia salvo que el nombre quede libre [No verificado si se libera al borrar el proyecto viejo]. Si cambia: actualizar `ALLOWED_ORIGINS` en Render, `FRONTEND_URL` en GitHub, los orígenes autorizados de los dos clientes OAuth de Google, la política de privacidad del consentimiento de Google y avisar a los usuarios (la app instalada es otra app; sincronizar pendientes antes).
3. Reconectar la integración de GitHub con la organización de la JAL.

**Reversión:** opción 1, volver a invitar al titular; opción 2, seguir usando la dirección vieja mientras esté en `ALLOWED_ORIGINS`.

## Fase 6. Google Cloud y Drive

Pasos: PR 64 §3.5. Precisiones:

1. **No crear un proyecto de Google Cloud nuevo.** Con el permiso `drive.file`, la app solo ve los archivos que subió **ese mismo proyecto**: con otro proyecto dejaría de ver los documentos ya guardados en Drive ([Traslado, caso A](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#a-de-la-nube-a-otras-cuentas-gratuitas)). Se agrega a la JAL como *Owner* en IAM y después se retira al titular saliente.
2. Confirmar que la pantalla de consentimiento está **«En producción»**: en «Testing» las autorizaciones vencen a los 7 días (https://support.google.com/cloud/answer/15549945).
3. Si Drive estaba conectado con una cuenta personal (0.11): conectar con la cuenta de la JAL y copiar allí la carpeta de copias. Los archivos copiados a mano **no** quedan visibles para la app con `drive.file`; sirven como archivo, y la app sigue leyendo cada documento desde la base o la bandeja hasta que se resuba [Inferencia del funcionamiento de `drive.file`; probar con un documento antes de desconectar la cuenta vieja].

**Reversión:** volver a conectar la cuenta anterior desde la app.

## Fase 7. Servicios auxiliares

| Servicio | Acción |
|---|---|
| cron-job.org | Cuenta de la JAL; trabajo nuevo con el Deploy Hook nuevo, 6:00 y 6:30, zona America/Bogota (pasos en la guía del despertador). Borrar el trabajo de la cuenta personal |
| Webhook de avisos | Crear un tema o canal de la JAL; actualizar `ALERT_WEBHOOK_URL` en Render y GitHub |
| Sentry, monitor externo | Si existen, pasarlos o cerrarlos; anotarlos en la plantilla |
| Tailscale, ngrok, Vercel | Cerrar o revocar (no se usan) |

## Fase 8. Rotación de secretos

Lista y efectos: PR 64 §3.6. Orden recomendado para no cortar el servicio dos veces:

1. Contraseña de la base de Supabase y claves del proyecto → `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` en Render y `SUPABASE_DB_URL` en GitHub, **en el mismo momento**.
2. `PROXY_SHARED_SECRET`, en Render y en Cloudflare a la vez.
3. `JWT_*` y `ENCRYPTION_KEY` (`node deploy/generar-claves.js`) → se cierran las sesiones y hay que reconectar Drive.
4. `GOOGLE_CLIENT_SECRET`, `METRICS_TOKEN`, `LOCAL_AGENT_TOKEN`, Deploy Hook (*Regenerate*), webhook.
5. `BACKUP_PASSPHRASE` en GitHub. **Punto de no retorno:** los respaldos de los 30 días anteriores solo abren con la frase vieja. Un custodio la guarda hasta D + 31.
6. Lanzar a mano «Respaldo diario» y verificar verde.

## Fase 9. Prueba de humo

La hace el **responsable receptor**, con sus credenciales nuevas. No crear documentos de prueba con radicado real: cada uno consume un número.

| # | Prueba | Esperado |
|---|---|---|
| 9.1 | `https://gestor-jal.pages.dev/health` | `"status":"ok"` |
| 9.2 | `https://gestor-jal.pages.dev/v1/health` | 200 (toca la base) |
| 9.3 | `https://<render>.onrender.com/health` sin proxy | 403 (el backend solo acepta tráfico por Cloudflare) |
| 9.4 | Iniciar sesión con contraseña y con «Continuar con Google» | Entra |
| 9.5 | Abrir el PDF del último documento y de uno antiguo | Abren |
| 9.6 | Libro de radicación | Mismo último radicado que en la fase 1, sin faltantes ni repetidos |
| 9.7 | *Configuración › Copias de seguridad* | Drive conectado con la cuenta de la JAL; sin copias en «requiere atención» al día siguiente |
| 9.8 | GitHub › Actions | «Respaldo diario» y «Monitor y keepalive» en verde desde la organización de la JAL |
| 9.9 | Restauración de ensayo del respaldo de la fase 8 en una base vacía | «restauración verificada: todos los conteos coinciden» |
| 9.10 | Al día siguiente, Render › *Events* | Despliegue del despertador hacia las 6:00 a. m. |
| 9.11 | Primer documento real del día siguiente | Sale con el número siguiente al último |

Si 9.1 a 9.6 fallan y no se corrigen en 1 hora: aplicar la reversión de la fase que causó la falla.

## Fase 10. Retiro y cierre

Pasos: PR 64 §4. Además:

1. Retirar al titular saliente de: organización de GitHub (o dejarlo como colaborador externo con fecha de vencimiento), organización de Supabase de la JAL, IAM de Google Cloud, cuenta de Cloudflare.
2. D + 30, con la prueba de humo aprobada y sin incidentes: **borrar** el servicio viejo de Render (punto de no retorno).
3. Los dos proyectos pausados de Supabase con nombres del Gestor que quedan en la organización personal: el titular saliente los revisa, los borra y los anota en la **constancia de borrado** (PR 64 §4.5).
4. Borrar el proyecto de Vercel y, si se creó un proyecto nuevo de Pages, el viejo.
5. Firmar el acta.

## Checklist de evidencia (anexo del acta)

Guardar fuera del repositorio. Sin contraseñas ni valores de claves.

- [ ] Plantilla de cuentas de PR 64 §5 diligenciada y firmada.
- [ ] Preverificaciones 0.1 a 0.13 con su evidencia.
- [ ] Número de la ejecución del respaldo de la fase 1 y su huella SHA-256.
- [ ] Último radicado antes y después.
- [ ] Captura del repositorio en la organización de la JAL y de los flujos en verde.
- [ ] Captura del proyecto de Supabase en la organización de la JAL (plan Free, región).
- [ ] Captura del servicio de Render de la JAL (plan Free) y de que el espacio no tiene otros servicios.
- [ ] Captura de los miembros de Cloudflare y de IAM de Google sin el titular saliente.
- [ ] Captura del estado «En producción» del consentimiento de Google.
- [ ] Lista de secretos rotados con fecha (solo nombres).
- [ ] Resultado de la restauración de ensayo (9.9).
- [ ] Resultado de las pruebas 9.1 a 9.11.
- [ ] Constancia de borrado del titular saliente.
- [ ] Captura de *Billing* de cada servicio **sin método de pago registrado**.

## Contradicciones detectadas

| Archivo | Qué dice | Qué es correcto | Fuente |
|---|---|---|---|
| [`TRASPASO_DE_CUENTAS_A_LA_JAL.md`](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md) §3.3 paso 2 | Invitar a la JAL al espacio de Render y pasarle la propiedad, o transferir el servicio | No posible en Hobby; se crea el servicio de nuevo (fase 4) | https://render.com/docs/team-members ; https://community.render.com/t/possible-to-transfer-a-service-to-another-team/1776 |
| `TRASPASO_DE_CUENTAS_A_LA_JAL.md` §3.2 paso 2, opción alterna | Invitar a la JAL como Owner de la organización actual | La organización tiene proyectos ajenos; solo transferir el proyecto | Consulta en vivo, 30-11-2026 |
| `TRASPASO_DE_CUENTAS_A_LA_JAL.md` §3.2 | No menciona los bloqueos de la transferencia | Se bloquea con conexión a GitHub o factura vencida; no tiene deshacer; se pierden complementos | https://supabase.com/docs/guides/platform/project-transfer |
| `TRASPASO_DE_CUENTAS_A_LA_JAL.md` §3.3 paso 3 | «Actualizar `BACKEND_URL` en Cloudflare» | `BACKEND_URL` está en `frontend/wrangler.toml`: se cambia con un PR, no en el panel | `frontend/wrangler.toml` |
| [`GUIA_DE_TRANSFERENCIA_TECNICA.md`](../../12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md) §3 paso 3 | Pasos por servicio en `PASOS_PENDIENTES_CON_TUS_CUENTAS.md` (carpeta externa) | Los pasos vigentes son PR 64 y este procedimiento | Este documento |
