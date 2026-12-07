# Manual de configuración de una JAL

**Para:** el responsable técnico (RT) y el administrador funcional (AF) de la JAL. Corresponde a las etapas 6 a 11 del [protocolo](../07_PROTOCOLO_DE_INCORPORACION.md). Referencia completa: [Configuración institucional](../../14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md) y [Cómo funciona el radicado](../../14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md).

## 1. Antes de empezar

- La instalación de la JAL está hecha con sus propias cuentas ([manual de instalación](MANUAL_DE_INSTALACION.md)) y en verde.
- Hay un respaldo de la base de hoy.
- El archivo privado de configuración de la JAL está listo (modelo: `backend/config-jal/ejemplo.json`) y **fuera de Git**.

## 2. Pasos

| # | Qué | Cómo | Quién |
|---|---|---|---|
| 1 | Comprobar que la JAL existe | El seeder inicial de la instalación ya la crea (una JAL por instalación) | RT |
| 2 | Datos institucionales | `node backend/scripts/configurar-jal.js <archivo>`: primero en modo revisión, luego aplicar. Carga nombre corto, ciudad, dirección, teléfono, correo, sitio web, tipos de documento y usuarios | RT |
| 3 | Nombre en la interfaz | `VITE_JAL_NOMBRE` y `VITE_JAL_CIUDAD` en el proyecto de Cloudflare de la JAL, y volver a publicar | RT |
| 4 | Logo | «Configuración» › logo (solo si la JAL tiene autorización de uso) | AF |
| 5 | Código de radicado | «Configuración» › código de dependencia. Convención: `JALC<n>` para comunas (`JALC05`), código propio para corregimientos (por ejemplo `JALCO80`). Como cada JAL tiene su propia base, revisar en el registro de instalaciones que otra JAL no use el mismo código | AF con RT |
| 6 | Usuarios | «Usuarios»: rol (administrador, edil, auxiliar) y cargo bajo la firma. Contraseña temporal entregada por canal privado; cambio obligatorio al primer ingreso | AF |
| 7 | Plantillas | «Tipos de documento» › subir la plantilla `.docx` de la JAL. Las variables disponibles están en la guía de configuración institucional §4. Desactivar los tipos que la JAL no usa | AF |
| 8 | Google Drive | «Copias de seguridad» › conectar Drive con la **cuenta de la JAL** (no de una persona) | AF |
| 9 | Documento de prueba | Un documento de cada tipo con datos ficticios; revisar que el radicado salga impreso y que haya dos copias verificadas | AF con RT |
| 10 | Limpiar pruebas | Si hubo documentos de prueba antes de empezar con datos reales: script de purga (ver `PENDIENTES_Y_DUDAS.md`, P-18), con respaldo previo | RT |

## 3. Qué no se configura (es común a todas las JAL)

Colores, tipografía, estructura del radicado (`AÑO-CÓDIGO-SERIE-CONSECUTIVO`), roles y sus permisos, reglas de seguridad (bloqueo, cambio de contraseña, anulación en vez de borrado).
