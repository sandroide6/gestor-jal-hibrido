# Inventario de seguridad y limpieza

Revisión del 30-11-2026. **No se borró, movió ni cambió de permisos ningún archivo.** Este documento solo dice qué hay, dónde y qué se recomienda. Cualquier eliminación sigue el [procedimiento de conservación y eliminación](../03-Proteccion-de-Datos/PROCEDIMIENTO_CONSERVACION_Y_ELIMINACION.md) y necesita autorización escrita (ver [PENDIENTES_ACCION_HUMANA.md](../PENDIENTES_ACCION_HUMANA.md)).

Para no repetir datos personales, los archivos se nombran por ruta y se describe su contenido por tipo, nunca por valor.

## 1. Lugares revisados

| Lugar | Cómo se revisó |
|---|---|
| Repositorio `sandroide6/gestor-jal-hibrido` (rama de cierre y todo el historial de Git) | Búsqueda de patrones de llaves, tokens, cadenas de conexión con clave, archivos `.env`, `.pem`, `.sql`, respaldos `.json`; búsqueda de correos y teléfonos en archivos versionados y en las plantillas `.docx` |
| Configuración del repositorio en GitHub | API de solo lectura: visibilidad, ramas, ejecuciones de Actions. Los colaboradores, secretos y llaves de despliegue **no** se pudieron consultar (la API los bloquea en este entorno) |
| Carpeta compartida del proyecto (`/mnt/project-files/`) | Listado completo y lectura de estructura de los respaldos (cantidades y nombres de campo, sin copiar valores) |
| Escritorio del equipo del responsable (`Desktop`) | Listado de las carpetas del Gestor JAL (`Legal Gestor JAL`, `GestorJAL-Instalador`, `GestorJAL-Local-Prototipo`) y de la carpeta de descargas `IA/gestor-jal-descargas`. No se revisaron proyectos ajenos al Gestor |
| Repositorio público `sandroide6/gestor-jal-descargas` | Publicación v2.1.0 por la API pública |

## 2. Resultado en el repositorio

| Hallazgo | Estado | Detalle |
|---|---|---|
| Llaves, tokens o contraseñas reales en archivos versionados | **No encontrado** | Solo hay valores de ejemplo (`CAMBIAR_CONTRASEÑA`, `TU_PASSWORD`) y la base efímera del ensayo de CI (`postgres:verificacion@localhost`), que no existe fuera de la ejecución |
| Archivos `.env`, `.pem`, `.sql` o respaldos en el historial de Git | **No encontrado** | `.gitignore` los excluye |
| Datos de ciudadanos en el repositorio | **No encontrado** | Las pruebas usan datos ficticios |
| Datos de contacto en plantillas `backend/plantillas/*.docx` | **Datos institucionales, validar** | Correo y teléfonos de la JAL en el pie. La Carta Labor Social y el Certificado de Liderazgo incluyen además números de celular: confirmar que sean líneas institucionales y no personales ([formato de validación](../12-Actas-y-Formatos/FORMATO_VALIDACION_DATOS_INSTITUCIONALES.md)) |
| Correo institucional en `docs/14_CONFIGURACION_INSTITUCIONAL/PENDIENTES_Y_DUDAS.md` | Aceptable | Es el correo público de la JAL |
| Rama `main` sin protección | **PENDIENTE INSTITUCIONAL** | GitHub no ofrece reglas de protección en repositorios privados del plan gratuito de una cuenta personal. Con una organización gratuita tampoco. Riesgo: un administrador puede subir cambios sin revisión. Mitigación: solo dos personas con permiso de escritura y la CI como control |
| 45 ramas en el repositorio | Limpieza recomendada | Ramas de PR ya fusionadas. Borrarlas no pierde nada (los commits quedan en `main`), pero se deja a criterio del titular |
| Dependencias de producción con avisos de `npm audit` | Riesgo aceptado, documentado | 5 avisos moderados en el backend, todos dentro de `sequelize-cli` (`js-beautify` → `glob`/`minimatch`). Esa herramienta solo corre las migraciones al desplegar; no procesa datos que lleguen de internet. No hay versión corregida compatible (la última `js-beautify` 2.0.3 sigue dentro del rango afectado) y `npm audit fix` falla. Revisar en cada mantenimiento mensual. Frontend: 0 avisos. [Evidencia](../06-Pruebas-y-Evidencias/evidencias-2026-11-30/npm-audit-backend-detalle.txt) |

