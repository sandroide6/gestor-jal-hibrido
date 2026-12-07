# Informe de propiedad intelectual del Gestor JAL

**Fecha:** 30-11-2026 · **Frente:** 4.1 Propiedad intelectual · **Naturaleza:** análisis técnico para el área jurídica.

> **BORRADOR — sujeto a revisión jurídica.** No es un concepto jurídico. No adopta licencia, no cede derechos y no designa responsables. Las interpretaciones van marcadas como **[Interpretación]**. Lo que exige una norma leída en fuente oficial va como **[Norma]**.

Este informe **actualiza y reúne** lo que ya existe. No lo repite en detalle:

- [Análisis de licencias y PI](../../10_LEGAL_Y_LICENCIAS/ANALISIS_DE_LICENCIAS_Y_PI.md) y [Decisiones jurídicas pendientes DJ-01 a DJ-11](../../10_LEGAL_Y_LICENCIAS/DECISIONES_JURIDICAS_PENDIENTES.md).
- [Aspectos legales y licenciamiento](../../13_CIERRE/LEGAL_AND_LICENSING.md) y [Propuesta de licenciamiento](../../15_DISTRIBUCION/12_PROPUESTA_DE_LICENCIAMIENTO.md).
- [Informe de licenciamiento Open Source](../../17_PAQUETE_DE_ENTREGA/06_LICENCIAMIENTO_OPEN_SOURCE.md) y [Responsabilidades](../../17_PAQUETE_DE_ENTREGA/10_RESPONSABILIDADES.md).
- [Componentes de terceros](../../10_LEGAL_Y_LICENCIAS/COMPONENTES_DE_TERCEROS.md) y su [CSV de dependencias](../../10_LEGAL_Y_LICENCIAS/dependencias-npm-produccion.csv).
- Paquete jurídico del 20-11-2026 (carpeta compartida del proyecto `auditoria-juridica-2026-11-20/Legal Gestor JAL/`, **fuera del repositorio**): informe de análisis jurídico, matriz de cumplimiento, preguntas A-1 a F-3 y modelos de autorización.
- Anexo privado de titularidad (fuera del repositorio). Aquí solo se usan sus conclusiones.

---

## 1. Resumen en diez líneas

