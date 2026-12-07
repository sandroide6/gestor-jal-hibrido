# Manual para administrar el Gestor JAL sin el desarrollador

**Fecha:** 30-11-2026 · **Para:** el responsable técnico de la JAL y los dos custodios de las cuentas. Supone que el [traspaso](PROCEDIMIENTO_DE_TRANSFERENCIA.md) ya se hizo y que las cuentas son de la JAL.

Lo que hace el **administrador funcional** dentro de la aplicación (usuarios del Gestor, plantillas, anulaciones, auditoría) está en el [Manual de administración](../../15_DISTRIBUCION/manuales/MANUAL_DE_ADMINISTRACION.md). Este manual cubre **lo que pasa fuera de la aplicación**: los servicios en la nube.

Los nombres de los botones de cada servicio pueden cambiar. Si no aparece uno, búsquelo en la ayuda oficial del servicio.

## 1. Accesos que necesita

| Servicio | Dirección | Con qué cuenta |
|---|---|---|
| GitHub | github.com/<organización de la JAL> | Cuenta personal del responsable técnico, miembro de la organización |
| Render | dashboard.render.com | **Cuenta de la JAL** (Hobby no admite miembros: solo entra el correo titular) |
| Supabase | supabase.com/dashboard | Cuenta personal del responsable técnico, miembro de la organización de la JAL |
| Cloudflare | dash.cloudflare.com | Cuenta personal del responsable técnico, miembro de la cuenta de la JAL |
| Google Cloud | console.cloud.google.com | Cuenta con rol en el proyecto del Gestor |
| cron-job.org | console.cron-job.org | Cuenta de la JAL |

