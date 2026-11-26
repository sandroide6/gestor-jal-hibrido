# Ingreso con Google

Botón **«Continuar con Google»** en la pantalla de ingreso, al lado del correo y la contraseña (que siguen funcionando igual). Es **opcional**: mientras no se configure `GOOGLE_LOGIN_CLIENT_ID`, el botón no aparece y nada cambia.

**Costo:** $0. Google no cobra por el inicio de sesión con Google (OpenID Connect). No hace falta tarjeta ni facturación activada en Google Cloud.

## 1. Cómo funciona

1. La pantalla de ingreso pregunta al backend si Google está activado (`GET /v1/auth/google/config`).
2. Si lo está, carga el script oficial de Google (`accounts.google.com/gsi/client`) y dibuja el botón de Google.
3. La persona elige su cuenta en la ventana de Google. Google entrega al navegador un **comprobante firmado** (ID token).
4. El navegador lo envía a `POST /v1/auth/google`. El backend lo **verifica con la librería oficial** `google-auth-library`: firma de Google, emisor, vencimiento, que se emitió para nuestro ID de cliente y que el correo está verificado por Google.
5. El backend busca una cuenta **activa** con ese mismo correo (sin distinguir mayúsculas). **No crea usuarios.**
6. Se aplican las mismas reglas que con contraseña: cuenta bloqueada o desactivada, verificación en dos pasos, cambio de contraseña pendiente y aceptación de la política de datos.
7. Se emite **la misma sesión** que con contraseña (cookies `HttpOnly`, `Secure`, `SameSite`, CSRF, 8 h o 30 días con «Recordarme») y se registra en la auditoría con `metadata.method = "google"`.

Código: `backend/src/services/googleAuthService.js`, `loginWithGoogle()` en `backend/src/services/authService.js`, `frontend/src/components/GoogleSignInButton.jsx`.

### Qué pasa en cada caso

| Caso | Resultado |
|---|---|
| El correo de Google tiene cuenta activa | Entra a esa cuenta con su rol. La contraseña sigue sirviendo. |
| El correo no tiene cuenta | No entra (403): «Este correo de Google no tiene acceso al Gestor JAL. Pide al administrador que te cree una cuenta con este correo.» Queda en la auditoría con el correo. |
| Cuenta desactivada | No entra (403). |
| Cuenta bloqueada por intentos fallidos de contraseña | No entra hasta que pase el bloqueo (423). |
| La persona tiene 2FA | Después de Google pide el código de 6 dígitos. |
| Contraseña temporal sin cambiar | Al entrar se le pide cambiarla (igual que hoy). |
| No ha aceptado la política de datos | Se le muestra antes de usar el Gestor. |
| Correo no verificado por Google, comprobante vencido o de otra aplicación | No entra (401). |
| Sin internet | El botón muestra «Necesitas internet para entrar con Google». Quien ya tenía sesión sigue trabajando sin conexión. |
| La persona cierra la ventana de Google sin elegir cuenta | No pasa nada; puede volver a intentarlo. |

El ingreso con Google comparte con el ingreso con contraseña el límite de 10 intentos fallidos por equipo cada 15 minutos.

## 2. Configuración en Google Cloud Console (una sola vez, unos 10 minutos)

Use una cuenta de Google **de la JAL**, no una personal, para que el acceso no dependa de una persona.

1. Entre a https://console.cloud.google.com y elija el proyecto que ya se usa para las copias de Drive, o cree uno nuevo «Gestor JAL».
2. Menú ☰ › **Google Auth Platform** (en algunas cuentas: *APIs y servicios › Pantalla de consentimiento de OAuth*).
3. **Marca (Branding):**
   - Nombre de la app: `Gestor JAL`.
   - Correo de asistencia: el correo de la JAL.
   - Dominios autorizados: `pages.dev` (o el dominio propio, si lo tienen).
   - Política de privacidad: la dirección donde esté publicada (por ejemplo `https://gestor-jal.pages.dev/portal/`).
4. **Público (Audience):** tipo **Externo** (los ediles usan cuentas de Gmail). Pulse **Publicar la app** para dejarla «En producción». Con solo los permisos básicos de la sección siguiente Google **no exige verificación**.
5. **Acceso a los datos (Data access):** solo `openid`, `.../auth/userinfo.email` y `.../auth/userinfo.profile`. No agregue más.
6. **Clientes (Clients) › Crear cliente:**
   - Tipo de aplicación: **Aplicación web**.
   - Nombre: `Gestor JAL - ingreso`.
   - **Orígenes de JavaScript autorizados:**
     - `https://gestor-jal.pages.dev` (producción)
     - `http://localhost:5173` y `http://localhost` (desarrollo)
     - la dirección de pruebas o el dominio propio, si existen
   - **URIs de redirección autorizadas:** vacías. Este método no usa redirección.
7. **Crear** y copie el **ID de cliente** (termina en `.apps.googleusercontent.com`). El «secreto del cliente» **no se usa** para el ingreso; no lo comparta ni lo ponga en ningún lado.

