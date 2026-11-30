# Manual de instalación

**Fecha:** 30-11-2026 · **Versión del aplicativo:** 2.1.0

Hay dos formas de tener el Gestor JAL:

| Forma | Para quién | Estado |
|---|---|---|
| **A. En la nube** (como hoy en la Comuna 12) | Responsable técnico | COMPLETADO: en producción. Esta guía enlaza el manual vigente |
| **B. En un computador con Windows** (sin internet) | Persona de la JAL, con apoyo del técnico la primera vez | REQUIERE PRUEBA PRESENCIAL. El instalador solo se probó en Linux y en la CI. **No se declara compatible con Windows** hasta completar el [protocolo presencial](../06-Pruebas-y-Evidencias/PROTOCOLO_PRESENCIAL_WINDOWS.md) |

**Regla de oro:** en cada momento **solo un** Gestor emite radicados. No tenga la nube y el computador emitiendo a la vez. Ver [la regla de oro](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#la-regla-de-oro-un-solo-entorno-oficial).

---

## A. Instalación en la nube

Es trabajo técnico (Git, terminal, paneles de Cloudflare, Render, Supabase y GitHub). El manual vigente y probado es:

- [Manual de instalación de una JAL](../../15_DISTRIBUCION/manuales/MANUAL_DE_INSTALACION.md): orden de los 13 pasos, con enlaces al detalle de cada servicio.
- Detalle técnico: [Instalación y despliegue](../../06_DESPLIEGUE/INSTALACION_Y_DESPLIEGUE.md), [Cloudflare Pages](../../06_DESPLIEGUE/CLOUDFLARE_PAGES.md), [Ingreso con Google](../../06_DESPLIEGUE/INGRESO_CON_GOOGLE.md), [Respaldo y restauración](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md).
- Configurar la JAL después: [Manual de configuración](../../15_DISTRIBUCION/manuales/MANUAL_DE_CONFIGURACION.md).
- Verificar antes de usar: [Lista de verificación previa a producción](../../15_DISTRIBUCION/formatos/LISTA_DE_VERIFICACION_PREVIA_A_PRODUCCION.md).

Lo que este documento agrega:

1. Las cuentas deben quedar **a nombre de la JAL**, no de una persona. Ver [Traspaso de cuentas](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md).
2. Al terminar, firme el [Acta de transferencia tecnológica](../12-Actas-y-Formatos/ACTA_DE_TRANSFERENCIA_TECNOLOGICA.md).

---

## B. Instalación en un computador con Windows

Fuente técnica: [`deploy/windows-local/LEEME.md`](../../../deploy/windows-local/LEEME.md). Aquí están los mismos pasos en lenguaje sencillo.

### Qué necesita

- Un computador con Windows 10 u 11.
- El archivo `GestorJAL-Instalador.exe` (del portal, botón **Descargar para Windows**, o en memoria USB).
- Si no hay internet: el instalador de LibreOffice (`LibreOffice_..._Win_x86-64.msi`) en la **misma carpeta** que el instalador del Gestor.
- Unos 1,5 GB libres en el disco (dato aproximado).

### Instalar

1. Haga doble clic en `GestorJAL-Instalador.exe`.
2. Si el navegador avisa, elija **Conservar**.
3. Si aparece «Windows protegió su PC», toque **Más información**.
4. Toque **Ejecutar de todas formas**.
5. Siga el asistente. No pide permisos de administrador.
6. Deje marcada la opción **LibreOffice (PDF con el diseño oficial)**.
7. Si quiere que el Gestor se encienda solo al prender el computador, marque **Encender al iniciar Windows**.
8. Espere a que termine.
9. Se abre el navegador en `http://localhost:3001`.
10. La primera vez espere un minuto: se crea la base de datos.
11. Aparece el correo y la clave del administrador. Anótelos.
12. Entre al Gestor. El sistema le pedirá cambiar esa clave.

[captura pendiente: asistente de instalación]

> **¿Por qué avisa Windows?** El instalador no tiene un certificado comprado. Para comprobar que es el original, compare su huella SHA-256 con la publicada en la página de versiones (`Get-FileHash .\GestorJAL-Instalador.exe` en PowerShell).

> **Sin LibreOffice el PDF sale sin diseño** (solo texto). No sirve como documento oficial. Se puede instalar después: menú Inicio › Gestor JAL › **Instalar LibreOffice (PDF con diseño)**.

### Usarlo cada día

| Para | Use |
|---|---|
| Abrir el Gestor | El acceso **Gestor JAL** del Escritorio |
| Copias, memoria USB, recuperar, apagar | Menú Inicio › Gestor JAL › **Centro de control del Gestor JAL** |
| Apagar | Botón **Apagar el Gestor JAL** del centro de control, o menú Inicio › Gestor JAL › **Apagar Gestor JAL** |
| Entrar desde otro equipo de la oficina | La dirección que muestra el centro de control (por ejemplo `http://192.168.1.20:3001`). Solo en la red de la sede |

### Actualizar a una versión nueva

1. Descargue el instalador nuevo.
2. Ábralo y siga el asistente (se instala encima).
3. Al encender, el Gestor hace una **copia obligatoria** antes de actualizar la base.
4. Entre y revise que sus documentos sigan ahí.

### Desinstalar

1. Menú Inicio › Gestor JAL › **Desinstalar**.
2. El sistema pregunta si borra también los datos.
3. Si duda, responda **No**: los datos quedan en `%LOCALAPPDATA%\GestorJAL`.

> Antes de desinstalar, haga una copia a la memoria USB (ver [Manual de recuperación](MANUAL_DE_RECUPERACION.md#2-recuperar-una-copia-en-el-computador-windows)).

### Dónde queda cada cosa

| Qué | Carpeta |
|---|---|
| Programa | `%LOCALAPPDATA%\Programs\GestorJAL` |
| Base de datos, documentos y claves | `%LOCALAPPDATA%\GestorJAL` |
| Copias del equipo (las últimas 7) | `%LOCALAPPDATA%\GestorJAL\respaldos` |
| Clave inicial del administrador | `%LOCALAPPDATA%\GestorJAL\PRIMER-INGRESO.txt` |
| Registros para diagnosticar fallas | `%LOCALAPPDATA%\GestorJAL\registros` |

### Lo que la versión local todavía no hace

- No avisa sola de versiones nuevas.
- No sube a Google Drive.
- No tiene ingreso con Google.
- La conexión dentro de la red de la sede no va cifrada (http).

Pendientes técnicos completos: carpeta compartida `auditoria-instalador-local-2026-11-27/PENDIENTES_INSTALADOR_LOCAL.md` (fuera del repositorio).