1. **Autor:** Santiago Andrés Echeverri Montoya. Los derechos morales son suyos y no se pueden ceder. **COMPLETADO.**
2. **Titular de los derechos patrimoniales:** **indeterminado.** Depende del contrato PS 2779, del contrato interadministrativo 4600108028 de 2026 y de los documentos de una actividad académica previa. Ninguno de esos textos firmados se ha leído. **REQUIERE VALIDACIÓN JURÍDICA.**
3. El escenario más probable es una **titularidad dividida por periodos**: lo anterior a agosto de 2026, del autor; lo hecho dentro del contrato, posiblemente de la I.U. Pascual Bravo. **[Interpretación]**
4. La presunción de la Ley 23 de 1982, art. 20 (modificado por la Ley 1450 de 2011, art. 28) solo transfiere derechos **"en la medida necesaria para el ejercicio de sus actividades habituales"** del contratante, y solo si el contrato es escrito. **[Norma]**
5. El reglamento de PI de la Pascual Bravo (Acuerdo Directivo 009 de 2018) dice que la institución es titular de lo que hacen sus contratistas. Es una norma interna. Su efecto depende de que el contrato la incorpore. **REQUIERE VALIDACIÓN JURÍDICA.**
6. **Hoy no hay licencia publicada.** El repositorio es privado y el README dice "Todos los derechos reservados". La licencia MIT está preparada (PR #46) pero no fusionada. Sin licencia, otra JAL no puede instalar una copia legalmente.
7. **Entregar el aplicativo, traspasar las cuentas y ceder derechos son tres cosas distintas** (sección 3). Las cuentas ya están decididas: a nombre de la JAL.
8. **Licencia recomendada (no adoptada): MIT con autorización escrita** de cada titular que fije plazo, territorio y exclusiones. Apache-2.0 si el titular es una entidad y quiere esas cláusulas dentro de la licencia. GPL-3.0 no sirve para el fin buscado en una aplicación web. AGPL-3.0 solo si el titular quiere obligar a compartir mejoras.
9. **Escudos, logos de los ODS y textos de las plantillas no se licencian con el código.** El Manual de Identidad del Distrito exige autorización de la Secretaría de Comunicaciones para reproducir su marca. **PENDIENTE INSTITUCIONAL.**
10. Dependencias: todas permisivas. Dos puntos a documentar: `docxtemplater-image-module-free` trae doble licencia MIT o GPL-3.0 en su archivo, y `buffers` no declara licencia. **PENDIENTE TÉCNICO.**

---

## 2. Qué está claro y qué no

| Tema | Qué está claro | Qué requiere pronunciamiento | Estado |
|---|---|---|---|
| Naturaleza de la obra | El software es obra protegida como obra literaria, en código fuente y objeto (Decisión 351, art. 23) | — | COMPLETADO |
| Autoría | El autor es la persona natural que lo creó. Sus derechos morales son "inalienables, inembargables, imprescriptibles e irrenunciables" (Decisión 351, art. 11) | Documentar la dirección humana del código hecho con asistencia de IA (sección 6) | COMPLETADO CON EVIDENCIA (historial de Git) |
| Titularidad patrimonial de lo anterior a agosto de 2026 | Si se prueba que es anterior y solo del autor, es del autor **[Interpretación]** | Evidencia fechada independiente; efecto de la actividad académica (Anexo privado de titularidad, fuera del repositorio) | REQUIERE VALIDACIÓN JURÍDICA |
| Titularidad de lo hecho dentro del contrato PS 2779 | Hay tres fuentes posibles: cláusula del contrato, presunción legal del art. 20, reglamento de la Pascual Bravo | Leer el contrato y responder la consulta formal ([CONSULTA_JURIDICA_TITULARIDAD_Y_LICENCIA.md](CONSULTA_JURIDICA_TITULARIDAD_Y_LICENCIA.md)) | BLOQUEADO hasta tener el contrato |
| Paso de derechos al Distrito | Depende del contrato interadministrativo 4600108028 de 2026 | Cláusula de PI del interadministrativo | BLOQUEADO hasta tener el contrato |
| Proyectos TIC con recursos públicos | La Ley 1955 de 2019, art. 169, regula la PI de proyectos de ciencia, tecnología e innovación y TIC financiados con recursos públicos: el Estado es titular y puede ceder, reservándose una licencia gratuita | Si este proyecto encaja en esa categoría y si el artículo sigue vigente tras la Ley 2294 de 2023 | REQUIERE VALIDACIÓN JURÍDICA |
| Forma de cualquier cesión o licencia | Debe constar **por escrito como condición de validez**; sin plazo se limita a 5 años y sin territorio al país (Ley 23, art. 183, modificado por la Ley 1450, art. 30). Toda licencia se limita a lo pactado (Decisión 351, art. 31) | Si esa regla de plazo aplica a una licencia abierta | REQUIERE VALIDACIÓN JURÍDICA |
| Licencia actual | No hay `LICENSE`. README: "Todos los derechos reservados". Repositorio privado desde el 21-11-2026 | — | COMPLETADO CON EVIDENCIA |
| Registro ante la DNDA | Es en línea. Basta aportar uno de: programa, descripción o material auxiliar. Para obra por encargo se aporta el contrato y el documento de titularidad | A nombre de quién se registra | PENDIENTE INSTITUCIONAL (después de aclarar titularidad) |
| Dependencias | Todas permisivas y compatibles con MIT y Apache-2.0 | Revisión manual de `buffers` | PENDIENTE TÉCNICO |
| Escudos, logos ODS, textos de plantillas | No son del autor ni del titular del código | Autorización o retiro | PENDIENTE INSTITUCIONAL |

---

## 3. Tres cosas distintas: entrega, cuentas y derechos

Esta separación es obligatoria para leer el resto del informe. Cada una tiene su documento y su decisor.

| | (a) Entrega del aplicativo | (b) Transferencia de infraestructura y cuentas | (c) Titularidad de derechos patrimoniales |
|---|---|---|---|
| **Qué es** | Poner el sistema funcionando, con código, documentación y capacitación, a disposición de la JAL | Que las cuentas de GitHub, Supabase, Render, Cloudflare y Google queden a nombre de la JAL | Quién puede reproducir, distribuir, transformar y licenciar el software |
| **Estado** | EN PROCESO (acta de entrega por firmar) | **Decidido el 30-11-2026:** a nombre de la JAL. Cada otra JAL abre las suyas | REQUIERE VALIDACIÓN JURÍDICA |
| **Documento** | Acta de entrega (carpeta `12-Actas-y-Formatos/` de esta entrega y [formato F-02](../../15_DISTRIBUCION/formatos/ACTA_DE_ENTREGA.md)) | [Traspaso de cuentas a la JAL](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md) | [Consulta formal](CONSULTA_JURIDICA_TITULARIDAD_Y_LICENCIA.md) y [Propuesta de autorización](PROPUESTA_AUTORIZACION_DISTRIBUCION.md) |
| **Quién decide** | Supervisión del contrato y JAL receptora | Responsable del proyecto y JAL | Oficina jurídica de la I.U. Pascual Bravo, jurídica del Distrito y el autor |
| **Qué NO implica** | No cede derechos. No es licencia (Decisión 351, art. 31: solo vale lo pactado expresamente) | No cede derechos sobre el código. Tener la cuenta de GitHub no hace a la JAL titular de la obra | No obliga a entregar cuentas ni a dar soporte |
| **Riesgo si se confunden** | Creer que la JAL ya puede replicar el sistema en otra comuna | Creer que quien custodia el repositorio puede licenciarlo | Creer que sin cesión la JAL no puede usarlo (basta una licencia) |

**Conclusión práctica [Interpretación]:** para que la JAL Comuna 12 use, mantenga y adapte el sistema, y para que otras JAL lo repliquen, **no hace falta una cesión**. Basta una **licencia** otorgada por escrito por quien sea titular.

---

## 4. Marco normativo verificado

Fecha de consulta: **30-11-2026**, salvo que se indique otra. "Paquete previo" = verificado el 20-11-2026 en el paquete jurídico y no repetido hoy.

| Norma | Qué dice, en lo pertinente | Fuente | Verificación |
|---|---|---|---|
| Decisión Andina 351 de 1993, arts. 9, 11, 23, 24, 31 | Titular patrimonial puede ser distinto del autor (9). Derechos morales irrenunciables (11). Software protegido como obra literaria; el titular puede autorizar modificaciones (23). Toda transferencia o licencia se limita a lo pactado expresamente (31) | https://normograma.mintic.gov.co/mintic/compilacion/docs/decision_comisioncandina_dec351.htm | Verificado en línea |
| Ley 23 de 1982, art. 20, modificado por la Ley 1450 de 2011, art. 28 | En obras hechas en cumplimiento de un contrato de prestación de servicios, el autor es titular originario, "pero se presume, salvo pacto en contrario, que los derechos patrimoniales sobre la obra han sido transferidos al encargante (...) en la medida necesaria para el ejercicio de sus actividades habituales en la época de creación de la obra. Para que opere esta presunción se requiere que el contrato conste por escrito" | https://normograma.mintic.gov.co/MINTIC/docs/pdf/ley_1450_2011.pdf | Verificado en línea (texto de la Ley 1450) |
| Ley 23 de 1982, art. 183, modificado por la Ley 1450 de 2011, art. 30 | Transferencia limitada a modalidades, tiempo y territorio pactados; sin tiempo, 5 años; sin territorio, el país. Debe constar por escrito como condición de validez. Inscripción en el Registro para oponibilidad | Misma fuente | Verificado en línea |
| Ley 23 de 1982 (texto compilado) | La página del Gestor Normativo mostró el texto anterior del art. 20 con nota de modificación. Se tomó el texto vigente de la Ley 1450 | https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=3431 | Consultada; cotejar en SUIN-Juriscol |
| Ley 1915 de 2018 | Modifica arts. 10, 11, 12, 27, 165, 166, 172, 175 y 182 de la Ley 23. Art. 10: los cesionarios de derechos patrimoniales se tienen como titulares. Art. 13: excepciones para software (ingeniería inversa para interoperabilidad, pruebas de seguridad). **No regula obras por encargo** | https://www.cancilleria.gov.co/sites/default/files/Normograma/docs/pdf/ley_1915_2018.pdf | Verificado en línea |
| Ley 1955 de 2019, art. 147 | Principios de transformación digital pública, entre ellos la "promoción de tecnologías basadas en software libre o código abierto", sin excluir tecnologías cerradas con análisis costo-beneficio | https://cancilleria.gov.co/sites/default/files/Normograma/docs/ley_1955_2019_pr003.htm | Verificado en línea |
| Ley 1955 de 2019, art. 148 | Gobierno digital: acción prioritaria "la oferta y uso de software público" | Misma fuente | Verificado en línea |
| Ley 1955 de 2019, art. 169 | PI de proyectos de CTeI y TIC financiados con recursos públicos: el Estado, por medio de la entidad financiadora, puede ceder; se reserva licencia no exclusiva y gratuita. "Las condiciones de esta cesión serán fijadas en el respectivo contrato o convenio" | Misma fuente | Verificado en línea. **Vigencia tras la Ley 2294 de 2023: no verificada artículo por artículo.** La nota de vigencia dice que los artículos de la Ley 1955 no derogados expresamente por el art. 372 de la Ley 2294 siguen vigentes (https://normograma.mintic.gov.co/MINTIC/docs/pdf/ley_1955_2019.pdf) |
| Ley 2294 de 2023, art. 372 | Vigencias y derogatorias del Plan Nacional de Desarrollo 2022-2026 | https://normograma.mintic.gov.co/MINTIC/docs/pdf/ley_2294_2023.pdf | **No verificado en línea** (el texto disponible se corta antes del art. 372) |
| I.U. Pascual Bravo, Acuerdo Directivo 009 de 2018 (15-06-2018) | Art. 12: en obras de contratistas por prestación de servicios, la institución es titular de los derechos patrimoniales y el contratista conserva los morales. Art. 13 b): repite la presunción del art. 20 "en la medida necesaria para sus actividades habituales". Art. 13 c): actas de inicio y terminación que registren las obras y su titularidad. Art. 13 d): contrato de cesión al entregar el producto final. Art. 8 b): toda transferencia por escrito como condición de validez. Art. 15 b): admite licencias de conocimiento libre (tipo Creative Commons) para obras depositadas en la biblioteca. **No trae regla sobre licencias de código abierto** | https://pascualbravo.edu.co/wp-content/uploads/2019/12/acuerdo-009-reglamento-propiedad-intelectual_compressed.pdf | Verificado en línea (vigencia actual del acuerdo: confirmar con la institución) |
| DNDA, registro de software | Trámite virtual. Basta uno de: programa, descripción o material auxiliar. Obra por encargo: aportar el contrato y el documento que acredite la titularidad | https://www.derechodeautor.gov.co/es/registro-de-software | Verificado en línea |
| DNDA, pronunciamientos sobre IA | Solo se protegen creaciones de la inteligencia humana; solo personas físicas son autores; lo generado por IA no es inscribible. La página lista resoluciones y respuestas de 2023 a 2025 | https://www.derechodeautor.gov.co/es/pronunciamientos-sobre-ia | Verificado en línea. El número de concepto 2-2024-24010 citado en el paquete previo no aparece en esa página |
| Decreto 1066 de 2015, arts. 2.6.1.3.1 a 2.6.1.3.7 | Registro de soporte lógico (antes Decreto 1360 de 1989) | Paquete previo | No re-verificado hoy |
| Decreto 1074 de 2015 | En este frente solo es pertinente en lo de datos personales (caps. 25 y 26), que se trata en `03-Proteccion-de-Datos/`. El registro de software está en el Decreto 1066, no en el 1074 | Paquete previo | No re-verificado hoy |

