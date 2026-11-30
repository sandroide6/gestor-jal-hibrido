# Manual de administración

**Para:** el administrador funcional (AF) de cada JAL y su suplente. La guía detallada de cada pantalla es la [Guía de administración](../../04_PRODUCTO/GUIA_DE_ADMINISTRACION.md); los permisos verificados por rol están en [Configuración institucional](../../14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md) §2. Este manual reúne lo que el AF hace **en la operación diaria de su JAL**, que tiene su propia instalación.

## 1. Lo que hace el administrador funcional

| Tarea | Cuándo | Pantalla |
|---|---|---|
| Crear y desactivar usuarios; asignar rol y cargo | Al llegar o salir una persona; al cambiar el periodo de ediles | Usuarios |
| Entregar contraseñas temporales por canal privado | Al crear un usuario | — |
| Mantener las plantillas y tipos de documento | Cuando la JAL cambie un formato | Tipos de documento |
| Anular un documento con error (queda el motivo) | Cuando se emitió mal | Detalle del documento |
| Revisar que las copias estén al día | Cada mes | Copias de seguridad |
| Exportar la copia completa de la JAL (zip) | Cada mes y antes de cambios | Copias de seguridad |
| Descargar el libro de radicación | Cada cierre de año | Reportes |
| Revisar la auditoría | Cada 3 meses | Auditoría |
| Primera respuesta a los usuarios | Siempre | — |
| Avisar al responsable técnico | Si algo no se resuelve desde las pantallas | Canal oficial de la coordinación |

## 2. Lo que el administrador funcional **no** hace

Cambiar variables del servidor, crear JAL, restaurar respaldos de la base ni cambiar la configuración de Cloudflare, Render, Supabase o GitHub. Eso es del responsable técnico. Las cuentas son de la JAL: sus dos administradores las custodian (correo, 2FA y códigos de respaldo) y no se comparten.

## 3. Reglas de cuentas

- Una cuenta por persona; nunca compartidas.
- Siempre al menos **dos administradores activos** en la JAL (titular y suplente). El sistema impide quitar al último.
- Verificación en dos pasos activa en las cuentas de administrador.
- Las cuentas del desarrollador o del personal técnico se crean solo para soporte, con fecha de fin, y se desactivan al terminar.
- Al cambiar el periodo de ediles: desactivar cuentas salientes (sus documentos se conservan) y crear las nuevas.

## 4. Revisión periódica

| Cada | Qué revisar |
|---|---|
| Mes | Copias de seguridad sin pendientes; zip de exportación descargado en el Drive de la JAL; usuarios activos que siguen en la JAL |
| Trimestre | Auditoría: accesos raros, documentos anulados, cambios de configuración |
| Año | Libro de radicación cerrado y archivado; plantillas vigentes |
