---
titulo: Entrar por primera vez
descripcion: Iniciar sesión, aceptar la política de privacidad y elegir tu propia contraseña.
categoria: Primeros pasos
orden: 2
duracion: 4 min
roles: [todos]
captura_portada: login
actualizado: 2026-11-16
estado: verificado
fuente: frontend/src/pages/LoginPage.jsx, e2e/flujo-principal.mjs, CHANGELOG.md (2026-11-05)
video: pendiente
relacionados:
  - /tutoriales/registrar-firma/
  - /ayuda/no-puedo-iniciar-sesion/
  - /tutoriales/proteger-tu-cuenta/
preguntas:
  - cómo ingreso al gestor jal
  - cómo inicio sesión
  - cuál es la dirección del aplicativo
  - primera vez que entro
  - me pide cambiar la contraseña
  - qué es la política de privacidad habeas data
---

## Antes de empezar

- Necesitas internet. Para iniciar sesión el aplicativo debe hablar con el servidor.
- El administrador de tu JAL te entrega tu correo de acceso y una contraseña temporal, en persona o por un canal privado.
- Sirve cualquier navegador actual: Chrome, Edge o el del celular.

## Pasos

1. Abre el aplicativo con el botón **[Ingresar a Gestor JAL](app:)** de este portal, o con la dirección que te dio el administrador.
2. Escribe tu **correo electrónico** y tu **contraseña**.
3. Si el computador es tuyo, marca **Recordarme en este equipo** para no escribirlos cada vez. En un computador compartido, déjalo sin marcar.
4. Toca **Iniciar sesión**.
5. La primera vez aparece la **Política de privacidad y Habeas Data**. Léela y toca **He leído y acepto la política de privacidad**. Sin aceptarla no puedes seguir.
6. Aparece la ventana **Elige tu propia contraseña**. Escribe la contraseña que te dieron, luego una nueva de al menos 8 caracteres y repítela. Toca **Cambiar contraseña**.
7. Llegas a **Inicio**.

![Pantalla para iniciar sesión](captura:login)

![Política de privacidad](captura:privacidad "La primera vez se acepta la política de privacidad.")

![Ventana para elegir una contraseña propia](captura:cambio-clave "Mientras no cambies la contraseña inicial, el aplicativo no deja hacer nada más.")

> **Nota:** Si nadie ha usado el sistema en un rato, la entrada puede tardar hasta un minuto: el servidor se está despertando. La página lo dice y vuelve a intentarlo sola. No la cierres.

## Errores frecuentes

| Lo que ves | Qué hacer |
|---|---|
| «Correo o contraseña incorrectos» | Revisa que el correo esté bien escrito y las mayúsculas de la contraseña. |
| La cuenta queda bloqueada | Tras 10 intentos fallidos se bloquea 15 minutos. Espera y vuelve a intentar. |
| «Sin conexión. No es posible iniciar sesión en modo offline.» | Conéctate a internet. Sin conexión no se puede entrar. |
| «El servidor se está despertando» | Espera hasta un minuto sin cerrar la página. |

Más casos en [No puedo iniciar sesión](/ayuda/no-puedo-iniciar-sesion/).

## Guion del video (pendiente de grabar)

Duración meta: 2 minutos. Público: todos.

1. Abrir el portal y tocar «Ingresar a Gestor JAL».
2. Escribir correo y contraseña de prueba; explicar «Recordarme en este equipo».
3. Leer y aceptar la política de privacidad.
4. Elegir una contraseña propia: explicar por qué es obligatorio.
5. Cierre: «Si te equivocas 10 veces, la cuenta espera 15 minutos».

Capturas necesarias: pantalla de entrada, política, cambio de contraseña, Inicio. Ya existen capturas actuales de las tres primeras.
