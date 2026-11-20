# Tratamiento de datos personales en el Gestor JAL

**Versión 2.1.0 · revisión del código del 20-11-2026**

Describe, a partir del **código real**, qué datos personales trata el sistema, dónde quedan, quién accede y qué le corresponde a cada actor. Es la base técnica de la [política de tratamiento](PRIVACY-POLICY.md). Las normas citadas y sus fuentes están en [`LEGAL-COMPLIANCE-MATRIX.md`](LEGAL-COMPLIANCE-MATRIX.md).

---

## 1. Inventario de datos (comprobado en el código)

| Titulares | Datos | Tabla o lugar | Comprobado en |
|---|---|---|---|
| Ciudadanos que piden un documento | Nombre y número de identificación | `documents.beneficiary_name`, `documents.beneficiary_id` | `backend/src/models/Document.js` |
| Ciudadanos | Todos los campos del formulario de la plantilla: tipo y lugar de expedición del documento, dirección, tiempo de residencia, teléfono, correo, universidad u otros | `documents.metadata` (JSON) | Ídem; plantillas en `backend/plantillas/` |
| Ciudadanos | Los mismos datos, dentro de los archivos Word y PDF generados | `documents.file_docx` / `file_pdf` (bandeja temporal), Supabase Storage, Google Drive, carpeta del equipo de la JAL | `documentStorageService.js`, `docs/07_OPERACION/RESPALDO_Y_RESTAURACION.md` |
| Ciudadanos | Copia local en el navegador de quien creó el documento (para el modo sin conexión) | IndexedDB del navegador, almacén `documents` y cola `sync_queue` | `frontend/src/db/index.js`, `frontend/src/services/documentService.js` |
| Usuarios internos y ediles | **Firma escaneada** propia y de los ediles a cuyo nombre se generó un documento, y perfil, guardados para el modo sin conexión | IndexedDB del navegador, almacén `user_cache` | `frontend/src/services/documentService.js` |
| Destinatarios de citaciones y comunicados | Nombre, cargo, entidad, dirección | `documents.metadata` | Plantillas |
| Usuarios internos | Nombre, correo, rol, cargo, contraseña (hash bcrypt), firma escaneada (imagen), secreto de verificación en dos pasos, intentos fallidos, fecha de aceptación de la política | `users` | `backend/src/models/User.js` |
| Usuarios internos | Acciones realizadas, con fecha, recurso, resultado, **dirección IP** y metadatos (incluidas las consultas por cédula) | `audit_logs` | `backend/src/models/AuditLog.js`, `auditService.js` |
| Todos | Notificaciones internas que pueden nombrar el documento | `notifications` | `models/Notification.js` |
| Todos | Exportaciones a Excel de documentos y reportes | Archivo descargado por el administrador | `adminController.js`, `reportsController.js` |
| Todos | Copia de seguridad completa de la base, cifrada | Artefacto de GitHub Actions, 30 días | `.github/workflows/respaldo-diario.yml` |

**No se encontraron** en el código campos diseñados para datos sensibles ni para menores de edad. Las plantillas son configurables, así que la JAL podría crear una que los pida: cada plantilla nueva debe revisarse.

**Sin datos reales en el repositorio:** el código, las pruebas y los ejemplos usan datos ficticios. El único usuario que crea el instalador es `admin@jal.gov.co` con contraseña inicial que debe cambiarse. Las plantillas sí contienen **datos de contacto de la sede** de la JAL Comuna 12 (teléfonos fijo y celulares, correo, dirección); no son datos de ciudadanos, pero algunos celulares podrían ser de personas concretas. Ver informe, sección 9.

## 2. Flujo de un documento

1. Una persona del equipo (auxiliar, edil o administrador) llena el formulario con los datos del ciudadano.
2. El servidor asigna un radicado consecutivo, genera el Word y el PDF, calcula su huella SHA-256 y guarda el registro.
3. Los archivos se copian a Google Drive (si está configurado), a una copia temporal en Supabase Storage y, mediante un programa del equipo de la JAL, a una carpeta local.
4. Si no hay internet, el documento queda en el navegador y se envía cuando vuelve la conexión.
5. El documento se entrega impreso o en archivo al ciudadano.

