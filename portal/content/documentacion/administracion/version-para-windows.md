---
titulo: Gestor JAL en un computador con Windows
descripcion: Descargar e instalar la versión para usar el Gestor JAL sin internet, el aviso de Windows, las copias en memoria USB y cómo actualizar.
orden: 7
roles: [administrador]
actualizado: 2026-11-27
estado: implementado
fuente: deploy/windows-local/LEEME.md, deploy/windows-local/lanzador/iniciar.mjs, deploy/windows-local/windows/instalador.nsi
relacionados:
  - /documentacion/administracion/copias-y-almacenamiento/
  - /documentacion/administracion/antes-de-empezar/
preguntas:
  - descargar el gestor
  - instalar en windows
  - usar sin internet
  - windows protegió su pc
  - editor desconocido
  - copia en memoria usb
  - actualizar la versión de windows
  - pasar la jal de la nube al computador
---

## Qué es

Es el mismo Gestor JAL, pero instalado **en un computador de la JAL**. Funciona sin internet: el computador guarda la base de datos y los documentos, y los demás equipos de la oficina entran por la red local con el navegador. No reemplaza la versión en la nube ni se conecta a ella.

| Necesita | Detalle |
|---|---|
| Windows | Windows 10 u 11 de 64 bits |
| Espacio | Unos 700 MB para el programa y 1 GB más si se instala LibreOffice |
| Permisos | No pide permisos de administrador |
| Costo | Gratis |

## Descargarlo

[Descargar el Gestor JAL para Windows](https://github.com/sandroide6/gestor-jal-descargas/releases/latest/download/GestorJAL-Instalador.exe)

El archivo se llama `GestorJAL-Instalador.exe` y pesa unos 75 MB. Las versiones anteriores y la **huella SHA-256** de cada una están en la [página de versiones](https://github.com/sandroide6/gestor-jal-descargas/releases).

Para revisar que el archivo llegó completo y sin cambios, abre PowerShell en la carpeta de Descargas y escribe `Get-FileHash .\GestorJAL-Instalador.exe`. Las letras y números que salen deben ser iguales a los de la página de versiones.

## El aviso «Windows protegió su PC»

El instalador no tiene una firma digital comprada (cuesta dinero cada año), así que Windows y el navegador avisan que es un programa poco conocido. Es normal.

1. **En el navegador:** si dice que el archivo «no se descarga con frecuencia», abre el menú de la descarga (los tres puntos) y elige **Conservar** y luego **Conservar de todas formas**.
2. **Al abrirlo:** si aparece la ventana azul «Windows protegió su PC», toca **Más información** y después **Ejecutar de todas formas**.
3. Si no aparece el botón **Ejecutar de todas formas**, el computador lo tiene bloqueado por una política de la entidad. Pídele a quien administra los equipos que lo permita.

> **Importante:** descarga el instalador solo desde este portal o desde la página de versiones. Un `.exe` que te manden por chat o correo puede ser otro programa.

## Instalarlo

1. Abre `GestorJAL-Instalador.exe` y sigue el asistente.
2. Deja marcada la opción **LibreOffice**. Sin LibreOffice los PDF salen en un formato simple, sin el diseño de la plantilla.
3. Al terminar se abre el Bloc de notas con el **correo y la contraseña inicial** del administrador, y después el navegador. El Gestor pide cambiar esa contraseña al entrar.

**Sin internet en la sede:** descarga también el instalador oficial de LibreOffice (archivo `LibreOffice_..._Win_x86-64.msi`) desde [es.libreoffice.org](https://es.libreoffice.org/descarga/) y lleva los dos archivos juntos en la memoria USB. El instalador del Gestor lo encuentra solo y comprueba que sea el original.

## El día a día

| Para | Usa |
|---|---|
| Abrir el Gestor | El acceso **Gestor JAL** del Escritorio |
| Copias, memoria USB, recuperar, apagar | Menú Inicio › Gestor JAL › **Centro de control del Gestor JAL** |
| Entrar desde otro equipo de la oficina | La dirección que muestra el Centro de control, por ejemplo `http://192.168.1.20:3001` |

La primera vez que otro equipo entra, Windows pregunta si permite la conexión en redes privadas: responde **Permitir**. Úsalo solo en la red de la sede, no en una red pública.

## Copias de seguridad

- **Automáticas:** el Gestor hace una copia al encender (si la última tiene más de un día) y otra a la 1 a. m. si el equipo queda prendido. Guarda las últimas 7 en el mismo computador.
- **En memoria USB:** en el Centro de control, conecta la memoria, escribe una **clave para la copia** (mínimo 12 caracteres) dos veces y toca **Copiar a la memoria**. La copia queda **cifrada**: sin esa clave nadie puede abrirla. Anota la clave y guárdala lejos de la memoria. Si la pierdes, esa copia no se puede recuperar.
- **Recuperar:** en **Recuperar una copia**, elige la memoria, busca las copias, escribe la clave y toca **Recuperar esta copia**. Lo de antes no se borra: queda guardado aparte. Si la copia no abre, el Gestor vuelve solo a como estaba.

Haz la copia en memoria USB al menos una vez por semana: si el computador se daña o se pierde, esa es la que salva los datos.

## Actualizar a una versión nueva

1. Descarga el instalador nuevo desde este portal.
2. Ábrelo en el mismo computador e instala **encima**. Tus datos se conservan.
3. Al abrir el Gestor, antes de cambiar nada, se hace **sola una copia de seguridad**. Si no hay espacio para hacerla, el Gestor no se actualiza y te lo dice.

El Gestor no abre una base de datos que ya usó una versión más nueva, ni recupera una copia hecha con una versión más nueva. Así se evita dañar los datos instalando una versión vieja por error.

## Pasar la JAL entre la nube y el computador

En **Administración › Trasladar la JAL** se descarga un paquete cifrado de la JAL completa y se carga en el otro Gestor. El Gestor de origen queda en **solo lectura** para que nadie siga radicando allá. El computador debe tener la misma versión del Gestor que la nube, o una más nueva.

## Desinstalar

Menú Inicio › Gestor JAL › **Desinstalar**. Al final pregunta si también se borran la base de datos y las copias del equipo. Si dudas, responde **No**.
