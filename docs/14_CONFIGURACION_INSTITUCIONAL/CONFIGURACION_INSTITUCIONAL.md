# Configuración institucional, usuarios y plantillas

Fecha: 24-11-2026 · Alcance: dejar el Gestor JAL configurado con los datos reales de la JAL Comuna 12 sin rehacer el aplicativo, y que la misma configuración se pueda repetir en otra JAL.

Las dudas y lo que falta para producción están en un solo documento: [PENDIENTES_Y_DUDAS.md](PENDIENTES_Y_DUDAS.md).

> **Datos personales.** Este documento no tiene nombres, correos ni cédulas. Los usuarios se nombran por rol. La lista real de personas vive en un archivo privado fuera de Git (ver sección 5).

## 1. Cómo funciona hoy (lo que se configuró, sin cambiar la arquitectura)

| Pieza | Dónde vive | Quién la cambia |
|---|---|---|
| Datos de la JAL (nombre, código de dependencia, logo, **datos de contacto**) | Tabla `jals` (`name`, `logo_url`, `config.codigo_dependencia`, `config.institucion`) | Administrador en «Configuración», o `scripts/configurar-jal.js` |
| Usuarios, roles y cargo bajo la firma | Tabla `users` (`role`, `cargo_titulo`, `must_change_password`, firma) | Administrador en «Usuarios»; cada persona su firma y su contraseña |
| Tipos de documento y formularios | Tabla `doc_types` (`fields`, `active`, `tipo_tramite`) | Administrador en «Tipos de documento» |
| Plantillas `.docx` | `backend/plantillas/` (dentro de la imagen del servidor) o subidas desde el panel (`doc_types.template_data`, que tiene prioridad) | Administrador (panel) o un técnico (carpeta) |
| Radicado | `AÑO-CÓDIGO-TIPO-CONSECUTIVO` (`radicadoService`), consecutivo por JAL, año y tipo de trámite | Automático; el código lo pone el administrador |
| Almacenamiento | Base de datos (siempre), Google Drive de la JAL (permiso mínimo `drive.file`), Storage temporal y agente del equipo local | Automático, según lo configurado en el despliegue |

No hay Google Apps Script en el proyecto: la única integración con Google es Drive con el permiso `drive.file` (solo ve los archivos que el propio aplicativo crea).

## 2. Roles y permisos (verificados)

Comprobado con pruebas automáticas contra una base PostgreSQL real con datos ficticios (`backend/tests/integration/configuracion-institucional.integration.test.js`).

| Acción | Administrador | Edil | Auxiliar |
|---|---|---|---|
| Crear documentos | Sí | Sí | Sí, propios o a nombre de un edil (con la firma del edil) |
| Consultar | Todos los de la JAL | Todos los de la JAL | Solo los suyos («Mis documentos») |
| Descargar e imprimir (PDF o Word) | Sí | Sí | Sí |
| Revisar (marcar como revisado) | Sí | Sí | No (403) |
| Eliminar documentos | Sí | No | No |
| Reportes y auditoría | Sí | Sí (consulta) | No (403) |
| Usuarios, tipos de documento, plantillas, configuración, copias, exportar | Sí | No (403); el edil puede **leer** la configuración | No (403) |

«Revisión y aprobación»: el aplicativo tiene un solo paso, «marcar como revisado», que hacen el edil o el administrador. No existe un estado separado de «aprobado»; ver P-11 en pendientes.

Reglas que se mantienen: nunca queda la JAL sin administrador activo; al cambiar el rol o desactivar a alguien se cierran sus sesiones; toda cuenta nueva debe cambiar la contraseña al primer ingreso; sin firma registrada no se puede emitir.

## 3. Usuarios

Fuente: exporte `users_export` de la base anterior (10 registros, una sola JAL). Antes de configurar, producción tenía 3 cuentas (1 administrador y 2 de prueba). **Aplicado en producción el 24-11-2026** con autorización y respaldo previo: quedan activos 1 administrador, 3 ediles y 1 auxiliar; las 2 cuentas de prueba quedaron desactivadas.

