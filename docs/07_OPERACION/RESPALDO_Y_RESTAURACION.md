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
| **Google Drive automático** | El mismo zip del panel, programado, y copia de cada documento emitido | Igual que el anterior | **Bloqueado**: Drive no conectado en producción |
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

## 5. Mejoras pendientes [Propuesta]

1. Herramienta de restauración para los zip del panel y de Drive, o eliminar esa vía y dejar solo el respaldo diario (`pg_dump`).
2. Cifrado de los zip del panel y de Drive en origen.
3. Código de salida distinto de 0 en `gestor.py` cuando la restauración falla (los scripts nuevos de `deploy/backup/` ya lo hacen).
4. ~~Probar el respaldo contra Supabase~~: lo hace el workflow diario en cuanto se configuren los secretos. La primera ejecución real queda pendiente de esa configuración.

## 6. Archivos de los documentos: tres destinos

Cada documento emitido (DOCX y PDF) se guarda en tres destinos. No son tres cuentas de Drive:

| Destino | Papel | Quién copia |
|---|---|---|
| Google Drive de la JAL | Almacenamiento **principal** de los definitivos | El backend, desde la cola |
| Equipo de la JAL | Respaldo **independiente** | `scripts/agente_respaldo_local.js`, que se conecta hacia el servidor (no abre puertos) |
| Supabase Storage privado (`documentos-temporales`) | Depósito **temporal** de lo reciente y lo pendiente | El backend, desde la cola |

### Flujo

1. Al crear el documento se registra la huella SHA-256 y el tamaño de la versión emitida, y una fila por copia en `document_copies` (estado `pendiente`). El documento lleva un id único y, si viene de sin conexión, `client_local_id`: reenviarlo no crea otro.
2. El binario queda en Postgres como bandeja de entrada acotada (`STORAGE_INBOX_MAX`) hasta que haya **dos** copias verificadas fuera de Postgres (Drive, Storage o el equipo). Postgres no es el almacén.
3. **Primero Drive:** la cola sube desde la bandeja (búsqueda idempotente por `appProperties`: un reintento no duplica), compara la huella que devuelve Drive y guarda el id del archivo.
4. **Después Storage:** con Drive verificado, la cola sube a Storage, **descarga y compara la huella**. Con Drive y Storage verificados se vacía la bandeja. Excepción: si Drive no confirma en `DRIVE_FIRST_GRACE_MIN` (30) minutos o queda en atención (revocado, sin cuota), Storage se crea igual para no depender solo de la bandeja.
5. El agente del equipo pide lo pendiente, escribe en un temporal, renombra, calcula la huella del archivo **ya escrito** y la confirma. El servidor la rechaza si no coincide.
6. La copia temporal se retira solo cuando Drive y el equipo están verificados, pasó `TEMP_RETENTION_DAYS` y Drive confirma **en ese momento** que el archivo sigue ahí con la misma huella. Nunca se retira la última copia.

En pantalla se ven por separado el **almacenamiento** (guardando, guardado temporal, guardado en Drive, requiere atención) y el **respaldo** (pendiente, respaldado en el equipo, requiere atención). El administrador ve el detalle en *Copias de seguridad › Copias de los documentos*.

### Fallas

| Falla | Qué pasa |
|---|---|
| Tiempo agotado, servicio caído, archivo corrupto | Reintento con espera de 1, 5, 15, 60 y 360 minutos; tras 8 intentos queda en *requiere atención* y se avisa |
| Permisos, autorización revocada, cuota llena, Drive no conectado, origen ausente | Se detiene al primer intento y se avisa. Al reconectar Drive las copias se reanudan solas; también hay un botón *Reintentar* |
| Storage al 70 % de `STORAGE_QUOTA_MB` | Aviso |
| Storage al 90 %, o demasiados documentos esperando Storage | Se rechazan documentos nuevos con un mensaje claro (507 `STORAGE_FULL`) |
| Render se reinicia a mitad | La fila vuelve a estar disponible al vencer su arriendo (10 minutos) y se termina |
| Equipo apagado | Las copias locales siguen pendientes y se ven así; al encenderlo, el agente las retoma |
| Descarga sin ninguna copia verificada | 503 y aviso. Un documento ya emitido **nunca** se regenera; solo un PDF que nunca se emitió (falló la conversión) se genera una vez desde el DOCX verificado |

Las descargas siguen autorizadas por usuario, rol y JAL (el autor, o edil/administrador de la misma JAL). Se sirven en este orden: Drive → Storage → Postgres, cada una comparada con la huella.

