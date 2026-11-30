# Análisis archivístico del Gestor JAL

> **BORRADOR — sujeto a aprobación de ______________________________** (Unidad de Gestión Documental del Distrito de Medellín o quien haga sus veces).
> Versión 1.0 · 30-11-2026 · No fija series, plazos ni disposición final: eso lo decide el Archivo del Distrito.

Parte de [Cómo funciona el radicado](../../14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md), [Configuración institucional](../../14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md), [Respaldo y restauración](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md), [Matriz normativa](../../10_LEGAL_Y_LICENCIAS/MATRIZ_NORMATIVA.md) y de `DATA-RETENTION.md` del paquete jurídico del 20-11-2026.

## 1. Marco normativo (verificado el 30-11-2026)

| Norma | Qué exige, en lo pertinente | Fuente leída |
|---|---|---|
| Ley 594 de 2000 | Responsabilidad de los servidores por los documentos (art. 4 d); funcionarios a cargo de archivos velan por integridad, autenticidad, veracidad y fidelidad (art. 16); uso de tecnologías con validez del original si se garantiza autenticidad, integridad e inalterabilidad (art. 19, par. 1); programas de gestión documental (art. 21); ciclo vital: archivo de gestión, central e histórico (art. 23); **TRD obligatorias** (art. 24) | https://normograma.dian.gov.co/dian/compilacion/docs/ley_0594_2000.htm |
| Decreto 1080 de 2015 | Documentos electrónicos de archivo: autenticidad, integridad, inalterabilidad, fiabilidad, disponibilidad y conservación (art. 2.8.2.7.1); características: contenido estable, forma documental fija, vínculo archivístico, equivalente funcional (art. 2.8.2.7.2); metadatos que ayudan a verificar autenticidad (art. 2.8.2.7.3 lit. f). Los arts. 2.8.2.5.8 (instrumentos archivísticos) y 2.8.2.5.10 (PGD) **no cargaron** en esta consulta; se citan según la matriz del 20-11-2026 | https://cancilleria.gov.co/sites/default/files/Normograma/docs/decreto_1080_2015_pr008.htm |
| Acuerdo AGN 001 de 2024 (29-02-2024, Diario Oficial 52.723) | Radicación (arts. 4.2.2 a 4.2.7); documento electrónico conservado electrónicamente en todo su ciclo de vida (art. 4.1.4); expediente electrónico con documentos, índice electrónico, firma del índice y metadatos (arts. 4.3.2.1 a 4.3.2.4); borrado seguro (art. 4.3.2.5); Plan de Preservación Digital a largo plazo (art. 4.3.2.6); transferencias (arts. 4.4.1 a 4.4.5); disposición final y eliminación (arts. 4.5.2 a 4.5.4); TRD (Título 5) | https://cancilleria.gov.co/normograma/compilacion/docs/acuerdo_archivo_0001_2024.htm (y PDF firmado en normativa.archivogeneral.gov.co). El Título 5 y las derogatorias **no cargaron**: no se verificó su numeración ni qué acuerdos derogó |
| Ley 527 de 1999 | Valor del mensaje de datos (art. 5); escrito (art. 6); firma: identificar al iniciador, indicar su aprobación y método confiable (art. 7); original (art. 8); integridad (art. 9); admisibilidad y fuerza probatoria (art. 10) y criterios de valoración (art. 11); conservación (arts. 12 y 13); firma digital (art. 28) | https://normograma.dian.gov.co/dian/compilacion/docs/ley_0527_1999.htm |
| Decreto 2364 de 2012, compilado en el Decreto 1074 de 2015 (arts. 2.2.2.47.1 y siguientes) | Firma electrónica: métodos que identifican a la persona, confiables y apropiados (art. 1); cumple el requisito de firma si es tan confiable como apropiada (art. 3); confiable si los datos de creación corresponden **exclusivamente** al firmante y se detecta cualquier alteración (art. 4); el firmante mantiene control y custodia de los datos de creación (art. 6) | https://normograma.dian.gov.co/dian/compilacion/docs/decreto_2364_2012.htm |
| Política de Gestión Documental del Distrito de Medellín, versión 2 (aprobada el 24-04-2026, vigencia 2026–2028) | Autoridad archivística: **Unidad de Gestión Documental**. El SGDEA está en diseño. **No menciona JAL, comunas ni corregimientos.** No se encontró el número del acto que la adopta | https://www.medellin.gov.co/es/wp-content/uploads/2026/06/Politica-de-Gestion-Documental-Distrito-Medellin.pdf |