## 3. Roles según la Ley 1581 de 2012 (art. 3)

| Rol | Qué significa | Quién podría serlo en el Gestor JAL | Estado |
|---|---|---|---|
| **Responsable** | Decide para qué y cómo se tratan los datos | Probablemente el **Distrito de Medellín**, porque la JAL, según el concepto 264501 de 2020 de Función Pública, es una corporación de elección popular y no se encontró norma que le dé personería jurídica. Podría serlo otra entidad si así lo dice el contrato interadministrativo | **Sin definir. Pendiente de decisión jurídica del Distrito** |
| **Encargado** | Trata los datos por cuenta del responsable | Quien administre la instalación en producción (hoy, el desarrollador con sus cuentas personales) | Sin contrato de transmisión |
| **Subencargados** | Proveedores que alojan los datos | Supabase, Render, Cloudflare, Google, GitHub (y Sentry, sin datos personales) | Términos de servicio aceptados con cuentas personales; sin evaluación documentada |
| **Desarrollador** | Escribe y mantiene el código | El autor (ver `README-LEGAL.md`) | Escribir el código no lo hace responsable ni encargado. Pero hoy administra producción con sus cuentas y ha tomado decisiones de tratamiento (proveedores, copias, plazos): **mientras ninguna entidad asuma por escrito, podría ser considerado responsable de hecho** (Ley 1581, art. 3 e). Si el contrato PS 2779 lo vincula, lo más probable es que actúe por cuenta de la Pascual Bravo, que a su vez actuaría por cuenta del Distrito |
| **Usuarios internos** | Personas que usan el sistema | Personal de la JAL y ediles | Actúan por cuenta del responsable; deben guardar reserva |

**Por qué importa:** casi todas las obligaciones de la ley (política, aviso, autorización, registro en el RNBD, atención de reclamos, reporte de incidentes) son del **responsable**. El software puede facilitar su cumplimiento, pero no puede cumplirlas por él.

## 4. Quién accede a qué (control de acceso real)

| Rol en el sistema | Puede |
|---|---|
| Auxiliar | Crear documentos, incluso a nombre de un edil (con la imagen de la firma del edil, que puede pedir al servidor); ver los suyos; **consultar por número de cédula** el nombre y los datos de identificación de cualquier persona ya atendida en su JAL (hasta 60 consultas cada 10 minutos, registradas en la auditoría) |
| Edil | Lo anterior y buscar y revisar documentos de su JAL, ver reportes y el registro de auditoría |
| Administrador | Todo lo anterior, gestionar usuarios (incluido el **borrado definitivo** de un usuario que no tenga documentos), tipos de documento, configuración, copias de seguridad, auditoría y exportar todos los datos de su JAL |

Los datos de una JAL no son visibles para otra. Las consultas por número de cédula quedan registradas en la auditoría y tienen un límite por usuario.

**Punto de atención:** un auxiliar puede generar un documento con la firma escaneada de un edil sin que el edil intervenga en ese momento. El sistema registra quién lo hizo, pero la decisión de permitirlo es de la JAL (ver informe, sección 10).

## 5. Ubicación de los datos y transmisiones

| Servicio | Datos personales | Ubicación | Cuenta |
|---|---|---|---|
| Supabase (Postgres y Storage) | Todos | EE. UU. (Oregon, según informe técnico del 17-11-2026) | Personal del desarrollador |
| Render | En tránsito y en memoria; disco efímero | EE. UU. | Personal |
| Cloudflare Pages | Solo la aplicación; los datos pasan cifrados | Red global | Personal |
| Google Drive | Archivos de los documentos, si está activado | Según Google | Personal o de la JAL `[confirmar]` |
| GitHub Actions | Respaldo cifrado de la base | EE. UU. | Personal |
| Equipo de la JAL | Copia local de los archivos | Sede de la JAL | De la JAL |

