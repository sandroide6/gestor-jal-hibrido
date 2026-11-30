# Inventario de datos personales

> **BORRADOR — sujeto a aprobación de ______________________________** (responsable del tratamiento).
> Versión 1.0 · 30-11-2026 · Hecho a partir del código: `backend/migrations/` (38 migraciones), `backend/seeders/20260101000002-doc-types.js`, `frontend/src/db/index.js`, `frontend/src/services/documentService.js`, `backend/src/controllers/documentController.js`. Sin datos reales: los ejemplos son ficticios.

Complementa y reemplaza en lo técnico la sección 1 de `DATA-PROCESSING.md` (paquete jurídico del 20-11-2026) y la tabla de [Protección de datos](../../09_SEGURIDAD_Y_PRIVACIDAD/PROTECCION_DE_DATOS.md). Diccionario completo en [Modelo de datos](../../03_ARQUITECTURA/MODELO_DE_DATOS.md).

**Sensibilidad** (escala de trabajo, no legal): **Alta** = permite suplantar o causar daño serio (firma, cédula junto con dirección, credenciales). **Media** = identifica y ubica a la persona. **Baja** = dato interno o de contacto institucional.

**Dónde se almacena**, abreviaturas: **SB** = Supabase PostgreSQL (EE. UU.). **ST** = Supabase Storage, depósito `documentos-temporales` (EE. UU.). **IDB** = IndexedDB del navegador de quien usa el sistema. **GD** = Google Drive de la JAL. **EQ** = carpeta del equipo de la sede (agente local) y disco externo. **GH** = respaldo cifrado en GitHub Actions (30 días). **LOC** = instalador local de Windows (`%LOCALAPPDATA%\GestorJAL`). **USB** = copia cifrada del instalador local en memoria USB. **XLS** = archivos exportados (Excel, zip) en el equipo de quien los descarga.

## 1. Base de datos (por tabla y campo)

