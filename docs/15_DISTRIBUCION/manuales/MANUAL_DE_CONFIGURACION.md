# Manual de configuración de una JAL

**Para:** el responsable técnico (RT) y el administrador funcional (AF) de la JAL. Corresponde a las etapas 6 a 11 del [protocolo](../07_PROTOCOLO_DE_INCORPORACION.md). Referencia completa: [Configuración institucional](../../14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md) y [Cómo funciona el radicado](../../14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md).

## 1. Antes de empezar

- El nodo está en verde en todos los indicadores de capacidad.
- Hay un respaldo de la base de hoy.
- El archivo privado de configuración de la JAL está listo (modelo: `backend/config-jal/ejemplo.json`) y **fuera de Git**.

## 2. Pasos

| # | Qué | Cómo | Quién |
|---|---|---|---|
| 1 | Crear la JAL en el nodo | Hoy: por SQL o seeder (no hay comando; mejora M-01). Si el nodo es nuevo y solo tendrá esta JAL, el seeder inicial ya la crea | RT |
| 2 | Datos institucionales | `node backend/scripts/configurar-jal.js <archivo>`: primero en modo revisión, luego aplicar. Carga nombre corto, ciudad, dirección, teléfono, correo, sitio web, tipos de documento y usuarios | RT |
| 3 | Nombre en la interfaz | Mientras no exista M-02: `VITE_JAL_NOMBRE` y `VITE_JAL_CIUDAD` en el proyecto de Cloudflare del nodo, y volver a publicar | RT |
| 4 | Logo | «Configuración» › logo (solo si la JAL tiene autorización de uso) | AF |
| 5 | Código de radicado | «Configuración» › código de dependencia. Convención: `JALC<n>` para comunas (`JALC05`), código propio para corregimientos (por ejemplo `JALCO80`). El sistema impide repetir un código dentro del nodo | AF con RT |
| 6 | Usuarios | «Usuarios»: rol (administrador, edil, auxiliar) y cargo bajo la firma. Contraseña temporal entregada por canal privado; cambio obligatorio al primer ingreso | AF |
| 7 | Plantillas | «Tipos de documento» › subir la plantilla `.docx` de la JAL. Las variables disponibles están en la guía de configuración institucional §4. Desactivar los tipos que la JAL no usa | AF |
| 8 | Google Drive | «Copias de seguridad» › conectar Drive con la **cuenta de la JAL** (no de una persona) | AF |
| 9 | Documento de prueba | Un documento de cada tipo con datos ficticios; revisar que el radicado salga impreso y que haya dos copias verificadas | AF con RT |
| 10 | Limpiar pruebas | Si hubo documentos de prueba antes de empezar con datos reales: script de purga (ver `PENDIENTES_Y_DUDAS.md`, P-18), con respaldo previo | RT |

## 3. Qué no se configura (es común a todas las JAL)

Colores, tipografía, estructura del radicado (`AÑO-CÓDIGO-SERIE-CONSECUTIVO`), roles y sus permisos, reglas de seguridad (bloqueo, cambio de contraseña, anulación en vez de borrado).
