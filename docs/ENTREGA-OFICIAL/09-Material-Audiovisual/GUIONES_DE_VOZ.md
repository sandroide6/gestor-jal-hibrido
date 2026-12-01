# Guiones de voz del Gestor JAL

Guiones listos para grabar con una voz humana (de una persona de la Junta o del equipo). Están escritos para la **interfaz actual** del Gestor JAL (revisada en `frontend/src/pages` el 30 de noviembre de 2026). No se generó narración: no hay una voz local gratuita con calidad institucional y no se usaron servicios de voz pagos.

## Cómo usar estos guiones

- **Tono:** institucional, claro y pausado. Se trata a la persona de «usted». Frases cortas, una idea por frase.
- **Ritmo:** unas 2 palabras por segundo, con una pausa breve entre escenas. Las duraciones están calculadas así (2,2 palabras por segundo + 0,8 s de pausa).
- **Datos:** solo cuentas y personas inventadas (por ejemplo, cédulas de la serie 1000000101). No abrir en cámara la lista de usuarios ni la columna IP de Auditoría.
- **Pantalla:** grabar a 1920 × 1080, zoom del navegador al 125 %, cursor visible y movimientos lentos. Mantener cada pantalla que hay que leer al menos 3 segundos.
- **Subtítulos:** cada guion tiene su `.srt` y `.vtt` en `subtitulos/` con **tiempos estimados**. Después de grabar, ajuste los tiempos a la voz real (por ejemplo, con Subtitle Edit, gratuito).
- **Cierre de cada tutorial:** tarjeta «Más ayuda: menú Ayuda del Gestor JAL y portal del Gestor JAL».

## Índice

