# Preguntas y autorizaciones pendientes

**20-11-2026 · en orden de prioridad**

Cada pregunta indica a quién se dirige, qué desbloquea y el documento que debería obtenerse como respuesta. Las prioridades: **P1** bloquea la licencia o el uso legal con datos reales; **P2** bloquea la replicación o la transferencia; **P3** mejora el cumplimiento.

## A. Titularidad del software (P1)

| # | A quién | Pregunta o solicitud | Qué desbloquea | Evidencia esperada |
|---|---|---|---|---|
| A-1 | **Autor** (Santiago Andrés Echeverri) | Conseguir copia del **contrato PS 2779** firmado, sus anexos, estudios previos y la designación de supervisión | Todo el análisis de titularidad | Copia del contrato |
| A-2 | **I.U. Pascual Bravo** (oficina jurídica y supervisión) | ¿El contrato PS 2779 tiene cláusula de propiedad intelectual? ¿La institución se considera titular de los derechos patrimoniales del Gestor JAL según el Acuerdo Directivo 009 de 2018, art. 12? ¿Desde qué fecha y sobre qué partes? | Saber si la licencia la autoriza la Pascual Bravo | Respuesta escrita |
| A-3 | **I.U. Pascual Bravo y Distrito** (Secretaría de Participación Ciudadana) | ¿El contrato interadministrativo 4600108028 de 2026 traslada al Distrito los productos o derechos que reciba la Pascual Bravo? | Saber si el titular final es el Distrito | Cláusula del interadministrativo |
| A-4 | **Entidad que administra la actividad académica de apoyo a la JAL** | Preguntas sobre esa actividad y sus efectos en los derechos. Están en un anexo que **no se publica** en el repositorio porque contiene datos personales del autor | Descartar o confirmar derechos de esa entidad | Constancia (modelo 3 en `borradores/`) |
| A-5 | **Autor** | Reunir evidencia del código anterior a agosto de 2026. Indicio disponible: el primer commit del repositorio (19-08-2026) ya trae 280 archivos y 44 247 líneas; el `CHANGELOG.md` menciona versiones previas | Separar lo que es solo del autor | Carpeta de evidencias fechadas |
| A-6 | **Autor** | Confirmar si alguien más aportó código, diseño o textos, y si todas las cuentas humanas del historial de Git son suyas | Saber si se necesitan declaraciones de contribuidores | Declaración (modelo 4) |
| A-7 | **Abogado** | Revisar las coincidencias de fechas y actividades entre los distintos marcos en que se hizo el trabajo (detalle en el anexo no publicado) | Evitar conflictos en la titularidad | Concepto |

## B. Datos personales (P1)

| # | A quién | Pregunta o solicitud | Qué desbloquea |
|---|---|---|---|
| B-1 | **Distrito** (jurídica de la Secretaría de Participación Ciudadana) | ¿Quién es el **responsable del tratamiento** de los datos del Gestor JAL: el Distrito, otra entidad? ¿Quién es el encargado? | Política, aviso, RNBD, contratos |
| B-2 | **Responsable** | ¿La JAL recoge los datos en ejercicio de una función legal (art. 10 a) de la Ley 1581) o debe pedir autorización? ¿Cómo se recogerá y guardará la prueba? | Uso legal con datos reales |
| B-3 | **Responsable** | Completar y adoptar la política y el aviso (`PRIVACY-POLICY.md`) | Transparencia |
| B-4 | **Responsable y operador** | Firmar el contrato de transmisión y decidir a nombre de quién quedan las cuentas de Supabase, Render, Cloudflare, Google y GitHub | Transmisión legal; continuidad |
| B-5 | **Distrito** | Inscribir o incorporar la base en el Registro Nacional de Bases de Datos | Obligación del responsable |

## C. Competencia y contenido de los documentos (P1)

| # | A quién | Pregunta | Qué desbloquea |
|---|---|---|---|
| C-1 | **Jurídica del Distrito** | ¿Está facultada la JAL para expedir "certificados de residencia"? Las fuentes revisadas asignan esa certificación a los alcaldes y el Distrito tiene su propio trámite. Si no está facultada, ¿cómo debe llamarse y qué alcance tiene el documento que hoy expide la JAL? | Seguir usando esa plantilla sin riesgo para quien firma |
| C-2 | **JAL con su asesor** | Revisar las citas de normas de las plantillas (Decreto 2150 de 1995, "Ley 599 de 2002", Decreto 767 de 2013, firma digital) | Exactitud de los documentos |
| C-3 | **JAL** | ¿Se permite que un auxiliar genere documentos con la firma escaneada de un edil? ¿Con qué autorización? | Reglas internas de firma |
| C-4 | **Distrito / JAL** | Autorización para usar escudos y la gráfica de los ODS en las plantillas | Plantillas y replicación |

## D. Archivo (P2)

| # | A quién | Pregunta |
|---|---|---|
| D-1 | **Archivo del Distrito** | ¿Qué tabla de retención documental aplica a los documentos de la JAL y en qué serie va cada tipo? |
| D-2 | **Archivo del Distrito** | ¿La JAL puede numerar con su propio consecutivo por tipo de trámite o debe usar la ventanilla única del Distrito (Acuerdo AGN 001 de 2024, art. 4.2.3)? |
| D-3 | **Archivo del Distrito** | ¿El Gestor JAL debe integrarse al sistema de gestión documental del Distrito? |

## E. Publicación y replicación (P2)

| # | A quién | Pregunta |
|---|---|---|
| E-1 | **Titular o titulares** (según A) | ¿Autorizan publicar el código bajo MIT? (modelo 1 en `borradores/`) |
| E-2 | **Autor** | **Urgente.** ¿Se pasa el repositorio a privado mientras no exista la autorización? Hoy es público: contiene plantillas con datos de contacto de la sede y documentación interna, y cualquier usuario de GitHub con sesión puede descargar el respaldo diario cifrado de la base durante 30 días |
| E-3 | **Distrito** | ¿Quiere el Distrito promover la replicación en otras JAL? ¿Quién daría el soporte? |
| E-4 | **Pascual Bravo / Distrito** | Plan de salida al terminar el contrato: a quién se entregan las cuentas y los datos, y constancia de borrado de las copias personales del desarrollador |

## F. Otras (P3)

- F-1. ¿Registrar el software ante la Dirección Nacional de Derecho de Autor? Es gratuito, en línea y declarativo; no requiere entregar el código fuente. Debe hacerse **después** de aclarar la titularidad, a nombre del titular correcto.
- F-2. ¿El Distrito exige evaluar la herramienta con su Modelo de Seguridad y Privacidad (Resolución MinTIC 500 de 2021)?
- F-3. ¿Se exige revisión manual de accesibilidad (Resolución MinTIC 1519 de 2020)?