| Tabla.campo | Titular | Dato | Finalidad | Dónde | Quién accede en el aplicativo | Sensibilidad |
|---|---|---|---|---|---|---|
| `documents.beneficiary_name` | Ciudadano | Nombre completo | Identificar al titular del documento | SB, GH, LOC, USB, XLS; también en IDB | Auxiliar (los suyos), edil y administrador (toda la JAL) | Media |
| `documents.beneficiary_id` | Ciudadano | Número de identificación | Ídem; búsqueda por cédula | Ídem | Ídem. Cualquier usuario puede **consultar por cédula** a una persona ya atendida en su JAL (límite 60 consultas cada 10 minutos) | **Alta** |
| `documents.metadata` (JSON) | Ciudadano, destinatario | Todos los campos de la plantilla (ver sección 2) | Llenar la plantilla y conservar lo que se certificó | Ídem | Ídem | **Alta** (incluye dirección y contacto) |
| `documents.file_docx`, `file_pdf` | Ciudadano | Documento completo con todos los datos y la **imagen de la firma** del firmante | Entregar y conservar el documento | SB (solo como bandeja temporal hasta tener copias verificadas), ST (7 días por defecto tras copia en Drive y equipo), GD, EQ, LOC, USB | Usuarios de la JAL según rol; descarga autorizada | **Alta** |
| `documents.file_path_docx`, `file_path_pdf` | — | Ruta en disco (modalidad local) | Ubicar el archivo | SB, LOC | Sistema | Baja |
| `documents.numero_radicado`, `document_number`, `docx_sha256`, `pdf_sha256` | — | Radicado y huellas | Control archivístico y autenticidad | SB, GH, libro de radicación | Según rol | Baja |
| `documents.user_id`, `edil_id`, `reviewed_by`, `anulado_por` | Usuario interno | Quién emitió, a nombre de quién, quién revisó y quién anuló | Autoría y trazabilidad | SB | Edil, administrador | Baja |
| `documents.motivo_anulacion` | Posible ciudadano | Texto libre del motivo (puede nombrar a la persona) | Justificar la anulación (Acuerdo AGN 001 de 2024, art. 4.2.3 par. 4) | SB, libro de radicación | Administrador, edil | Media |
| `documents.client_local_id` | — | Identificador local | Evitar duplicados al reenviar | SB, IDB | Sistema | Baja |
| `users.name`, `email` | Usuario interno | Nombre y correo | Cuenta y autoría | SB, GH, LOC | Administrador de la JAL | Media |
| `users.cargo_titulo` | Usuario interno | Cargo que sale en los documentos | Firma del documento | SB | Administrador | Baja |
| `users.signature_data`, `signature_path` | Usuario interno (edil o firmante) | **Imagen escaneada de la firma** (base64) | Insertarla en los documentos | SB, GH, LOC, USB; **IDB** (`user_cache`: firma propia y de ediles) | El titular; un auxiliar puede pedir la del edil para emitir a su nombre | **Alta** (permite falsificar documentos) |
| `users.password_hash` | Usuario interno | Contraseña (bcrypt) | Autenticación | SB, GH | Nadie la ve | Alta (credencial) |
| `users.totp_secret`, `totp_last_step`, `totp_enabled` | Usuario interno | Segundo factor. **Cifrado** con `ENCRYPTION_KEY` desde la migración 37 | Autenticación | SB, GH | Nadie lo ve | Alta (credencial) |
| `users.failed_attempts`, `locked_until`, `tokens_invalid_before`, `temp_password_expires_at`, `must_change_password` | Usuario interno | Estado de seguridad | Protección de la cuenta | SB | Sistema | Baja |
| `users.consent_accepted_at` | Usuario interno | Fecha de aceptación de la política en pantalla | Prueba de información | SB | Administrador | Baja |
| `users.deleted_at`, `active` | Usuario interno | Baja de la cuenta | Control de acceso | SB | Administrador | Baja |
| `audit_logs.ip` | Usuario interno | Dirección IP | Seguridad | SB, GH | Edil, administrador | Media |
| `audit_logs.metadata` | Usuario interno y **ciudadano** | Detalle de la acción. En `document.person_lookup` guarda la **cédula consultada** en claro (`beneficiary_id`). En ingresos fallidos con Google, el correo usado | Seguridad y trazabilidad | SB, GH | Edil, administrador | **Alta** |
| `audit_logs.user_id`, `action`, `timestamp`, `result` | Usuario interno | Qué hizo y cuándo | Trazabilidad | SB, GH | Edil, administrador | Baja |
| `notifications.message`, `metadata` | Ciudadano (indirecto) | Aviso interno; puede nombrar al beneficiario | Avisar a usuarios | SB | El destinatario del aviso | Media |
| `sync_queue.payload` | Ciudadano | Datos del documento enviado sin conexión | Sincronizar | SB (servidor) | Sistema | Alta |
| `refresh_tokens` | Usuario interno | Identificadores de sesión | Sesiones | SB | Sistema | Alta (credencial) |
| `backup_logs.created_by` | Usuario interno | Quién hizo la copia | Trazabilidad | SB | Administrador | Baja |
| `document_copies`, `local_agents.last_report` | — | Estado de copias; nombre del equipo | Respaldo | SB | Administrador | Baja |
| `jals.config` | — | Datos de la sede; tokens de Drive **cifrados** | Configuración | SB | Administrador | Alta (credencial) |
| `doc_types.template_data` | Posible tercero | Plantillas `.docx`. Contienen datos de contacto de la sede; alguno podría ser un celular personal | Generar documentos | SB, repositorio (`backend/plantillas/`) | Administrador | Media |

## 2. Campos de las plantillas (dentro de `documents.metadata`)

Tomado de `backend/seeders/20260101000002-doc-types.js`. Cada JAL puede cambiarlos.

| Plantilla | Campos personales | Observación |
|---|---|---|
| Certificado de Residencia | nombre, tipodeidentificacion, numerodocumento, lugardedocumento, direccion, tiemporesidencia, telefono (opcional), correo (opcional) | Ofrece "Tarjeta de identidad": posibles menores |
| Certificado de Liderazgo | nombre, tipodocumento, numerodocumento, direccion, tiempo | Ídem |
| Carta Labor Social | nombre, tipodocumento, numerodocumento, lugardocumento, **celular y correo obligatorios**, universidad, programa, horas, fechas, periodo | Ídem. Revisar si celular y correo son necesarios. La migración 32 ya quitó dirección y lugar del servicio |
| Citación a Sesión | nombre_directivo, cargo_citado, nombre_entidad, direccion_entidad | Normalmente servidores públicos en su cargo |
| Comunicado Oficial | destinatario, asunto, contenido (texto libre) | El texto libre puede contener cualquier dato |
| Tipos de ejemplo del sembrado inicial ("Constancia de Convivencia" con datos de la pareja, "Constancia de Estrato", "Buenos Antecedentes") | nombre_pareja, cedula_pareja, tiempo_convivencia, estrato | **Verificar que no estén activos** en producción. La migración 10 borra los tipos sembrados de la JAL de ejemplo |

