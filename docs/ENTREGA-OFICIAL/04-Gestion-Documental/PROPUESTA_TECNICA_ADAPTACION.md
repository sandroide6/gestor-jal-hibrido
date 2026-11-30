# Propuesta técnica de adaptación archivística

> **BORRADOR — sujeto a aprobación de ______________________________** (Unidad de Gestión Documental del Distrito y responsable técnico).
> Versión 1.0 · 30-11-2026. **Nada de esto está implementado.** Son cambios propuestos para cuando el Archivo responda la [consulta](CONSULTA_ARCHIVO_DISTRITO.md). Los nombres de tablas y campos son orientativos.

## 1. Principios

1. **Parametrizar, no fijar.** Series, plazos y disposición final se cargan como configuración. Ningún valor queda en el código.
2. **No romper lo que funciona.** El radicado, la anulación y el libro siguen como están mientras el Archivo no pida otra cosa.
3. **Nada se elimina sin TRD y acta.**
4. **Cambios con migración reversible** y pruebas, como el resto del proyecto.

## 2. Propuestas

| # | Propuesta | Qué cambia | Depende de la pregunta | Esfuerzo estimado |
|---|---|---|---|---|
| PTA-01 | **TRD parametrizable** | Nueva tabla `trd_series` por JAL: código, serie, subserie, tiempo en archivo de gestión, tiempo en archivo central, disposición final (conservación total, selección, eliminación, digitalización), procedimiento, versión de la TRD, fecha de vigencia. Pantalla de administración solo para el rol que el Archivo indique | 2, 4 | Medio |
| PTA-02 | **Asignar serie a cada tipo de documento** | Campo `doc_types.trd_serie_id`. El documento copia al emitir el código de serie y la versión de la TRD (como hoy copia `doc_type_name`), para que un cambio posterior de TRD no altere lo ya emitido | 4 | Bajo |
| PTA-03 | **Metadatos archivísticos** | En `documents` o en una tabla `document_metadata`: dependencia productora, serie, subserie, tipo documental, expediente, título, fechas de creación y de radicación, firmante, nivel de acceso (público, clasificado, reservado según Ley 1712), soporte (electrónico/físico/híbrido), formato y versión, número de páginas, huella, idioma, ubicación de cada copia. El esquema exacto lo da el Archivo (estándar AGN–MinTIC citado en el art. 4.3.2.2 del Acuerdo 001) | 11 | Medio |
| PTA-04 | **Expediente electrónico e índice** | Tabla `expedientes` (código, serie, apertura, cierre, estado) y relación documento–expediente con orden. Índice electrónico exportable (CSV/XML/JSON) con huella de cada documento; al cerrar, huella del índice y firma según lo que se decida (PTA-09) | 11 | Alto |
| PTA-05 | **Formato de preservación** | Generar PDF/A además del PDF (LibreOffice lo permite al convertir). Validar el resultado. Guardar su huella. Conservar el Word solo como borrador si el Archivo lo dice | 11, 15 | Bajo–medio |
| PTA-06 | **Disposición final** | Tarea que calcula, por serie y fechas, qué documentos cumplieron su tiempo. **No borra.** Genera un inventario de candidatos. La eliminación solo procede con número de acta del Comité, fecha de publicación del inventario y aprobación registradas. Ejecuta borrado en base, Storage, Drive y avisa al agente local, y deja constancia con huellas de lo eliminado | 16 | Alto |
| PTA-07 | **Exportación para transferencia** | Paquete por serie y rango de fechas: PDFs (o PDF/A), inventario documental en el formato del Archivo, metadatos, índice, manifiesto de huellas SHA-256, libro de radicación del periodo y actas de anulación. Marca en el documento: `transferido_at`, `transferencia_ref`. Reusar el contenedor cifrado de traslado (`paqueteTraslado.js`) si el Archivo acepta archivos cifrados | 14 | Medio |
| PTA-08 | **Sellado de tiempo y cadena de huellas** | Opción A: cadena de huellas en el libro: cada radicado guarda la huella del anterior (`prev_hash`), así cualquier cambio rompe la cadena; publicar la huella diaria en un lugar externo (correo al Archivo, por ejemplo). Opción B: estampado cronológico de una entidad de certificación acreditada (con costo). Verificador en el panel | 10, 11 | A: bajo; B: medio y con costo |
| PTA-09 | **Firma más confiable** | Opción 1: **aprobación del edil** por documento (el auxiliar prepara, el edil aprueba con su sesión y segundo factor; la imagen solo se inserta al aprobar; se registra quién aprobó y cuándo). Opción 2: firma electrónica con código de un solo uso enviado al firmante. Opción 3: firma digital certificada con un proveedor (requiere contrato y certificado por edil). En todas: dejar de enviar la imagen de la firma de un edil al navegador del auxiliar | 12 | 1: medio; 2: medio; 3: alto |
| PTA-10 | **Acta de anulación** | Generar desde la anulación un PDF de acta con radicado, motivo, quién y cuándo, y espacios de firma en blanco para el responsable que indique el Archivo. Guardar la referencia del acta firmada (`acta_anulacion_ref`) | 8 | Bajo |
| PTA-11 | **Radicado configurable** | Mantener el formato actual por defecto. Agregar opciones: consecutivo único para todas las series; formato definido por el Distrito; campo `radicado_externo` para guardar el número de la ventanilla única si el Archivo lo exige | 5, 6, 7 | Bajo–medio |
| PTA-12 | **Integración con el SGDEA del Distrito** | Exportación o API con el formato de intercambio que indique el Distrito. Solo si el Distrito lo pide | 13 | Alto (desconocido) |
| PTA-13 | **Versión de plantilla** | Guardar en cada documento la huella de la plantilla usada, para saber con qué texto se emitió | — | Bajo |
| PTA-14 | **Retención de datos operativos** | Plazos parametrizables para auditoría, notificaciones, cola de sincronización y sesiones (ver PT-09 en [03-Proteccion-de-Datos](../03-Proteccion-de-Datos/README.md#propuestas-técnicas-sin-implementar)) | 18 | Bajo |
| PTA-15 | **Libro de radicación como documento** | Generar al cierre de cada año el libro en PDF/A con huella y, si se decide, firma; guardarlo como documento de la serie de control | 9 | Bajo |

## 3. Orden sugerido

1. Después de la respuesta del Archivo: PTA-11 y PTA-10 (radicado y acta), PTA-01 y PTA-02 (TRD).
2. Luego: PTA-03, PTA-05, PTA-13, PTA-15.
3. Si el original es electrónico: PTA-04, PTA-08, PTA-09.
4. Al acercarse el primer vencimiento de una serie: PTA-06 y PTA-07.

## 4. Lo que no se debe hacer

- No crear una función de borrado de documentos emitidos antes de que exista la TRD.
- No reiniciar consecutivos con documentos reales emitidos.
- No llamar "firma digital" a la imagen escaneada en pantallas ni plantillas.

## 5. Estado

Todas las propuestas: **PENDIENTE TÉCNICO**, condicionadas a respuestas **PENDIENTE INSTITUCIONAL** del Archivo del Distrito.
