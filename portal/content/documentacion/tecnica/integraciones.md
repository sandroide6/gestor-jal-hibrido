---
titulo: Integraciones
descripcion: Los servicios externos con los que se puede conectar el Gestor JAL y su estado.
orden: 7
roles: [administrador]
actualizado: 2026-11-16
estado: configuracion
fuente: docs/00_LEEME/ESTADO_REAL_DEL_PROYECTO.md, docs/07_OPERACION/RESPALDO_Y_RESTAURACION.md
relacionados:
  - /documentacion/administracion/copias-y-almacenamiento/
  - /documentacion/tecnica/seguridad-y-privacidad/
preguntas:
  - se conecta con google drive
  - tiene inteligencia artificial
  - integraciones
---

## Estado de cada integración

| Integración | Para qué | Estado |
|---|---|---|
| Google Drive | Almacenamiento principal de los archivos y copias | Implementada; pendiente de conectar en producción con la cuenta de la JAL |
| Programa de respaldo en Windows | Copia independiente en un equipo de la JAL | Implementado; requiere instalarlo con una credencial |
| Avisos por webhook | Avisar de errores graves | Opcional |
| Monitoreo de errores | Registrar fallos de la interfaz y la API | Opcional; inactivo sin configuración |
| Chat con IA | Consultas en lenguaje natural | Implementado pero bloqueado: depende de un equipo personal; no se ofrece como funcionalidad disponible |

> **Pendiente:** antes de activar cualquier integración que envíe datos de personas a un tercero, la JAL debe autorizarlo y documentarlo.
