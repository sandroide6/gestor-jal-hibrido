# Trasladar o restaurar el Gestor JAL en otro entorno

Manual paso a paso para mover el Gestor JAL de un lugar a otro, o para levantarlo de nuevo si el lugar donde estaba deja de funcionar. Escrito el 27-11-2026. Es solo documentación: no cambia el código ni la producción.

Hay cuatro casos:

| Caso | De | A | Cuándo |
|---|---|---|---|
| [A](#a-de-la-nube-a-otras-cuentas-gratuitas) | Nube (Supabase + Render + Cloudflare) | Otras cuentas gratuitas de los mismos servicios | Se pierde una cuenta, se entrega a otra persona, se cierra un plan |
| [B](#b-de-la-nube-al-computador-de-la-jal) | Nube | Instalador local de Windows | Se acaba el plan gratuito, no hay presupuesto, la JAL prefiere trabajar sin internet |
| [C](#c-del-computador-de-la-jal-a-la-nube) | Instalador local | Nube | La JAL vuelve a tener nube o pasa a varias sedes |
| [D](#d-plan-de-emergencia-excel-word-y-drive) | Cualquiera | Excel, Word y Drive, a mano | Nada funciona y hay que seguir atendiendo |

Antes de cualquiera, lea la [regla de oro](#la-regla-de-oro-un-solo-entorno-oficial).

> **Quién lo hace.** Los casos A, B y C los hace el **responsable técnico**: tienen pasos con comandos. El caso D lo puede hacer el **secretario o el administrador** de la JAL sin perfil técnico.

---

## La regla de oro: un solo entorno oficial

**En cada momento solo un entorno emite radicados.** Si la nube y el computador están encendidos a la vez y los dos emiten, cada uno tiene su propio contador y los dos van a sacar el mismo número (`2026-JALC12-SAL-000045` dos veces, con documentos distintos). Eso rompe el consecutivo que exige el Acuerdo AGN 001 de 2024 y no se puede arreglar después sin un acta.

Por eso:

1. **Antes de mover**, se avisa a todos los usuarios la fecha y hora en que el entorno viejo deja de emitir.
2. **Desde esa hora**, en el entorno viejo nadie crea documentos. La forma segura es apagarlo (Render: *Suspend*; local: **Apagar** en el Centro de control).
3. **Se saca el respaldo después de esa hora**, no antes. Así no queda ningún radicado por fuera.
4. **El entorno nuevo empieza a emitir solo cuando pasó las comprobaciones** de su caso.
5. **El entorno viejo queda apagado, no borrado**, al menos 30 días, por si hay que volver atrás. Nadie lo vuelve a encender para emitir.
6. Se llena el [registro del traslado](#registro-del-traslado) al final de este manual.

No use un documento de prueba para comprobar el entorno nuevo: cada documento consume un radicado real. Para comprobar, use el libro de radicación (ver cada caso).

---

## Qué respaldos existen y para qué sirve cada uno

| Respaldo | Dónde se hace | Qué trae | Sirve para | Dónde se documenta |
|---|---|---|---|---|
| **Respaldo diario cifrado** (`gestor_jal_<fecha>.dump.gpg`, `.conteos`, `.sha256`) | Nube. GitHub › *Actions* › **Respaldo diario**, cada día a las 2:30 a. m. y a mano con *Run workflow*. Se guarda 30 días | Toda la base: usuarios, configuración, tipos, plantillas, documentos, contador de radicados, auditoría, registro de copias. **No trae** los archivos que ya salieron de la base hacia Drive y el depósito temporal | Casos A y B | [Respaldo y restauración §1](RESPALDO_Y_RESTAURACION.md#1-respaldo-diario-cifrado-recomendado) |
| **Copia del equipo** (carpeta `respaldo-AAAA-MM-DD-HHMM`) | Local. Automática al encender (si la última tiene más de un día) y a la 1 a. m.; a pedido con **Hacer una copia ahora**; a memoria con **Copiar a la memoria**. Se guardan las últimas 7 | La base local completa, con los archivos de los documentos, más las claves de esa instalación | Recuperar en el mismo computador o en otro computador con el instalador. **No sirve** para subir a la nube (ver caso C) | `deploy/windows-local/LEEME.md` (PR 60) |
| **Carpeta del programa de respaldo** (`Documentos\GestorJAL`) | Equipo de la JAL conectado a la nube, si está instalado el programa de respaldo | Cada PDF y DOCX emitido, ordenado por año y tipo, con el radicado en el nombre | Tener los documentos a mano; caso D; reponer archivos con `restaurar_documento.js --reponer` | [Programa de respaldo de Windows](PROGRAMA_DE_RESPALDO_WINDOWS.md) |
| **Google Drive de la JAL** | Nube, automática al emitir | Cada documento emitido | Igual que la anterior | [Respaldo y restauración §6](RESPALDO_Y_RESTAURACION.md#6-archivos-de-los-documentos) |
| **Libro de radicación en Excel** | Cualquier entorno: **Reportes › Libro de radicación › Descargar libro en Excel** | Todos los radicados del año en orden, con estado, anulaciones y huella del PDF. Segunda hoja: control de faltantes y repetidos | Comprobar cualquier traslado; caso D | [Cómo funciona el radicado §3](../14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md#3-dónde-aparece) |
| **Copia de seguridad (ZIP)** y **Exportar datos (ZIP)** | **Resumen › Copias y exportación** | Usuarios (sin contraseñas), plantillas, tipos, listado en Excel y los archivos que sigan dentro de la base | Caso D. **No hay** herramienta para volver a cargarlos en el Gestor | [Respaldo y restauración §1.1](RESPALDO_Y_RESTAURACION.md#11-otros-mecanismos-de-respaldo) |

**Ojo con los archivos en la nube.** Desde que Drive está conectado, el PDF y el DOCX de cada documento nuevo viven en Drive (y un tiempo en el depósito temporal de Supabase), no dentro de la base. El respaldo diario trae el registro y la huella de cada documento, pero no esos archivos. En el caso A no importa, porque el entorno nuevo vuelve a leer el mismo Drive. En el caso B sí importa: hay un paso para devolver los archivos a la base antes de respaldar.

---

## A. De la nube a otras cuentas gratuitas

Se mueve todo a cuentas nuevas de Supabase, Render y Cloudflare (y, si hace falta, de GitHub). El Drive de la JAL y el proyecto de Google Cloud **se quedan igual**: si se cambian, el Gestor deja de ver los documentos de Drive (el permiso `drive.file` solo deja ver lo que subió esa misma aplicación de Google).

**Respaldo que se usa:** el respaldo diario cifrado, lanzado a mano después de cerrar la emisión.
**Pérdida máxima:** ninguna si se sigue la regla de oro. Si el entorno viejo ya no responde y se usa el último respaldo automático, hasta 24 horas de registros (ver [si el respaldo es anterior](#si-el-respaldo-es-anterior-al-último-radicado)).
**Tiempo estimado:** medio día.

### Antes

1. Tener a mano: la frase `BACKUP_PASSPHRASE` (del gestor de contraseñas), los valores actuales de las variables de Render (*Environment*), en especial `ENCRYPTION_KEY`, `JWT_SECRET`, `JWT_PRIVATE_KEY`, `JWT_PUBLIC_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `ADMIN_INITIAL_PASSWORD`.
2. Un computador con Linux, WSL o Git Bash, con `gpg`, `sha256sum` y el cliente de PostgreSQL 17 (`pg_restore` y `psql`).
3. Avisar a los usuarios. Pedirles que sincronicen los documentos pendientes del celular antes de la hora de corte.

### Pasos

1. **Cerrar la emisión** a la hora avisada: Render › servicio › **Suspend**.
2. **Respaldar:** GitHub › *Actions* › **Respaldo diario** › *Run workflow*. Esperar a que termine en verde y descargar el artefacto `respaldo-<número>`.
3. **Supabase nuevo:** crear el proyecto en la cuenta nueva (región cercana, por ejemplo São Paulo). Copiar la cadena del *session pooler* y el certificado (*Project Settings › Database*). En *Storage*, crear el depósito privado con el mismo nombre que `STORAGE_BUCKET` (`documentos-temporales`).
4. **Restaurar en el Supabase nuevo** (está vacío, por eso es seguro):
   ```bash
   TARGET_DATABASE_URL='<cadena del session pooler nuevo>' BACKUP_PASSPHRASE='<frase>' \
     deploy/backup/restaurar.sh gestor_jal_<fecha>.dump.gpg --confirmar --permitir-produccion
   ```
   Debe terminar con «restauración verificada: todos los conteos coinciden». Si no, no siga: repita con el respaldo o pida ayuda.
5. **Render nuevo:** en la cuenta nueva, *New › Blueprint* con este repositorio (`render.yaml`). Cargar las variables. **Copie iguales** `ENCRYPTION_KEY`, `JWT_SECRET`, `JWT_PRIVATE_KEY`, `JWT_PUBLIC_KEY` y las de Google: si `ENCRYPTION_KEY` cambia, hay que volver a conectar Drive y los usuarios con verificación en dos pasos no pueden entrar. **Cambie** `DATABASE_URL`, `DB_SSL_CA`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (del proyecto nuevo) y, cuando tenga la dirección de Pages, `ALLOWED_ORIGINS`. Las migraciones corren solas al arrancar.
6. **Cloudflare nuevo:** crear el proyecto de Pages como dice [CLOUDFLARE_PAGES.md](../06_DESPLIEGUE/CLOUDFLARE_PAGES.md). La dirección `pages.dev` cambia si el nombre `gestor-jal` ya está tomado. La dirección del backend está en `frontend/wrangler.toml` (`BACKEND_URL`): si la de Render cambió, hay que cambiarla con un PR de una línea.
7. **Google Cloud Console** (el mismo proyecto de siempre): agregar la dirección nueva de Pages a los orígenes autorizados y la nueva dirección de regreso de Drive a las URI de redirección. Actualizar `GOOGLE_REDIRECT_URI` en Render si cambió. Ver [Ingreso con Google](../06_DESPLIEGUE/INGRESO_CON_GOOGLE.md).
8. **GitHub y avisos:** actualizar los secretos `SUPABASE_DB_URL` y `RENDER_DEPLOY_HOOK` y la variable `FRONTEND_URL`. Cambiar el Deploy Hook en cron-job.org. Si el repositorio también cambia de cuenta, volver a crear `BACKUP_PASSPHRASE` y `ALERT_WEBHOOK_URL`.
9. **Programa de respaldo del equipo:** si la dirección cambió, volver a ejecutar `scripts\windows\instalar.bat <dirección nueva>` en el equipo. La credencial se conserva porque viene en la base restaurada.

### Comprobar que quedó bien

- [ ] `https://<dirección nueva>/health` responde `"status":"ok"`.
- [ ] Un administrador entra con su contraseña de siempre (y su código de dos pasos si lo usa).
- [ ] **Reportes › Libro de radicación** del año: el último radicado es el mismo que en el libro descargado antes del corte, y la hoja «Control del consecutivo» no muestra faltantes ni repetidos.
- [ ] Abrir el PDF del último documento desde el registro (sale de Drive).
- [ ] **Copias de seguridad:** Drive aparece conectado. Las copias del depósito temporal viejo no se trasladan; si alguna sale «requiere atención», el original sigue en Drive. Use **Reintentar las copias detenidas** y revise al día siguiente.
- [ ] Al día siguiente, el **Respaldo diario** del entorno nuevo termina en verde.
- [ ] El primer documento real que se emita sale con el número siguiente al último del libro.

Solo entonces se avisa a los usuarios la dirección nueva (hay que volver a instalar la app en el celular). Las cuentas viejas quedan suspendidas 30 días y luego se borran.

---

## B. De la nube al computador de la JAL

Se pasa la base de la nube al Gestor instalado en un computador con Windows. Requiere el instalador de la versión local (PR 60) en una versión **igual o más nueva** que la de la nube: si es más vieja, le faltan migraciones.

> **Importante: el botón «Recuperar» del Centro de control no sirve para esto.** Solo abre copias hechas por otro Gestor local (carpetas `respaldo-…`). El respaldo de la nube es otro formato. El traslado lo hace el responsable técnico con los comandos de abajo. Este camino **no se ha ensayado** de punta a punta todavía: hágalo primero con una copia y en un computador de prueba.

**Respaldo que se usa:** el respaldo diario cifrado, lanzado a mano después de devolver los archivos a la base.
**Pérdida máxima:** ninguna si se sigue la regla de oro. Lo que **no** pasa al computador: la conexión con Drive (sin internet no se usa; los documentos que ya están en Drive siguen allí) y la verificación en dos pasos (ver paso 1).
**Tiempo estimado:** un día.

### Antes

1. Pedir a los usuarios que tengan verificación en dos pasos que la **desactiven** en *Mi perfil* antes del corte. El secreto de ese código está cifrado con la clave de la nube, y el computador tiene otra; sin desactivarlo, esos usuarios no podrían entrar.
2. En el computador: instalar el Gestor (con LibreOffice) y encenderlo una vez, para que cree su base. **No emita documentos en él.**
3. En el computador del responsable técnico (puede ser el mismo): las [herramientas de línea de comandos de PostgreSQL 17](https://www.postgresql.org/download/windows/) (`pg_restore` y `psql`; el instalador del Gestor no las trae), y Git para Windows (trae Git Bash con `gpg` y `sha256sum`).

### Pasos

1. **Cerrar la emisión en la nube** a la hora avisada (sin suspender todavía: el paso 2 necesita el servidor).
2. **Devolver los archivos a la base.** Desde la carpeta `backend` del proyecto, en un equipo con las mismas variables de la nube (`DATABASE_URL`, `DB_SSL`, `ENCRYPTION_KEY`, las de Google y las de Supabase Storage; el plan gratuito de Render no tiene consola):
   ```bash
   node scripts/migrar_archivos.js --rehidratar
   ```
   Vuelve a llenar la base con el PDF y el DOCX de cada documento, tomados de su copia verificada en Drive o en el depósito. Es un cambio en la base de producción: hágalo con la aprobación de Albert. Ocupa unos 0,5 MB por documento: revise que la base quede por debajo de 500 MB. Si el informe muestra «sin copia verificada para rehidratar», anote esos documentos: sus archivos se reponen al final con la carpeta del programa de respaldo.
3. **Suspender Render** y **respaldar:** *Actions* › **Respaldo diario** › *Run workflow* › descargar el artefacto.
4. **Copia de seguridad del computador** antes de tocarlo: Centro de control › **Hacer una copia ahora**.
5. **Restaurar en la base del computador.** Con el Gestor encendido, la base local escucha en `127.0.0.1:54329`. El usuario, la clave y el nombre de la base están en `%LOCALAPPDATA%\GestorJAL\configuracion.json` (sección `base`). Desde Git Bash:
   ```bash
   TARGET_DATABASE_URL='postgresql://gestor:<clave>@127.0.0.1:54329/gestor_jal' BACKUP_PASSPHRASE='<frase>' \
     deploy/backup/restaurar.sh gestor_jal_<fecha>.dump.gpg --confirmar
   ```
   Debe terminar con «restauración verificada: todos los conteos coinciden». Reemplaza el administrador inicial del computador por los usuarios de la nube, con sus mismas contraseñas.
6. **Apagar y volver a encender** el Gestor desde el Centro de control, para que aplique las migraciones que falten y cierre las sesiones viejas.
7. **Copia nueva:** **Hacer una copia ahora** y **Copiar a la memoria**. Desde aquí, el computador es el entorno oficial.
8. La nube queda suspendida 30 días, sin borrar, por si hay que volver atrás.

### Comprobar que quedó bien

- [ ] `http://localhost:3001` abre y un usuario de la nube entra con su contraseña.
- [ ] **Reportes › Libro de radicación** del año: mismo último radicado que en la nube y sin faltantes ni repetidos.
- [ ] Abrir el PDF del último documento y de uno antiguo desde el registro.
- [ ] Desde otro equipo de la red, `http://<ip del computador>:3001` abre.
- [ ] El primer documento real sale con el número siguiente al último del libro.

Si algo falla antes del paso 7, recupere la copia del paso 4 con **Recuperar** en el Centro de control y la nube sigue siendo la oficial (vuelva a activar Render).

---

## C. Del computador de la JAL a la nube

Se sube la base del Gestor local a la nube (una nueva o la de siempre). Igual que en B, **la copia del equipo no se puede subir tal cual** (es una copia de la carpeta de PostgreSQL de Windows) y **no se ha ensayado** de punta a punta.

**Respaldo que se usa:** un volcado nuevo (`pg_dump`) de la base local, sacado después de cerrar la emisión. La copia del equipo queda de seguridad.
**Pérdida máxima:** ninguna si se sigue la regla de oro. En la nube se reemplaza **toda** la base: si alguien emitió en la nube mientras el computador era el oficial, eso se pierde (por eso la regla). Hay que volver a conectar Drive y volver a crear la credencial del programa de respaldo.
**Tiempo estimado:** medio día a un día.

### Antes

1. Que la nube destino exista y funcione (si es nueva, siga los pasos 3, 5, 6 y 7 del caso A con claves nuevas generadas con `node deploy/generar-claves.js`), con la versión del código **igual o más nueva** que la del instalador.
2. Pedir a los usuarios con verificación en dos pasos que la desactiven en el computador.
3. Herramientas de PostgreSQL 17 (`pg_dump`, `pg_restore`) en el computador del responsable técnico.

### Pasos

1. **Cerrar la emisión en el computador** a la hora avisada. Centro de control › **Hacer una copia ahora** y **Copiar a la memoria** (seguridad).
2. **Volcar la base local** con el Gestor encendido y sin nadie usándolo (los datos de conexión, en `configuracion.json`):
   ```bash
   pg_dump --dbname='postgresql://gestor:<clave>@127.0.0.1:54329/gestor_jal' \
     --format=custom --schema=public --no-owner --no-privileges --file=gestor_local.dump
   ```
   Son las mismas opciones que usa el respaldo diario. Luego **Apagar** el Gestor local.
3. **En la nube:** Render › **Suspend**. Si la base de la nube tiene datos, saque antes su respaldo (*Run workflow*) aunque no se vaya a usar.
4. **Cargar el volcado en Supabase:**
   ```bash
   pg_restore --dbname='<cadena del session pooler>' --clean --if-exists --no-owner --no-privileges \
     --single-transaction --exit-on-error gestor_local.dump
   ```
   Si da cualquier error, no se aplica nada (una sola transacción): revise y repita.
5. **Reanudar Render** (*Resume*). Las migraciones pendientes corren solas.
6. **Volver a conectar Drive:** *Configuración › Copias de seguridad › Conectar con Google Drive*. Revise en esa pantalla que los documentos hechos en el computador queden con copia en Drive; si alguno queda detenido, **Reintentar las copias detenidas**.
7. **Programa de respaldo del equipo:** crear una credencial nueva en el panel y reinstalar el programa con `instalar.bat <dirección> -NuevaCredencial` (por PowerShell, como dice su manual).
8. **Desactivar el computador como entorno:** si el Gestor local arranca con Windows, desinstálelo **conservando los datos** (el desinstalador pregunta antes de borrarlos). Guarde la memoria con la última copia bajo llave.

### Comprobar que quedó bien

- [ ] `/health` responde `"status":"ok"` y un usuario entra con la contraseña que usaba en el computador.
- [ ] Libro de radicación: mismo último radicado que en el computador, sin faltantes ni repetidos.
- [ ] Abrir el PDF de un documento hecho en el computador.
- [ ] **Copias de seguridad:** Drive conectado y sin copias en «requiere atención» al día siguiente.
- [ ] El **Respaldo diario** de la noche termina en verde.
- [ ] El primer documento real sale con el número siguiente.

---

## D. Plan de emergencia: Excel, Word y Drive

Para cuando el Gestor no funciona y no se puede trasladar a tiempo. La JAL sigue atendiendo a mano y, cuando el Gestor vuelve, se pone al día sin repetir radicados.

### Preparar ahora (una vez al mes, 10 minutos)

Lo hace el administrador desde el Gestor y lo guarda en una carpeta **«Contingencia»** del Drive de la JAL (y una copia en la memoria USB guardada bajo llave):

1. **Reportes › Libro de radicación › Descargar libro en Excel** del año.
2. **Reportes › Descargar en Excel** (listado de documentos con sus datos).
3. **Resumen › Copias y exportación › Descargar copia de seguridad (ZIP).** Trae las plantillas en Word de cada tipo de documento. Los PDF recientes no vienen en el ZIP (están en Drive y en la carpeta `Documentos\GestorJAL` del equipo).
4. Una carpeta con las **plantillas en Word** listas para llenar a mano (sacadas del ZIP), y la firma escaneada del presidente si se usa.

Con esto, aunque el Gestor no abra, se tiene el último número usado, los datos de quién recibió qué y las plantillas.

### Durante la emergencia

1. **Quién:** una sola persona (el secretario) radica. Nadie más asigna números.
2. **Número:** se **continúa la misma serie** a partir del último radicado del libro más reciente que se tenga. Si el libro es de hace días, revise también la carpeta de Drive y la de `Documentos\GestorJAL` (el radicado está en el nombre de cada archivo) y tome el mayor.
3. **Libro de contingencia:** una hoja de Excel o de Google Sheets en la carpeta «Contingencia», con las mismas columnas del libro de radicación: radicado, fecha y hora, tipo, destinatario y cédula, quién lo firmó, observaciones.
4. **Documento:** se llena la plantilla en Word, se imprime, se firma, se escanea o se guarda como PDF en la carpeta «Contingencia», con el radicado como nombre (`2026-JALC12-SAL-000046.pdf`).
5. **Anulación a mano:** si uno sale mal, no se borra ni se reutiliza el número: se marca «Anulado» con el motivo en el libro de contingencia.

### Cuando el Gestor vuelve

1. **Antes de emitir el primer documento en el Gestor**, el responsable técnico ajusta el contador del radicado al último número del libro de contingencia (`radicado_counters.last_value` de esa JAL, año y serie). Es una corrección manual en la base, como la que se hizo el 25-11-2026 al reiniciar el consecutivo ([Radicado §5](../14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md#5-reiniciar-el-consecutivo-solo-antes-de-emitir-documentos-reales)): se respalda antes y se deja registrada en la auditoría y en un acta.
2. Los documentos hechos a mano **no se cargan** al Gestor (no hay función para importarlos). Quedan en la carpeta «Contingencia» y el libro de contingencia se archiva junto al libro de radicación de ese año. En el acta se anota del número tal al número tal, fechas y motivo.
3. El primer documento del Gestor debe salir con el número siguiente al último de la contingencia. Compruébelo antes de entregarlo.

Este procedimiento debe validarlo el Archivo del Distrito junto con la decisión D-2 (ventanilla única) de [Decisiones jurídicas pendientes](../10_LEGAL_Y_LICENCIAS/DECISIONES_JURIDICAS_PENDIENTES.md).

---

## Si el respaldo es anterior al último radicado

Pasa cuando el entorno viejo se dañó sin aviso y solo queda el último respaldo automático (nube: hasta 24 horas antes; local: hasta un día, o la última copia en memoria). El entorno nuevo «no sabe» de los documentos emitidos después del respaldo y **volvería a dar esos números**. Antes de emitir:

1. Busque el mayor radicado real: en Drive, en `Documentos\GestorJAL` del equipo, en los documentos impresos de esos días y, si se alcanzó a descargar, en el libro de radicación.
2. Compárelo con el último del libro del entorno nuevo. Si hay diferencia, los documentos que faltan se tratan como los del caso D: se anotan en un libro de contingencia y el responsable técnico ajusta el contador (paso 1 de «Cuando el Gestor vuelve»).
3. Si sus archivos están en Drive o en el equipo, quedan allí. Sus registros no se recuperan dentro del Gestor.

---

## Resumen de pérdidas máximas

| Situación | Se pierde como máximo | Por qué |
|---|---|---|
| Traslado planeado (A, B o C) con la regla de oro | Nada | El respaldo se saca después de cerrar la emisión |
| Nube dañada sin aviso | Registros de hasta 24 horas. Los archivos de esos documentos siguen en Drive | El respaldo diario es a las 2:30 a. m. |
| Computador dañado sin aviso, copia en el mismo disco | Todo lo del computador, si el disco se perdió | Las 7 copias automáticas están en el mismo disco |
| Computador dañado sin aviso, copia en memoria USB | Lo hecho desde la última **Copiar a la memoria** | La memoria solo se actualiza cuando alguien la copia. Recomendado: cada viernes |
| Emergencia (D) | Nada, si se sigue el libro de contingencia | Los documentos quedan en papel, en Drive y en el libro |

---

## Registro del traslado

Llenar uno por cada traslado o restauración, y guardarlo con el acta de entrega.

| Campo | Valor |
|---|---|
| Fecha y hora de corte (hora de Colombia) | |
| Caso (A, B, C o D) | |
| Entorno viejo (dirección o computador) | |
| Entorno nuevo (dirección o computador) | |
| Respaldo usado (nombre y fecha) | |
| Último radicado antes del corte | |
| Último radicado en el entorno nuevo (libro) | |
| Resultado de la restauración (conteos) | |
| Comprobaciones hechas | |
| Primer radicado emitido en el entorno nuevo | |
| Fecha en que se borrará el entorno viejo | |
| Responsable técnico | |
| Aprobó (presidente o administrador de la JAL) | |

---

## Limitaciones conocidas

- Los casos B y C **no se han ensayado** de punta a punta. Las piezas sí están probadas por separado (respaldo y restauración de la nube en cada ejecución diaria; copias y recuperación del Gestor local en sus pruebas), pero no el paso de una a la otra, ni nada en un Windows real.
- El instalador local no trae `pg_dump` ni `pg_restore`: hay que instalar las herramientas de PostgreSQL 17 aparte.
- Los ZIP del panel no se pueden volver a cargar al Gestor.
- El ajuste del contador después de una emergencia es manual y lo hace el responsable técnico.

## Mejora futura: botón «Trasladar la JAL»

Queda pendiente un botón en el Gestor que haga los casos A, B y C con un clic: exportar un paquete de la JAL (base y archivos), cerrar la emisión en el entorno viejo, importarlo en el nuevo, comprobar el libro de radicación y dejar el entorno viejo marcado como «no oficial» para que no pueda emitir. Esfuerzo estimado: **5 a 8 días** ([evaluación de la versión local](https://claude.ai/artifact/Scj2zhrPxFsmprs5NfxEtn)). **Hacerlo antes de entregar el Gestor a la segunda JAL**, porque desde ahí los traslados dejarán de ser una excepción y este manual depende de una persona técnica.
