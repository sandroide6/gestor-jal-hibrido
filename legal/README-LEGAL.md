# Información legal del Gestor Documental JAL

**Estado al 20-11-2026 · versión 2.1.0**

Esta carpeta reúne los documentos jurídicos del proyecto. **Versión corta: [`LEEME-PRIMERO.md`](LEEME-PRIMERO.md).** Lo demás es material de apoyo opcional.

## 1. Resumen en cinco puntos

1. **Autor.** El autor declarado del software es **Santiago Echeverri**, que escribió y dirigió el código (en buena parte con asistencia de inteligencia artificial, revisada por él). Como autor conserva siempre sus derechos morales: ser reconocido como autor y que se respete la integridad de la obra.
2. **Titular de los derechos patrimoniales: indeterminado.** Ser autor no basta para decidir la licencia. Según los documentos revisados, el software se desarrolló en tres marcos: antes de cualquier vínculo (hay indicios de código anterior a agosto de 2026), durante una actividad académica de apoyo a la JAL Comuna 12 y dentro del **contrato de prestación de servicios PS 2779** con la I.U. Pascual Bravo (desde agosto de 2026). Lo hecho dentro del contrato puede ser, en derechos patrimoniales, de la Pascual Bravo o del Distrito, según lo que diga el contrato. **Hasta leerlo, no se puede afirmar quién es titular de cada parte.**
3. **Licencia: MIT, decidida por el autor el 21-11-2026.** El archivo [`LICENSE`](../LICENSE) está en la raíz a nombre de Santiago Andrés Echeverri. Si el contrato PS 2779 o la actividad académica cedieron derechos a una entidad, la licencia podría no valer sobre esa parte; por eso se conservan los modelos de autorización para entidades en [`borradores/`](borradores/).
4. **Lo que nunca cubre una licencia del código:** escudos y logotipos, textos y datos de contacto de las plantillas de la JAL, datos personales, documentos generados ni contenidos de terceros (sección 3).
5. **Datos personales.** El responsable del tratamiento debe ser la entidad (probablemente el Distrito de Medellín). Mientras ninguna entidad lo asuma por escrito, quien hoy decide cómo funciona la instalación (el desarrollador) podría ser considerado responsable de hecho. Por eso urge que el Distrito lo defina y adopte la política. Ver [`PRIVACY-POLICY.md`](PRIVACY-POLICY.md).

## 2. Documentos de esta carpeta

| Documento | Para qué sirve | Estado |
|---|---|---|
| [`INFORME_ANALISIS_JURIDICO.md`](INFORME_ANALISIS_JURIDICO.md) | Informe completo, en lenguaje sencillo, con la revisión independiente | Para validación de un abogado |
| [`PREGUNTAS_Y_AUTORIZACIONES.md`](PREGUNTAS_Y_AUTORIZACIONES.md) | Lista priorizada de lo que hay que pedir a la Pascual Bravo, el Distrito, la JAL y las demás entidades involucradas | Para gestionar |
| [`LEGAL-COMPLIANCE-MATRIX.md`](LEGAL-COMPLIANCE-MATRIX.md) | Normas, fuentes oficiales, brechas y responsables | Para validación de un abogado |
| [`PRIVACY-POLICY.md`](PRIVACY-POLICY.md) | Modelo de política de tratamiento, aviso y autorización | Modelo para adoptar |
| [`DATA-PROCESSING.md`](DATA-PROCESSING.md) | Qué datos trata el sistema, dónde y quién responde | Descriptivo |
| [`DATA-RETENTION.md`](DATA-RETENTION.md) | Conservación y eliminación | Propuesta |
| [`SECURITY-POLICY.md`](SECURITY-POLICY.md) | Controles y procedimientos de seguridad | Propuesta |
| [`TERMS-OF-USE.md`](TERMS-OF-USE.md) | Condiciones de uso del aplicativo | Propuesta |
| [`DISCLAIMER.md`](DISCLAIMER.md) | Alcance y limitaciones | Propuesta (no adoptada) |
| [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) | Inventario de componentes de terceros y sus licencias | Aplicable |
| [`borradores/`](borradores/) | Modelos de autorización para entidades | **Borradores**, opcionales |
| [`entrega-institucional/`](entrega-institucional/README.md) | Comparación MIT y Apache 2.0, y paquete de entrega: autorización de uso, instalación, adaptación, replicación, atribución, mantenimiento, datos, garantías y acta | **Borradores** para revisión y firma |