## 3. Secretos que viven fuera del repositorio

Nadie, salvo el desarrollador, ha visto hoy la lista real. Están en: variables de entorno de Render, variables de Cloudflare Pages, secretos de GitHub Actions (`SUPABASE_DB_URL`, `BACKUP_PASSPHRASE`, `RENDER_DEPLOY_HOOK`, `ALERT_WEBHOOK_URL`), el proyecto de Google Cloud y el panel de Supabase. **Todos se rotan al terminar el traspaso** (sección 3.6 de [Traspaso de cuentas a la JAL](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md)). Mientras tanto se consideran conocidos por el desarrollador.

Punto especial: `BACKUP_PASSPHRASE` cifra los respaldos diarios. Si se pierde, **esos respaldos no se pueden abrir**. Debe quedar con los dos custodios antes de cualquier rotación.

## 4. Archivos con datos personales o información sensible fuera del repositorio

Clasificación: **A** = datos reales de ciudadanos o usuarios · **B** = información contractual o personal del desarrollador · **C** = datos ficticios o institucionales · **D** = software.

### 4.1 Carpeta compartida del proyecto

| Ruta | Clase | Qué contiene | Recomendación |
|---|---|---|---|
| `configuracion-real-2026-11-24/respaldo-produccion/respaldo-documentos-y-consecutivos-antes-de-reiniciar-2026-11-24.json` | **A** | 33 registros de documentos de producción anteriores al reinicio del radicado (nombre e identificación del beneficiario, metadatos del formulario) y los consecutivos | Conservar hasta que el Archivo del Distrito diga si esos documentos tienen valor archivístico. Luego entregarlo a la JAL o eliminarlo con acta. Nunca subirlo a Git |
| `configuracion-real-2026-11-24/respaldo-produccion/respaldo-antes-de-configurar-2026-11-24T17-16-02Z.json` | **A** | Configuración de la JAL, tipos y usuarios (nombres y correos) antes de la configuración del 24-11 | Igual que el anterior |
| `configuracion-real-2026-11-24/respaldo-produccion/plantillas-anteriores-2026-11-24/*.docx` | C | Plantillas oficiales anteriores | Entregar a la JAL con el resto de plantillas |
| `configuracion-real-2026-11-24/configuracion-comuna12.privado.json` | **A** | Usuarios reales, cargos y correos usados por `configurar-jal.js` | Entregar al administrador institucional; luego eliminar la copia del desarrollador con constancia |
| `configuracion-real-2026-11-24/borrar-documentos-de-prueba.sql` | C | Script ya ejecutado el 25-11-2026 | Conservar como evidencia |
| `uploads/hearth/` (21 archivos subidos al chat del proyecto) | **A** | Exportes de usuarios y tipos (JSON y CSV con nombres y correos de ediles), un Certificado de Labor Social y un Certificado de Residencia **con datos reales de ciudadanos** (nombre, cédula, celular, correo), capturas y audios | Restringir. Tras validar la entrega, eliminar los dos certificados y los exportes de usuarios con acta (la carpeta pertenece al proyecto de Claude del desarrollador, no a la JAL) |
| `entregas/evidencias-octubre-2026/`, `entregas/evidencias-noviembre-2026/` (`PS2779_NOV26.pdf`, `SECOP_NOV26.zip`, informes) | **B** | Informes y soportes del contrato PS 2779 | Son del desarrollador y del supervisor del contrato. Conservar fuera del paquete de la JAL |
| `auditoria-juridica-2026-11-20/ANEXO_PRIVADO_TITULARIDAD.md` (y su copia en `Legal Gestor JAL/`) | **B** | Análisis privado de cláusulas contractuales | No publicar. Entregar solo a Jurídica junto con la consulta |
| `demo-local-2026-10-26/`, `rediseno-2026-10-26/`, `auditoria-final-2026-11-19/evidencias/`, `tutoriales/` | C | Certificados de ejemplo con nombres ficticios | Ninguna |
| `instalador-windows-2.1.0/GestorJAL-Instalador.exe` (SHA-256 `664fa96f…c782c`) | D | **El mismo** archivo publicado en `gestor-jal-descargas` v2.1.0 (huella comprobada el 30-11-2026). Incluye el traslado (PR 63) | Conservar como versión oficial |
| `instalador-completo/`, `version-local-2026-11-26/` | D | Partes y prototipo anteriores | Archivar como históricos; no entregar a usuarios |

