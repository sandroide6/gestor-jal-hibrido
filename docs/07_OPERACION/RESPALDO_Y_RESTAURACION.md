# Respaldo y restauración

## 1. Respaldo diario cifrado (recomendado)

Desde las correcciones de la auditoría del 05-11-2026 hay un respaldo automático de la base de Supabase que **se restaura y se verifica cada vez que se genera**:

| Pieza | Qué hace |
|---|---|
| `deploy/backup/respaldar.sh` | `pg_dump` (formato custom, esquema `public`) cifrado con gpg AES256, más `.conteos` (filas por tabla) y `.sha256`. Sin `BACKUP_PASSPHRASE` no corre |
| `deploy/backup/restaurar.sh` | Comprueba la huella, descifra, `pg_restore --clean --single-transaction` y compara los conteos. Sale con código distinto de 0 si algo no cuadra. Exige `--confirmar`, y además `--permitir-produccion` si el destino parece Supabase |
| `.github/workflows/respaldo-diario.yml` | Cada día a las 07:30 UTC (02:30 en Colombia): respalda, restaura en un PostgreSQL 17 vacío, compara, mide el tamaño de la base y guarda el respaldo cifrado 30 días como artefacto. Si falla, avisa por correo de GitHub y por `ALERT_WEBHOOK_URL` |
| Job `respaldo` de la CI | Ensaya los dos scripts en cada PR con una base migrada y sembrada |

**Configuración (la hace el dueño del repositorio, una vez):** en GitHub › *Settings › Secrets and variables › Actions* crear los secretos `SUPABASE_DB_URL` (cadena del *session pooler*) y `BACKUP_PASSPHRASE` (frase larga, guardada también fuera de GitHub), y opcionalmente `ALERT_WEBHOOK_URL` y la variable `DB_SIZE_ALERT_MB`. Luego lanzar el workflow a mano con *Run workflow* y comprobar que termina en verde.

El repositorio es público: cualquiera con cuenta de GitHub puede descargar los artefactos. Por eso el respaldo **siempre** va cifrado y la frase nunca se escribe en el repositorio ni en los registros.

