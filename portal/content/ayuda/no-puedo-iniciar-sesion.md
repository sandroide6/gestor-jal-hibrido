---
titulo: No puedo iniciar sesión
descripcion: Qué hacer si el sistema dice que el correo o la contraseña están mal, que la cuenta está bloqueada o que no hay conexión.
categoria: Acceso
orden: 1
icono: llave
roles: [todos]
actualizado: 2026-11-16
estado: verificado
fuente: frontend/src/pages/LoginPage.jsx, backend/src/services/authService.js
relacionados:
  - /tutoriales/primer-ingreso/
  - /ayuda/servidor-despertando/
  - /tutoriales/proteger-tu-cuenta/
preguntas:
  - olvidé mi contraseña
  - no puedo entrar
  - dice correo o contraseña incorrectos
  - mi cuenta está bloqueada
  - cómo recupero mi contraseña
---

## Según el mensaje que veas

| Mensaje | Qué significa | Qué hacer |
|---|---|---|
| «Correo o contraseña incorrectos» | Alguno de los dos no coincide | Revisa que el correo esté completo y que no tengas activadas las mayúsculas. Escribe la contraseña despacio |
| «Cuenta bloqueada. Intente de nuevo en N minuto(s).» | Hubo 10 intentos fallidos seguidos | Espera los 15 minutos del bloqueo. No sigas probando |
| «Sin conexión. No es posible iniciar sesión en modo offline.» | El equipo no tiene internet | Revisa el wifi o los datos. Para entrar siempre se necesita internet |
| «El servidor no terminó de despertar…» | El servidor estaba en reposo | Espera un minuto e inténtalo de nuevo. Lee [El servidor se está despertando](/ayuda/servidor-despertando/) |
| «Código incorrecto. Intenta de nuevo.» | El código de la verificación en dos pasos no coincide | Escribe el código que muestra la app en ese momento; cambia cada pocos segundos |

## Si olvidaste la contraseña

El aplicativo no tiene todavía la opción «recuperar contraseña» por correo. Habla con la persona que administra el Gestor JAL en tu JAL; ella te orienta sobre cómo recuperar el acceso con el soporte técnico.

> **Cuidado:** nunca compartas tu contraseña por chat ni la dejes escrita junto al computador.

## Si es la primera vez

Al entrar con la contraseña temporal, el sistema te pide cambiarla. Lee [Tu primer ingreso](/tutoriales/primer-ingreso/).