Publicaciones del Distrito encontradas pero **no leídas**: Programa de Gestión Documental 2025, PINAR 2025–2028, Sistema Integrado de Conservación 2025 y Diagnóstico Integral de Archivos (todas en medellin.gov.co). No se encontró publicada una TRD del Distrito que cubra a las JAL. El Concejo de Medellín tiene TRD propias, pero es otra entidad.

## 2. ¿Quién decide?

La JAL no tiene, en lo revisado, personería jurídica propia ([Responsabilidades](../03-Proteccion-de-Datos/RESPONSABILIDADES_INSTITUCIONALES_DATOS.md)). Lo previsible es que sus documentos hagan parte del sistema de gestión documental del Distrito y de su TRD. Lo debe confirmar la Unidad de Gestión Documental ([Consulta](CONSULTA_ARCHIVO_DISTRITO.md)). **PENDIENTE INSTITUCIONAL.**

## 3. Tipos documentales del aplicativo y series posibles

**No se fijan series.** La tabla solo sugiere dónde *podría* caber cada tipo para orientar la consulta. El código de serie, la subserie, los tiempos y la disposición final los fija el Archivo del Distrito con su Cuadro de Clasificación Documental (CCD) y su TRD.

| Tipo documental en el aplicativo | Trámite (`tipo_tramite`) | Serie o subserie que **podría** corresponder (a confirmar) | Pregunta clave |
|---|---|---|---|
| Certificado de Residencia | Salida (SAL) | "Certificaciones" o "Constancias" | ¿La JAL puede expedirlo? (riesgo jurídico ya señalado) |
| Certificado de Liderazgo | Salida | "Certificaciones" o "Constancias" | Ídem |
| Carta Labor Social | Salida | "Certificaciones"; o dentro de un expediente de servicio social si existe | ¿Hay convenio con instituciones educativas que forme expediente? |
| Citación a Sesión | Salida | "Comunicaciones oficiales enviadas"; o dentro de "Actas" o "Control político" como documento del expediente de la sesión | ¿La citación integra el expediente de la sesión? |
| Comunicado Oficial | Salida | "Comunicaciones oficiales enviadas" | ¿Consecutivo de comunicaciones del Distrito? |
| Libro de radicación (reporte Excel) | — | "Registro y control de comunicaciones oficiales" o instrumento de control | ¿Se conserva impreso, en Excel o se genera bajo demanda? |
| Acta de anulación de radicado | — | Misma serie del control de comunicaciones | ¿Quién la firma? |
| Formato de autorización de datos | — | Anexo al documento o serie de "Autorizaciones" | ¿Va en el mismo expediente? |
| Solicitudes de titulares (consultas y reclamos) | Entrada | "PQRSD" del Distrito | ¿Se tramitan por el canal del Distrito? |
| Registro de auditoría del sistema | — | Probablemente **no** es documento de archivo; información de soporte | ¿Se debe conservar como evidencia y cuánto? |
| Plantillas `.docx` | — | Documento de apoyo | ¿Deben controlarse versiones? |

## 4. Numeración y radicación frente al Acuerdo AGN 001 de 2024

Tal como está implementado (código verificado el 30-11-2026: `radicadoService.js`, `documentService.annulDocument`, `libroRadicacion.js`, migraciones 23, 24, 33 y 34):

