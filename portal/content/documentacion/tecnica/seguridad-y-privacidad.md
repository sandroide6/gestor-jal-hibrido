---
titulo: Seguridad y privacidad
descripcion: Cómo protege el Gestor JAL las cuentas y los datos, y qué decisiones siguen abiertas.
orden: 8
roles: [todos]
actualizado: 2026-11-16
estado: implementado
fuente: docs/09_SEGURIDAD_Y_PRIVACIDAD/REVISION_DE_SEGURIDAD.md, docs/09_SEGURIDAD_Y_PRIVACIDAD/PROTECCION_DE_DATOS.md, CHANGELOG.md
relacionados:
  - /documentacion/administracion/buenas-practicas/
  - /tutoriales/proteger-tu-cuenta/
preguntas:
  - es seguro
  - cómo se protegen los datos
  - habeas data
  - protección de datos personales
---

## Cuentas y sesiones

- Contraseñas guardadas con hash; contraseña temporal obligatoria de cambiar.
- Bloqueo temporal tras 10 intentos fallidos.
- Sesión en cookies protegidas y verificación contra falsificación de peticiones.
- Verificación en dos pasos opcional.
- Cambiar contraseña, rol o correo cierra las sesiones anteriores.

## Datos

- Cada JAL ve solo sus propios datos.
- Los permisos se comprueban en el servidor, no solo en la pantalla.
- El respaldo diario de la base sale cifrado.
- Quienes usan el aplicativo aceptan la política de tratamiento de datos al entrar.

## Decisiones abiertas

> **Pendiente:** falta definir quién es el responsable del tratamiento de los datos de los ciudadanos, el aviso que se les da y la política institucional. Este portal no afirma cumplimiento legal certificado.

## Este portal

El portal es público y estático: no tiene cuentas, no guarda datos de quien lo visita y su buscador funciona en el navegador. Todas las capturas usan datos de prueba.