No hay campos diseñados para datos sensibles (Ley 1581, art. 5).

## 3. Navegador (IndexedDB, base `gestor-jal`)

| Almacén | Qué guarda | Cuándo se borra (código actual) | Riesgo |
|---|---|---|---|
| `documents` | Documentos creados en ese navegador, con datos del ciudadano | Al **cerrar sesión** se borran, salvo los que siguen pendientes de enviar (`clearPrivateCache`, auditoría M-6 del 26-11-2026) | Si la sesión vence o se cierra la pestaña sin "Salir", quedan en el equipo |
| `sync_queue` | Documentos pendientes de enviar | Al sincronizar | Se conservan aunque se cierre sesión (para no perder un trámite) |
| `user_cache` | **Firma escaneada propia y de ediles**, perfil | Al cerrar sesión | Ídem: sin "Salir", la firma queda en el equipo |
| `templates` | Plantillas | Al cerrar sesión | Bajo |
| `doc_types`, `config` | Configuración | No se borran | Bajo |

## 4. Archivos fuera de la base

| Lugar | Qué contiene | Cifrado | Quién lo custodia |
|---|---|---|---|
| Supabase Storage (`documentos-temporales`) | Word y PDF de los documentos | En reposo, según el proveedor; acceso privado | Cuenta de servicio (traspaso a la JAL decidido, DJ-10) |
| Google Drive de la JAL | Word y PDF | Según Google | JAL |
| Equipo de la sede y disco externo | Word y PDF | No | JAL |
| Respaldo diario en GitHub Actions | Base completa (incluye firmas y documentos en bandeja) | **Sí**, gpg AES-256 | Quien tenga `BACKUP_PASSPHRASE` |
| Zip y Excel exportados desde el panel | Datos y documentos de la JAL | **No** | Quien los descarga |
| Paquete de traslado `.gjal` | Base completa | Sí | Quien lo genera |
| Instalador local, carpeta de datos del PC | Base, documentos, copias del propio PC | Copias del PC **no** cifradas | JAL |
| Instalador local, memoria USB (`.gjalcopia`) | Base y documentos | **Sí**, AES-256-GCM con clave que no se guarda | JAL |
| Servidor en Render | Datos en tránsito y en memoria; disco efímero | TLS en tránsito | Cuenta de servicio |
| Carpeta compartida del proyecto (fuera del repositorio) | Hay **respaldos JSON de producción** y **documentos reales** de la etapa de configuración | Por verificar | Desarrollador; ver [Conservación y eliminación](PROCEDIMIENTO_CONSERVACION_Y_ELIMINACION.md#5-eliminación-de-respaldos-y-copias-con-datos-reales-fuera-del-sistema) |
| Sentry (si se activa) | Errores, configurado sin datos personales (`sendDefaultPii: false`) | — | Cuenta de servicio |

## 5. Hallazgos para el responsable

| # | Hallazgo | Documento que lo trata | Estado |
|---|---|---|---|
| I-1 | La auditoría guarda en claro la cédula consultada | [Matriz de riesgos](MATRIZ_DE_RIESGOS_DE_DATOS.md) R-06; PT-05 | PENDIENTE TÉCNICO |
| I-2 | Posibles datos de menores (tarjeta de identidad) sin regla definida | R-08 | REQUIERE VALIDACIÓN JURÍDICA |
| I-3 | Celular y correo obligatorios en la carta de labor social | R-09 | PENDIENTE INSTITUCIONAL |
| I-4 | Firmas e historial quedan en el navegador si no se pulsa "Salir" | R-04; PT-04 | PENDIENTE TÉCNICO |
| I-5 | Exportaciones y copias del PC sin cifrar | R-05 | PENDIENTE INSTITUCIONAL |
| I-6 | Respaldos y documentos reales en la carpeta compartida del proyecto | R-12 | PENDIENTE INSTITUCIONAL |
| I-7 | Tipos de ejemplo con datos de pareja o estrato | R-09 | PENDIENTE TÉCNICO (verificar en producción) |
