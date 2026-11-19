---
titulo: Copias y almacenamiento
descripcion: Dónde se guardan los archivos de los documentos, cómo se respaldan y qué revisar.
orden: 5
roles: [administrador]
actualizado: 2026-11-16
estado: configuracion
fuente: docs/07_OPERACION/RESPALDO_Y_RESTAURACION.md, frontend/src/pages/BackupPage.jsx
relacionados:
  - /documentacion/usuarios/estados-de-un-documento/
  - /documentacion/tecnica/operacion-y-diagnostico/
preguntas:
  - cómo hago una copia de seguridad
  - conectar google drive
  - dónde se guardan los documentos
  - respaldo en el equipo de la jal
---

## Dónde queda cada cosa

| Destino | Papel |
|---|---|
| Google Drive de la JAL | Almacenamiento principal de los archivos |
| Depósito temporal | Copia provisional de capacidad limitada |
| Equipo de la JAL | Respaldo independiente, descargado por un programa en Windows |
| Disco externo | Segunda copia manual de quien administra |
| Base de datos | Usuarios, registros, auditoría y estados |

## Qué hacer en Copias de seguridad

1. **Conecta Google Drive** con la cuenta de la JAL. Si ves «Google Drive no está conectado», las copias a Drive no se hacen.
2. **Crea la credencial del equipo** y pégala cuando el instalador la pida en el equipo de la JAL. No la envíes por chat ni correo.
3. Cuando quieras una copia completa en Drive, toca **Hacer una copia ahora**. Se guardan las 10 más recientes.
4. Revisa de vez en cuando los avisos del depósito temporal y de copias que **requieren atención**.

> **Pendiente:** en la instalación en la nube, Drive y el respaldo en el equipo están pendientes de conectar con las cuentas de la JAL. Tampoco existe todavía una forma de restaurar desde el panel los ZIP descargados.

> **Nota:** nada se borra de Drive automáticamente. El archivo de documentos antiguos es un procedimiento técnico con simulación previa.
