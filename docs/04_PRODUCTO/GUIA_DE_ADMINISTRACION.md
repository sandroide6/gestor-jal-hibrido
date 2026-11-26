# Guía de administración (dentro de la aplicación)

Para la persona con rol **administrador** en la JAL. Las tareas técnicas fuera de la aplicación (servidores, respaldos por línea de comandos, actualizaciones) están en [Operación y mantenimiento](../07_OPERACION/OPERACION_Y_MANTENIMIENTO.md).

## 1. Antes de empezar a usarlo en la JAL

| Tarea | Dónde | Por qué |
|---|---|---|
| Cambiar la contraseña inicial del administrador y activar la verificación en dos pasos | Mi perfil y firma | La contraseña de ejemplo del código es pública si no se definió `ADMIN_INITIAL_PASSWORD` |
| Revisar nombre, logo y **código de dependencia** de la JAL | Configuración JAL | El código va en cada radicado. Debe ser único si varias JAL comparten instalación |
| Revisar las plantillas y sus textos legales | Tipos de documento | Los textos y logos vienen de la JAL Comuna 12 |
| Crear los usuarios reales y desactivar los de prueba | Usuarios | |
| Confirmar con el responsable del tratamiento que existe aviso de privacidad para ciudadanos | Fuera del sistema | Ver [Protección de datos](../09_SEGURIDAD_Y_PRIVACIDAD/PROTECCION_DE_DATOS.md) |

## 2. Usuarios

- **Crear:** Usuarios › **Nuevo usuario** › nombre, correo, rol, cargo (sale bajo la firma) y contraseña inicial. Entregue la contraseña por un canal privado y pida que la cambie.
- **Roles:** auxiliar (crea), edil (crea, busca, revisa, reportes, auditoría), administrador (todo).
- **Desactivar** cuando alguien deja la JAL: conserva su historial y cierra sus sesiones. **Borrar definitivamente** solo con una razón documentada; el sistema no lo permite si la persona tiene documentos registrados.
- El correo no se puede repetir, ni siquiera en otra JAL de la misma instalación.
- **Ingreso con Google** (si el responsable técnico lo activó): la persona puede pulsar «Continuar con Google» en vez de escribir la contraseña. Solo entra si el **correo de su cuenta en Usuarios es exactamente su correo de Google** (no importan mayúsculas). El sistema **nunca crea cuentas solo**: a quien no tenga cuenta le dice que le pida acceso al administrador. Por eso, use siempre el correo real de cada persona; con un correo de relleno no podrá usar Google. Se respetan el rol, la desactivación, la verificación en dos pasos, el cambio de contraseña inicial y la política de datos. La contraseña sigue sirviendo.
- Para que alguien **deje de entrar con Google**, desactívelo (no entra por ningún método) o cambie su correo por uno que no sea de Google. Guía técnica: [Ingreso con Google](../06_DESPLIEGUE/INGRESO_CON_GOOGLE.md).

## 3. Tipos de documento

1. Prepare la plantilla en Word. Donde va un dato, escriba la variable entre llaves, por ejemplo `{nombre}`, `{cedula}`, `{fecha}`. Para la firma use la variable `{firma_img}` (el sistema la convierte en imagen) (tome una como modelo).
   Además de los campos del formulario, el sistema llena solo `{numero_radicado}`, `{nombre_encargado}`, `{cargo}` y los datos de contacto de la JAL (`{jal_ciudad}`, `{jal_direccion}`, `{jal_telefono}`, `{jal_correo}`, `{jal_sitio_web}`, `{jal_nombre_corto}`). Lista completa: [Configuración institucional](../14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md).
2. Tipos de documento › nuevo: nombre, tipo de trámite (**entrada**, **salida** o **interno**, que define ENT/SAL/INT en el radicado) y campos (texto, área de texto, fecha, hora, número, lista, casilla, lista de chequeo, duración, período).
3. Suba la plantilla y guarde. Cree un documento de prueba con datos ficticios y revise el PDF antes de usarlo con el público.
4. Para retirar un tipo, desactívelo; los documentos emitidos se conservan.

## 4. Configuración de la JAL

Nombre, logo, código de dependencia, **datos de contacto** (ciudad, dirección, teléfono, correo institucional y sitio web, que usan las plantillas) y funciones opcionales. Cambiar el código de dependencia afecta solo los radicados futuros. Para configurar todo de una vez (y replicar en otra JAL) existe `backend/scripts/configurar-jal.js`: ver [Configuración institucional](../14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md).

## 5. Auditoría

Filtre por usuario, acción y fecha. Acciones registradas, entre otras: inicio y cierre de sesión (los ingresos con Google aparecen como `auth.login` con método `google`, y los intentos de correos de Google sin cuenta quedan como fallidos con el correo), cambio de contraseña, aceptación de política, creación, revisión, consulta de persona y borrado de documentos, cambios en usuarios y tipos, cambios de configuración, exportaciones y copias. Revísela al menos una vez al mes y ante cualquier sospecha.

## 6. Copias de seguridad

- **Descargar copia completa (zip):** contiene usuarios, plantillas, documentos y sus archivos, con **datos personales y sin cifrar**. Guárdela en un medio cifrado de la JAL; no la envíe por correo ni la deje en un computador compartido.
- **Google Drive:** requiere que el responsable técnico configure las credenciales de Google; luego **Conectar con Google Drive** y usar **Hacer una copia ahora** cuando se quiera un zip completo en Drive. Hoy no está conectado en producción.
- **Restaurar** un zip desde el panel **no** es posible todavía. La restauración la hace el responsable técnico con los scripts ([Respaldo y restauración](../07_OPERACION/RESPALDO_Y_RESTAURACION.md)).

## 7. Revisión periódica sugerida

| Frecuencia | Tarea |
|---|---|
| Semanal | Revisar documentos pendientes de revisión con los ediles |
| Mensual | Revisar auditoría y usuarios activos; descargar una copia y guardarla de forma segura |
| Al salir una persona | Desactivarla el mismo día |
| Semestral | Revisar plantillas y textos legales con la JAL |
