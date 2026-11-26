# Gestor JAL en un computador (versión local)

Esta carpeta arma un instalador para Windows que pone a funcionar el Gestor JAL **en el propio computador**, sin internet. La versión de la nube sigue igual: esta no la toca ni se conecta a ella.

Desarrollado por **Santiago Andrés Echeverri**.

## Instalar (persona sin perfil técnico)

1. Copie `GestorJAL-Instalador.exe` al computador (por memoria USB o descargado) y ábralo con doble clic.
2. Windows puede mostrar «Windows protegió su PC» porque el instalador no tiene un certificado comprado. Pulse **Más información** y luego **Ejecutar de todas formas**.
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
- **A memoria USB o disco externo:** conecte la memoria, abra el centro de control y pulse **Copiar a la memoria**. La copia queda en la carpeta `GestorJAL-respaldos` de la memoria y se comprueba archivo por archivo.

Las copias llevan los datos personales de la comunidad y las claves de esta instalación. **Guarde la memoria bajo llave** y no la deje en el computador.

### Recuperar una copia

En el centro de control, sección **Recuperar una copia**: elija una copia del equipo o busque las de una memoria conectada y pulse **Recuperar**. Lo que había antes no se borra: queda en la carpeta `antes-de-restaurar-…` dentro de la carpeta de datos. Si la copia no arranca, el Gestor vuelve solo a como estaba.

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
- `lanzador/lib/respaldos.mjs`: copias en frío de la base con su manifiesto (huella SHA-256 de cada archivo), rotación, copia verificada a otra unidad y recuperación con vuelta atrás.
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
cd deploy/windows-local/lanzador && npm ci && npm run prueba      # 14 pruebas del lanzador
```

Para probar el lanzador en Linux sin instalador (con un usuario que no sea root):

```bash
(cd backend && npm ci --omit=dev) && (cd frontend && npm ci && npm run build)
GESTOR_DATOS=/tmp/gestor-local node deploy/windows-local/lanzador/iniciar.mjs
```

`lanzador/pruebas/extremo-a-extremo.mjs` recorre copia → memoria USB de prueba (`GESTOR_UNIDADES_PRUEBA=/tmp/usb`) → documento nuevo → recuperación, con el lanzador encendido.

Variables opcionales: `GESTOR_DATOS` (carpeta de datos), `GESTOR_PUERTO` (3001), `GESTOR_PUERTO_BASE` (54329), `GESTOR_PUERTO_PANEL` (3010), `GESTOR_LIBREOFFICE` (carpeta de `soffice`, o `no`).

El servidor corre con `NODE_ENV=production` y `GESTOR_MODO_LOCAL=true`. Esta variable solo quita la obligación de https en las cabeceras de seguridad, porque en la red de la sede se entra por http. En la nube no está definida y nada cambia.

## Lo que todavía no hace

- Sincronizar con la nube o trasladar una JAL entre la nube y el equipo.
- Actualizarse sola: para una versión nueva, se ejecuta el instalador nuevo encima (los datos se conservan).
- Firma de código con certificado comprado (por eso aparece el aviso de Windows).
- https dentro de la red de la sede.
