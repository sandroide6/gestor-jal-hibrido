---
titulo: Usuarios y roles
descripcion: Qué puede hacer cada rol y cómo elegir el adecuado para cada persona.
orden: 2
roles: [administrador]
actualizado: 2026-11-16
estado: verificado
fuente: frontend/src/App.jsx, backend/src/middleware/authorize.js, CHANGELOG.md
relacionados:
  - /tutoriales/agregar-usuarios/
  - /tutoriales/que-es-y-quien-hace-que/
preguntas:
  - qué puede hacer un auxiliar
  - qué rol le doy a un edil
  - permisos de cada rol
---

## Qué ve cada rol

| Pantalla | Auxiliar | Edil | Administrador |
|---|:-:|:-:|:-:|
| Inicio, Crear documento, Mi perfil, Ayuda | Sí | Sí | Sí |
| Buscar documentos y revisión | No | Sí | Sí |
| Reportes | No | Sí | Sí |
| Resumen y Auditoría | No | Sí | Sí |
| Usuarios | No | No | Sí |
| Tipos de documento | No | No | Sí |
| Configuración de la JAL | No | No | Sí |
| Copias de seguridad | No | No | Sí |

## Reglas que conviene saber

- Cambiar el rol o el correo de una persona cierra sus sesiones abiertas.
- No se puede quitar el último administrador activo.
- Toda persona nueva debe cambiar la contraseña temporal al entrar.
- Cuando alguien deja la JAL, **desactívalo**: sus documentos se conservan.
- Cada JAL solo ve sus propios datos.

> **Pendiente:** no existe un rol de solo lectura para supervisión.