| Lo que pide el Acuerdo | Artículo | Implementación | Estado |
|---|---|---|---|
| Ventanilla única de comunicaciones | 4.2.2 | Cada JAL radica en su propio aplicativo | REQUIERE VALIDACIÓN JURÍDICA (pregunta al Archivo) |
| Numeración consecutiva, sin reservas, sin repetidos ni corregidos | 4.2.3 | Contador atómico dentro de la transacción del documento; índice único por JAL; el número no se edita | COMPLETADO CON EVIDENCIA (pruebas `radicado-multijal`, `libroRadicacion`) |
| Reinicio anual | 4.2.3 | Reinicia el 1 de enero en hora de Colombia | COMPLETADO CON EVIDENCIA |
| **Un solo consecutivo** o uno por serie | 4.2.3 | **Un consecutivo por serie** (`SAL`, `ENT`, `INT`) por JAL y año. Formato `AÑO-JALC<n>-SERIE-NNNNNN` | REQUIERE VALIDACIÓN JURÍDICA: el paquete jurídico lo marcó "parcial"; confirmar con el Archivo si se acepta |
| Fecha y hora de radicación | 4.2.2 par. 3, 4.2.3, 4.2.7 | Se guardan y salen en el libro; variable `{fecha_hora_radicado}` disponible, ninguna plantilla la imprime | COMPLETADO (impresión opcional) |
| Anulación con acta, justificación y firma del responsable | 4.2.3 par. 4 | Anulación con motivo (mínimo 10 caracteres), usuario, fecha y hora; el documento queda en el libro como "Anulado"; el número no se reutiliza; la ruta de borrado responde 410 | COMPLETADO en el software. **El acta firmada es aparte**: PENDIENTE INSTITUCIONAL |
| Control y reportes | 4.2.5 | Libro de radicación por año con control de huecos y repetidos por serie | COMPLETADO CON EVIDENCIA |
| Solo se radican documentos firmados por quien está autorizado | 4.1.3 (según `RADICADOS.md`) | Solo usuarios activos; la firma es la imagen del edil o del usuario | REQUIERE VALIDACIÓN JURÍDICA (ver sección 6) |

## 5. Documento electrónico y valor probatorio

| Elemento | Qué hace el aplicativo | Lectura frente a la norma | Estado |
|---|---|---|---|
| Contenido estable y forma fija | Genera PDF y Word. **Un documento emitido nunca se regenera**; las descargas solo entregan bytes que coinciden con la huella | Apoya los arts. 2.8.2.7.2 a) y b) del Decreto 1080 y el art. 9 de la Ley 527 | COMPLETADO CON EVIDENCIA |
| Integridad | Huella SHA-256 del PDF y del Word; copias verificadas por huella (Drive, Storage, equipo); restauración solo si la huella coincide | Apoya art. 2.8.2.7.1 (Decreto 1080) y arts. 9 y 11 (Ley 527) | COMPLETADO CON EVIDENCIA |
| Autenticidad e identificación del autor | Auditoría de quién emitió, a nombre de quién, quién revisó y quién anuló | Parcial: la firma es una imagen insertada (sección 6) | EN PROCESO |
| Fecha cierta | Fecha y hora del servidor | Sin estampado cronológico de un tercero | PENDIENTE TÉCNICO (propuesta) |
| Vínculo archivístico y metadatos | Metadatos técnicos (tipo, radicado, fechas, huellas). Sin serie, subserie, expediente ni metadatos archivísticos | Falta frente a los arts. 2.8.2.7.2 c) del Decreto 1080 y 4.3.2.2 num. 4 del Acuerdo 001 | PENDIENTE INSTITUCIONAL (depende de la TRD) |
| Expediente electrónico e índice firmado | No existe | Falta frente a los arts. 4.3.2.1 a 4.3.2.4 del Acuerdo 001 | PENDIENTE INSTITUCIONAL |
| Formato de preservación | PDF normal; Word | Evaluar PDF/A según el Plan de Preservación Digital del Distrito | PENDIENTE INSTITUCIONAL |
| ¿Cuál es el original? | El documento se entrega impreso o en archivo | Si el original es el impreso con firma manuscrita, el electrónico es copia; si el original es el electrónico, debe cumplir los requisitos de firma y conservación electrónicos | REQUIERE VALIDACIÓN JURÍDICA |

**Valor probatorio.** La Ley 527 admite los mensajes de datos como prueba (art. 10) y su valor se aprecia según la confiabilidad de cómo se generaron, archivaron y comunicaron, cómo se conservó la integridad y cómo se identifica al iniciador (art. 11). El aplicativo aporta integridad (huella) y trazabilidad (auditoría). Lo débil es la **identificación del firmante**, por la firma escaneada.

## 6. Firma escaneada frente a firma electrónica y digital

