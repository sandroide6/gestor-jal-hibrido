# Procedimiento de replicación en otra JAL

**Fecha:** 30-11-2026 · **Modelo:** cada JAL con su propia instalación, sus propias cuentas y sus propios datos ([plan actualizado](PLAN_DE_DISTRIBUCION_ACTUALIZADO.md)).

Resume en 12 pasos el [protocolo de 18 etapas](../../15_DISTRIBUCION/07_PROTOCOLO_DE_INCORPORACION.md), que sigue siendo la referencia detallada (duraciones, riesgos y formatos). Cada paso indica responsable, entradas, salidas, documento o comando y criterio de terminado.

**Antes de empezar con cualquier JAL** deben estar cumplidos los requisitos del programa: licencia publicada o autorización escrita de uso, responsable del tratamiento designado, versión estable etiquetada y M-12 hecha si la JAL va a la nube ([plan §4 y §5](PLAN_DE_DISTRIBUCION_ACTUALIZADO.md#4-licencia-pendiente)).

## Regla de aislamiento (aplica a todos los pasos)

- **Ningún dato de ciudadanos pasa de una JAL a otra.** No se usa el respaldo, la base, el paquete de traslado (`.gjal`) ni las exportaciones de la Comuna 12 ni de otra JAL para crear una instalación nueva.
- Lo único que se comparte entre JAL es el **código** (misma versión etiquetada) y, si se quiere, **plantillas vacías** sin datos personales ni firmas.
- La coordinación nunca descarga documentos emitidos de una JAL. Si en soporte ve datos, no los copia.
- Los archivos de configuración con nombres y correos (`backend/config-jal/<jal>.json`) **no se suben a Git** y se borran del equipo del técnico al terminar el paso 7.

## Roles

CI = coordinador de implementación · RT = responsable técnico · RI = responsable institucional de la JAL · AF = administrador funcional · RD = responsable del tratamiento de datos. Definiciones en el [protocolo](../../15_DISTRIBUCION/07_PROTOCOLO_DE_INCORPORACION.md#roles-que-usa-el-protocolo).

## Los 12 pasos

### 1. Diagnóstico

| Campo | Detalle |
|---|---|
| Responsable | CI con RI |
| Entradas | Interés de la JAL; presentación con datos ficticios |
| Actividades | Aplicar el [formulario de diagnóstico](../../15_DISTRIBUCION/formatos/FORMULARIO_DE_DIAGNOSTICO_INSTITUCIONAL.md): documentos que emite, volumen, equipos, conexión en la sede, quién administraría. Decidir **nube o local** ([plan §2](PLAN_DE_DISTRIBUCION_ACTUALIZADO.md#2-modelo-vigente)) |
| Salidas | Formulario diligenciado; forma de instalación elegida |
| Documento | Protocolo, etapas 1 a 3 |
| Terminado cuando | La JAL firmó la solicitud y hay tipos de documento y volumen identificados |

### 2. Validación jurídica e institucional

| Campo | Detalle |
|---|---|
| Responsable | RI, RD y la entidad coordinadora |
| Entradas | Solicitud firmada; licencia o autorización de uso; política de datos |
| Actividades | Confirmar que la JAL puede usar el software (licencia o autorización escrita); que el RD aprobó el tratamiento y, si es nube, la transferencia internacional de datos (servidores en EE. UU.); que los documentos que emitirá son de su competencia; autorización del uso de escudos |
| Salidas | Autorizaciones escritas |
| Documento | [Decisiones jurídicas pendientes](../../10_LEGAL_Y_LICENCIAS/DECISIONES_JURIDICAS_PENDIENTES.md); [Seguridad, privacidad y cumplimiento](../../15_DISTRIBUCION/10_SEGURIDAD_PRIVACIDAD_Y_CUMPLIMIENTO.md) |
| Terminado cuando | Hay licencia o autorización de uso y aprobación del RD, por escrito. **Sin esto no se sigue** |

### 3. Creación de cuentas autorizadas

| Campo | Detalle |
|---|---|
| Responsable | RI y dos custodios de la JAL (los abren ellos, no el técnico) |
| Entradas | Correo titular **de la JAL** (no de una persona), teléfono y correo de recuperación de la JAL |
| Actividades | Abrir GitHub (con organización gratuita), Supabase (con organización propia), Render, Cloudflare, cron-job.org y Google Cloud con el correo titular, dos pasos activos y **sin tarjeta**. Cuentas **distintas** de las de cualquier otra JAL. Invitar a la coordinación en GitHub, Supabase (rol Developer) y Cloudflare. En Render no se puede invitar (plan gratuito): el RT trabaja con el acceso que le preste un custodio, con registro. **Si la forma es local, este paso se omite** salvo la cuenta de Google de la JAL si quiere copias en Drive |
| Salidas | Plantilla de cuentas diligenciada, guardada fuera del repositorio |
| Documento | [PR 64 §2 y §5](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md#5-plantilla-de-cuentas-para-cada-jal) |
| Terminado cuando | Cada cuenta tiene dueño = correo de la JAL, dos pasos, dos custodios y *Billing* sin método de pago |

### 4. Configuración de infraestructura

| Campo | Detalle |
|---|---|
| Responsable | RT |
| Entradas | Cuentas del paso 3; versión etiquetada del repositorio oficial |
| Actividades (nube) | Copia del repositorio en la organización de la JAL; Supabase: proyecto nuevo **vacío**; Render: *New › Blueprint* con `render.yaml`; claves nuevas con `node deploy/generar-claves.js` (nunca las de otra JAL); Cloudflare Pages con `frontend/` y la `BACKEND_URL` de esta JAL; secretos de GitHub (`SUPABASE_DB_URL`, `BACKUP_PASSPHRASE` nueva, `RENDER_DEPLOY_HOOK`); despertador en cron-job.org; cliente OAuth de Google «En producción» |
| Actividades (local) | Descargar el instalador de la página oficial, comprobar la huella SHA-256, instalar con LibreOffice en el equipo de la sede |
| Salidas | Instalación vacía funcionando |
| Documento | [Manual de instalación](../../15_DISTRIBUCION/manuales/MANUAL_DE_INSTALACION.md), [Despliegue híbrido](../../DESPLIEGUE_HIBRIDO.md) (Render y Supabase), [Cloudflare Pages](../../06_DESPLIEGUE/CLOUDFLARE_PAGES.md), [Ingreso con Google](../../06_DESPLIEGUE/INGRESO_CON_GOOGLE.md), [instalador local](../../../deploy/windows-local/LEEME.md) |
| Terminado cuando | `/health` y `/v1/health` responden 200; «Respaldo diario» y «Monitor y keepalive» en verde; restauración de ensayo hecha por el RT; o, en local, el centro de control muestra el Gestor encendido y una copia hecha |

### 5. Datos institucionales

| Campo | Detalle |
|---|---|
| Responsable | AF entrega; RT aplica |
| Entradas | Nombre oficial, código de dependencia para el radicado (único: revisar el registro de instalaciones de la coordinación), dirección, teléfono, correo, logo autorizado |
| Actividades | Copiar `backend/config-jal/ejemplo.json` a `backend/config-jal/<jal>.json` (ignorado por Git), completarlo y revisar: `node scripts/configurar-jal.js --archivo config-jal/<jal>.json` (desde `backend/`, con la `DATABASE_URL` de **esta** JAL). Anotar la instalación en el registro de la coordinación (solo nombre, código y dirección web; sin datos personales) |
| Salidas | Datos de la JAL cargados; registro de instalaciones actualizado |
| Documento | [Configuración institucional](../../14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md), [Radicados](../../14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md) |
| Terminado cuando | La revisión del script no muestra errores y la pantalla *Configuración* muestra los datos correctos |

### 6. Plantillas

| Campo | Detalle |
|---|---|
| Responsable | AF con RT; revisión del contenido por RI |
| Entradas | Documentos vigentes de la JAL en Word |
| Actividades | Convertir cada formato en plantilla **sin datos personales ni firmas manuscritas**; cargarlas en *Tipos de documento* o en el JSON del paso 5; revisar con la sección «Plantillas de los tipos activos» del script |
| Salidas | Tipos de documento activos con su plantilla |
| Documento | [Configuración institucional](../../14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md) |
| Terminado cuando | Un PDF de prueba por tipo, con datos ficticios, aprobado por el RI |

### 7. Usuarios

| Campo | Detalle |
|---|---|
| Responsable | AF |
| Entradas | Lista de personas (nombre, correo, cargo, rol) entregada por canal privado |
| Actividades | `node scripts/configurar-jal.js --archivo config-jal/<jal>.json --aplicar --respaldo <carpeta privada>`, o crear uno por uno en *Usuarios*. Entregar las contraseñas temporales por canal privado; cada persona la cambia al entrar. Dos administradores activos. Borrar del equipo del técnico el JSON y el archivo de contraseñas temporales |
| Salidas | Cuentas activas |
| Documento | [Manual de administración](../../15_DISTRIBUCION/manuales/MANUAL_DE_ADMINISTRACION.md) |
| Terminado cuando | Ninguna cuenta compartida ni de prueba activa; dos administradores; archivos privados borrados del equipo del técnico |

### 8. Pruebas

| Campo | Detalle |
|---|---|
| Responsable | RT y AF |
| Entradas | Pasos 4 a 7 terminados |
| Actividades | Lista de verificación previa a producción con datos ficticios. Probar el libro de radicación, las copias (Drive o USB) y una restauración. Al terminar, **reiniciar el consecutivo** si se emitieron documentos de prueba con radicado (procedimiento en [Radicados](../../14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md)) |
| Salidas | Lista firmada |
| Documento | [Lista de verificación previa a producción](../../15_DISTRIBUCION/formatos/LISTA_DE_VERIFICACION_PREVIA_A_PRODUCCION.md) |
| Terminado cuando | 100 % de los puntos obligatorios y ningún dato real usado en pruebas |

### 9. Capacitación

| Campo | Detalle |
|---|---|
| Responsable | CI |
| Entradas | Usuarios activos |
| Actividades | Sesiones por rol; práctica guiada; para el AF y los custodios, además, el [manual sin desarrollador](../05-Infraestructura/MANUAL_ADMINISTRACION_SIN_DESARROLLADOR.md) |
| Salidas | Registro de asistencia y práctica |
| Documento | [Plan de capacitación](../../15_DISTRIBUCION/14_PLAN_DE_CAPACITACION.md) |
| Terminado cuando | Cada usuario emitió solo un documento de práctica y el AF hizo solo una copia y una revisión de consumos |

### 10. Entrega

| Campo | Detalle |
|---|---|
| Responsable | CI y RI |
| Entradas | Pasos 1 a 9; piloto acompañado de 4 a 8 semanas (protocolo, etapa 15) |
| Actividades | Firmar actas; entregar la plantilla de cuentas a los custodios; firmar la [declaración de limitaciones](../11-Limitaciones-y-Costos/DOCUMENTO_DE_LIMITACIONES.md#5-declaración-para-el-acta); confirmar que ninguna cuenta tiene tarjeta |
| Salidas | Actas de entrega y aceptación |
| Documento | [Acta de entrega](../../15_DISTRIBUCION/formatos/ACTA_DE_ENTREGA.md), [Acta de aceptación](../../15_DISTRIBUCION/formatos/ACTA_DE_ACEPTACION.md) |
| Terminado cuando | Actas firmadas y la JAL entra sola a todas sus cuentas |

### 11. Seguimiento

| Campo | Detalle |
|---|---|
| Responsable | AF (mensual) y CI (trimestral) |
| Entradas | Instalación en uso |
| Actividades | Revisión del día 20 con las [alertas de capacidad](../../15_DISTRIBUCION/06_CAPACIDAD_Y_ESCALABILIDAD.md#4-alertas-preventivas-por-instalación); revisar respaldos en verde; encuesta trimestral; lista de estado de instalaciones (M-13) |
| Salidas | Informe trimestral (sin datos personales) |
| Documento | [Manual de mantenimiento](../../15_DISTRIBUCION/manuales/MANUAL_DE_MANTENIMIENTO.md) |
| Terminado cuando | Es permanente; cada trimestre se archiva el informe |

### 12. Mantenimiento

| Campo | Detalle |
|---|---|
| Responsable | RT (versiones y secretos), custodios (cuentas) |
| Entradas | Versiones nuevas del repositorio oficial; cambios de personas |
| Actividades | Actualizar a cada versión estable (nube: traer la etiqueta al repositorio de la JAL; local: instalador nuevo, que hace copia obligatoria antes); rotar secretos cada año y cuando salga alguien; revisar condiciones de los proveedores cada semestre; ensayo de restauración trimestral |
| Salidas | Registro de versiones y rotaciones |
| Documento | [Manual sin desarrollador](../05-Infraestructura/MANUAL_ADMINISTRACION_SIN_DESARROLLADOR.md), [Sistema de configuración y versiones](../../15_DISTRIBUCION/09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md) |
| Terminado cuando | Es permanente; la instalación está en la última versión estable y la última rotación tiene menos de un año |

## Retiro de una JAL

Si la JAL decide salir: exporta con el botón «Trasladar la JAL» o con la copia completa, retira a la coordinación de sus cuentas y decide si las conserva o las cierra. Detalle en el [protocolo](../../15_DISTRIBUCION/07_PROTOCOLO_DE_INCORPORACION.md#retiro-de-una-jal). Sus datos nunca pasan a otra JAL.

## Contradicciones detectadas

| Archivo | Qué dice | Qué es correcto | Fuente |
|---|---|---|---|
| [`15_DISTRIBUCION/07_PROTOCOLO_DE_INCORPORACION.md`](../../15_DISTRIBUCION/07_PROTOCOLO_DE_INCORPORACION.md) etapa 6 | La JAL invita a la coordinación como miembro en todas sus cuentas | No en Render Hobby; ver paso 3 | https://render.com/docs/team-members (30-11-2026) |
| `07_PROTOCOLO_DE_INCORPORACION.md`, requisitos previos | M-12 como requisito general | M-12 solo hace falta para instalaciones **en nube**; la forma local no la necesita | `frontend/wrangler.toml`; `deploy/windows-local/LEEME.md` |
