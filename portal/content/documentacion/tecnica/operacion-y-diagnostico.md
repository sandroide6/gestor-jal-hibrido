---
titulo: Operación y diagnóstico
descripcion: Qué revisar en el día a día y qué hacer ante una falla.
orden: 4
roles: [administrador]
actualizado: 2026-11-16
estado: implementado
fuente: docs/07_OPERACION/RUNBOOK_INCIDENTES.md, docs/07_OPERACION/OPERACION_Y_MANTENIMIENTO.md, CHANGELOG.md
relacionados:
  - /documentacion/administracion/copias-y-almacenamiento/
  - /ayuda/servidor-despertando/
preguntas:
  - el sistema está caído
  - cómo sé si el servidor funciona
  - qué hago si falla
---

## Señales de salud

- `/health` responde si el servidor y la base funcionan; `/health/live` solo comprueba el proceso.
- Un monitor externo revisa cada 10 minutos y avisa tras tres fallos seguidos.
- Los errores graves pueden enviar avisos a un canal configurado, sin datos personales.

## Ante una falla

| Síntoma | Primera revisión |
|---|---|
| Tarda en responder la primera vez | El servidor gratuito estaba en reposo; espera un minuto |
| «La base de datos no responde» | Estado del proveedor de la base y espacio usado |
| Documentos «requieren atención» | Conexión de Google Drive, cuota y credencial del equipo |
| No se aceptan documentos nuevos | Ni Drive ni el depósito temporal responden; revisar ambos |

El procedimiento detallado está en el runbook de incidentes del repositorio (`docs/07_OPERACION/`).