Las credenciales del correo titular y los códigos de respaldo los tienen los custodios ([PR 64 §2](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md#2-lo-que-la-jal-debe-tener-antes-de-empezar)). Para entrar a Render hace falta el correo titular: pídalo a un custodio, entre, y anote la fecha en el registro de accesos.

## 2. Altas y bajas de personas en los servicios

Regla: **siempre dos administradores** en cada servicio, y nadie con más permiso del que necesita.

| Servicio | Dar acceso | Quitar acceso |
|---|---|---|
| GitHub | Organización › *People › Invite member* (rol *Member*; *Owner* solo para el segundo administrador) | *People* › persona › *Remove from organization* |
| Supabase | Organización › *Team › Invite* (rol *Developer* para el día a día; *Owner* solo para los dos administradores) | *Team* › persona › *Remove* |
| Cloudflare | *Manage Account › Members › Invite* | *Members* › persona › *Remove member* |
| Google Cloud | *IAM › Grant access* | *IAM* › persona › quitar rol |
| Render | No se puede en el plan gratuito. Se comparte el acceso al correo titular por medio de los custodios | Cambiar la contraseña del correo titular y de Render, y revisar el segundo factor |

**Cuando alguien se va** (fin de contrato, cambio de periodo de ediles): retirarlo de todos los servicios el mismo día, y **rotar** los secretos que conoció (sección 3). Anotar en la [plantilla de cuentas](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md#5-plantilla-de-cuentas-para-cada-jal).

Usuarios **dentro** del Gestor (ediles, auxiliares): los crea y desactiva el administrador funcional en *Usuarios* ([Manual de administración §3](../../15_DISTRIBUCION/manuales/MANUAL_DE_ADMINISTRACION.md#3-reglas-de-cuentas)). Para cargar muchos a la vez: `node scripts/configurar-jal.js` ([Configuración institucional](../../14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md)).

## 3. Renovar secretos

Cuándo: una vez al año, cuando sale una persona que los conoció, o ante sospecha de filtración. Qué se cambia, dónde y con qué efecto: [Runbook §5](../../07_OPERACION/RUNBOOK_INCIDENTES.md#5-rotar-secretos) y [PR 64 §3.6](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md#36-rotación-de-claves-y-tokens-al-terminar-el-traspaso).

Pasos generales:

1. Lanzar a mano «Respaldo diario» y esperar verde.
2. Generar claves nuevas en un computador de confianza: en la carpeta del repositorio, `node deploy/generar-claves.js`. Copiar cada valor directo al panel; no guardarlo en archivos sueltos.
3. Cambiar en Render › servicio › *Environment*. Guardar: Render reinicia solo (1 a 2 minutos).
4. Si el secreto también vive en otro lado, cambiarlo **a la vez**:
   - `PROXY_SHARED_SECRET`: Render y Cloudflare (*Workers & Pages › proyecto › Settings › Variables*).
   - Contraseña de la base: Supabase (*Database › Settings › Reset password*), luego `DATABASE_URL` en Render y `SUPABASE_DB_URL` en GitHub.
   - Deploy Hook: Render (*Settings › Deploy Hook › Regenerate*), luego GitHub (`RENDER_DEPLOY_HOOK`) y cron-job.org.
5. Comprobar `https://gestor-jal.pages.dev/v1/health` → 200, iniciar sesión, lanzar «Respaldo diario».
6. Guardar los valores nuevos en el gestor de contraseñas de la JAL. Al cambiar `BACKUP_PASSPHRASE`, **guardar también la vieja** 31 días.

## 4. Ver registros (logs)

| Qué quiere saber | Dónde |
|---|---|
| Errores del servidor, arranque, migraciones | Render › servicio › *Logs* (buscar `"level":"error"`) y *Events* (despliegues) |
| Si la base está activa, su tamaño y consumo | Supabase › proyecto › *Reports* / *Usage*; registros de la base en *Logs* (solo 1 día en el plan gratuito) |
| Si el respaldo y el monitor corren | GitHub › *Actions*. El resumen del respaldo muestra el tamaño de la base |
| Peticiones a la aplicación | Cloudflare › *Workers & Pages* › proyecto › métricas |
| Si el despertador corrió | cron-job.org › trabajo › historial; Render › *Events* hacia las 6:00 a. m. |
| Quién hizo qué dentro del Gestor | App › *Auditoría* |

Los registros no contienen cédulas ni datos personales completos (auditoría del 26-11-2026). No los copie en chats ni correos.

## 5. Volver a desplegar (redeploy)

| Situación | Cómo |
|---|---|
| Aplicar un cambio de código | Fusionar el PR a `main`: Render y Cloudflare despliegan solos |
| Despertar o reiniciar el servidor | Render › *Manual Deploy › Deploy latest commit*, o *Restart service* (no borra datos) |
| Volver a la versión anterior | Render › *Events* › despliegue anterior › *Rollback*; Cloudflare › *Deployments* › anterior › *Rollback* ([Runbook §6](../../07_OPERACION/RUNBOOK_INCIDENTES.md#6-volver-a-una-versión-anterior)) |
| Despliegue falló en migraciones | El servicio anterior sigue sirviendo. Leer el error en *Logs*. No apagar `RUN_MIGRATIONS` para saltarlo |

Antes de fusionar un cambio grande: lanzar «Respaldo diario» a mano.

## 6. Restaurar

| Qué se perdió | Cómo se recupera | Documento |
|---|---|---|
| La base completa o datos borrados | Respaldo diario cifrado (`deploy/backup/restaurar.sh`), primero en una base vacía, después en producción | [Runbook §4](../../07_OPERACION/RUNBOOK_INCIDENTES.md#4-restaurar-un-respaldo) |
| Un documento (PDF o Word) | `node scripts/restaurar_documento.js` | [Respaldo y restauración](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md) |
| Las cuentas de la nube | Botón **Trasladar la JAL** o respaldo diario hacia cuentas nuevas | [Traslado, caso A](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#a-de-la-nube-a-otras-cuentas-gratuitas) |
| La nube entera | Pasar al instalador local de Windows | [Traslado, caso B](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#b-de-la-nube-al-computador-de-la-jal) |
| Nada funciona | Plan de emergencia con Excel, Word y Drive | [Traslado, caso D](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#d-plan-de-emergencia-excel-word-y-drive) |

Haga un **ensayo de restauración cada 3 meses** en una base vacía. Sin ensayo, no sabe si el respaldo sirve.

## 7. Si Render se suspende o no despierta

**Cómo se ve:** la app dice «El servidor se está despertando…» por más de 2 minutos, o el monitor de GitHub falla.

1. Render › servicio. Mire el estado arriba:
   - **Suspended por horas gratuitas agotadas** (750 h por espacio de trabajo al mes): no hay forma gratuita de reactivarlo antes del mes siguiente. Revise que no haya otros servicios en el espacio. Mientras tanto: plan de emergencia (caso D) o, si ya está instalado, el Gestor local con un paquete de traslado.
   - **Suspended por salida de datos** (más de 5 GB al mes sin método de pago): igual que el anterior.
   - **Dormido** (sin aviso de suspensión): *Manual Deploy › Deploy latest commit*. Tarda 1 a 2 minutos.
2. Si abre `https://<servicio>.onrender.com/health/live` y ve «Verificación de seguridad» con error 429, el servicio está dormido detrás de la verificación anti-bots: solo lo despierta el Deploy Hook (cron-job.org o GitHub › *Actions › Monitor y keepalive › Run workflow*).
3. Si el proceso se reinicia en bucle: *Logs* y [Runbook §2](../../07_OPERACION/RUNBOOK_INCIDENTES.md#2-render-caído-o-lento).
4. **No registre una tarjeta para salir del paso** sin acta firmada por quien pagará (ver [limitaciones](../11-Limitaciones-y-Costos/DOCUMENTO_DE_LIMITACIONES.md)).

## 8. Si Supabase se pausa

**Cómo se ve:** banner rojo «La base de datos no responde»; `/v1/health` responde 503.

1. Supabase › proyecto. Si dice *Paused*: **Resume project** / *Restore*. Tarda unos minutos. No hace falta tocar Render.
2. Supabase avisa por correo al dueño alrededor de una semana antes de pausar: los custodios deben **leer el correo titular** al menos una vez por semana.
3. Ventana para restaurar: la documentación oficial dice 1 año en el texto y 90 días en un título (contradicción del propio proveedor, consultada el 30-11-2026). Trátelo como **90 días** por prudencia.
4. Para que no se repita: confirme que «Monitor y keepalive» y «Respaldo diario» siguen activos en GitHub › *Actions*.
5. Si la base está en **solo lectura** o responde error 402: se superó una cuota (tamaño, egress). Ver *Usage*. Opciones gratuitas: liberar archivos de la base (`node scripts/migrar_archivos.js --liberar-bd --confirmar`), un respaldo al día en vez de dos, esperar al ciclo siguiente.

## 9. Si Google bloquea el ingreso o Drive

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| Drive se desconecta cada semana | Consentimiento en estado «Testing» (las autorizaciones vencen a los 7 días) | Google Cloud › *Google Auth Platform › Público › Publicar la app*. Con los permisos actuales (`openid`, correo, perfil y `drive.file`) no hace falta verificación |
| «Acceso bloqueado» o «App no verificada» | Se agregó un permiso sensible o cambió la configuración | Volver a dejar solo los permisos de arriba |
| El botón «Continuar con Google» no aparece | `GOOGLE_LOGIN_CLIENT_ID` vacío | Revisar la variable en Render; `https://gestor-jal.pages.dev/v1/auth/google/config` debe decir `"enabled":true` |
| Error de origen no autorizado | Cambió la dirección del frontend | Agregar la dirección nueva en los orígenes autorizados del cliente OAuth |
| Drive lleno (15 GB) | Cuota de la cuenta | Descargar y archivar los años cerrados ([Respaldo §6](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md#procedimiento-de-archivo-histórico-de-drive)). La app sigue emitiendo; las copias quedan en la bandeja |
| Google suspende el proyecto de Cloud | Revisión de políticas | Leer el correo de Google en el correo titular y responder. Mientras tanto se entra con contraseña; no cree otro proyecto (perdería acceso a los archivos de Drive) |

El ingreso con contraseña **siempre** funciona aunque Google falle.

## 10. Rutina mínima

| Cada | Tarea | Tiempo |
|---|---|---|
| Día hábil | Mirar que no llegó correo de falla de GitHub ni aviso del webhook | 1 min |
| Semana | Leer el correo titular (avisos de Supabase, Render, Google) | 10 min |
| Mes (día 20) | Revisar consumos: horas y minutos de Render, tamaño y egress de Supabase, minutos y artefactos de GitHub, peticiones de Cloudflare ([alertas](../../15_DISTRIBUCION/06_CAPACIDAD_Y_ESCALABILIDAD.md#4-alertas-preventivas-por-instalación)); descargar una copia del respaldo y guardarla fuera de GitHub | 30 min |
| Trimestre | Ensayo de restauración; revisar miembros de cada servicio | 1 h |
| Semestre | Revisar condiciones de cada proveedor ([auditoría](../11-Limitaciones-y-Costos/AUDITORIA_COSTO_CERO.md)) y confirmar que **ninguna cuenta tiene tarjeta registrada** | 1 h |
| Año | Rotar secretos (sección 3) | 1 h |

## 11. Cuándo pedir ayuda externa

Pida apoyo técnico (coordinación del programa, universidad aliada o contratista) si: hay que cambiar código, una migración falla, una restauración no cuadra, o hay sospecha de acceso indebido a datos personales. En este último caso avise también al responsable del tratamiento de datos ([Operación §4](../../07_OPERACION/OPERACION_Y_MANTENIMIENTO.md#4-incidentes)).