| Resultado del análisis | Cantidad | Qué se hizo |
|---|---|---|
| Duplicados (mismo correo o mismo nombre) | 0 | — |
| Listos para configurar: administrador (cuenta institucional existente), 3 ediles y 1 auxiliar con correo real | 5 | Incluidos en el archivo privado de configuración |
| Ediles con correo de relleno (`correo@parcialN.com`) | 3 | Pendientes: falta el correo real (P-01) |
| Cuenta de prueba (nombre de dos letras) | 1 | No se crea (P-02) |
| Cuenta del desarrollador con rol administrador | 1 | No se crea hasta que se decida (P-03) |
| Cargos vacíos o con espacios sobrantes | 5 vacíos, 2 con espacios | Se recortan los espacios; los vacíos quedan vacíos (sale el cargo genérico del rol) |
| Sin consentimiento de datos aceptado | 2 | El sistema lo pide al primer ingreso |

Lo que **no** se puede migrar desde el exporte y cada persona debe hacer al entrar: contraseña (el exporte no trae claves; se generan temporales que obligan a cambiarse), firma (sin firma no puede emitir) y verificación en dos pasos (un edil la tenía activa; debe volver a activarla).

## 4. Plantillas documentales

Revisadas una por una (texto, variables, encabezados, pies, imágenes y márgenes). Se generaron con datos ficticios y se convirtieron a PDF con LibreOffice; las variables quedaron todas llenas y el formato (escudos, encabezado, pie, márgenes) se conserva.

| Tipo (código del exporte) | Plantilla | Variables que llena el formulario | Variables automáticas | Estado |
|---|---|---|---|---|
| Comunicado Oficial (CO) | `Comunicado Oficial.docx` | fecha, destinatario, asunto, contenido | firma_img, nombre_encargado, cargo | Verificado |
| Citación a Sesión (CS) | `Citaciones Sesiones.docx` | nombre_directivo, **cargo_citado**, nombre_entidad, direccion_entidad, tema, lugar, fecha, hora, nombre_comuna, motivo | firma_img, nombre_encargado, cargo, **jal_correo** | Verificado, con 2 correcciones (abajo) |
| Certificado Labor Social (CL) | `Carta Labor Social.docx` | fecha, universidad, nombre, tipodocumento, numerodocumento, lugardocumento, direccion, celular, correo, programa, numerohoras, lugarservicio, fechainicial, fechafinal, numeroperiodo | firma_img, nombre_encargado, cargo | Verificado |
| Certificado de Residencia | `Certificado de Residencia.docx` | fecha, nombre, tipodeidentificacion, numerodocumento, lugardedocumento, dirección, tiemporesidencia, telefono, correo | firma_img, nombre_encargado, cargo | Verificado |
| Certificado de Liderazgo | `Certificado Liderazgo.docx` | fecha, nombre, tipodocumento, numerodocumento, direccion, tiempo | firma_img, nombre_encargado, cargo | Verificado; el exporte lo marca inactivo |
| Constancia de Residencia (CR) | Sin plantilla en el repositorio | cedula, nombre_completo, direccion, barrio, tiempo_residencia, motivo | — (documento generado por el sistema) | Falta la plantilla propia (P-05) |

**Correcciones hechas en `Citaciones Sesiones.docx`** (solo estas, el resto del documento queda igual):

1. En el bloque del destinatario la plantilla usaba `{cargo}`, que es el cargo de **quien firma**: la citación salía con «Edil» debajo del nombre del secretario citado. Ahora usa `{cargo_citado}`, un campo nuevo opcional «Cargo del citado». La migración `20260101000031` lo agrega al tipo existente (es reversible).
2. Donde la plantilla pedía responder al «siguiente correo institucional» había un marcador `XXXXX@XXXXXX` resaltado en amarillo, que salía así en cada citación. Ahora usa `{jal_correo}`, el correo institucional de «Configuración». Se quitó solo el resaltado de ese marcador.

**Variables automáticas disponibles para cualquier plantilla** (no hay que crearlas como campos):

| Variable | Valor |
|---|---|
| `{numero_radicado}` | Radicado asignado al documento |
| `{fecha_expedicion}` | Fecha de emisión en letras |
| `{nombre_encargado}`, `{cargo}`, `{firma_img}` | Nombre, cargo y firma de quien firma (el edil, si se emite a su nombre) |
| `{jal_name}`, `{doc_type_name}`, `{beneficiary_name}`, `{beneficiary_id}` | Nombre de la JAL, del tipo y de la persona atendida |
| `{jal_nombre_corto}`, `{jal_ciudad}`, `{jal_direccion}`, `{jal_telefono}`, `{jal_correo}`, `{jal_sitio_web}` | **Nuevas.** Datos de contacto de «Configuración» |