| Tipo | Qué es | Requisitos | ¿La cumple el aplicativo? |
|---|---|---|---|
| Imagen escaneada de la firma | Una imagen PNG guardada en `users.signature_data` e insertada en la plantilla | No es una categoría legal propia | Es lo que hace hoy |
| Firma electrónica (Decreto 2364 de 2012, compilado en el 1074) | Método que identifica a la persona, confiable y apropiado | Confiable si los datos de creación corresponden **exclusivamente** al firmante y se detecta toda alteración (art. 4); el firmante custodia sus datos de creación (art. 6) | **No, tal como está.** Un auxiliar puede insertar la firma de un edil sin que el edil actúe en ese momento. La imagen no está ligada al contenido |
| Firma digital (Ley 527, arts. 2 c y 28) | Valor numérico ligado a la clave del firmante, con certificado de una entidad de certificación | Única, verificable, bajo control exclusivo, ligada al mensaje | No |

Nota: la plantilla de residencia cita normas sobre "firma digital" que no corresponden (fila 17 de `LEGAL-COMPLIANCE-MATRIX.md`). Las plantillas no deben llamar "firma digital" a la imagen.

Opciones para la JAL (decisión DJ-09): mantener la imagen y firmar a mano el impreso; aprobación del edil por documento con su usuario y segundo factor (acerca a firma electrónica); firma digital certificada. Ver [Propuesta técnica](PROPUESTA_TECNICA_ADAPTACION.md). **REQUIERE VALIDACIÓN JURÍDICA.**

## 7. Conservación, transferencias y eliminación

| Proceso | Norma | Qué hace hoy el aplicativo | Qué falta |
|---|---|---|---|
| Conservación | Ley 594 art. 19; Acuerdo 001 arts. 4.1.4 y 4.3.2.6 | Base + Drive + equipo + disco externo; Storage temporal; respaldo diario cifrado con prueba de restauración; archivo histórico de Drive con candidatos a 730 días y retiro solo con copias verificadas | Plan de Preservación Digital del Distrito; formato de preservación; migración de formatos |
| Transferencia primaria (archivo de gestión → central) | Acuerdo 001 arts. 4.4.1 a 4.4.3 (acta de entrega firmada, par. 4 del 4.4.3) | Exportación zip por JAL; manifiesto de copias en el respaldo; libro de radicación | Paquete de transferencia con inventario, metadatos y huellas en el formato que pida el Archivo |
| Transferencia secundaria (→ histórico) | Acuerdo 001 art. 4.4.4 | No | Igual, según la disposición final |
| Eliminación | Acuerdo 001 art. 4.5.4 (RUSD, publicación 60 días hábiles, aprobación del Comité Institucional de Gestión y Desempeño en acta, conservar actas e inventarios, por series y subseries); art. 4.3.2.5 (borrado seguro) | **No elimina documentos emitidos.** Borrado deshabilitado (410). Solo se eliminaron documentos de prueba antes de emitir reales (25-11-2026) | Función de disposición final con acta, solo con TRD |

## 8. Resumen: qué hace hoy y qué falta

| Hace hoy (verificado en código) | Falta |
|---|---|
| Radicado consecutivo, anual, único por JAL, sin huecos | Confirmar consecutivo por serie vs único; ventanilla única |
| Anulación sin borrado, con motivo, usuario y fecha | Acta de anulación firmada y su formato |
| Libro de radicación con control de huecos y huellas | Decidir si el libro es documento de archivo y cómo se conserva |
| Auditoría de acciones | Plazo de conservación de la auditoría |
| Huella SHA-256 y copias verificadas | Sellado de tiempo o cadena de huellas |
| Copias en Drive, equipo y disco externo | Plan de Preservación Digital; PDF/A |
| — | TRD, CCD, serie y subserie por tipo; metadatos archivísticos; expediente e índice electrónico; transferencias; disposición final; firma confiable |

## 9. Estados de este análisis

| Tema | Estado |
|---|---|
| Inventario de lo implementado | COMPLETADO CON EVIDENCIA |
| TRD y series | PENDIENTE INSTITUCIONAL |
| Radicación (formato y ventanilla) | REQUIERE VALIDACIÓN JURÍDICA |
| Firma | REQUIERE VALIDACIÓN JURÍDICA |
| Adaptaciones técnicas | PENDIENTE TÉCNICO (después de la respuesta del Archivo) |
