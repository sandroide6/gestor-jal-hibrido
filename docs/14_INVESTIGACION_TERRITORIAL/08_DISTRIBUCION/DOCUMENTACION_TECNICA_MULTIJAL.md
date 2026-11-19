# Documentación técnica: cambios para la operación multi-JAL

> **Diseño, no implementación.** Ningún cambio de esta lista se ha hecho en el código ni en producción. Cada uno requiere autorización del responsable del proyecto y una PR propia con pruebas. Se listan en orden de dependencia y con el menor alcance posible.

## 1. Cambios mínimos (bloqueantes para el modelo compartido)

| ID | Cambio | Archivos probables | Migración | Prueba de aceptación |
|---|---|---|---|---|
| T-01 (MJ-02) | Cambiar el índice único `idx_documents_numero_radicado_unique` por uno compuesto (`jal_id`, `numero_radicado`) y validar que `config.codigo_dependencia` no se repita entre JAL | `backend/migrations/`, servicio de configuración de la JAL | Sí, reversible | Dos JAL con el código por defecto generan su primer documento; la segunda con código repetido recibe un mensaje claro, no un error 500 |
| T-02 | Agregar a `jals` los campos `codigo_territorial` (texto de 2 dígitos, único: 01–16, 50, 60, 70, 80, 90) y `tipo_territorio` (`comuna` / `corregimiento`) | Modelo `Jal.js`, migración | Sí, reversible | No se pueden crear dos JAL con el mismo código |
| T-03 (MJ-01) | Comando de alta de JAL: `node scripts/alta-jal.js --codigo 05 --nombre "JAL Comuna 5 – Castilla" --admin correo@…` que crea la JAL, su administrador con clave temporal, los tipos de documento genéricos y el código de radicado `JAL05` | `scripts/`, seeders | No | La JAL nueva entra, cambia la clave y emite un documento ficticio |
| T-04 | Nombre y logo de la JAL desde la API (`GET /v1/jal/config` ya existe para la configuración) en vez de `VITE_JAL_NOMBRE`; pantalla de inicio de sesión genérica "Gestor JAL" | `AppLayout.jsx`, `AuthShell.jsx`, `documentService.js`, `HabeasDataPage.jsx` | No | Dos usuarios de JAL distintas ven cada uno su nombre y logo en el mismo despliegue |
| T-05 (MJ-04) | Políticas RLS por `jal_id` en todas las tablas con un rol de aplicación que **no** sea dueño; el backend fija `SET LOCAL app.jal_id` por transacción | Migración, conexión Sequelize | Sí | Una consulta sin `jal_id` fijado no devuelve filas; pruebas S27–S34 ampliadas a notificaciones, reportes y exportación |
| T-06 | Pruebas de aislamiento entre dos JAL en la CI, obligatorias para fusionar | `backend/tests/`, `.github/workflows/ci.yml` | No | La CI falla si una JAL ve datos de otra |
| T-07 | Plantillas genéricas en el repositorio, sin teléfonos, correos, direcciones ni escudos; las reales se cargan por el panel | `backend/plantillas/` | No | Una búsqueda de teléfonos y correos en el repositorio no arroja datos de la JAL |

## 2. Cambios recomendados (no bloqueantes)

| ID | Cambio | Motivo |
|---|---|---|
| T-08 | Rol `supervision` de solo lectura (reportes agregados y auditoría, sin documentos ni datos de ciudadanos) | La Subsecretaría necesita verificar el uso sin acceder a datos personales |
| T-09 | Superadministrador que solo crea y desactiva JAL, sin acceso a documentos | Separación de funciones |
| T-10 | Exportación programada por JAL a su Drive y restauración de una JAL desde su exportación | MJ-06 |
| T-11 | `{numero_radicado}` en todas las plantillas genéricas | Hallazgo H-1 de la auditoría final |
| T-12 | Etiquetas de versión (`v2.1.0`, …) y notas de versión publicadas | Control de versiones y soporte |
| T-13 | Registro de peticiones sin la cadena de consulta | Hallazgo H-10: evita cédulas en los registros |
| T-14 | Pantalla de estado por JAL para el equipo técnico: último documento, último respaldo, usuarios activos (sin datos personales) | Seguimiento del despliegue |

## 3. Datos de configuración de una JAL

```json
{
  "codigo_territorial": "05",
  "tipo_territorio": "comuna",
  "name": "Junta Administradora Local Comuna 5 – Castilla",
  "logo_url": "(cargado por la JAL)",
  "config": {
    "codigo_dependencia": "JAL05",
    "drive": { "folder_id": "(de la cuenta institucional de la JAL)", "tokens": "(cifrados)" }
  },
  "features": { "backup": true, "reports": true, "notifications": true }
}
```

## 4. Procedimiento de despliegue de una versión

1. PR con pruebas y pruebas de aislamiento en verde.
2. Fusionar en `main`, crear la etiqueta de versión y las notas.
3. Despliegue automático (Render y Cloudflare Pages); las migraciones corren al desplegar.
4. Prueba de humo con dos JAL de prueba (no con datos reales).
5. Aviso a los administradores de cada JAL si cambia algo visible.
6. Si falla: volver a la versión anterior en Render y Cloudflare (procedimiento en [PRODUCTION_READINESS §5](../../13_CIERRE/PRODUCTION_READINESS.md)).

## 5. Estimación de esfuerzo [Hipótesis]

T-01 a T-07: entre 40 y 70 horas de desarrollo y pruebas para una persona que ya conoce el código. Debe reemplazarse por la medición real cuando se autorice.
