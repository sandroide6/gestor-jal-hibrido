---
titulo: Me sacó del sistema
descripcion: Por qué el sistema a veces pide iniciar sesión otra vez y cómo evitar que pase seguido.
categoria: Acceso
orden: 6
icono: alerta
roles: [todos]
actualizado: 2026-11-16
estado: verificado
fuente: backend/src/services/authService.js, backend/src/middleware/authenticate.js, CHANGELOG.md
relacionados:
  - /ayuda/no-puedo-iniciar-sesion/
  - /tutoriales/proteger-tu-cuenta/
preguntas:
  - sesión expirada
  - me sacó de la sesión
  - por qué tengo que entrar otra vez
  - recordarme
---

## Por qué pasa

- La sesión se renueva sola mientras trabajas. Si marcaste **Recordarme**, dura hasta 30 días en ese equipo.
- Si alguien cambió tu rol o tu correo, o tú cambiaste la contraseña en otro equipo, las sesiones abiertas se cierran por seguridad.
- Si usaste **Cerrar todas** en **Mi perfil**, las sesiones de los otros equipos se cierran.
- Si tu cuenta fue desactivada, ya no puedes entrar.

El mensaje es «Sesión expirada. Inicie sesión nuevamente.»

## Qué hacer

Vuelve a iniciar sesión. Si te pasa varias veces al día sin motivo, avisa a quien administra.