Ninguna plantilla actual imprime `{numero_radicado}`: el radicado queda en el sistema y en el nombre del archivo, pero no en la hoja (P-06).

## 5. Configuración institucional parametrizable

Antes, la ciudad («Medellín, fecha») y los datos de contacto estaban fijos en el código o solo dentro de cada Word. Ahora:

- **«Configuración» → «Datos de contacto»** (administrador): nombre corto, ciudad, dirección, teléfono, correo institucional y sitio web. Se guardan en `jals.config.institucion` y llenan las variables `{jal_*}`. La ciudad se usa también en los documentos sin plantilla; si se deja vacía sigue saliendo «Medellín», así que nada cambia para la JAL actual.
- **«Usuarios»**: el administrador puede poner el **cargo** de cada persona al crearla o editarla (antes solo lo podía poner cada quien en su perfil).
- **Interfaz**: `VITE_JAL_NOMBRE` y la nueva `VITE_JAL_CIUDAD` (documentos preparados sin conexión), ver `frontend/.env.example`.
- **`backend/scripts/configurar-jal.js`**: aplica de una vez datos de la JAL, tipos y usuarios desde un JSON.

### Archivo de configuración

Ejemplo con datos ficticios versionado en [`backend/config-jal/ejemplo.json`](../../backend/config-jal/ejemplo.json). Cualquier otro `.json` de esa carpeta lo ignora Git. El archivo real de la Comuna 12 está **fuera del repositorio**, en la carpeta privada del proyecto (`configuracion-real-2026-11-24/configuracion-comuna12.privado.json`).

```bash
cd backend
# 1. Revisión: muestra el plan (correos enmascarados) y revisa las plantillas. No cambia nada.
node scripts/configurar-jal.js --archivo config-jal/mi-jal.json
# 2. Aplicar (con autorización, contra la base indicada en DATABASE_URL):
node scripts/configurar-jal.js --archivo config-jal/mi-jal.json --aplicar --respaldo /ruta/privada
```

Al aplicar, el script: guarda primero un respaldo JSON de las filas que va a tocar (sin contraseñas, secretos ni firmas); hace todo en una sola transacción; crea las cuentas nuevas con contraseña temporal aleatoria y cambio obligatorio, escrita solo en un archivo con permisos 600 dentro de la carpeta de respaldo; y deja un registro `jal.config.script` en la auditoría. Nunca borra, nunca cambia la contraseña de alguien que ya existe, no crea tipos y no deja la JAL sin administrador. Aplicarlo dos veces no cambia nada la segunda vez. Las personas que están en la base y no en el archivo solo se reportan.

## 6. Procedimientos

### Agregar un usuario
1. «Usuarios» → «Nuevo usuario»: nombre, correo, rol, **cargo** y una contraseña temporal (o agréguelo al archivo de configuración y aplique el script).
2. Entregue la contraseña por un canal privado. Al entrar, la persona la cambia, acepta el tratamiento de datos y registra su firma en «Mi perfil».
3. Un edil sin firma no puede emitir; revise que la tenga antes de que un auxiliar genere documentos a su nombre.

### Agregar o cambiar una plantilla
1. En Word, escriba las variables entre llaves simples: `{nombre}`, `{fecha}`. Las mayúsculas y tildes no importan (`{Dirección}` = `direccion`). Use las automáticas de la sección 4 para firma, cargo, radicado y datos de contacto.
2. «Tipos de documento» → cree o edite el tipo, defina un campo por cada variable que no sea automática y suba el `.docx`. El panel avisa si la plantilla usa variables sin campo.
3. Genere un documento de prueba con datos ficticios, descárguelo en PDF y revise que nada quede como `{variable}` ni en blanco.
4. Para revisar todas las plantillas de una vez: `node scripts/configurar-jal.js --archivo <config>` (sección «Plantillas de los tipos activos»).

