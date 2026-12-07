# Metodología de investigación

## 1. Enfoque

Investigación aplicada, de enfoque mixto y alcance descriptivo-exploratorio, organizada en dos momentos:

| Momento | Qué es | Estado al 19-11-2026 |
|---|---|---|
| **A. Fase documental** | Revisión de fuentes públicas oficiales y de la documentación del propio proyecto, para caracterizar las 21 JAL, el ecosistema digital distrital y el marco normativo | **Ejecutada** (este informe) |
| **B. Fase de campo** | Aplicación de los instrumentos de la carpeta [`05_INSTRUMENTOS`](../05_INSTRUMENTOS/) en cada JAL que acepte participar, con consentimiento informado | **Diseñada, no ejecutada.** Requiere autorización del responsable y acercamiento institucional |

Ningún dato de campo (encuestas, entrevistas, observaciones) se ha recogido. Todo lo que en los documentos aparece como necesidad de una JAL concreta es **hipótesis** hasta que la fase B lo confirme.

## 2. Preguntas de investigación

1. ¿Qué características territoriales, institucionales y digitales tienen las 21 JAL de Medellín, según fuentes públicas verificables?
2. ¿Qué herramientas distritales ya usan o tienen a disposición las JAL, y en qué se diferencian del Gestor JAL?
3. ¿Qué funciones del Gestor JAL son transversales, cuáles configurables y cuáles requerirían adaptación?
4. ¿Qué modelo de distribución permite atender a varias JAL con un solo código, sin costo de licencias y con riesgo controlado?
5. ¿Qué condiciones jurídicas, institucionales y operativas deben cumplirse antes de usar el sistema con datos reales en otra JAL?

## 3. Fuentes y criterios de selección

Orden de prioridad:

1. **Fuentes oficiales distritales:** portal de la Alcaldía de Medellín (medellin.gov.co), Departamento Administrativo de Planeación, Secretaría de Participación Ciudadana, informes de gestión, acuerdos locales de Presupuesto Participativo, Planes de Desarrollo Local.
2. **Datos abiertos:** MEData (portal de datos abiertos del Distrito).
3. **Concejo de Medellín** y normas del Gestor Normativo de Función Pública, Secretaría del Senado y SUIN-Juriscol.
4. **Instituciones académicas** que publican información de las JAL (p. ej. I. U. Colegio Mayor de Antioquia).
5. **Canales propios de cada JAL** (páginas o redes), solo cuando se identifican claramente como institucionales.
6. **Documentación del proyecto:** repositorio, auditorías y actas de acompañamiento técnico (formato FO-FOCI-104).

Se excluyen: fuentes sin autor identificable, datos personales de ediles o ciudadanos (nombres, teléfonos o correos personales) y cifras que no puedan rastrearse a un documento.

## 4. Clasificación de la información

Toda afirmación sobre una JAL se marca con una de estas etiquetas:

| Etiqueta | Significado |
|---|---|
| **[Verificado]** | Leído en una fuente identificada con URL y fecha de consulta |
| **[Inferencia]** | Deducido razonablemente de datos verificados; se explica el razonamiento |
| **[Hipótesis]** | Supuesto de trabajo que debe comprobarse en campo |
| **[Pendiente]** | Información necesaria que no se encontró en fuentes públicas |

Un dato verificado en una fuente pública **no garantiza** que siga vigente (p. ej. un correo publicado en 2024 puede haber cambiado). Por eso cada contacto se marca "por confirmar con la JAL" hasta la fase B.

## 5. Procedimiento de la fase documental

1. Revisión del repositorio y de la documentación existente (línea base).
2. Lectura de las actas de diagnóstico de la Comuna 12 (22-09-2026 y 25-10-2026) para reconstruir la metodología original.
3. Búsqueda sistemática por JAL: nombre, población, división territorial, canales publicados, sede, Plan de Desarrollo Local, presencia digital.
4. Revisión de herramientas distritales (GeoJAL, MEData, Presupuesto Participativo).
5. Revisión normativa por tema.
6. Revisión de los límites vigentes de los servicios gratuitos.
7. Registro de cada fuente en [`06_BASES_DE_DATOS/fuentes.csv`](../06_BASES_DE_DATOS/fuentes.csv) con fecha de consulta y resultado (leída, no accesible).
8. Triangulación: cuando dos fuentes difieren, se registran ambas y se marca la diferencia.

## 6. Procedimiento de la fase de campo (propuesto)

Descrito en detalle en [Diagnóstico original y metodología replicable](../04_DIAGNOSTICOS/DIAGNOSTICO_ORIGINAL_Y_METODOLOGIA_REPLICABLE.md). Resumen: acercamiento institucional autorizado → consentimiento → formulario de caracterización → entrevista semiestructurada → observación de un trámite real o simulado → encuesta a usuarios → evaluación de infraestructura → índice de madurez digital → matriz de necesidades → informe de diagnóstico individual devuelto a la JAL para validación.

## 7. Consideraciones éticas

- Participación voluntaria y consentimiento informado escrito ([instrumento I-00](../05_INSTRUMENTOS/I00_CONSENTIMIENTO_INFORMADO.md)).
- Ningún instrumento pide datos de ciudadanos atendidos por la JAL. Las pruebas del aplicativo se hacen con **datos ficticios**.
- Los resultados por persona no se publican; se informan agregados por JAL.
- Los datos personales de quienes participan se tratan conforme a la Ley 1581 de 2012, con el responsable definido antes de iniciar.
- No se contacta a ninguna JAL ni entidad sin autorización expresa del responsable del proyecto.

## 8. Limitaciones

- Varias páginas oficiales bloquean la lectura automatizada; se registran como "no accesible" y quedan pendientes de revisión manual.
- La información pública sobre la operación interna de las JAL (procesos, equipos, personal de apoyo) es escasa. Por eso la mayoría de campos de procesos y tecnología quedan **[Pendiente]** en las fichas.
- No se cuenta con línea base cuantitativa de la Comuna 12, lo que impide comparar antes y después hasta medirla.