Los documentos anteriores de `docs/10_LEGAL_Y_LICENCIAS/` y `docs/13_CIERRE/LEGAL_AND_LICENSING.md` se conservan como historial. Donde difieran, prevalece esta carpeta.

## 3. Qué cubre y qué no cubre una licencia del código

| Elemento | ¿Lo cubriría la licencia MIT? | Por qué |
|---|---|---|
| Código fuente (`backend/src`, `frontend/src`, `scripts/`, `deploy/`, migraciones) | **Sí**, cuando el titular la autorice | Es el software |
| Documentación técnica y del portal (`docs/`, `portal/content`) | **Sí**, si el titular lo decide (la Decisión 351 incluye la documentación técnica en el programa de ordenador) | Conviene decirlo en la autorización |
| Plantillas `.docx` de la JAL Comuna 12 (`backend/plantillas/`) | **No** | Contienen escudos, texto institucional, lema y datos de contacto de la sede. Para replicar en otras JAL se debe crear un juego de **plantillas genéricas** sin símbolos ni datos |
| Escudos de Colombia, Antioquia y Medellín; gráfica de los ODS | **No** | Son de sus titulares |
| Nombre "Gestor JAL" | No es objeto de la licencia (MIT no da derechos de marca) | Sin registro de marca conocido |
| Datos personales de ciudadanos y usuarios | **Nunca** | Los protege la Ley 1581 de 2012 |
| Documentos generados (certificados, citaciones) | **No** | Son documentos de la entidad y de los ciudadanos |
| Dependencias de terceros | **No**: cada una conserva su licencia | Ver [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) |
| Capturas, videos y tutoriales | Solo si usan datos ficticios y el titular lo decide | Verificar antes de publicar |

## 4. Decisión sobre la licencia (resumen)

**Recomendación: MIT, condicionada.** Es la más sencilla de entender y cumplir para otras JAL con poco apoyo técnico: permite usar, modificar, adaptar y redistribuir, y solo exige conservar el aviso de copyright. Es compatible con todas las dependencias actuales. Apache-2.0 es una buena alternativa si el titular institucional quiere una concesión expresa de patentes y reglas de avisos más formales. GPL-3.0 o AGPL-3.0 solo convienen si el titular quiere obligar a que las mejoras vuelvan a ser públicas.

**Condiciones previas** (las 1 a 3 son jurídicamente necesarias; la 4 y la 5, buena práctica muy recomendable):
1. Confirmar por escrito quién es titular de cada parte (contrato PS 2779, actividad académica, versión previa).
2. Obtener la autorización escrita del titular o de los titulares (modelos en [`borradores/`](borradores/)).
3. Sacar de lo que se licencia las plantillas con símbolos y datos de la JAL, o reemplazarlas por genéricas.
4. Revisar que el repositorio no contenga datos personales ni información interna (hoy hay celulares y correo de la sede en las plantillas y documentación interna de operación).
5. Completar el año y el titular en el archivo `LICENSE` y moverlo a la raíz.

El análisis completo está en el [informe](INFORME_ANALISIS_JURIDICO.md), secciones 6, 7 y 12.

## 5. Advertencia

Estos documentos son un análisis técnico-jurídico preparado para tomar decisiones. **No son un concepto jurídico** ni sustituyen la revisión de un abogado colombiano, que es necesaria en titularidad, cesiones, contratos, tratamiento institucional de datos y responsabilidades de la JAL.