### 4.2 Equipo del desarrollador (Escritorio)

| Ruta | Clase | Hallazgo | Recomendación |
|---|---|---|---|
| `Desktop/GestorJAL-Instalador/GestorJAL-Instalador.exe` | D | **Versión distinta** de la publicada (SHA-256 `a14c0709…5dba70`, del 26-11-2026, sin el traslado ni las copias cifradas) | Renombrar o archivar para que nadie la instale por error. Usar solo la descarga oficial |
| `Desktop/GestorJAL-Local-Prototipo/` | D | Prototipo del 26-11 | Archivar |
| `Desktop/Legal Gestor JAL/` | B | Copia del paquete jurídico, con el anexo privado | Conservar como documento privado del desarrollador |
| Otros lugares de la sección 4, punto 5 del [traspaso de cuentas](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md#4-plan-de-salida-al-terminar-el-contrato-del-desarrollador) (clones con `.env`, memorias USB, Drive personal, gestores de contraseñas, carpetas de asistentes de IA) | A/B | No revisados en esta auditoría | Revisarlos el día del plan de salida y registrarlos en la constancia de borrado |

### 4.3 Producción

| Lugar | Qué hay | Nota |
|---|---|---|
| Supabase, esquema privado `respaldo_20261124` | Copia completa hecha antes de borrar los documentos de prueba el 25-11-2026 | Contiene los mismos 33 documentos con datos reales. Decidir junto con el JSON de 4.1 |
| Supabase, tabla de documentos y Storage temporal | Documentos emitidos desde el 25-11-2026 | Datos institucionales vigentes: se conservan |
| Google Drive del desarrollador | Copias de documentos y respaldos (si Drive quedó conectado) | Se trasladan a la cuenta de la JAL en el traspaso (sección 3.5) |

## 5. Permisos

| Recurso | Situación | Riesgo | Acción |
|---|---|---|---|
| Cuentas de GitHub, Supabase, Render, Cloudflare y Google | Todas a nombre personal del desarrollador | Pérdida de control si el desarrollador no está | Traspaso a la JAL (decidido). [Procedimiento](../05-Infraestructura/PROCEDIMIENTO_DE_TRANSFERENCIA.md) |
| Cuenta administradora del Gestor `admin@…` | Lleva el nombre de una persona y se desconoce quién la usa hoy (P-09) | Acciones sin responsable claro | Confirmar el usuario y que cada persona tenga su cuenta |
| Cuenta del desarrollador en el Gestor | Según P-03, no debe existir en producción | Acceso de alguien sin vínculo | Verificar que no exista o que esté desactivada |
| Carpeta compartida del proyecto de Claude | La ve quien tenga acceso al proyecto del desarrollador | Contiene clase A | Limpieza del punto 4.1 tras la entrega |
| Repositorio público de descargas | Solo el instalador y su huella | Ninguno conocido | Pasar a la organización de la JAL junto con el privado |

## 6. Procedimiento de eliminación segura (cuando se autorice)

1. Confirmar por escrito que el archivo no tiene obligación de conservación (Archivo del Distrito o la JAL).
2. Hacer, si se requiere, una copia cifrada y entregarla al custodio institucional; registrar su huella SHA-256.
3. Borrar con un método que no deje el archivo en la papelera: en Linux `shred -u` (discos mecánicos) o borrado normal más vaciado de papelera en discos SSD y servicios en la nube; en Drive, borrar y vaciar la papelera.
4. Comprobar que ya no aparece (listado de la carpeta).
5. Registrar en la constancia de borrado (modelo en [Traspaso de cuentas](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md), sección 4): qué, dónde, cómo, cuándo, quién autorizó y quién hizo.
