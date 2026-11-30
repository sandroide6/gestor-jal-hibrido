# Procedimiento de conservación y eliminación

> **BORRADOR — sujeto a aprobación de ______________________________** (responsable del tratamiento y Archivo del Distrito).
> Versión 1.0 · 30-11-2026. Actualiza `DATA-RETENTION.md` del paquete jurídico (20-11-2026) y la sección 4 de [Respaldo y restauración](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md#4-política-propuesta-propuesta-pendiente-de-aprobación).

**Este documento no fija plazos.** Los plazos de los documentos de archivo los fija la tabla de retención documental (TRD) aprobada por la entidad (Ley 594 de 2000, art. 24; Acuerdo AGN 001 de 2024). Los datos operativos se guardan solo el tiempo razonable y necesario para su finalidad (Decreto 1074 de 2015, art. 2.2.2.25.2.8). El análisis archivístico está en [04-Gestion-Documental](../04-Gestion-Documental/ANALISIS_ARCHIVISTICO.md).

## 1. Regla mientras no haya TRD

1. **No se elimina ningún documento emitido** ni su registro.
2. Un documento equivocado se **anula** con motivo; no se borra.
3. Solo se eliminan datos operativos o de prueba según la sección 3, con registro.

## 2. Tabla de conservación parametrizable

Cada fila es un parámetro que el aplicativo debería leer de la configuración (propuesta PT-09). Los valores dicen **"por definir"**.

| Información | Criterio propuesto | Plazo | Quién decide | Qué hace hoy el sistema |
|---|---|---|---|---|
| Documentos emitidos (registro, PDF, Word) | El de la serie o subserie de la TRD | **Por definir por el Archivo del Distrito** | Comité Institucional de Gestión y Desempeño del Distrito, con la Unidad de Gestión Documental | Indefinido; borrado lógico deshabilitado (la ruta de borrado responde 410 e indica "Anular") |
| Formato de conservación | PDF como versión final; Word como borrador de trabajo; evaluar PDF/A | Por definir por el Archivo del Distrito | Archivo | Se guardan ambos |
| Libro de radicación y actas de anulación | Conservación según TRD (probablemente larga) | Por definir por el Archivo del Distrito | Archivo | Se genera bajo demanda desde la base |
| Formatos de autorización firmados | Mismo plazo del documento al que se refieren | Por definir por el Archivo del Distrito | Archivo y responsable | No se registran |
| Registro de auditoría | Al menos el plazo de los documentos que respalda | Por definir por el responsable | Responsable | Indefinido |
| Cédula consultada en la auditoría | Minimizar (huella o últimos dígitos) | — | Responsable | Se guarda en claro |
| Notificaciones internas | Corto (propuesta: hasta ser leídas + margen) | Por definir por el responsable | Responsable | Indefinido |
| Cola de sincronización procesada (`sync_queue`) | Corto, después de procesar | Por definir por el responsable | Responsable | Indefinido |
| Sesiones (`refresh_tokens`) vencidas | Corto | Por definir por el responsable | Responsable | Por verificar |
| Usuarios desactivados | Conservar nombre y rol mientras haya documentos o auditoría a su nombre; **borrar la firma escaneada y el segundo factor al desactivar** | Por definir por el responsable | Responsable | Se conserva todo |
| Copia temporal en Supabase Storage | Mínimo técnico | `TEMP_RETENTION_DAYS` = 7 días por defecto tras tener copia en Drive y equipo | Responsable técnico | Implementado |
| Drive | Activos y archivo histórico; retiro solo con copias verificadas | `DRIVE_ACTIVE_DAYS` = 730 días para ser candidato; el retiro es manual | Archivo y JAL | Implementado (sin borrado automático) |
| Navegador (IndexedDB) | Solo lo pendiente de enviar | Se borra al cerrar sesión | — | Implementado parcialmente (ver PT-04) |
| Respaldo diario cifrado (GitHub) | 30 días de diarios; mensual fuera de línea | 30 días (artefactos); mensual: por definir | Responsable | Implementado (30 días) |
| Copias del instalador local (PC y USB) | Rotación definida por la JAL | Por definir por el responsable | JAL | Manual |
| Exportaciones (zip, Excel) | Borrar cuando ya no se necesiten | Inmediato tras su uso | Usuario que exporta | Manual |

## 3. Eliminación de datos operativos o de prueba

1. Quien propone la eliminación llena el acta de la sección 6.
2. El responsable del tratamiento aprueba. Si es un documento de archivo, también el Archivo del Distrito (ver sección 4).
3. Se hace respaldo cifrado previo y se verifica.
4. Se elimina con el método de la sección 7.
5. Se registra en la auditoría del aplicativo y se guarda el acta.

## 4. Eliminación de documentos de archivo (solo con TRD)

Solo cuando la TRD esté aprobada, convalidada e inscrita y la serie tenga "eliminación" como disposición final. El Acuerdo AGN 001 de 2024, art. 4.5.4, pide entre otros: inscripción previa de la TRD en el Registro Único de Series Documentales (RUSD), publicar el inventario en la web por 60 días hábiles, aprobación del Comité Institucional de Gestión y Desempeño en acta, conservar permanentemente actas e inventarios, eliminar por series y subseries. El art. 4.3.2.5 pide **borrado seguro** para expedientes electrónicos. Detalle en [Análisis archivístico](../04-Gestion-Documental/ANALISIS_ARCHIVISTICO.md).

Hoy el aplicativo **no** tiene esta función. Ver [Propuesta técnica 04](../04-Gestion-Documental/PROPUESTA_TECNICA_ADAPTACION.md).

## 5. Eliminación de respaldos y copias con datos reales fuera del sistema

Durante el proyecto se generaron copias con datos reales fuera de las cuentas de la entidad. Entre ellas, en la **carpeta compartida del proyecto** (fuera del repositorio): **respaldos JSON de la base de producción** y **documentos reales** usados en la configuración. También puede haber copias en equipos, memorias USB, discos, Drive o correo personales y carpetas de herramientas de asistencia.

**Este procedimiento no borra nada por sí mismo.** Solo describe cómo hacerlo con autorización.

| Paso | Qué hacer | Quién (rol) | Estado |
|---|---|---|---|
| 1 | **Inventario sin abrir contenido**: listar nombre de archivo, ubicación, fecha, tamaño y tipo (respaldo, documento, exportación). No copiar ni reenviar | Desarrollador, con testigo de la JAL | PENDIENTE INSTITUCIONAL |
| 2 | **Decidir** por cada elemento: (a) se entrega a la entidad porque es la única copia de algo que debe conservarse; (b) se elimina porque ya existe en las cuentas institucionales; (c) se conserva por orden escrita | Responsable del tratamiento, con el Archivo si son documentos | PENDIENTE INSTITUCIONAL |
| 3 | **Verificar antes de borrar** que lo que se va a eliminar existe en la base de la entidad o en Drive (comparar huellas SHA-256 o conteos) | Responsable técnico | PENDIENTE INSTITUCIONAL |
| 4 | **Entregar** lo de la opción (a) cifrado, por un medio acordado, con acta de entrega | Desarrollador → JAL | PENDIENTE INSTITUCIONAL |
| 5 | **Eliminar** lo de la opción (b) con el método de la sección 7, incluidas papeleras y versiones anteriores del servicio en la nube | Desarrollador | PENDIENTE INSTITUCIONAL |
| 6 | **Constancia** firmada: qué, dónde, cuándo y cómo. Usar el [modelo de constancia de borrado](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md#modelo-de-constancia-de-borrado) y el acta de la sección 6 | Desarrollador y quien recibe | PENDIENTE INSTITUCIONAL |

Relación con la entrega: el [plan de salida](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md#4-plan-de-salida-al-terminar-el-contrato-del-desarrollador) ya lo exige (punto 5).

## 6. Acta de eliminación

> **BORRADOR — sujeto a aprobación de ______________________________**
>
> **ACTA DE ELIMINACIÓN DE INFORMACIÓN No. ________**
>
> Fecha: ____ / ____ / ________ Lugar: ________________
>
> Autorizó: Nombre ________________ Cargo ________________ (responsable del tratamiento)
>
> Visto bueno del Archivo (solo si son documentos de archivo): Nombre ________________ Cargo ________________ Referencia de la TRD y del acta del Comité: ________________
>
> | # | Qué se eliminó (descripción sin datos personales) | Ubicación | Fecha de los datos | Cantidad / tamaño | Motivo | Verificación previa (huella o conteo) | Método de eliminación | Fecha y hora |
> |---|---|---|---|---|---|---|---|---|
> | 1 | | | | | | | | |
>
> Se verificó que existe copia en: ________________ (o "no aplica").
>
> Ejecutó: Nombre ________________ Firma ________________ · Testigo: Nombre ________________ Firma ________________

## 7. Métodos de eliminación segura (propuesta técnica)

| Medio | Método propuesto |
|---|---|
| Base de datos (registros) | Borrado físico con transacción y registro en la auditoría; los respaldos cifrados vencen solos a los 30 días. Anotar en el acta que los respaldos vigentes aún contienen el dato hasta su vencimiento |
| Archivos en Supabase Storage, Drive, GitHub | Borrar el objeto y **vaciar la papelera o versiones** del servicio. En Drive, la papelera se borra sola a los 30 días o se vacía manualmente |
| Disco de computador | Borrar y vaciar la papelera; para un disco que se retira, borrado con herramienta de sobrescritura o cifrado completo y destrucción de la clave |
| Memoria USB o disco externo | Formateo completo (no rápido) o sobrescritura; si se da de baja, destrucción física |
| Copias cifradas (`.gjalcopia`, `.gjal`, respaldos gpg) | Borrar el archivo y destruir la clave si no protege otras copias |
| Papel | Destrucción por corte cruzado |

La guía técnica de borrado seguro aplicable la debe indicar el Archivo o la oficina de TI del Distrito. **PENDIENTE INSTITUCIONAL.**
