# Gestor JAL en un computador (versión local) — PROTOTIPO

Esta carpeta arma un instalador para Windows que pone a funcionar el Gestor JAL **en el propio computador**, sin internet. Es un prototipo para probar la idea: **no lo use todavía con datos reales de la comunidad**. La versión principal sigue siendo la de la nube; este prototipo no la toca.

## Para probarlo (persona sin perfil técnico)

1. Copie `GestorJAL-Local-Prototipo.exe` al computador (por USB o descargado) y ábralo con doble clic.
2. Windows puede mostrar «Windows protegió su PC» porque el instalador no está firmado. Pulse **Más información** y luego **Ejecutar de todas formas**.
3. Siga el asistente. No pide permisos de administrador.
4. Al terminar se abre una ventana negra minimizada (**no la cierre**: es el servidor) y luego el navegador en `http://localhost:3001`.
5. Entre con los datos del archivo `PRIMER-INGRESO.txt`, que está en la carpeta de datos (menú Inicio › Gestor JAL › Carpeta de datos y respaldos). El sistema le pedirá cambiar la contraseña.
6. Para apagarlo: menú Inicio › Gestor JAL › **Detener Gestor JAL**, o cerrar la ventana negra.

Si quiere que los PDF salgan con el diseño de la plantilla, instale **LibreOffice** (gratis, [es.libreoffice.org](https://es.libreoffice.org/descarga/)). Sin LibreOffice el Gestor funciona, pero el PDF sale en un formato simple.

### Desde otros computadores de la misma red

En la ventana del servidor aparece una dirección como `http://192.168.1.20:3001`. Los demás equipos la abren en su navegador. La primera vez, Windows pregunta si permite a Node.js comunicarse en redes privadas: responda **Permitir** (eso sí puede pedir la clave de administrador). Úsela solo en la red de la sede, no en una red pública: la conexión no va cifrada.

## Dónde queda cada cosa

| Qué | Dónde |
| --- | --- |
| Programa | `%LOCALAPPDATA%\Programs\GestorJAL` |
| Base de datos, documentos y claves de esta instalación | `%LOCALAPPDATA%\GestorJAL` |
| Respaldo diario de la base (los últimos 7) | `%LOCALAPPDATA%\GestorJAL\respaldos` |
| Registros para diagnosticar fallas | `%LOCALAPPDATA%\GestorJAL\registros` |

Desinstalar borra el programa y **pregunta** antes de borrar los datos.

## Cómo está hecho

- `lanzador/iniciar.mjs`: enciende PostgreSQL 17 portátil (paquete npm `embedded-postgres`) solo en `127.0.0.1:54329`, crea las claves propias de la instalación la primera vez, aplica las migraciones, siembra el administrador y los tipos de documento, arranca el servidor del Gestor (que también sirve la página) y abre el navegador. Si el servidor se cae, lo reinicia; al apagar, cierra la base en orden. Antes de encender la base hace una copia en frío al día.
- `windows/instalador.nsi`: instalador NSIS por usuario, con accesos directos y la opción de encender al iniciar Windows.
- `construir.sh`: arma todo desde Linux o WSL. Descarga Node para Windows de nodejs.org (verifica la huella SHA-256) y PostgreSQL para Windows de npm. Necesita `makensis` (`sudo apt-get install nsis`).

```bash
deploy/windows-local/construir.sh
# → deploy/windows-local/.build/GestorJAL-Local-Prototipo.exe
```

Para probar el lanzador en Linux sin instalador (con un usuario que no sea root):

```bash
cd deploy/windows-local/lanzador && npm ci && cd -
(cd backend && npm ci --omit=dev) && (cd frontend && npm ci && npm run build)
GESTOR_DATOS=/tmp/gestor-local node deploy/windows-local/lanzador/iniciar.mjs
```

Variables opcionales: `GESTOR_DATOS` (carpeta de datos), `GESTOR_PUERTO` (3001), `GESTOR_PUERTO_BASE` (54329).

El servidor corre con `NODE_ENV=production` y `GESTOR_MODO_LOCAL=true`. Esta variable solo quita la obligación de https en las cabeceras de seguridad, porque en la red de la sede se entra por http. En la nube no está definida y nada cambia.

## Qué falta para una versión completa

Ver el informe del PR. En resumen: incluir LibreOffice, firma de código, actualizaciones, copia a disco externo integrada, https en la red local y pruebas en varios equipos Windows reales.