**Restaurar:** ver la sección 4 del [Runbook de incidentes](RUNBOOK_INCIDENTES.md#4-restaurar-un-respaldo). Evidencia de los ensayos (base vacía con PDF idéntico byte a byte, archivo alterado rechazado, frase incorrecta rechazada, protección de producción): `auditoria/correcciones-2026-11/evidencias/05-respaldo-restauracion.txt` en la carpeta de entrega.

## 1.1 Otros mecanismos de respaldo

| Mecanismo | Qué contiene | Cómo se restaura | Estado |
|---|---|---|---|
| **Scripts** `python gestor.py backup` (`scripts/backup.py`) | Volcado SQL completo (`database.sql`) y carpeta de documentos en disco, en un zip | `python gestor.py restore <zip>` (`scripts/restore.py`) | **Verificado tras corrección** (29-10-2026) |
| **Copia completa desde el panel** (Copias de seguridad › descargar; `GET /v1/admin/backup`) | Zip por JAL con usuarios, plantillas, tipos, documentos y archivos | **No hay** procedimiento ni herramienta de restauración | Respaldo verificado (S36); restauración pendiente |
| **Google Drive** | El zip del panel (bajo demanda) y copia de cada documento emitido | Igual que el anterior | **Bloqueado**: Drive no conectado en producción |
| **Respaldo diario cifrado** (sección 1) | Base completa (esquema `public`, incluye PDF, DOCX y firmas) | `deploy/backup/restaurar.sh` | **Verificado** en cada ejecución y en la CI (05-11-2026) |
| **Copias propias de Supabase** | Dependen del plan contratado | Panel de Supabase | No verificado; el plan gratuito puede no incluir copias restaurables [Supuesto: confirmar el plan] |

**Ninguno de los zip está cifrado** (el respaldo diario de la sección 1 sí). Contienen datos personales de ciudadanos y deben guardarse en medios cifrados con acceso restringido. Solo los tokens OAuth de Drive se cifran (con `ENCRYPTION_KEY`).

## 2. Qué se probó

Detalle en [respaldo-restauracion.txt](../11_CALIDAD/evidencias/2026-10-29/respaldo-restauracion.txt). Con una base de prueba con datos ficticios:

- **Antes de la corrección:** al restaurar sobre la misma base con un dato modificado, el script mostró "Restauración completada" con 83 errores y **el dato no volvió**. Restaurar en una base vacía sí funcionaba.
- **Después de la corrección** (`pg_dump --clean --if-exists --no-owner --no-privileges`; `psql -v ON_ERROR_STOP=1 --single-transaction`):

| Escenario | Resultado |
|---|---|
| A. Base alterada (dato modificado, auditoría borrada, usuario agregado), restaurar sobre la misma base | Estado idéntico al original, 0 errores |
| B. Respaldo antiguo (sin `--clean`) sobre una base con datos | Se detiene, informa "no se aplicó ningún cambio" y la base queda intacta |
| C. Respaldo nuevo en base vacía | Correcto |
| D. Falla `pg_dump` | Informa y no deja un zip incompleto |

**Límites de la prueba:** solo Linux; no se probó contra Supabase; `gestor.py` termina con código 0 aunque la restauración falle (leer los mensajes `[OK]`/`[ER]`).

## 3. Procedimiento de restauración (scripts)

1. Detener el backend para que nadie escriba durante la restauración.
2. Hacer un respaldo del estado actual, aunque esté dañado.
3. `python gestor.py restore ruta/backup_AAAAMMDD_HHMMSS.zip`.
4. Si el respaldo es **anterior al 31-10-2026** (sin `--clean`), restaurarlo en una base **vacía** y luego apuntar `DATABASE_URL` a ella.
5. Arrancar el backend, revisar `/health`, contar documentos y usuarios, abrir un PDF.
6. Registrar la restauración (fecha, motivo, respaldo usado, resultado) en el registro de incidentes.

## 4. Política propuesta [Propuesta, pendiente de aprobación]

| Parámetro | Propuesta | Justificación |
|---|---|---|
| RPO (pérdida máxima aceptable) | 24 horas | Volumen bajo de documentos diarios; los documentos también se entregan impresos |
| RTO (tiempo máximo para volver a operar) | 1 día hábil | Hay alternativa manual temporal (Word) |
| Frecuencia | Diaria automática (workflow «Respaldo diario», ya implementado) y una mensual descargada y guardada fuera de línea | |
| Retención | 30 diarias (los artefactos del workflow caducan a los 30 días), 12 mensuales fuera de línea | Ajustar a la tabla de retención documental cuando exista |
| Ensayo de restauración | Trimestral, en una base de prueba, con registro | Una copia que no se ha restaurado no está probada |
| Cifrado | El respaldo diario ya sale cifrado (gpg AES256). Los zip del panel y de Drive: guardarlos en un destino cifrado o cifrarlos antes de moverlos | Ley 1581, principio de seguridad |
| Responsable | Responsable técnico designado por la Subsecretaría | |

Para pasar el Gestor a otras cuentas de la nube, de la nube a un computador o al revés, y para el plan de emergencia con Excel y Word, ver [Trasladar o restaurar el Gestor JAL en otro entorno](TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md).

## 5. Mejoras pendientes [Propuesta]

1. Herramienta de restauración para los zip del panel y de Drive, o eliminar esa vía y dejar solo el respaldo diario (`pg_dump`).
2. Cifrado de los zip del panel y de Drive en origen.
3. Código de salida distinto de 0 en `gestor.py` cuando la restauración falla (los scripts nuevos de `deploy/backup/` ya lo hacen).
4. ~~Probar el respaldo contra Supabase~~: lo hace el workflow diario en cuanto se configuren los secretos. La primera ejecución real queda pendiente de esa configuración.

## 6. Archivos de los documentos

| Destino | Papel | Quién copia |
|---|---|---|
| Google Drive de la JAL | Almacenamiento **principal** | El backend, al crear el documento y desde la cola |
| Supabase Storage privado (`documentos-temporales`) | Copia **temporal** de capacidad limitada | El backend, desde la cola |
| Equipo de la JAL | Respaldo **independiente**, en una carpeta normal | El programa de respaldo (tarea programada de Windows), que se conecta hacia el servidor |
| Disco externo | Segunda copia **manual** del administrador | Se copia a mano y se verifica con un comando |
| Supabase Postgres | Tablas, usuarios, auditoría, huellas, ubicaciones y estados | — |

Postgres y Storage son el mismo proyecto de Supabase: **no** cuentan como respaldos independientes entre sí. El disco del servidor en Render es efímero y nunca cuenta como copia.

### Flujo de un documento

1. Al crearlo se registran la huella SHA-256 y el tamaño de la versión emitida y una fila por copia en `document_copies`. El envío lleva `client_local_id`: un doble clic, un reintento o un tiempo agotado devuelven el mismo documento.
2. **Antes de responder** (hasta `SAVE_NOW_TIMEOUT_MS`, 25 s) se intenta guardarlo en Drive y verificar la huella que calcula Drive. Si Drive falla, la pantalla **no** muestra éxito: dice que el radicado quedó asignado y que el archivo está provisionalmente en el sistema, y la cola sigue intentando.
3. Después se intenta la copia temporal en Storage (subir, volver a descargar y comparar la huella). Si Drive no confirma en `DRIVE_FIRST_GRACE_MIN` (30) minutos o queda en atención, Storage se crea igual para no depender solo de la bandeja de Postgres.
4. Postgres guarda el binario solo como **bandeja** (`STORAGE_INBOX_MAX` documentos): se vacía cuando Drive está verificado y Storage ya no está reintentando (o hay dos copias verificadas). Si la bandeja se llena, es decir, si ni Drive ni Storage responden, se rechazan documentos nuevos con un mensaje claro (507).
5. El programa del equipo pide lo pendiente, comprueba el espacio libre, descarga a un archivo `.parcial`, verifica tamaño y huella del archivo **ya escrito**, lo renombra y confirma. El servidor solo marca **respaldado** si coinciden.
6. La copia temporal se retira cuando Drive (comprobado en ese momento) y el equipo (verificado hace menos de `LOCAL_MAX_AGE_DAYS`) la tienen, y pasó `TEMP_RETENTION_DAYS`. Si el equipo ya la tenía antes de subirla, no se crea.
7. Los históricos pueden salir de Drive solo con el procedimiento de archivo (más abajo).

En pantalla se ven por separado el **almacenamiento** (guardando, guardado temporal, guardado en Drive, archivado, requiere atención) y el **respaldo** (pendiente, pendiente sin copia temporal, respaldado en el equipo, requiere atención).

### Espacio: política de limpieza

**Storage (temporal):** presupuesto `STORAGE_BUDGET_MB` (por defecto el 80 % de `STORAGE_QUOTA_MB`), aviso desde `STORAGE_WARN_PCT` (70 %) del presupuesto.

- Con espacio: se retiran los elegibles (regla del paso 6).
- En el presupuesto: se retiran primero los elegibles sin esperar la retención. Si no hay elegibles (el equipo no ha confirmado), **no se borra nada**: se dejan de crear temporales, los documentos siguen guardándose en Drive y se marcan *respaldo pendiente · sin copia temporal*. Esas copias esperan sin gastar intentos y se reanudan solas cuando hay espacio.
- Cada retiro se marca primero `retirando` con un `UPDATE` condicional (dos tareas no retiran la misma copia; un corte se completa en la siguiente pasada) y queda con `retired_at`, `retire_reason` y una entrada en la auditoría.

**Drive (principal):** guarda los activos y los históricos que aún no tienen respaldo suficiente. Drive + equipo permiten limpiar Storage, **no** retirar Drive. Esta primera versión **no borra nada de Drive automáticamente**: el panel muestra candidatos y motivos de bloqueo, y el retiro es un procedimiento explícito.

### Procedimiento de archivo histórico de Drive

Un archivo de Drive es candidato si su documento tiene más de `DRIVE_ACTIVE_DAYS` (730) días. Solo está **autorizado** si tiene copia verificada en el equipo (verificada hace menos de `LOCAL_MAX_AGE_DAYS`) **y** en un disco externo **distinto** (verificado hace menos de `EXTERNAL_MAX_AGE_DAYS`, 180).

1. Copiar la carpeta de documentos del equipo al disco externo (Explorador o `robocopy <carpeta> E:\GestorJAL /E`).
2. En el equipo: `verificar_disco_externo.bat E:\GestorJAL`. Compara cada archivo con la huella del manifiesto; el servidor solo lo marca verificado si coincide, y rechaza una carpeta del mismo disco del equipo. Pulsar un botón no marca nada.
3. Simulación: `node scripts/archivar_drive.js <jal_id>` (candidatos, autorizados, bloqueos y espacio recuperable).
4. Retiro: `node scripts/archivar_drive.js <jal_id> --aplicar --confirmar`. Vuelve a comprobar cada condición justo antes, manda el archivo a la **papelera** de Drive y lo marca `retirado` con motivo `archivo_historico`. El registro, las huellas y la ubicación local quedan en la aplicación.

**Papelera de Drive:** lo que está en la papelera **sigue ocupando cuota** y Google lo borra a los 30 días; el espacio se libera entonces. El programa nunca vacía la papelera de la cuenta. Mover archivos a otra carpeta de Drive no libera espacio.

**Si Drive se llena** y no hay históricos autorizados, el panel muestra el bloqueo. Las salidas reales son: hacer la copia al disco externo, ampliar el almacenamiento de Google (de pago) o decidir por escrito eliminar algo. No hay capacidad gratuita ilimitada.

**Consultar un histórico archivado:** la descarga responde que está archivado en el equipo de la JAL e indica la ruta; no hay descarga inmediata si el equipo está apagado. El administrador lo repone con `restaurar_documento.js --reponer`.

### Fallas

| Falla | Qué pasa | Tipo |
|---|---|---|
| Tiempo agotado, servicio caído, archivo corrupto | Reintento con espera de 1, 5, 15, 60 y 360 minutos; tras 8 intentos, *requiere atención* y aviso | Transitorio |
| Subida a Drive terminada pero la respuesta se perdió | Al reintentar se encuentra por `appProperties` y se verifica: no se duplica | Transitorio |
| Autorización de Drive revocada, cuota llena, sin permisos, Drive no conectado | Se detiene y avisa; al reconectar Drive se reanuda solo (o botón *Reintentar*) | Requiere acción |
| Storage lleno | Ver política de limpieza: Drive sigue, sin copia temporal | Requiere que el equipo confirme |
| Storage caído | Reintentos; la bandeja retiene el binario mientras tanto | Transitorio |
| Ni Drive ni Storage responden | La bandeja se llena y se rechazan documentos nuevos (507) | Requiere acción |
| Equipo apagado varios días | Lo local queda pendiente; Storage no se limpia; el panel muestra la última conexión | Esperable |
| Disco del equipo lleno o carpeta sin permisos | El programa no escribe, lo informa (`sin_espacio`, `permisos`) y el servidor reintenta con espera | Requiere acción |
| Archivo local borrado o modificado | La verificación diaria lo detecta, la copia vuelve a pendiente y se descarga de nuevo; el archivo distinto se aparta como `*.diferente-<fecha>` (no se pisa) | Se repara solo |
| Disco del equipo perdido | Sus copias dejan de estar vigentes a los `LOCAL_MAX_AGE_DAYS` y bloquean limpiezas; reinstalar el programa en otro equipo descarga todo de nuevo desde Drive | Requiere acción |
| Corte a mitad de una descarga o reinicio de Windows | Queda un `.parcial` y un candado viejo; la siguiente ejecución los reemplaza | Transitorio |
| Render se reinicia o se duerme | Todo está en Postgres; las filas vuelven al vencer su arriendo (10 min). La cola corre al despertar (petición, keepalive o el equipo consultando) | Transitorio |
| Alguien borra un archivo de Drive | La verificación periódica (`DRIVE_REVERIFY_DAYS`) o la previa a una limpieza lo detecta y se vuelve a subir desde otra copia verificada | Se repara solo |
| Credencial del equipo filtrada | Revocarla en el panel; el programa se detiene. Solo daba acceso a las copias de esa JAL | Requiere acción |

Las descargas siguen autorizadas por usuario, rol y JAL, y solo entregan bytes que coinciden con la huella emitida (Drive → Storage → Postgres). Un documento emitido **nunca** se regenera.

### Configuración (sin secretos en el repositorio)

En Render, *Environment*: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `STORAGE_BUCKET`, y opcionales `STORAGE_QUOTA_MB`, `STORAGE_BUDGET_MB`, `STORAGE_WARN_PCT`, `STORAGE_INBOX_MAX`, `TEMP_RETENTION_DAYS`, `DRIVE_FIRST_GRACE_MIN`, `LOCAL_MAX_AGE_DAYS`, `LOCAL_REVERIFY_DAYS`, `DRIVE_REVERIFY_DAYS`, `DRIVE_ACTIVE_DAYS`, `EXTERNAL_MAX_AGE_DAYS`, `SAVE_NOW_TIMEOUT_MS` (valores por defecto en `backend/.env.example`). `LOCAL_AGENT_TOKEN` **ya no se usa** y puede borrarse: cada equipo tiene su credencial, creada en el panel.

Equipo de la JAL: ver [PROGRAMA_DE_RESPALDO_WINDOWS.md](PROGRAMA_DE_RESPALDO_WINDOWS.md).

### Respaldo de la base con manifiesto

- **Qué y cuándo:** el flujo `Respaldo diario` (02:30) hace `pg_dump` cifrado (AES256) de toda la base, lo **restaura en una base vacía y compara filas**, y lo conserva 30 días como artefacto de GitHub (versionado por ejecución). Incluye `manifiesto.csv`: por documento, huellas, y estado y ubicación de cada copia. Al terminar registra la fecha en la aplicación (panel: *Último respaldo de la base*).
- **No incluye** los archivos de Storage ni de Drive: esos se protegen por sus propias copias y el manifiesto dice dónde está cada uno.
- **Con el equipo apagado** falta solo la copia local de lo emitido desde la última conexión; esos documentos están en Drive (y en Storage si hay espacio).
- El equipo guarda además un manifiesto diario en `<carpeta>/manifiestos/`.
- Conservar más de 30 días: descargar mensualmente un artefacto y guardarlo fuera de GitHub.

**Custodia de claves:** `BACKUP_PASSPHRASE` en GitHub y en un gestor de contraseñas fuera de GitHub, a cargo del responsable técnico (sin ella, los respaldos no se pueden abrir). `SUPABASE_SERVICE_ROLE_KEY` solo en Render. La credencial del equipo solo en ese equipo, cifrada con DPAPI; si se pierde, se crea otra en el panel.

### Migración de los binarios existentes

`backend/scripts/migrar_archivos.js` (reanudable e idempotente; informe JSON sin datos personales):

1. `node scripts/migrar_archivos.js` — simulación: cuenta lo que haría, no cambia nada.
2. `node scripts/migrar_archivos.js --aplicar` — registra huellas y crea las copias pendientes. **No vacía Postgres.** Si se corta, se vuelve a correr. Requiere aprobación para producción.
3. Esperar a que Drive y el equipo confirmen (panel).
4. `node scripts/migrar_archivos.js --liberar-bd --confirmar` — vacía el binario solo donde Drive (comprobado en ese momento) y el equipo tienen copia verificada. Hacer antes un respaldo.
5. **Recuperar el espacio de Postgres:** vaciar columnas no reduce el archivo de la tabla; hace falta `VACUUM FULL documents;` (bloquea la tabla unos segundos o minutos: en horario sin uso).
6. Reversión: `node scripts/migrar_archivos.js --rehidratar` vuelve a llenar Postgres desde copias verificadas. La migración 0030 es aditiva y tiene `down`.

### Restaurar

- Un documento: `node scripts/restaurar_documento.js <id> pdf --extraer [salida]` escribe la versión exacta desde la mejor copia verificada.
- Si Drive y Storage lo perdieron: `node scripts/restaurar_documento.js <id> pdf --reponer <archivo del equipo o del disco externo>`. Solo se acepta si la huella coincide con la emitida; vuelve a Drive y Storage por la cola.
- Sistema completo: restaurar el respaldo de la base (sección 1). Los registros conservan huellas y ubicaciones; los archivos están en Drive, en el equipo y en el disco externo, y se reponen con `--reponer` usando el manifiesto.

### Objetivos propuestos [Propuesta, pendiente de aprobación]

| | Base de datos | Archivos de documentos |
|---|---|---|
| RPO | 24 h (respaldo diario) | 0 para lo aceptado: se muestra como guardado solo con Drive verificado; mientras tanto queda en la bandeja o en Storage |
| RTO | 1 día hábil | Un documento: minutos (`restaurar_documento.js`). Todos: depende del volumen de Drive; con el volumen actual, menos de una hora |
