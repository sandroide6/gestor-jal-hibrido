# Gestor JAL en un computador (versión local)

Esta carpeta arma un instalador para Windows que pone a funcionar el Gestor JAL **en el propio computador**, sin internet. La versión de la nube sigue igual: esta no la toca ni se conecta a ella.

Desarrollado por **Santiago Andrés Echeverri**.

## Instalar (persona sin perfil técnico)

1. Descárguelo del portal (botón **Descargar para Windows**) o de la [página de versiones](https://github.com/sandroide6/gestor-jal-descargas/releases), o cópielo por memoria USB, y ábralo con doble clic.
2. El navegador y Windows avisan porque el instalador no tiene un certificado comprado. En el navegador elija **Conservar**. Si aparece «Windows protegió su PC», pulse **Más información** y luego **Ejecutar de todas formas**. Para comprobar que es el archivo original: `Get-FileHash .\GestorJAL-Instalador.exe` en PowerShell debe dar la misma huella SHA-256 que la página de versiones.
3. Siga el asistente. No pide permisos de administrador.
4. Deje marcada la opción **LibreOffice** para que los PDF salgan con el diseño de la plantilla (ver abajo).
5. Al terminar se abre el navegador en `http://localhost:3001`. La primera vez se crea la base de datos (tarda un minuto) y aparece una página con el correo y la clave del administrador. El sistema pedirá cambiar esa clave al entrar.

### LibreOffice sin internet (kit en memoria USB)

El instalador busca el instalador oficial de LibreOffice (`LibreOffice_<versión>_Win_x86-64.msi`, de [es.libreoffice.org](https://es.libreoffice.org/descarga/)) **en la misma carpeta que `GestorJAL-Instalador.exe`**, en Descargas o en el Escritorio. Si no lo encuentra y hay internet, lo descarga (unos 350 MB). En los dos casos comprueba que esté firmado por The Document Foundation y lo deja dentro de la carpeta del Gestor, sin pedir administrador.

Para instalar en sedes sin internet, lleve en la memoria USB los dos archivos juntos:

```
GestorJAL-Instalador.exe
LibreOffice_25.8.3_Win_x86-64.msi   (o la versión vigente)
```

Si LibreOffice no quedó instalado, el Gestor funciona igual pero el PDF sale en formato simple. Se puede instalar después: menú Inicio › Gestor JAL › **Instalar LibreOffice (PDF con diseño)**.

## Uso diario

| Para | Use |
| --- | --- |
| Abrir el Gestor | El acceso **Gestor JAL** del Escritorio. Si ya está encendido, solo abre el navegador. |
| Copias, memoria USB, recuperar, apagar | Menú Inicio › Gestor JAL › **Centro de control del Gestor JAL** |
| Apagar | Botón **Apagar** del centro de control, o menú Inicio › Gestor JAL › **Apagar Gestor JAL** |

El Gestor ya no deja una ventana negra abierta: trabaja en segundo plano hasta que se apague.

### Copias de seguridad

- **Automáticas:** una copia al encender (si la última tiene más de un día) y otra cada noche a la 1 a. m. si el equipo está prendido. Se guardan las últimas 7.
- **A pedido:** botón **Hacer una copia ahora** en el centro de control. El Gestor se pausa unos segundos mientras copia.
- **A memoria USB o disco externo:** conecte la memoria, abra el centro de control, escriba dos veces una **clave para la copia** (mínimo 12 caracteres) y pulse **Copiar a la memoria**. Queda un solo archivo `respaldo-AAAA-MM-DD-HHMM.gjalcopia` en la carpeta `GestorJAL-respaldos` de la memoria, **cifrado** con AES-256-GCM (clave derivada con scrypt). Antes de darlo por bueno, el Gestor lo vuelve a abrir con la clave y compara cada archivo con su huella.

Las copias llevan los datos personales de la comunidad y las claves de esta instalación. Las del propio computador quedan sin cifrar (están en el mismo disco que la base); las de la memoria siempre van cifradas. **La clave no se guarda en ningún lado: si se pierde, esa copia no se puede recuperar.** Anótela y guárdela lejos de la memoria.

### Recuperar una copia

En el centro de control, sección **Recuperar una copia**: elija una copia del equipo o busque las de una memoria conectada (las cifradas piden su clave) y pulse **Recuperar**. Con una clave equivocada o un archivo dañado no se toca nada. Lo que había antes no se borra: queda en la carpeta `antes-de-restaurar-…` dentro de la carpeta de datos. Si la copia no arranca, el Gestor vuelve solo a como estaba.

Sirve también para **pasar el Gestor a otro computador**: instale el Gestor en el equipo nuevo, conecte la memoria con la copia y recupérela.

### Desde otros computadores de la misma red

El centro de control muestra una dirección como `http://192.168.1.20:3001`. Los demás equipos la abren en su navegador. La primera vez, Windows pregunta si permite a Node.js comunicarse en redes privadas: responda **Permitir** (eso sí puede pedir la clave de administrador). Úsela solo en la red de la sede, no en una red pública: la conexión no va cifrada.

## Dónde queda cada cosa

| Qué | Dónde |
| --- | --- |
| Programa (y LibreOffice, si se instaló con el Gestor) | `%LOCALAPPDATA%\Programs\GestorJAL` |
| Base de datos, documentos y claves de esta instalación | `%LOCALAPPDATA%\GestorJAL` |
| Copias de seguridad del equipo (las últimas 7) | `%LOCALAPPDATA%\GestorJAL\respaldos` |
| Clave inicial del administrador | `%LOCALAPPDATA%\GestorJAL\PRIMER-INGRESO.txt` |
| Registros para diagnosticar fallas | `%LOCALAPPDATA%\GestorJAL\registros` |

Desinstalar borra el programa y **pregunta** antes de borrar los datos.

Si el acceso del Escritorio no abre nada (algunos equipos bloquean los scripts de Windows), use `Iniciar Gestor JAL.cmd` en la carpeta del programa: hace lo mismo con una ventana visible.

## Cómo está hecho

- `lanzador/iniciar.mjs`: enciende PostgreSQL 17 portátil (paquete npm `embedded-postgres`) solo en `127.0.0.1:54329`, crea las claves propias de la instalación la primera vez, aplica las migraciones, siembra el administrador y los tipos de documento, arranca el servidor del Gestor (que también sirve la página) y abre el navegador. Si el servidor se cae, lo reinicia; al apagar, cierra la base en orden.
- `lanzador/lib/respaldos.mjs`: copias en frío de la base con su manifiesto (huella SHA-256 de cada archivo), rotación y recuperación con vuelta atrás.
- `lanzador/lib/copiaCifrada.mjs`: copia cifrada para la memoria (mismo contenedor que el paquete de traslado, `backend/src/utils/paqueteTraslado.js`), con comprobación al escribir y al leer.
- `lanzador/lib/versiones.mjs`: copia obligatoria al actualizar y bloqueo de bases o copias de versiones más nuevas.
- `lanzador/lib/panel.mjs`: centro de control en `http://127.0.0.1:3010`. Solo responde en el propio equipo, pide una clave de sesión en cada acción y rechaza otras páginas (Origin, Host y CSP).
- `lanzador/lib/sistema.mjs`: LibreOffice, memorias USB (PowerShell) y navegador.
- `windows/instalador.nsi`: instalador NSIS por usuario, con imágenes propias, autoría en las propiedades del .exe y en «Aplicaciones instaladas», y las secciones Gestor, LibreOffice y encender al iniciar Windows.
- `windows/instalar-libreoffice.ps1`: busca, descarga, verifica la firma y extrae LibreOffice.
- `windows/generar-imagenes.py`: dibuja las imágenes del instalador con los colores y letras del Gestor.
- `construir.sh`: arma todo desde Linux o WSL. Descarga Node para Windows de nodejs.org (verifica la huella SHA-256) y PostgreSQL para Windows de npm. Necesita `makensis` (`sudo apt-get install nsis`) y Python con Pillow, fontTools y brotli.

```bash
deploy/windows-local/construir.sh
# → deploy/windows-local/.build/GestorJAL-Instalador.exe
```

Pruebas:

```bash
cd deploy/windows-local/lanzador && npm ci && npm run prueba      # 21 pruebas del lanzador
```

Para probar el lanzador en Linux sin instalador (con un usuario que no sea root):

```bash
(cd backend && npm ci --omit=dev) && (cd frontend && npm ci && npm run build)
GESTOR_DATOS=/tmp/gestor-local node deploy/windows-local/lanzador/iniciar.mjs
```

`lanzador/pruebas/extremo-a-extremo.mjs` recorre copia → memoria USB de prueba cifrada (`GESTOR_UNIDADES_PRUEBA=/tmp/usb`) → documento nuevo → clave equivocada rechazada → recuperación, con el lanzador encendido.

Variables opcionales: `GESTOR_DATOS` (carpeta de datos), `GESTOR_PUERTO` (3001), `GESTOR_PUERTO_BASE` (54329), `GESTOR_PUERTO_PANEL` (3010), `GESTOR_LIBREOFFICE` (carpeta de `soffice`, o `no`).

El servidor corre con `NODE_ENV=production` y `GESTOR_MODO_LOCAL=true`. Esta variable solo quita la obligación de https en las cabeceras de seguridad, porque en la red de la sede se entra por http. En la nube no está definida y nada cambia.

## Actualizar a una versión nueva

Se ejecuta el instalador nuevo encima. El instalador apaga el Gestor, borra las carpetas del programa (`backend`, `frontend`, `lanzador`, `node`; nunca los datos ni LibreOffice) y copia las nuevas. Al encender:

1. Si la versión cambió (marca `version.json` de la carpeta de datos), se hace **una copia obligatoria** antes de tocar la base, aunque la última sea reciente. Si no se puede hacer (por ejemplo, disco lleno), el Gestor no enciende y no migra nada.
2. Se aplican las migraciones.
3. Si la base tiene migraciones que este programa no conoce (la usó una versión más nueva), **no se abre**, para no dañarla. Tampoco se recupera una copia hecha con una versión más nueva.

## Pasar la JAL entre la nube y el equipo

Administración › **Trasladar la JAL** (el mismo botón de la nube): paquete cifrado `.gjal`, origen en solo lectura y carga con ensayo previo. Ver `docs/07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md`. El equipo debe tener la misma versión que la nube o una más nueva.

## Publicar una versión

1. Suba el número en `backend/package.json` (`version`).
2. `deploy/windows-local/construir.sh` → `.build/GestorJAL-Instalador.exe` y su huella SHA-256.
3. En el repositorio público `sandroide6/gestor-jal-descargas`: **Releases › Draft a new release**, etiqueta `vX.Y.Z`, adjunte `GestorJAL-Instalador.exe` (siempre con ese nombre) y pegue la huella en la descripción.
4. El botón del portal apunta a `releases/latest/download/GestorJAL-Instalador.exe`, así que siempre baja la última sin cambiar el portal.

También se puede armar desde GitHub: **Actions › Instalador de Windows › Run workflow** deja el `.exe` y su huella como artefacto descargable (ver `.github/workflows/instalador-windows.yml`).

## Lo que todavía no hace

- Avisar sola de una versión nueva: hay que descargarla del portal.
- Firma de código con certificado comprado (por eso aparece el aviso de Windows). Se decidió mantenerlo gratis.
- https dentro de la red de la sede.
- Subir a Google Drive cuando vuelve internet (no está configurado el regreso de Google a `localhost`).