> Se recomienda un cliente **aparte** del de copias en Drive (`GOOGLE_CLIENT_ID`). Así se puede desactivar o rotar uno sin afectar el otro.

## 3. Variables de entorno

| Variable | Dónde | Valor |
|---|---|---|
| `GOOGLE_LOGIN_CLIENT_ID` | Render › servicio `gestor-jal-backend` › *Environment* (o `backend/.env` en una instalación local) | El ID de cliente del paso 7. Vacía = botón oculto. |

No es un secreto (Google lo expone en el navegador), pero se configura en el servidor para que el frontend lo lea de ahí y la misma compilación sirva en cualquier JAL. El frontend no necesita variables nuevas.

Después de guardarla, Render reinicia el servicio solo (1 a 2 minutos). Compruebe en `https://gestor-jal.pages.dev/v1/auth/google/config` que diga `"enabled":true`.

### Seguridad del navegador (CSP)

La política de seguridad se abrió **solo** para `https://accounts.google.com/gsi/` (script, estilo, marco y conexión), en `frontend/public/_headers` (Cloudflare Pages) y en `backend/src/app.js` (cuando el backend sirve el frontend en una instalación local). El backend envía además `Cross-Origin-Opener-Policy: same-origin-allow-popups`, necesario para la ventana de Google.

## 4. Privacidad

**Datos de Google que se guardan:** ninguno nuevo. No se guarda el comprobante, ni la foto, ni el nombre de Google, ni ningún identificador de Google. El correo que entrega Google solo se usa en el momento para encontrar la cuenta.

**Lo que sí queda:** en `audit_logs`, igual que con contraseña, la fecha, la IP, el resultado y `method: "google"`. Si el correo no tiene cuenta, se guarda ese correo para que el administrador vea quién intentó entrar.

**Eliminar o desvincular:** como no hay nada de Google guardado, al **desactivar** o **borrar** el usuario en el Gestor ya no puede entrar por ningún método. La persona puede quitar además el permiso del Gestor desde https://myaccount.google.com/connections. Para que una persona deje de entrar con Google pero conserve la contraseña, el administrador cambia el correo de su cuenta por uno que no sea de Google.

Texto sugerido para la política de privacidad (borrador, ver [Protección de datos](../09_SEGURIDAD_Y_PRIVACIDAD/PROTECCION_DE_DATOS.md)):

> Si eliges entrar con Google, recibimos de Google tu correo electrónico y la confirmación de que está verificado, solo para comprobar que corresponde a una cuenta autorizada del Gestor JAL. No guardamos tu foto, tu nombre de Google ni tus contraseñas de Google, y no accedemos a tu correo, contactos ni archivos. Registramos la fecha, la hora y la dirección IP del ingreso en el registro de auditoría, igual que con el ingreso con contraseña.

## 5. Pruebas rápidas después de activarlo

1. Sin la variable: la pantalla de ingreso se ve como antes y la contraseña funciona.
2. Con la variable: aparece «Continuar con Google» debajo del botón «Iniciar sesión».
3. Gmail **con** cuenta: llega al Inicio con su rol.
4. Gmail **sin** cuenta: ve el mensaje de pedir acceso y no entra.
5. Abrir la ventana de Google y cerrarla sin elegir: no pasa nada y se puede reintentar.
6. Usuario con 2FA: después de Google pide el código.
7. Usuario nuevo con contraseña temporal: pide cambiarla y aceptar la política de datos.
8. Recargar la página y cerrar y abrir el navegador: sigue dentro (con «Recordarme», hasta 30 días).
9. Cerrar sesión: vuelve al ingreso y Google no lo mete solo otra vez.
10. Auditoría: aparecen los ingresos «auth.login» con `method: google` y el intento rechazado.
11. Desactivar al usuario de prueba: ya no puede entrar con Google.
12. Sin internet: el botón avisa que hace falta conexión.

## 6. Problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| No aparece el botón | `GOOGLE_LOGIN_CLIENT_ID` vacía, o el servidor todavía despierta | Revisar `/v1/auth/google/config`; esperar a que despierte |
| Ventana de Google con «Error 400: origin_mismatch» | La dirección de la app no está en «Orígenes de JavaScript autorizados» | Agregarla en el cliente (pueden pasar 5 minutos) |
| «No se pudo comprobar tu cuenta de Google» | ID de cliente del servidor distinto al del botón, o reloj del servidor desfasado | Revisar la variable; comprobar la hora del servidor |
| «No tiene acceso al Gestor JAL» | El correo de la cuenta en Usuarios no es el de Google | El administrador corrige el correo en Usuarios |
| «No se pudo cargar el botón de Google» | Red o extensión que bloquea `accounts.google.com` | Entrar con contraseña; revisar la red |

**Desactivar en una emergencia:** borrar `GOOGLE_LOGIN_CLIENT_ID` en Render. El botón desaparece al reiniciar y la contraseña sigue funcionando. Para cortar en Google: Google Auth Platform › Clientes › eliminar el cliente.