**Normas que podrían cambiar el análisis y no se pudieron cerrar:** vigencia del art. 169 de la Ley 1955 tras la Ley 2294; régimen de la actividad académica (Anexo privado de titularidad, fuera del repositorio); texto del contrato PS 2779 y del interadministrativo.

---

## 5. Matriz de escenarios jurídicos de titularidad

Ningún escenario está decidido. "Quién decide" es una sugerencia.

| # | Escenario | Cuándo se daría | Consecuencias | Documentos necesarios | Quién decide |
|---|---|---|---|---|---|
| E1 | **Titularidad total del desarrollador** | El contrato PS 2779 tiene pacto en contrario a la presunción, o la jurídica concluye que hacer software para una JAL no es "actividad habitual" de la Pascual Bravo; y la actividad académica no dejó derechos en otra entidad | El autor puede licenciar solo. Puede publicar MIT (PR #46). Debe dar a la entidad una licencia de uso escrita para que la JAL no dependa de él | Constancia escrita de la Pascual Bravo de que no reclama derechos; constancia de la entidad de la actividad académica; evidencia del código previo | Pascual Bravo (oficina jurídica) confirma; el autor decide la licencia |
| E2 | **Titularidad institucional: I.U. Pascual Bravo** | El contrato incorpora el Acuerdo 009 de 2018 o tiene cláusula de cesión, o la presunción del art. 20 alcanza el software | La Pascual Bravo decide si licencia, a quién y cómo. El autor conserva los morales. Lo anterior al contrato sigue siendo del autor: la obra queda **mixta** (ver E4) | Contrato PS 2779; actas de inicio y terminación (art. 13 c del Acuerdo 009); acto o firma de quien tenga facultad (rector o delegado) | Oficina jurídica y rectoría de la Pascual Bravo |
| E3 | **Titularidad institucional: Distrito de Medellín** | El interadministrativo 4600108028 de 2026 traslada al Distrito los productos o derechos; o aplica el art. 169 de la Ley 1955 | El Distrito decide la licencia y la replicación en otras JAL. Puede requerir acto administrativo | Cláusula de PI del interadministrativo; concepto sobre el art. 169 | Secretaría General o jurídica de la dependencia competente del Distrito (Secretaría de Participación Ciudadana) |
| E4 | **Titularidad compartida o dividida** (el más probable **[Interpretación]**) | Lo previo es del autor y lo del contrato es de una entidad; o hay aportes de terceros | Nadie puede licenciar solo la obra completa. Separar el código por periodos es difícil: el historial de Git empieza el 19-08-2026 con 280 archivos ya escritos | Todos los anteriores. Inventario de lo previo. Declaraciones de contribuidores | Todos los posibles titulares, por escrito |
| E5 | **Autorización institucional para distribución open source** (no es un escenario de titularidad, es la **salida** común a E2, E3 y E4) | Los posibles titulares firman un mismo documento que autoriza la licencia, sin reconocer titularidad entre ellos | Permite publicar la licencia sin resolver antes quién es dueño de qué. Es la vía más segura cuando la titularidad no se puede separar | [Propuesta de autorización](PROPUESTA_AUTORIZACION_DISTRIBUCION.md), variante C | Cada firmante según su régimen interno |

**Factores transversales** (aplican a todos los escenarios):

| Factor | Qué hacer | Estado |
|---|---|---|
| Aportes de terceros: aparecen tres nombres de autor humano en Git | El autor confirma si todas las cuentas son suyas. Si no, declaración del contribuidor | PENDIENTE INSTITUCIONAL (del autor) |
| Asistencia de IA en la mayoría de commits | Ver sección 6 | REQUIERE VALIDACIÓN JURÍDICA |
| Actividad académica previa de apoyo a la JAL | Puede tener reglas sobre productos y una cláusula de confidencialidad que afecte la publicación. Detalle en el Anexo privado de titularidad (fuera del repositorio) | REQUIERE VALIDACIÓN JURÍDICA |
| Nombre "Gestor JAL" | Sin registro de marca. No es necesario para distribución gratuita | COMPLETADO (decisión: no registrar por ahora, según propuesta previa) |

---

## 6. Código escrito con asistencia de inteligencia artificial

- La DNDA sostiene que solo se protege la creación humana y que solo las personas físicas son autores (fuente en la sección 4). **[Norma interpretada por la autoridad]**
- El historial de Git muestra que el autor dirigió, revisó y aceptó cada cambio. Eso es evidencia de aporte humano. **[Interpretación]**
- Efecto práctico: no impide licenciar. Podría debilitar la protección de fragmentos generados sin aporte humano identificable. Para una licencia abierta el riesgo es bajo, porque el fin es permitir el uso. **[Interpretación]**
- Acción: conservar el historial completo de Git y las PR con su descripción. **PENDIENTE TÉCNICO** (no borrar historial al trasladar el repositorio a la cuenta de la JAL).

---

## 7. Comparación de licencias frente a las necesidades reales

### 7.1 Necesidades del proyecto

| Necesidad | Por qué importa |
|---|---|
| N1. Aplicación web: el backend corre en un servidor y los usuarios lo usan por navegador | Con GPL, usar por red **no es distribuir**: no obliga a nada. Solo AGPL cubre el uso por red |
| N2. Replicar en otras JAL, cada una con sus cuentas | La licencia debe permitir instalar, modificar y redistribuir sin pedir permiso cada vez |
| N3. Uso por entidades públicas, que contratan mantenimiento con terceros | Texto conocido, fácil de aprobar por una oficina jurídica; sin cargas que se olviden |
| N4. JAL con pocos recursos técnicos | Obligaciones mínimas y fáciles de cumplir |
| N5. Ley colombiana: plazo y territorio (Ley 23, art. 183) | Si la licencia no los dice, la autorización escrita debe decirlos |
| N6. Símbolos institucionales en plantillas | La licencia debe excluir marcas, escudos y nombres |
| N7. Dependencias actuales | Todas permisivas (ver 7.3) |
| N8. Política pública | Ley 1955, art. 147: promover software libre o código abierto; art. 148: software público |

### 7.2 Comparación

| Criterio | MIT | Apache-2.0 | GPL-3.0 | AGPL-3.0 |
|---|---|---|---|---|
| Usar, modificar, replicar en otras JAL (N2) | Sí | Sí | Sí | Sí |
| Un proveedor puede cobrar por instalar o adaptar | Sí | Sí | Sí | Sí |
| Obliga a publicar mejoras si se ofrece como **aplicación web** (N1) | No | No | **No** | **Sí** |
| Obliga a publicar mejoras si se **distribuye** una copia | No | No | Sí | Sí |
| Dice plazo perpetuo y alcance mundial (N5) | No lo dice | **Sí** | No en esos términos | No en esos términos |
| Excluye marcas y nombres del licenciante (N6) | No | **Sí** (sección 6) | No expresamente | No expresamente |
| Licencia expresa de patentes | No | Sí | Sí | Sí |
| Regula aportes de terceros | No | Sí (sección 5) | No expresamente | No expresamente |
| Carga para la JAL que adapta (N4) | Conservar aviso y licencia | Además: marcar archivos modificados y conservar `NOTICE` | Entregar código fuente al distribuir | Además: ofrecer el código a los usuarios en red |
| Compatible con las dependencias actuales (N7) | Sí | Sí | Sí | Sí |
| Facilidad para una oficina jurídica pública (N3) | Muy alta | Alta | Media | Baja |
| Encaja con "software libre o código abierto" (N8) | Sí | Sí | Sí | Sí |

Textos de licencia: SPDX, Apache Software Foundation y GNU, verificados en el paquete previo (20-11-2026). No hay traducción oficial al español de ninguna.

**Lectura [Interpretación]:**
- **GPL-3.0 no cumple su propósito aquí.** Su reciprocidad se activa al distribuir copias. Un proveedor que monte el Gestor para otra JAL y lo opere como servicio web no distribuye nada. Si se quiere reciprocidad, la opción es AGPL-3.0.
- **AGPL-3.0** garantiza que las mejoras pagadas con recursos públicos vuelvan al proyecto. A cambio, cada instalación debe ofrecer su código fuente a los usuarios, y algunas entidades y proveedores evitan esta licencia.
- **Apache-2.0** resuelve dentro de la licencia lo que en Colombia pesa: plazo perpetuo, alcance mundial y exclusión de marcas. Su costo es marcar los archivos modificados, que una JAL pequeña puede olvidar.
- **MIT** es la más simple. Lo que no dice (plazo, territorio, marcas) se cubre con la autorización escrita y un aviso `NOTICE`.

### 7.3 Dependencias de terceros: lo que hay que saber

Fuente: [CSV de dependencias](../../10_LEGAL_Y_LICENCIAS/dependencias-npm-produccion.csv) y revisión del paquete en el registro npm el 30-11-2026.

| Componente | Licencia | Hallazgo | Acción | Estado |
|---|---|---|---|---|
| `docxtemplater-image-module-free` 1.1.1 (inserta la firma en los Word) | `package.json`: MIT. **Su archivo `licence.md` dice que es doble licencia: "MIT o GPLv3"**, con copyright de 2013 del autor original del módulo | Es una bifurcación libre del módulo de imágenes antiguo. El módulo de imágenes actual de docxtemplater es de pago y es otro paquete. Última versión publicada: 26-01-2019 (sin mantenimiento) | Declarar en el aviso de terceros que se usa **bajo MIT** y conservar su aviso de copyright. No instalar por error el módulo de pago. Riesgo técnico R-11 por falta de mantenimiento | PENDIENTE TÉCNICO |
| `pizzip`, `jszip` | MIT o GPL-3.0 | Ya registrado | Declarar elección MIT | PENDIENTE TÉCNICO |
| `buffers` 0.1.1 (llega por `exceljs` → `unzipper` → `binary`) | **Sin licencia declarada** ni archivo de licencia en el paquete | Sin licencia, en rigor no hay permiso de redistribución | Revisar el repositorio de origen; si no hay licencia, buscar alternativa a `exceljs` o aceptar el riesgo por escrito | PENDIENTE TÉCNICO |
| `googleapis`, `prom-client` | Apache-2.0 | Conservar avisos y `NOTICE` si traen | Incluir en el aviso de terceros | PENDIENTE TÉCNICO |
| Tipografías Public Sans y Source Serif 4 | SIL OFL 1.1 | Su licencia ya se copia en el portal | — | COMPLETADO |
| LibreOffice (imagen Docker) | MPL-2.0 y otras | Se instala como programa aparte | Si se distribuye la imagen, incluir sus avisos | PENDIENTE TÉCNICO |
| Ninguna dependencia | GPL o AGPL obligatoria | **Las dependencias no imponen una licencia al proyecto.** Cualquiera de las cuatro opciones es posible | — | COMPLETADO |

---

## 8. Propuesta de licencia (recomendación razonada, no adopción)

> **BORRADOR — sujeto a revisión jurídica.** Solo aplica cuando cada titular lo autorice por escrito.

| Si el titular resulta ser... | Recomendación | Razón |
|---|---|---|
| Solo el autor (E1) | **MIT**, la ya preparada en la PR #46, más un `NOTICE` y una licencia de uso escrita a favor de la entidad | Máxima sencillez; la JAL queda protegida con el papel firmado |
| Una entidad pública (E2 o E3) | **Apache-2.0**, o MIT si la entidad la prefiere | Apache trae dentro el plazo perpetuo, el alcance mundial y la exclusión de marcas, que una oficina jurídica pública suele pedir |
| Varios (E4), por la vía E5 | **MIT o Apache-2.0**, la que acepten todos los firmantes | Lo importante es una sola licencia para toda la obra |
| Cualquiera, si el titular prioriza que las mejoras vuelvan al proyecto | **AGPL-3.0** | Es la única que cubre el uso como aplicación web |

**Recomendación base: MIT con autorización escrita.** Razones: ya está preparada; es la que más fácil cumple una JAL; es compatible con todo; y la autorización escrita cubre plazo, territorio y exclusiones (Ley 23, art. 183; Decisión 351, art. 31). **Alternativa si la entidad titular lo pide: Apache-2.0.**

**Documentación:** misma licencia del código o CC BY 4.0. **Contenido institucional:** fuera de la licencia (sección 9).

**Antes de publicar cualquier licencia** (ruta de [06_LICENCIAMIENTO_OPEN_SOURCE.md §5](../../17_PAQUETE_DE_ENTREGA/06_LICENCIAMIENTO_OPEN_SOURCE.md)):
1. Respuesta escrita a la consulta de titularidad.
2. Autorización firmada por cada titular.
3. Plantillas genéricas sin escudos ni datos de la Comuna 12 en el código distribuido (mejora M-11).
4. Aviso de terceros con las elecciones MIT de 7.3.

---

## 9. Símbolos, escudos y logos en las plantillas

Las 5 plantillas de `backend/plantillas/` traen 4 imágenes cada una (escudos y gráfica institucional). La revisión de contenido está en [Componentes de terceros §3](../../10_LEGAL_Y_LICENCIAS/COMPONENTES_DE_TERCEROS.md#3-elementos-gráficos-y-de-contenido-de-terceros).

| Elemento | Qué dice la fuente | Consecuencia | Estado |
|---|---|---|---|
| Escudo y marca del Distrito de Medellín | El Manual de Identidad Visual (versión 20) dice: "Está prohibida su reproducción total o parcial sin la autorización de la Secretaría de Comunicaciones" y que las piezas "están sujetas a verificación y aprobación" de esa Secretaría. No menciona a las JAL. Fuente: https://www.medellin.gov.co/es/wp-content/uploads/2026/08/Manual-de-Identidad-Visual_V20.pdf | Uso del escudo en documentos de la JAL: **sin autorización documentada**. Además, los encabezados "ALCALDÍA DE MEDELLÍN DISTRITO ESPECIAL…" pueden hacer creer que el documento lo expide la Alcaldía (ver [Matriz de competencias](MATRIZ_COMPETENCIAS_POR_DOCUMENTO.md)) | PENDIENTE INSTITUCIONAL |
| Escudos de Antioquia y de Colombia (según inventario previo) | Símbolos oficiales. Norma de uso: **no verificada en línea** en esta revisión | Igual que el anterior | REQUIERE VALIDACIÓN JURÍDICA |
| Logos o íconos de los ODS | Las directrices de la ONU (sept. 2023) permiten el uso **informativo** por gobiernos sin permiso previo, con condiciones: íconos completos, no fundirlos en otro logo, no implicar respaldo de la ONU. El uso comercial o para recaudar fondos sí requiere permiso. Fuente: https://www.un.org/sustainabledevelopment/wp-content/uploads/2023/09/E_SDG_Guidelines_Sep20238.pdf | Probablemente es uso informativo **[Interpretación]**. Verificar que cada ícono esté completo | REQUIERE VALIDACIÓN JURÍDICA |
| Lema "La América PosicionanDOCE hacia el Futuro" y datos de contacto | Contenido propio de la JAL Comuna 12 | No se licencia con el código; cada JAL pone los suyos | PENDIENTE TÉCNICO (plantillas genéricas, M-11) |

**Regla para la distribución:** ninguna licencia del código cubre estos elementos. El texto de exclusión está en la [Propuesta de autorización](PROPUESTA_AUTORIZACION_DISTRIBUCION.md), cláusula 5.

---

## 10. Qué decide quién

| Decisión | Quién (sugerido) | Documento a usar | Bloquea |
|---|---|---|---|
| Titularidad de lo hecho en el PS 2779 | Oficina Jurídica de la I.U. Pascual Bravo | [Consulta](CONSULTA_JURIDICA_TITULARIDAD_Y_LICENCIA.md), preguntas 1 a 8 | Licencia y replicación |
| Paso de derechos al Distrito y art. 169 Ley 1955 | Jurídica del Distrito (Secretaría General o dependencia competente) | Misma consulta, preguntas 9 a 12 | Licencia y replicación |
| Efectos de la actividad académica | Entidad que la administró, con abogado | Anexo privado de titularidad (fuera del repositorio) | Licencia |
| Licencia a adoptar | Titular o titulares | [Propuesta de autorización](PROPUESTA_AUTORIZACION_DISTRIBUCION.md) | Publicación |
| Uso de escudos y marca | Secretaría de Comunicaciones del Distrito; JAL | Solicitud de autorización (pregunta 14 de la consulta) | Replicación de plantillas |
| Registro ante la DNDA | Titular, después de lo anterior | Trámite en línea | No bloquea |
| Cuentas de servicio | **Decidido:** a nombre de la JAL | [Traspaso de cuentas](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md) | — |
