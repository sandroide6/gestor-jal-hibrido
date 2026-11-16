# Programa de respaldo del equipo de la JAL (Windows)

Guarda en una carpeta normal del equipo una copia verificada de cada documento emitido, organizada así:

```
<carpeta>\<jal>\<año>\<tipo de documento>\<radicado>_<id>.docx / .pdf
<carpeta>\manifiestos\manifiesto_<fecha>.json
```

Se abre sin la aplicación. El programa solo hace conexiones **salientes** HTTPS hacia la API: no abre puertos ni necesita túneles.

## Requisitos

- Windows 10 u 11 con el usuario que trabaja en ese equipo.
- Node.js 18.15 o superior (https://nodejs.org).
- La carpeta del proyecto, o al menos `scripts\agente_respaldo_local.js` y `scripts\windows\`.
- Recomendado: BitLocker activado en el disco donde quedan los documentos.

## Instalar

1. En la aplicación: *Configuración › Copias de seguridad › Equipo de la JAL › Crear credencial del equipo*. Se muestra **una sola vez**. No la envíe por chat ni por correo.
2. En el equipo, con el usuario de todos los días, ejecutar:
   ```
   scripts\windows\instalar.bat https://gestor-jal.pages.dev
   ```
   Para elegir otra carpeta: `powershell -ExecutionPolicy Bypass -File scripts\windows\instalar.ps1 -GestorUrl https://gestor-jal.pages.dev -Carpeta D:\GestorJAL`. Por defecto la carpeta es `Documentos\GestorJAL`.
3. Pegar la credencial cuando la pida (no se ve al escribir).

El instalador:
- Copia el programa a `%LOCALAPPDATA%\GestorJAL\agente`.
- Guarda la credencial cifrada con **DPAPI** de Windows: solo ese usuario, en ese equipo, puede descifrarla.
- Registra la tarea programada **GestorJAL-Respaldo**. Corre al iniciar sesión y cada 5 minutos, en segundo plano y sin abrir el navegador. Windows no inicia una segunda ejecución mientras otra sigue en curso, y además el programa usa un candado propio.

## Cómo funciona

- Cada ejecución pide al servidor las copias pendientes. Por cada una:
  1. Comprueba que haya espacio libre (`LOCAL_MIN_FREE_MB`, 500 MB de margen).
  2. Descarga el archivo y verifica tamaño y huella.
  3. Escribe un archivo `.parcial`.
  4. Vuelve a calcular la huella del archivo escrito, lo renombra a su nombre final y confirma al servidor.
- **Fallos:** el programa informa cada fallo al servidor (sin espacio, sin permisos, corte de red). El servidor espera 5, 15, 60, 180 y luego 360 minutos antes de volver a ofrecer esa copia.
- **Al encender el equipo:** si estuvo apagado o se cortó internet, retoma lo pendiente. Una descarga cortada deja solo el `.parcial`, que se reemplaza en la siguiente ejecución.
- **Archivos distintos:** si un archivo existente es distinto al emitido, **no se pisa**. Se aparta como `<nombre>.diferente-<fecha>.<ext>` y se descarga el correcto.
- **Eliminaciones:** el programa **nunca borra** documentos, aunque se eliminen en la aplicación.
- **Verificación diaria:** una vez al día vuelve a comprobar las copias confirmadas hace más de `LOCAL_REVERIFY_DAYS` (7 días). Si una falta o cambió, se marca en el panel y se vuelve a descargar.
- **Reportes:** al final de cada ejecución envía la hora, cuántas copias hizo, cuántas fallaron, el espacio libre y los errores. El panel lo muestra en *Equipo de la JAL*.
- **Registro:** `%LOCALAPPDATA%\GestorJAL\agente\registro.log` (rota al pasar de 1 MB; no contiene la credencial).

## Actualizar

Volver a ejecutar `instalar.bat` con la nueva versión del proyecto. Conserva la credencial, la carpeta y los documentos. Para cambiar la credencial, agregue `-NuevaCredencial`.

## Desinstalar

Ejecute `scripts\windows\desinstalar.bat` (también queda una copia en `%LOCALAPPDATA%\GestorJAL\agente`). Quita la tarea, el programa y la credencial. **Los documentos no se borran.** Revoque también la credencial en el panel.

## Disco externo (segunda copia, manual)

1. Conectar el disco y copiar la carpeta de documentos completa, por ejemplo con `robocopy "%USERPROFILE%\Documents\GestorJAL" E:\GestorJAL /E`.
2. Ejecutar `%LOCALAPPDATA%\GestorJAL\agente\verificar_disco_externo.bat E:\GestorJAL`.
   - Cada archivo se compara con la huella del manifiesto.
   - El servidor solo cuenta como verificados los que coinciden.
   - Una carpeta en el **mismo disco** del equipo se rechaza.
3. Repetirlo periódicamente (al menos cada `EXTERNAL_MAX_AGE_DAYS`, 180 días). Guardar el disco en otro lugar.

## Credencial

- Es propia de ese equipo y solo sirve para la API del programa de respaldo y para la JAL de ese equipo. No es la contraseña del administrador ni la clave de Supabase.
- En el servidor solo se guarda su sha256.
- **Revocar:** botón *Revocar credencial* en el panel. Crear una nueva también revoca la anterior. Con la credencial revocada, el programa se detiene y lo deja en el registro.

## Limitaciones

- La tarea corre cuando el usuario **inició sesión** en Windows (lo exige DPAPI de usuario). Si el equipo queda encendido sin sesión, no respalda hasta que alguien entre.
- Los scripts de PowerShell (`instalar.ps1`, `ejecutar.ps1`, `desinstalar.ps1`) no se han probado todavía en un Windows real. El programa en Node sí tiene pruebas automáticas.