- [00. Video general de presentación](#00-presentacion-gestor-jal) — Todos (ediles, auxiliares, comunidad, entidades) — unos 91 s
- [01. Ingresar al Gestor JAL](#01-ingresar) — Todos — unos 70 s
- [02. Ingresar con Google](#02-ingresar-con-google) — Todos (solo si el administrador lo activó) — unos 34 s
- [03. Crear un documento paso a paso](#03-crear-documento) — Auxiliares, ediles y administrador — unos 98 s
- [04. Buscar un documento y volver a imprimirlo](#04-buscar-y-reimprimir) — Todos (Buscar documentos: ediles y administrador) — unos 50 s
- [05. Revisar documentos como edil](#05-revisar-como-edil) — Ediles — unos 39 s
- [06. Anular un radicado](#06-anular-radicado) — Administrador — unos 48 s
- [07. Ver reportes y descargar en Excel](#07-reportes) — Ediles y administrador — unos 42 s
- [08. Mi perfil y mi firma](#08-perfil-y-firma) — Todos — unos 48 s
- [09. Usuarios (administrador)](#09-usuarios-administrador) — Administrador — unos 45 s
- [10. Copias de seguridad (administrador)](#10-copias-de-seguridad) — Administrador — unos 45 s

<a id="00-presentacion-gestor-jal"></a>

## 00. Video general de presentación

- **Público:** Todos (ediles, auxiliares, comunidad, entidades)
- **Duración estimada:** 91 s (meta 60-90 s)
- **Base en la interfaz:** Puede reutilizar las tomas del tráiler final (v4 - transiciones). No muestra datos reales.
- **Subtítulos:** `subtitulos/guion-00-presentacion-gestor-jal.es.srt` y `.vtt` (tiempos estimados)

| # | Tiempo | Narración (voz) | Texto en pantalla | Captura o plano sugerido |
|---|---|---|---|---|
| 1 | 00:00–00:10 (11 s) | La Junta Administradora Local de la Comuna 12, La América, atiende cada día a vecinos que necesitan un certificado o una constancia. | Junta Administradora Local · Comuna 12 La América | Tarjeta institucional verde, luego pantalla de inicio de sesión. |
| 2 | 00:10–00:19 (9 s) | Antes, cada documento se hacía copiando una plantilla de Word, a mano, y se guardaba en alguna carpeta. | Antes: plantillas copiadas a mano | Plano neutro o ilustración sencilla de carpetas (sin documentos reales). |
| 3 | 00:19–00:29 (9 s) | El Gestor JAL es una aplicación web que ordena ese trabajo. Funciona en el computador y en el celular. | Gestor JAL: gestor documental | Inicio de la aplicación en computador y en celular. |
| 4 | 00:29–00:37 (8 s) | Quien atiende elige el documento, escribe los datos de la persona y los revisa antes de crearlo. | 1. Elegir · 2. Datos · 3. Revisión · 4. Listo | Crear documento: pasos 1 a 3 (tomas del tráiler). |
| 5 | 00:37–00:49 (12 s) | Al crearlo, el documento recibe su número de radicado, lleva la firma registrada y queda listo para imprimir en PDF o editar en Word. | Número de radicado consecutivo | Pantalla «Documento creado y guardado» con el radicado. |
| 6 | 00:49–00:58 (9 s) | Si la persona ya vino antes, sus datos aparecen solos. Así se ahorra tiempo y se evitan errores. | «Ya atendimos a…» | Aviso «Ya atendimos a … con este número» y botón «Usar sus datos». |
| 7 | 00:58–01:11 (13 s) | Los ediles revisan los documentos desde su propia cuenta, y la Junta tiene reportes de cuántos documentos se hacen, de qué tipo y quién los hizo. | Revisión del edil · Reportes | Botón «Revisado» en Buscar documentos; luego Reportes con gráficos. |
| 8 | 01:11–01:20 (10 s) | Cada documento queda guardado, con copia de seguridad y un registro de qué se hizo, quién lo hizo y cuándo. | Copias de seguridad · Registro de actividad | Copias de seguridad (sin datos personales en cuadro). |
| 9 | 01:20–01:30 (10 s) | Gestor JAL. Todo en orden, todo en un solo lugar. Encuentre ayuda y tutoriales en el portal del Gestor JAL. | Gestor JAL · Ayuda y tutoriales en el portal | Tarjeta de cierre institucional. |

<a id="01-ingresar"></a>

## 01. Ingresar al Gestor JAL

- **Público:** Todos
- **Duración estimada:** 70 s (meta 60-75 s)
- **Base en la interfaz:** Pantalla actual: LoginPage («Acceso del personal · Iniciar sesión»), política de privacidad (HabeasDataPage) y verificación en dos pasos si la cuenta la tiene.
- **Subtítulos:** `subtitulos/guion-01-ingresar.es.srt` y `.vtt` (tiempos estimados)

| # | Tiempo | Narración (voz) | Texto en pantalla | Captura o plano sugerido |
|---|---|---|---|---|
| 1 | 00:00–00:04 (5 s) | En este video verá cómo entrar al Gestor JAL. | Ingresar al Gestor JAL | Tarjeta de título. |
| 2 | 00:04–00:12 (7 s) | Abra la dirección del Gestor JAL en el navegador. Aparece la pantalla «Iniciar sesión». | Iniciar sesión | Pantalla de inicio de sesión completa. |
| 3 | 00:12–00:19 (8 s) | Escriba el correo electrónico y la contraseña que le entregó el administrador de la Junta. | Correo electrónico · Contraseña | Acercamiento a los dos campos, con una cuenta de prueba. |
| 4 | 00:19–00:28 (9 s) | Si es su propio equipo, puede marcar «Recordarme en este equipo». En un computador compartido, no la marque. | Recordarme en este equipo | Acercamiento a la casilla. |
| 5 | 00:28–00:37 (9 s) | Pulse «Iniciar sesión». Si el servidor estaba en reposo, puede tardar unos segundos: espere sin cerrar la página. | Iniciar sesión | Clic en el botón; aviso de espera si aparece. |
| 6 | 00:37–00:47 (10 s) | Si su cuenta tiene verificación en dos pasos, abra la aplicación del celular y escriba el código de seis números. | Verificación en dos pasos | Paso 2 de 2: «Código de verificación». |
| 7 | 00:47–00:59 (12 s) | La primera vez, lea la política de privacidad y pulse «He leído y acepto la política de privacidad». Esto se hace una sola vez. | Política de privacidad y Habeas Data | Pantalla de la política y su botón. |
| 8 | 00:59–01:09 (10 s) | Listo. Verá el inicio con los documentos que puede crear. Si olvidó la contraseña, hable con el administrador de la Junta. | ¿Olvidó la contraseña? Hable con el administrador | Inicio de la aplicación. |

<a id="02-ingresar-con-google"></a>

## 02. Ingresar con Google

- **Público:** Todos (solo si el administrador lo activó)
- **Duración estimada:** 34 s (meta 30-45 s)
- **Base en la interfaz:** El botón de Google solo aparece cuando el servidor tiene configurado el ingreso con Google (GoogleSignInButton). Grabar únicamente en un entorno donde esté activo.
- **Subtítulos:** `subtitulos/guion-02-ingresar-con-google.es.srt` y `.vtt` (tiempos estimados)

| # | Tiempo | Narración (voz) | Texto en pantalla | Captura o plano sugerido |
|---|---|---|---|---|
| 1 | 00:00–00:07 (7 s) | También puede entrar con su cuenta de Google, si el administrador activó esta opción. | Ingresar con Google | Tarjeta de título. |
| 2 | 00:07–00:15 (8 s) | Debajo del formulario de inicio de sesión aparece el botón de Google. Púlselo y elija su cuenta. | Botón de Google | Acercamiento al botón en la pantalla de inicio de sesión. |
| 3 | 00:15–00:25 (9 s) | Solo funciona si su cuenta de Google usa el mismo correo que el administrador registró en el Gestor JAL. | Mismo correo registrado | Texto de la pantalla: «…o entra con Google si tu cuenta usa ese mismo correo». |
| 4 | 00:25–00:33 (8 s) | Necesita internet para entrar con Google. Si no funciona, entre con su correo y contraseña de siempre. | Sin internet: use correo y contraseña | Mensaje de ayuda o formulario normal. |

<a id="03-crear-documento"></a>

## 03. Crear un documento paso a paso

- **Público:** Auxiliares, ediles y administrador
- **Duración estimada:** 98 s (meta 2-3 min)
- **Base en la interfaz:** Pantalla actual: GeneratorPage, 4 pasos (Documento, Datos, Revisión, Listo). Usar una persona inventada (cédulas de la serie 1000000101).
- **Subtítulos:** `subtitulos/guion-03-crear-documento.es.srt` y `.vtt` (tiempos estimados)

| # | Tiempo | Narración (voz) | Texto en pantalla | Captura o plano sugerido |
|---|---|---|---|---|
| 1 | 00:00–00:07 (8 s) | En este video verá cómo crear un documento, paso a paso. Usamos una persona inventada. | Crear un documento | Tarjeta de título. |
| 2 | 00:07–00:16 (9 s) | En el inicio, o en «Crear documento», toque el documento que necesita. Por ejemplo, un certificado de residencia. | Paso 1 de 4: elegir el documento | Tarjetas de tipos de documento; clic en «Certificado de Residencia». |
| 3 | 00:16–00:29 (13 s) | Si el documento sale a nombre de un edil, elíjalo en «¿A nombre de qué edil sale el documento?». Si sale a su nombre, deje «Ninguno». | ¿A nombre de qué edil sale? | Lista desplegable de edil, cerrada (no abrir la lista de usuarios en cámara). |
| 4 | 00:29–00:35 (6 s) | Escriba los datos de la persona. Los campos con asterisco son obligatorios. | Paso 2 de 4: datos | Formulario «Datos de la persona». |
| 5 | 00:35–00:47 (12 s) | Al escribir la cédula, si la persona ya vino antes, aparece el aviso «Ya atendimos a…». Pulse «Usar sus datos» y revise que sigan vigentes. | Persona ya atendida | Aviso «Ya atendimos a … con este número» y botón «Usar sus datos». |
| 6 | 00:47–00:59 (12 s) | Complete los datos del documento y pulse «Revisar antes de crear». Si falta algo, el campo se pone en rojo y le dice qué corregir. | Revisar antes de crear | Datos del documento; un campo en rojo como ejemplo. |
| 7 | 00:59–01:11 (11 s) | Lea el resumen con calma. Así saldrá el documento. Si todo está bien, pulse «Sí, crear el documento». Si no, pulse «Corregir datos». | Paso 3 de 4: revisión | Pantalla «Revisa que todo esté bien». |
| 8 | 01:11–01:18 (7 s) | Espere unos segundos. El documento queda creado y guardado, con su número de radicado. | Paso 4 de 4: listo | Pantalla «Documento creado y guardado» con el radicado. |
| 9 | 01:18–01:27 (9 s) | Pulse «Descargar PDF (para imprimir)» o «Descargar Word (para editar)». Luego puede crear otro documento o volver al inicio. | Descargar PDF o Word | Botones de descarga; «Crear otro documento» y «Volver al inicio». |
| 10 | 01:27–01:38 (10 s) | Si se cae el internet, el Gestor le avisará. No cierre la página y vuelva a intentarlo cuando regrese la conexión. | Si algo sale mal | Indicador «En línea» de la barra superior. |

<a id="04-buscar-y-reimprimir"></a>

## 04. Buscar un documento y volver a imprimirlo

- **Público:** Todos (Buscar documentos: ediles y administrador)
- **Duración estimada:** 50 s (meta 60-90 s)
- **Base en la interfaz:** Pantallas actuales: HomePage («Mis documentos recientes») y EdilPage («Buscar documentos», con filtros).
- **Subtítulos:** `subtitulos/guion-04-buscar-y-reimprimir.es.srt` y `.vtt` (tiempos estimados)

| # | Tiempo | Narración (voz) | Texto en pantalla | Captura o plano sugerido |
|---|---|---|---|---|
| 1 | 00:00–00:07 (7 s) | En este video verá cómo encontrar un documento ya creado y volver a imprimirlo. | Buscar y reimprimir | Tarjeta de título. |
| 2 | 00:07–00:18 (11 s) | En el inicio está «Mis documentos recientes». Ahí aparece todo lo que usted creó. Desde allí lo vuelve a descargar o imprimir. | Mis documentos recientes | Sección «Mis documentos recientes» del inicio. |
| 3 | 00:18–00:26 (8 s) | Si su cuenta tiene la opción «Buscar documentos», puede buscar en todo el archivo de la Junta. | Buscar documentos | Menú lateral, opción «Buscar documentos». |
| 4 | 00:26–00:37 (11 s) | Busque por nombre o cédula de la persona, por número de radicado, por tipo de documento o por fechas. Luego pulse «Buscar». | Filtros de búsqueda | Filtros: Beneficiario o cédula, N.º de radicado, Tipo, Fecha desde y hasta. |
| 5 | 00:37–00:45 (8 s) | En el resultado, pulse «PDF» para imprimir o «Word» para editar. El número de radicado no cambia. | PDF o Word | Fila de resultado con los botones de descarga. |
| 6 | 00:45–00:49 (4 s) | Para empezar de nuevo, pulse «Limpiar filtros». | Limpiar filtros | Botón «Limpiar filtros». |

<a id="05-revisar-como-edil"></a>

## 05. Revisar documentos como edil

- **Público:** Ediles
- **Duración estimada:** 39 s (meta 45-60 s)
- **Base en la interfaz:** Pantallas actuales: aviso del inicio («documentos esperando tu revisión» · «Revisarlos ahora») y botón «Revisado» en Buscar documentos.
- **Subtítulos:** `subtitulos/guion-05-revisar-como-edil.es.srt` y `.vtt` (tiempos estimados)

| # | Tiempo | Narración (voz) | Texto en pantalla | Captura o plano sugerido |
|---|---|---|---|---|
| 1 | 00:00–00:08 (8 s) | Si usted es edil, en este video verá cómo revisar los documentos que salen a su nombre. | Revisar como edil | Tarjeta de título. |
| 2 | 00:08–00:16 (8 s) | En el inicio, un aviso le dice cuántos documentos esperan su revisión. Pulse «Revisarlos ahora». | Documentos esperando su revisión | Aviso del inicio con el botón «Revisarlos ahora». |
| 3 | 00:16–00:23 (7 s) | Se abre «Buscar documentos» con los pendientes. Descargue el PDF y léalo con calma. | Pendiente de revisión | Lista filtrada; estado «Pendiente revisión». |
| 4 | 00:23–00:32 (9 s) | Si está bien, pulse «Revisado». El estado cambia y queda registrado con su nombre, la fecha y la hora. | Revisado | Clic en «Revisado»; el estado cambia. |
| 5 | 00:32–00:39 (6 s) | Si encuentra un error, avise al auxiliar o al administrador para corregirlo. | Si hay un error, avise | Tarjeta de texto. |

<a id="06-anular-radicado"></a>

## 06. Anular un radicado

- **Público:** Administrador
- **Duración estimada:** 48 s (meta 45-60 s)
- **Base en la interfaz:** Pantalla actual: EdilPage, botón «Anular» (solo administrador) y diálogo «¿Anular este documento?» con motivo obligatorio.
- **Subtítulos:** `subtitulos/guion-06-anular-radicado.es.srt` y `.vtt` (tiempos estimados)

| # | Tiempo | Narración (voz) | Texto en pantalla | Captura o plano sugerido |
|---|---|---|---|---|
| 1 | 00:00–00:10 (11 s) | Si un documento salió con un error, el administrador puede anularlo. Anular no borra: el documento queda en el registro como anulado. | Anular un radicado | Tarjeta de título. |
| 2 | 00:10–00:18 (8 s) | Entre a «Buscar documentos» y encuentre el documento por su radicado o por la cédula. | Buscar el documento | Filtro por N.º de radicado. |
| 3 | 00:18–00:22 (4 s) | Pulse «Anular». Aparece la pregunta «¿Anular este documento?». | ¿Anular este documento? | Diálogo de confirmación. |
| 4 | 00:22–00:35 (12 s) | Escriba el motivo, de al menos diez caracteres. Por ejemplo: el nombre quedó mal escrito. Se guarda con su nombre, la fecha y la hora. | Motivo de la anulación | Campo «Motivo de la anulación». |
| 5 | 00:35–00:48 (13 s) | Pulse «Sí, anular». El documento queda marcado como «Anulado» y su número no se vuelve a usar. Si hace falta, emita uno nuevo con el radicado siguiente. | Estado: Anulado | Fila del documento con el estado «Anulado». |

<a id="07-reportes"></a>

## 07. Ver reportes y descargar en Excel

- **Público:** Ediles y administrador
- **Duración estimada:** 42 s (meta 60-75 s)
- **Base en la interfaz:** Pantalla actual: ReportsPage («Cifras del archivo»). El Excel contiene datos personales: recordar cuidarlo.
- **Subtítulos:** `subtitulos/guion-07-reportes.es.srt` y `.vtt` (tiempos estimados)

| # | Tiempo | Narración (voz) | Texto en pantalla | Captura o plano sugerido |
|---|---|---|---|---|
| 1 | 00:00–00:05 (6 s) | En este video verá cómo consultar los reportes de la Junta. | Reportes | Tarjeta de título. |
| 2 | 00:05–00:13 (7 s) | Entre a «Reportes». Verá cuántos documentos hay, cuántos están revisados y cuántos esperan revisión. | Documentos · Revisados · Por revisar | Tarjetas de cifras. |
| 3 | 00:13–00:22 (9 s) | Puede filtrar por tipo de documento, por auxiliar, por fechas o por estado de revisión. Pulse «Aplicar filtros». | Filtros | Fila de filtros y botón «Aplicar filtros». |
| 4 | 00:22–00:30 (8 s) | Los gráficos muestran el estado de revisión, los documentos por tipo, por día y por auxiliar. | Gráficos | Gráficos de la página, con desplazamiento lento. |
| 5 | 00:30–00:41 (12 s) | Pulse «Descargar en Excel» para llevarse lo mismo que ve en pantalla. Ese archivo tiene datos personales: guárdelo con cuidado y no lo comparta. | Descargar en Excel · Cuide los datos | Botón «Descargar en Excel». |

<a id="08-perfil-y-firma"></a>

## 08. Mi perfil y mi firma

- **Público:** Todos
- **Duración estimada:** 48 s (meta 60-75 s)
- **Base en la interfaz:** Pantalla actual: ProfilePage («Mi perfil»): Datos básicos, Cargo en los documentos, Firma, Verificación en dos pasos, Sesiones abiertas. Usar una firma inventada.
- **Subtítulos:** `subtitulos/guion-08-perfil-y-firma.es.srt` y `.vtt` (tiempos estimados)

| # | Tiempo | Narración (voz) | Texto en pantalla | Captura o plano sugerido |
|---|---|---|---|---|
| 1 | 00:00–00:07 (7 s) | Antes de crear su primer documento, registre su firma. Se hace una sola vez. | Mi perfil y mi firma | Aviso del inicio «Registrar mi firma». |
| 2 | 00:07–00:14 (8 s) | Pulse «Registrar mi firma», o entre a «Mi perfil» desde su nombre en el menú. | Mi perfil | Página «Mi perfil». |
| 3 | 00:14–00:22 (8 s) | En «Cargo en los documentos» escriba cómo debe salir debajo de su firma. Por ejemplo: Edil. | Cargo en los documentos | Campo de cargo. |
| 4 | 00:22–00:32 (10 s) | En «Firma», pulse «Subir mi firma» y elija una foto de su firma sobre fondo blanco, en PNG o JPG. | Subir mi firma (PNG o JPG, máx. 5 MB) | Sección Firma con una firma inventada. |
| 5 | 00:32–00:38 (6 s) | La firma se pone sola en los PDF que usted cree. | La firma va en el PDF | Vista del PDF de prueba con la firma (opcional). |
| 6 | 00:38–00:47 (9 s) | En esta misma página puede activar la verificación en dos pasos y cerrar sus sesiones en otros equipos. | Verificación en dos pasos · Sesiones abiertas | Secciones inferiores de la página. |

<a id="09-usuarios-administrador"></a>

## 09. Usuarios (administrador)

- **Público:** Administrador
- **Duración estimada:** 45 s (meta 60-90 s)
- **Base en la interfaz:** Pantalla actual: UsersPage («Usuarios»). Usar solo cuentas de prueba; no mostrar correos reales.
- **Subtítulos:** `subtitulos/guion-09-usuarios-administrador.es.srt` y `.vtt` (tiempos estimados)

| # | Tiempo | Narración (voz) | Texto en pantalla | Captura o plano sugerido |
|---|---|---|---|---|
| 1 | 00:00–00:07 (8 s) | Si usted es administrador, en este video verá cómo dar acceso a una persona nueva. | Usuarios | Tarjeta de título. |
| 2 | 00:07–00:13 (6 s) | En el menú de administración, entre a «Usuarios» y pulse «Nuevo usuario». | Nuevo usuario | Lista de usuarios y botón «Nuevo usuario». |
| 3 | 00:13–00:23 (9 s) | Escriba el nombre completo, el correo con el que entrará, una contraseña temporal y el cargo, si lo tiene. | Nombre · Correo · Contraseña temporal · Cargo | Formulario con datos inventados. |
| 4 | 00:23–00:30 (7 s) | Elija el rol: Auxiliar, Edil o Administrador. Cada rol ve solo lo que necesita. | Rol | Lista de roles. |
| 5 | 00:30–00:37 (7 s) | Pulse «Crear usuario» y entregue la contraseña temporal en persona, nunca por un grupo. | Crear usuario | Clic en «Crear usuario». |
| 6 | 00:37–00:45 (8 s) | Cuando alguien deja la Junta, pulse «Desactivar». Así conserva el historial de lo que hizo. | Desactivar, no eliminar | Botón «Desactivar» en la fila. |

<a id="10-copias-de-seguridad"></a>

## 10. Copias de seguridad (administrador)

- **Público:** Administrador
- **Duración estimada:** 45 s (meta 60-75 s)
- **Base en la interfaz:** Pantalla actual: BackupPage («Copias de seguridad»): Conexión con Google Drive, Copia manual, Historial de copias en Drive y Copias de los documentos.
- **Subtítulos:** `subtitulos/guion-10-copias-de-seguridad.es.srt` y `.vtt` (tiempos estimados)

| # | Tiempo | Narración (voz) | Texto en pantalla | Captura o plano sugerido |
|---|---|---|---|---|
| 1 | 00:00–00:08 (8 s) | En este video verá cómo comprobar que la información de la Junta tiene copia de seguridad. | Copias de seguridad | Tarjeta de título. |
| 2 | 00:08–00:13 (5 s) | Entre a «Copias de seguridad», en el menú de administración. | Administración · Copias de seguridad | Menú lateral. |
| 3 | 00:13–00:20 (7 s) | En «Conexión con Google Drive» compruebe que la cuenta de la Junta está conectada. | Conexión con Google Drive | Sección de conexión (sin mostrar el correo si es personal). |
| 4 | 00:20–00:30 (10 s) | En «Copia manual» verá la fecha de la última copia. Para hacer una en este momento, pulse «Hacer una copia ahora». | Hacer una copia ahora | Sección «Copia manual». |
| 5 | 00:30–00:37 (7 s) | En «Historial de copias en Drive» revise que las últimas copias digan «Completada». | Historial: Completada | Lista del historial. |
| 6 | 00:37–00:45 (8 s) | Si ve un aviso en rojo o una copia que falló, avise al responsable técnico. | Si algo falla, avise | Tarjeta de texto. |

## Temas que no tienen guion propio

- **Emitir a nombre de un edil** y **persona ya atendida**: van dentro del tutorial 03.
- **Tipos de documento, Auditoría, Configuración JAL y Trasladar la JAL** (administrador): existen en la interfaz, pero son tareas técnicas poco frecuentes; se explican en los manuales (`07-Manuales`) y en la capacitación del responsable técnico. Si se quieren en video, seguir el mismo formato.
- **Recuperar la contraseña por correo:** no existe en la interfaz actual; la pantalla dice «¿Olvidaste tu contraseña? Habla con el administrador de la JAL». Por eso los guiones no lo muestran.

