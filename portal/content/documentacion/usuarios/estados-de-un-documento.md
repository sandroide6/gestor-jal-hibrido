---
titulo: Estados de un documento
descripcion: Por qué estados pasa un documento desde que se crea hasta que queda respaldado.
orden: 2
roles: [todos]
actualizado: 2026-11-19
estado: implementado
fuente: frontend/src/pages/GeneratorPage.jsx, docs/07_OPERACION/RESPALDO_Y_RESTAURACION.md
relacionados:
  - /ayuda/documento-no-guardado-en-drive/
  - /documentacion/administracion/copias-y-almacenamiento/
preguntas:
  - qué significa pendiente de enviar
  - qué significa guardado temporal
  - estados del documento
---

## Para quien crea el documento

| Lo que ves | Qué significa |
|---|---|
| Quedó guardado en el sistema | El documento tiene radicado y su archivo quedó guardado |
| Documento registrado, pero aún no está guardado en Google Drive | Tiene radicado; el archivo se conserva de forma provisional y se sigue intentando guardarlo en Drive |
| Guardado en este equipo, pendiente de enviar | Se creó sin conexión; recibirá el radicado al enviarse |
| Revisado | Un edil o quien administra lo marcó como revisado |

## Para quien administra

En **Copias de seguridad** se ven por separado:

- **Almacenamiento:** guardando, guardado temporal, guardado en Drive, archivado o requiere atención.
- **Respaldo:** pendiente, pendiente sin copia temporal, respaldado en el equipo o requiere atención.

En **Inicio › Mis documentos recientes**, quien administra ve una insignia roja solo cuando la copia de un documento **requiere atención**; el resto de los estados se consulta en Copias de seguridad.

Más detalle en [Copias y almacenamiento](/documentacion/administracion/copias-y-almacenamiento/).