Que un proveedor aloje datos por cuenta del responsable es una **transmisión** (Decreto 1074 de 2015, art. 2.2.2.25.5.1). El contrato del art. 2.2.2.25.5.2 es la vía que permite hacerla sin informar al titular ni pedir su autorización; en todo caso el responsable debe exigir al encargado seguridad y confidencialidad (Ley 1581, arts. 17 y 18). Estados Unidos figura en la lista de países con nivel adecuado de protección de la SIC (Circular Externa 005 de 2017, según el concepto 17-364969 de la SIC). Esto reduce el riesgo, pero **no reemplaza el contrato** entre responsable y encargado.

## 6. Derechos de los titulares: qué permite hoy el sistema

| Derecho | ¿El sistema lo facilita? |
|---|---|
| Conocer los datos (consulta) | **Sí**: búsqueda por número de identificación y exportación |
| Actualizar o corregir | **Parcial**: se puede emitir un documento nuevo; el emitido no se modifica (es lo correcto para un documento de archivo) |
| Suprimir | **No desde la pantalla**: el borrado es lógico (`deleted_at`) y el archivo sigue en las copias. Requiere procedimiento del administrador y decisión según la retención (ver [`DATA-RETENTION.md`](DATA-RETENTION.md)) |
| Prueba de la autorización | **No**: el sistema no registra autorizaciones de ciudadanos |
| Marcar "reclamo en trámite" | **No** |

## 7. Qué le corresponde a cada uno

| Obligación | Responsable (entidad) | Encargado (operador) | Desarrollador | JAL (usuarios) |
|---|---|---|---|---|
| Definir finalidades y adoptar la política | ✔ | | Prepara el modelo | |
| Informar (aviso) y, si aplica, pedir autorización | ✔ | | Puede mostrar el aviso en pantalla | Entrega el aviso en la sede |
| Inscribir la base en el RNBD | ✔ | | | |
| Contrato de transmisión con encargados | ✔ | ✔ | | |
| Medidas de seguridad técnicas | Exige | ✔ Opera | ✔ Construye | |
| Medidas humanas y administrativas | ✔ | ✔ | | ✔ Cumple |
| Atender consultas y reclamos | ✔ | Apoya | Da las herramientas | Recibe y remite |
| Reportar incidentes a la SIC (15 días hábiles desde la detección, Circular Externa SIC 003 de 2018, por el RNBD; si la base no está inscrita, confirmar el canal con un abogado) | ✔ | Informa al responsable | Avisa si los conoce | Avisa si los conoce |
| Definir la conservación | ✔ con su archivo | | Implementa lo que se decida | |

## 8. Recomendaciones técnicas

| # | Recomendación | Tipo | Estado |
|---|---|---|---|
| R-1 | No dejar en el navegador copias de documentos ya guardados ni firmas escaneadas después de cerrar sesión | Seguridad / minimización | **Corregido en la PR técnica de esta revisión, pendiente de fusión y despliegue** |
| R-2 | Política en pantalla con descripción correcta (decreto vigente, firma escaneada, proveedores, reserva, base legal neutral) | Transparencia | **Corregido en la PR técnica, pendiente de fusión**; el texto final lo aprueba el responsable |
| R-3 | Mostrar el aviso de privacidad en el formulario de creación (texto configurable por JAL) | Transparencia | Pendiente de que el responsable apruebe el texto |
| R-4 | Registrar la autorización del ciudadano, si el responsable decide pedirla | Libertad | Pendiente de decisión |
| R-5 | Procedimiento de supresión definitiva por titular, respetando la retención | Derechos | Pendiente de la tabla de retención |
| R-6 | Pasar las cuentas de servicio a la entidad | Continuidad / responsabilidad | Decisión institucional |
| R-7 | Cifrar el secreto TOTP | Seguridad | Desarrollo futuro |