### Replicar en otra JAL
Siga el procedimiento de [Estrategia multi-JAL](../08_REPLICACION/ESTRATEGIA_MULTIJAL.md) (instalación independiente por JAL) y, en el paso de configuración:
1. Copie `config-jal/ejemplo.json` a `config-jal/<jal>.json` y complételo: nombre, **código de dependencia propio**, datos de contacto, tipos que aplican y usuarios.
2. Reemplace las plantillas de la Comuna 12: los encabezados y pies (escudos, dirección, teléfonos, lema) son propios de cada JAL y están dentro de los `.docx`. Donde sea posible use `{jal_direccion}`, `{jal_telefono}` y `{jal_correo}` en vez de escribirlos.
3. Defina `VITE_JAL_NOMBRE` y `VITE_JAL_CIUDAD` en el frontend.
4. Ejecute el script sin `--aplicar`, revise el plan y aplíquelo. Haga la prueba de humo con datos ficticios.

## 7. Archivos modificados

| Archivo | Cambio |
|---|---|
| `backend/src/utils/institucion.js` (nuevo) | Datos de contacto por JAL, variables `{jal_*}` y lista única de variables automáticas |
| `backend/src/utils/configuracionJal.js` (nuevo) | Validación del archivo, plan de cambios y revisión de plantillas |
| `backend/scripts/configurar-jal.js` (nuevo) | Script de configuración con respaldo previo |
| `backend/config-jal/ejemplo.json` (nuevo) | Ejemplo con datos ficticios |
| `backend/migrations/20260101000031-add-cargo-citado-to-citaciones.js` (nuevo) | Campo «Cargo del citado» en la citación |
| `backend/plantillas/Citaciones Sesiones.docx` | `{cargo_citado}` y `{jal_correo}` (sección 4) |
| `backend/seeders/20260101000002-doc-types.js` | Campo `cargo_citado` para instalaciones nuevas |
| `backend/src/validations/jalConfig.js`, `controllers/jalConfigController.js` | Datos de contacto en la configuración |
| `backend/src/validations/users.js`, `controllers/usersController.js`, `services/usersService.js` | El administrador asigna el cargo |
| `backend/src/services/documentService.js`, `documentGeneratorService.js` | Variables `{jal_*}` y ciudad configurable |
| `backend/src/controllers/docTypesController.js` | La revisión de plantillas del panel conoce las variables nuevas |
| `frontend/src/pages/JalConfigPage.jsx`, `UsersPage.jsx` | Campos «Datos de contacto» y «Cargo» |
| `frontend/src/services/clientDocumentGenerator.js`, `frontend/.env.example` | `VITE_JAL_CIUDAD` |
| `.gitignore` | Archivos reales de configuración y respaldos fuera de Git |
| Pruebas: `src/__tests__/configuracionJal.test.js`, `tests/integration/configuracion-institucional.integration.test.js` | 9 + 18 pruebas nuevas |

## 8. Pruebas realizadas

Entorno: PostgreSQL 16 local con migraciones y seeders, LibreOffice local, datos ficticios. Ninguna prueba tocó producción. La base de producción solo se **leyó** (estructura, tipos de documento y conteos de usuarios por rol) para comparar.

| # | Flujo | Resultado |
|---|---|---|
| 1 | Acceso de usuarios por rol | Verificado (pruebas de integración) |
| 2 | Roles y permisos (tabla de la sección 2) | Verificado: 7 rutas × 3 roles, más tipos, revisión y configuración |
| 3 | Selección de plantillas | Verificado: los 4 tipos con plantilla oficial activos |
| 4 | Autocompletado (firma, cargo, nombre del edil, datos de contacto) | Verificado |
| 5 | Generación DOCX y PDF | Verificado; PDF revisado visualmente (formato conservado) |
| 6 | Radicado con el código de dependencia configurado | Verificado (`AÑO-CÓDIGO-SAL-NNNNNN`) |
| 7 | Almacenamiento | Verificado solo en la base de datos. Drive, Storage y agente local: **no probados** aquí |
| 8 | Revisión | Verificado (edil sí, auxiliar no) |
| 9 | Impresión | Solo el PDF. **No** se imprimió en papel ni se abrió en Word |
| 10 | Consulta y reportes | Verificado acceso por rol; contenido de reportes cubierto por las pruebas existentes |
| — | Script de configuración | Revisión, aplicación, respaldo, contraseñas temporales e idempotencia probados en base local |
| — | Suites completas | Backend: lint y 507 pruebas pasan. Frontend: lint, 136 pruebas y compilación pasan |