**Límite de Render gratuito:** el servicio se duerme tras 15 minutos sin tráfico, y entonces la cola no corre. Se reanuda al despertar: con cualquier petición, con el keepalive (05:00 a 21:00) o cuando el agente local consulta. Un documento creado de noche puede quedar en Storage o Postgres hasta la mañana; sigue protegido mientras tanto.

### Configuración (sin secretos en el repositorio)

En Render, *Environment*: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (clave de servicio, nunca en el frontend), `STORAGE_BUCKET` (por defecto `documentos-temporales`), `STORAGE_QUOTA_MB` (1024), `STORAGE_INBOX_MAX` (25), `TEMP_RETENTION_DAYS` (7), `DRIVE_FIRST_GRACE_MIN` (30) y `LOCAL_AGENT_TOKEN` (32 caracteres o más, aleatorio). En Supabase › Storage, crear el bucket `documentos-temporales` **privado**. Sin las dos primeras variables el sistema funciona igual, pero los archivos quedan en Postgres hasta que Drive y el equipo los confirman.

Equipo de la JAL: Node 18 o superior. Definir las variables de usuario `GESTOR_URL` y `LOCAL_AGENT_TOKEN` (el mismo valor de Render) y programar `recibir_documentos.bat` al iniciar sesión. Los archivos quedan en `documentos_locales/<jal>/<año>/<tipo>/<radicado>_<id>.<formato>` y un manifiesto diario en `documentos_locales/manifiestos/`. Esa carpeta debe estar en un disco cifrado (BitLocker) con acceso restringido.

### Respaldo de la base con manifiesto

`respaldar.sh` genera además `gestor_jal_<fecha>.manifiesto.csv`: por documento, huellas, y estado y ubicación de cada copia. Con el respaldo de la base y el manifiesto se sabe qué archivo corresponde a cada documento y dónde buscarlo.

**Custodia de claves:** `BACKUP_PASSPHRASE` en GitHub y en un gestor de contraseñas fuera de GitHub, a cargo del responsable técnico; `SUPABASE_SERVICE_ROLE_KEY` y `LOCAL_AGENT_TOKEN` solo en Render (y el token también en el equipo). Si se filtra el token del agente: cambiarlo en Render y en el equipo; no da acceso a nada más que a las copias pendientes.

### Migración de los binarios existentes

`backend/scripts/migrar_archivos.js` (reanudable e idempotente; escribe un informe JSON sin datos personales):

1. `node scripts/migrar_archivos.js` — ensayo: cuenta lo que haría, no cambia nada.
2. `node scripts/migrar_archivos.js --aplicar` — registra huellas y crea las copias pendientes. **No vacía Postgres.** Requiere aprobación para producción.
3. Esperar a que Drive y el equipo confirmen (panel de administración).
4. `node scripts/migrar_archivos.js --liberar-bd --confirmar` — vacía el binario de Postgres solo donde Drive (comprobado en ese momento) y el equipo tienen copia verificada. Hacer antes un respaldo diario. Luego `VACUUM FULL documents;` en horario sin uso para devolver el espacio.
5. Reversión: `node scripts/migrar_archivos.js --rehidratar` vuelve a llenar Postgres desde las copias verificadas. Las tablas nuevas son aditivas: el código anterior las ignora.

Los documentos con borrado lógico se dejan como están salvo que se pase `--incluir-eliminados`.

### Restaurar un documento

- `node scripts/restaurar_documento.js <id> pdf --extraer` escribe el archivo desde la mejor copia verificada.
- Si Drive y Storage lo perdieron: `node scripts/restaurar_documento.js <id> pdf --reponer documentos_locales/.../archivo.pdf`. Solo se acepta si la huella coincide con la emitida; el archivo vuelve a Postgres y la cola lo copia de nuevo a Drive.
- Pérdida de la base: restaurar el respaldo diario (sección 1); los binarios que ya no estaban en Postgres se reponen desde Drive o el equipo con el manifiesto.

### Objetivos propuestos [Propuesta, pendiente de aprobación]

| | Base de datos | Archivos de documentos |
|---|---|---|
| RPO | 24 h (respaldo diario) | 0 para lo aceptado: un documento no se confirma sin una copia en Postgres o Storage; la copia en Drive, en minutos mientras Render está despierto |
| RTO | 1 día hábil | Un documento: minutos (`restaurar_documento.js`). Todos: depende del volumen de Drive; con el volumen actual, menos de una hora |
