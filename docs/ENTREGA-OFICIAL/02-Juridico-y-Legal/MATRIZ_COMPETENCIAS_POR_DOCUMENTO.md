# Matriz de competencias por documento

**Fecha:** 30-11-2026 · **Frente:** 4.3 Competencias · **Naturaleza:** análisis técnico para el área jurídica.

> **BORRADOR — sujeto a revisión jurídica.** Nada de lo que sigue es una decisión oficial. Donde dice **[Interpretación]** es una lectura razonada de las fuentes, no un concepto. La JAL sigue siendo responsable del contenido de sus plantillas. El software no se cambió.

**Para qué sirve:** revisar, documento por documento, si la JAL tiene una norma que la faculte para expedirlo, quién debe firmarlo, qué datos lleva, cómo se numera y qué falta validar.

**Base:** plantillas vigentes en `backend/plantillas/` (las que entregó la JAL el 24-11-2026, sin datos personales) y copias anteriores en la carpeta privada `configuracion-real-2026-11-24/respaldo-produccion/plantillas-anteriores-2026-11-24/`. Textos extraídos con python-docx. Análisis previo: paquete jurídico del 20-11-2026, sección 8 y fila 16 de su matriz (fuera del repositorio), y [Pendientes y dudas de la configuración](../../14_CONFIGURACION_INSTITUCIONAL/PENDIENTES_Y_DUDAS.md).

---

## 0. Resumen

| Documento | Activo en producción | ¿Norma que faculte a la JAL? | Estado |
|---|---|---|---|
| Certificado de Residencia | **Sí** | **No se encontró.** Las normas revisadas asignan la certificación de residencia a los **alcaldes**. En Medellín la expide el Distrito, gratis | **REQUIERE VALIDACIÓN JURÍDICA** (riesgo alto) |
| Constancia de Residencia | No (desactivada el 24-11-2026) | Igual que el anterior | REQUIERE VALIDACIÓN JURÍDICA |
| Certificado / Carta de Labor Social | Sí | **Parcial.** El Decreto 767 de 2013 de Medellín da a la JAL un papel en el servicio social de beneficiarios de becas (firma del acta, visto bueno). No da competencia general para certificar labor social | REQUIERE VALIDACIÓN JURÍDICA |
| Certificado de Liderazgo | No (inactivo) | **No se encontró** | REQUIERE VALIDACIÓN JURÍDICA (mantener inactivo) |
| Citación a Sesión | Sí | **Sí.** Ley 136 de 1994, art. 140, sustituido por la Ley 2086 de 2021, art. 4: los ediles pueden ejercer control político y citar a secretarios y al personero | REQUIERE VALIDACIÓN JURÍDICA (ajustes de texto) |
| Comunicado Oficial | Sí | Documento de trámite general. No necesita una facultad especial; su contenido sí debe estar dentro de las funciones | PENDIENTE INSTITUCIONAL (regla de firmantes) |
| Otros tipos que crea el instalador (Convivencia, Estrato, Buenos Antecedentes, Servicio Social) | No en la Comuna 12. **Sí en una instalación nueva** | No se encontró norma para ninguno | PENDIENTE TÉCNICO + REQUIERE VALIDACIÓN JURÍDICA |

**Hallazgo principal:** el Certificado de Residencia cita como fundamento normas que **no** le dan esa función a la JAL. El "Decreto Municipal 767 de 2013" que cita es, en realidad, el reglamento del **servicio social de beneficiarios de becas y créditos** de Medellín. No trata de residencia.

---

## 1. Funciones de la JAL: qué dicen las normas

Fecha de consulta de todas: **30-11-2026**.

| Norma | Qué dice sobre la JAL | ¿Incluye certificar? | Fuente |
|---|---|---|---|
| Constitución, art. 318 | Cinco funciones: participar en planes de desarrollo; vigilar servicios e inversiones; formular propuestas de inversión; distribuir partidas globales; **"ejercer las funciones que les deleguen el concejo y otras autoridades locales"** | No | http://www.secretariasenado.gov.co/senado/basedoc/constitucion_politica_1991_pr010.html |
| Ley 136 de 1994, art. 131 (con adiciones de la Ley 1551 de 2012, art. 43) | 15 funciones: proyectos de acuerdo, participación ciudadana, apoyo a microempresas, ayuda en derechos de petición y tutela, ternas de corregidores, **funciones delegadas** (num. 7), conceptos sobre presupuesto, plan de inversiones, presupuesto participativo, pronunciamiento no vinculante sobre proyectos | No | https://cancilleria.gov.co/sites/default/files/Normograma/docs/ley_0136_1994_pr002.htm (las notas de vigencia de la página no cargaron) |
| Ley 136 de 1994, art. 140, sustituido por la Ley 2086 de 2021, art. 4 | Los ediles pueden presentar proyectos de acuerdo local y **ejercer control político, y para eso citar a los secretarios y al personero**, que pueden delegar en "funcionarios de segundo nivel dentro de su entidad" | No (sí citar) | https://jurinfo.jep.gov.co/Normograma/Compilacion/docs/ley_2086_2021.htm |
| Ley 136 de 1994, art. 120, sustituido por la Ley 2086 de 2021, art. 3 | Los actos administrativos de la JAL se llaman **"Acuerdos locales"** | No | Misma fuente |
| Ley 1551 de 2012, arts. 40 a 43 | Presupuesto participativo, ternas de corregidores, composición de la JAL, plan de inversiones | No | https://normograma.mintic.gov.co/docs/pdf/ley_1551_2012.pdf |
| Ley 11 de 1986, arts. 16 a 21 | Primera regulación de las JAL (atribuciones del art. 17: administrar por delegación, proponer partidas, vigilar servicios) | No | https://jurinfo.jep.gov.co/Normograma/Compilacion/docs/ley_0011_1986.htm (las notas de vigencia no se ven; **vigencia no verificada**) |
| Ley 2286 de 2023 (Medellín, Distrito Especial) | Art. 3: se aplica la Ley 1617 de 2013 en lo no regulado y, después, la Ley 136 de 1994. Art. 4: Medellín conserva comunas y corregimientos. Art. 5: las JAL son autoridades "si fuere el caso". **No regula funciones de la JAL ni certificados** | No | https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=200563 |
| Ley 1617 de 2013, art. 42 | Atribuciones de las JAL en distritos (espacio público, veeduría, proyectos de acuerdo, pedir informes…) más "las demás que les asignen la Constitución, la ley" y los acuerdos | No | https://cancilleria.gov.co/sites/default/files/Normograma/docs/pdf/ley_1617_2013_pr001.pdf |
| Acuerdo 43 de 2007 de Medellín | Planeación local y presupuesto participativo: la JAL preside el consejo comunal, convoca asambleas, expide resolución que avala decisiones | No | https://www.medellin.gov.co:443/ndesarrollo/wp-content/uploads/2021/10/Acuerdo-43-de-2007-Crea-e-Institucionaliza-la-Planeacion-Local-y-el-Presupuesto-Participativo.pdf |
| Acuerdo 028 de 2017 de Medellín (Sistema de Planeación) | La JAL es "instancia" para control político, consulta democrática y participación en la planeación (art. 11, según la página del Distrito) | No | https://www.medellin.gov.co/ndesarrollo/sistema-municipal-de-planeacion/ (texto completo del acuerdo **no leído**) |
| Acuerdo 061 de 2026 de Medellín (apoyo a las JAL) y su proyecto de decreto reglamentario | Beneficios para ediles. Las acreditaciones de ediles las hace la Secretaría de Participación Ciudadana, no la JAL | No | Análisis de impacto normativo: https://www.medellin.gov.co/es/wp-content/uploads/2026/08/ANALISIS-DE-IMPACTO-NORMATIVO-JAL.pdf (texto del acuerdo **no leído**) |

**Conclusión de la sección [Interpretación]:** ninguna norma revisada da a la JAL una función general de certificar hechos sobre personas. Hay una vía abierta: la Constitución (art. 318, num. 5) y la Ley 136 (art. 131, num. 7) permiten que la JAL ejerza **funciones delegadas** por el concejo o por otras autoridades locales. No se encontró ningún acto de delegación sobre certificados. Si existe, cambia el análisis.

---

## 2. Certificado de Residencia

### 2.1 Ficha

| Campo | Contenido |
|---|---|
| Tipo en el aplicativo | "Certificado de Residencia". **Activo** en producción |
| Plantilla | `backend/plantillas/Certificado de Residencia.docx` (vigente desde el 24-11-2026) |
| Qué afirma | Encabezado "ALCALDIA DE MEDELLÍN DISTRITO ESPECIAL… JUNTA ADMINISTRADORA LOCAL…". "La Junta Administradora Local… en uso de sus atribuciones legales y constitucionales… **HACE CONSTAR QUE** el ciudadano… se presentó ante esta oficina administrativa. Bajo la gravedad de juramento… afirmó y declaró residir en la siguiente dirección…". Luego: "El presente **certificado** se expide… para uso exclusivo de postulación a educación Superior" |
| Naturaleza real del contenido **[Interpretación]** | La JAL **no verifica** la residencia. Deja constancia de que una persona **declaró** bajo juramento dónde vive. Pero el título ("Certificado") y el encabezado ("Alcaldía de Medellín") hacen pensar que es una certificación oficial de residencia |
| Firmante en el aplicativo | Quien emite o el edil a cuyo nombre se emite (firma escaneada `{firma_img}`, nombre y cargo) |
| Datos del formulario | Obligatorios: fecha, nombre, tipo de documento, número, lugar de expedición, dirección, tiempo de residencia. Opcionales: teléfono, correo |
| Radicado | `AAAA-JALC12-SAL-000000` (serie de salida). Ver [Cómo funciona el radicado](../../14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md) |
| Vigencia | El documento no la fija. Ninguna norma revisada la fija para un documento de la JAL. La página del Distrito tampoco fija vigencia para su propio certificado |

### 2.2 Fundamento invocado frente a lo verificado

| Lo que cita la plantilla | Qué es en realidad | ¿Sirve de fundamento? | Verificación |
|---|---|---|---|
| Constitución, art. 318 | Funciones generales de la JAL (sección 1) | **No.** No incluye certificar | Verificado en línea |
| Ley 11 de 1986 | Antigua regulación de las JAL (arts. 16 a 21) | **No.** El art. 17 no incluye certificar | Verificado en línea; vigencia no verificada |
| Ley 136 de 1994, art. 131 | Funciones de la JAL | **No.** No incluye certificar | Verificado en línea |
| Ley 1551 de 2012 | Su art. 29 (que modifica el art. 91 de la Ley 136) da a los **alcaldes** la función de "expedir la certificación para acreditar residencia" a quienes viven en el área de influencia de proyectos de exploración y explotación **petrolera y minera**, "con base en los registros electorales o del Sisbén". Menciona como insumo los registros de afiliados de las **Juntas de Acción Comunal**, no de las JAL | **No.** Es una función del alcalde, para un caso específico | Verificado en línea |
| "Decreto Municipal 767 de 2013" | Decreto del alcalde de Medellín del 29-04-2013 que **reglamenta el servicio social de beneficiarios de créditos y becas de educación superior**. Da a la JAL papeles en ese servicio social (sección 3). **No menciona certificados de residencia** | **No** | Leído en una **copia no oficial** publicada por una institución universitaria: https://www.colmayor.edu.co/wp-content/uploads/2020/11/5.-Decreto-767-Servicio-social.pdf. Sigue vigente en transición para beneficiarios antiguos, según la Resolución 1987 de 2023 de Sapiencia: https://sapiencia.gov.co/wp-content/uploads/2024/04/resolucion-1987-de-2023-interpretacion-del-decreto-32-de-2023.pdf. **Texto oficial del Distrito: no verificado** |
| Código Penal (Ley 599 de 2000), arts. 288 y 442; Ley 890 de 2004, art. 8 | Delitos de obtención de documento público falso y falso testimonio; aumento de penas | Sirve para advertir al declarante, **no** para dar competencia | Verificado en el paquete previo (20-11-2026); **no re-verificado hoy** (la página no cargó) |
| "Ley 599 de 2002" (en el bloque de observaciones) | **Error de año.** El Código Penal es la Ley 599 de 2000 | — | Verificado (paquete previo) |
| Constitución, art. 83 (buena fe) | Presunción de buena fe | No da competencia | No re-verificado hoy |
| Código Civil, art. 82 | Presunción de domicilio | No da competencia a la JAL. El concepto 118681 de 2011 de Función Pública lo usa para decir que la residencia se acredita "ante el correspondiente alcalde municipal" | **No verificado en línea** el artículo; el concepto sí |
| Decreto 1260 de 1970, art. 25 | Estado civil (registro) | No da competencia | **No verificado en línea** |
| Decreto 2150 de 1995, arts. 11 y 12, citados como "validez de la firma digital" | El art. 11 suprime los **sellos**: bastan firma y cargo. El art. 12 regula la **firma mecánica** para firmas masivas, con acto administrativo general previo. **Ninguno habla de firma digital** | **Cita inexacta.** El art. 11 sí respalda no usar sello. El art. 12 exige un acto previo que no consta | Verificado en línea: https://cancilleria.gov.co/sites/default/files/Normograma/docs/decreto_2150_1995.htm |

### 2.3 ¿Quién expide certificados de residencia?

| Autoridad | Qué dice la fuente | Fuente | Verificación |
|---|---|---|---|
| **Alcalde** (regla general) | Concepto 118681 de 2011 de Función Pública: la certificación de residencia tradicionalmente la expide el alcalde y "es delegada mediante acto administrativo por el alcalde municipal al alcalde local". No menciona a las JAL ni a las JAC | https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=64924 | Verificado en línea |
| **Alcalde** (caso especial) | Ley 1551 de 2012, art. 29 (art. 91 de la Ley 136): zonas de proyectos mineros y petroleros, con registros electorales o del Sisbén | https://normograma.mintic.gov.co/docs/pdf/ley_1551_2012.pdf | Verificado en línea |
| **Distrito de Medellín** | Trámite "Certificado de residencia": dependencia **Secretaría de Gestión Humana y Servicio a la Ciudadanía**; "No tiene costo"; virtual o presencial (Mascercas y Centros de Servicio a la Ciudadanía); respuesta en 8 días hábiles; requisitos: factura de servicios no mayor a tres meses, o declaración juramentada ante notario, o contrato de arrendamiento, más documento de identidad. Verificación de autenticidad en línea | https://www.medellin.gov.co/es/tramites-y-servicios/certificado-de-residencia/ ; noticia del 18-12-2025: https://www.medellin.gov.co/es/sala-de-prensa/noticias/tramitar-el-certificado-de-residencia-ahora-es-mas-agil-y-seguro-en-medellin-gracias-a-la-transformacion-digital/ ; instructivo IN-SECI-066 (responsable: Subsecretaría de Servicio a la Ciudadanía): https://www.medellin.gov.co/es/wp-content/uploads/2025/12/InstructivoRadicacincertificadoderesidenciaIN-SECI-066v1.pdf | Verificado en línea |
| **Juntas de Acción Comunal (JAC)** | La Ley 2166 de 2021 **no** les da la función de certificar residencia. Solo define residencia como requisito de afiliación (art. 20, par. 1) y menciona la constancia de afiliación electrónica (art. 19). Rige a las JAC, no a las JAL | https://apps.procuraduria.gov.co/normograma/compilacion/docs/ley_2166_2021.htm | Verificado en línea (se leyó el 99,6 % del texto) |
| JAC, en la práctica | La Cancillería trata las cartas de residencia de JAC como documentos que necesitan **reconocimiento de firma ante notario** antes de apostillar. Es decir, no las trata como documento público con firma registrada **[Interpretación]** | https://cancilleria.gov.co/atencion-y-servicio-al-ciudadano/cartas-o-certificados-de-residencia-expedidas-por-junta-de-accion-comunal | Verificado en línea |
| **Juntas Administradoras Locales (JAL)** | **No se encontró ninguna norma** que les asigne esta función | Sección 1 | — |

### 2.4 Conclusión y opciones (no son decisiones)

**[Interpretación]** Con lo revisado, la JAL **no tiene una competencia identificada** para expedir certificados de residencia. El documento actual:
- cita como fundamento normas que no dan esa función;
- usa el encabezado "Alcaldía de Medellín", que puede hacer creer que lo expide el Distrito;
- se llama "certificado" aunque solo registra lo que declaró el ciudadano;
- trae dos citas inexactas ("Ley 599 de 2002" y "firma digital" del Decreto 2150).

Riesgo: para quien firma (podría certificar algo que no le consta) y para el ciudadano (podría presentar un documento que la entidad receptora no acepte). Cambiar solo el nombre no elimina el riesgo.

| Opción | Qué implica | Quién decide |
|---|---|---|
| O1. Suspender el tipo y orientar al ciudadano al trámite gratuito del Distrito | Desactivar el tipo en "Tipos de documento" (no se borra; los emitidos se conservan) | JAL, con concepto jurídico |
| O2. Convertirlo en "Constancia de declaración" | Texto que diga que la JAL **no verifica ni certifica** la residencia y solo deja constancia de lo declarado. Sin encabezado de la Alcaldía. Sin "certificado". Validar si la JAL puede recibir declaraciones juramentadas | Jurídica del Distrito |
| O3. Obtener delegación | Que el alcalde o el concejo deleguen la función en la JAL por acto administrativo (Constitución, art. 318, num. 5; Ley 136, art. 131, num. 7) | Alcaldía / Concejo de Medellín |
| O4. Mantener como está | **No recomendado** sin concepto jurídico favorable | JAL, bajo su responsabilidad |

Consulta formal preparada: [CONSULTA_JURIDICA_COMPETENCIAS_Y_CERTIFICADOS.md](CONSULTA_JURIDICA_COMPETENCIAS_Y_CERTIFICADOS.md), preguntas 1 a 8.

**Estado: REQUIERE VALIDACIÓN JURÍDICA.** Bloquea su uso seguro, no la entrega del aplicativo (el tipo se puede desactivar sin tocar código).

---

## 3. Certificado / Carta de Labor Social

| Campo | Contenido |
|---|---|
| Tipo | "Carta Labor Social" (en el exporte, "Certificado Labor Social"). **Activo** |
| Plantilla | `backend/plantillas/Carta Labor Social.docx` (vigente desde el 24-11-2026) |
| Qué afirma | Dirigida a una universidad o institución. "La Junta Administradora Local… **certifica que** [estudiante]… realizó [N] horas de labor social en la Junta Administradora Local desde… hasta… periodo…" |
| Hecho que certifica | Un hecho **propio** de la JAL: que la persona prestó horas de servicio en la JAL. Es distinto de certificar residencia |
| Fundamento invocado | **Ninguno** en el texto |
| Fundamento posible | **Decreto 767 de 2013 de Medellín** (servicio social de beneficiarios de becas y créditos): 80 horas por semestre (art. 3); el acta de compromiso la firma "el presidente de la respectiva Junta Administradora Local o de quien haya sido designado mediante resolución" (art. 3); la JAL aprueba proyectos académicos (art. 4); la certificación la expide la organización o dependencia donde se prestó el servicio y "deberá contar con el visto bueno del presidente de la respectiva Junta Administradora Local" (art. 5). Fuente: copia no oficial citada en 2.2. Para beneficiarios nuevos rige el Decreto 032 de 2023 (40 horas), cuyo texto **no se verificó** |
| Lectura **[Interpretación]** | Si el servicio se prestó **en la propia JAL** y para un programa del Distrito, la JAL tiene un papel normativo, pero el decreto habla del **presidente** de la JAL. Si el servicio es para una universidad privada sin relación con ese decreto, la carta es una **constancia de un hecho propio**, sin norma especial. En ambos casos conviene que firme el presidente o quien designe la JAL |
| Firmante en el aplicativo | Quien emite o el edil a cuyo nombre se emite. **No se exige que sea el presidente** |
| Datos del formulario | Fecha, institución, nombre, tipo, número y lugar del documento, **celular y correo del estudiante** (obligatorios), programa, horas, fechas, periodo |
| Observación de datos | El celular y el correo del estudiante no son necesarios para certificar las horas. Minimización: ver `03-Proteccion-de-Datos/` |
| Encabezado | Dice "MUNICIPIO DE MEDELLÍN" (desde la Ley 2286 de 2023 es Distrito). P-13 de la configuración |
| Radicado | `AAAA-JALC12-SAL-000000` |
| Vigencia | No aplica: certifica un hecho pasado |
| Soporte que debería existir | Registro de asistencia u horas firmado. El aplicativo no lo guarda |

**Estado: REQUIERE VALIDACIÓN JURÍDICA** (quién firma; si basta una constancia; vigencia del Decreto 767 y texto del 032). Riesgo medio-bajo.

---

## 4. Certificado de Liderazgo

| Campo | Contenido |
|---|---|
| Tipo | "Certificado de Liderazgo". **Inactivo** en producción |
| Plantilla | `backend/plantillas/Certificado Liderazgo.docx` |
| Qué afirma | "CERTIFICA QUE [persona]… residente en… ha desarrollado actividades como líder comunitaria desde hace [tiempo], aportando desde su experiencia de liderazgo juvenil en la comuna" |
| Fundamento invocado | Ninguno |
| Fundamento verificado | **Ninguna norma** revisada faculta a la JAL para certificar liderazgo. La función más cercana es "promover… la participación ciudadana" (Ley 136, art. 131, num. 3), que no es una función de certificar |
| Problemas del texto | Afirma también la **residencia** (mismo problema de la sección 2). Texto fijo en femenino ("líder comunitaria") y con "liderazgo juvenil" para cualquier persona. Juicio de valor sin criterio objetivo |
| Firmante, datos, radicado | Como los anteriores. Datos obligatorios: fecha, nombre, tipo y número de documento, dirección, tiempo |
| Vigencia | No fijada |

**Estado: REQUIERE VALIDACIÓN JURÍDICA.** Recomendación: **mantenerlo inactivo** y no incluirlo en las plantillas que se repliquen hasta tener concepto.

---

## 5. Citación a Sesión

| Campo | Contenido |
|---|---|
| Tipo | "Citación a Sesión". **Activo** |
| Plantilla | `backend/plantillas/Citaciones Sesiones.docx` |
| Qué hace | Cita a un funcionario (secretario de despacho u otro) a sesión de la JAL para control político y seguimiento de inversiones |
| Fundamento invocado | "Acuerdo 025 de 1991", "Ley 136 de 1994, modificada por la Ley 2086 de 2021" y "artículo 4 de la Ley 2086 de 2021" |
| Fundamento verificado | **Ley 2086 de 2021, art. 4** (nuevo art. 140 de la Ley 136): "ejercer el control político en la comuna o corregimiento respectivo, para tal fin, podrán citar a los secretarios municipales, así como al Personero municipal, quienes podrán delegar su participación en funcionarios de segundo nivel dentro de su entidad". **La competencia existe** |
| Diferencias con la plantilla | 1) La plantilla dice que pueden delegar en "funcionarios del nivel directivo o asesor"; la ley dice "de segundo nivel dentro de su entidad". 2) La plantilla advierte que la inasistencia "podrá constituir falta disciplinaria"; **el art. 4 no dice eso**. Puede haber base en otra norma, no identificada. 3) La plantilla menciona un "cuestionario previamente remitido"; la ley no fija plazos ni cuestionario. Pueden estar en el reglamento interno de la JAL |
| "Acuerdo 025 de 1991" | **No verificado en línea.** No se encontró en fuentes oficiales del Distrito ni del Concejo. Confirmar número, año y si sigue vigente |
| A quién se puede citar | Según la ley: secretarios y personero. Citar a otras entidades (por ejemplo, entidades descentralizadas o privadas) puede hacerse como invitación, no como citación obligatoria **[Interpretación]** |
| Firmante | El aplicativo usa la firma de quien emite o del edil. La ley dice "los miembros de las JAL… podrán citar". Si la citación requiere decisión de la plenaria o la firma del presidente depende del **reglamento interno** de la JAL (no revisado) |
| Datos del formulario | Nombre del citado, entidad, dirección, tema, lugar, fecha y hora de la sesión, nombre de la comuna (obligatorios); cargo del citado y motivo (opcionales) |
| Radicado | `AAAA-JALC12-SAL-000000`. La plantilla imprime el radicado pero **no la fecha de expedición** (el campo `{fecha}` es la fecha de la sesión). La fecha y hora de radicación quedan en el sistema y en el libro de radicación; se pueden imprimir con `{fecha_hora_radicado}` |
| Vigencia | Hasta la fecha de la sesión |

**Estado: REQUIERE VALIDACIÓN JURÍDICA** (ajustes de texto y verificación del Acuerdo 025 de 1991). La competencia de fondo está verificada.

---

## 6. Comunicado Oficial

| Campo | Contenido |
|---|---|
| Tipo | "Comunicado Oficial". **Activo** |
| Plantilla | `backend/plantillas/Comunicado Oficial.docx` |
| Qué hace | Comunicación general con fecha, destinatario, asunto y contenido libre |
| Fundamento | No lo necesita como tal. Es una comunicación oficial de salida. Su **contenido** debe estar dentro de las funciones de la sección 1. Los actos con efectos jurídicos de la JAL son los "Acuerdos locales" (Ley 2086, art. 3), que **no** se deben expedir como comunicado **[Interpretación]** |
| Firmante | Quien emite o el edil. Falta una regla interna sobre quién puede hablar a nombre de la corporación (presidente, plenaria, cada edil) |
| Datos obligatorios | Fecha, destinatario, asunto, contenido |
| Radicado | `AAAA-JALC12-SAL-000000` |
| Vigencia | No aplica |

**Estado: PENDIENTE INSTITUCIONAL** (regla de firmantes en el reglamento interno). Riesgo bajo.

---

## 7. Otros tipos que crea el instalador

El archivo `backend/seeders/20260101000002-doc-types.js` crea **10 tipos activos** en toda instalación nueva. En la Comuna 12, la configuración del 24-11-2026 desactivó 6 de ellos. Si otra JAL instala el sistema sin esa configuración, quedan disponibles:

| Tipo sembrado | Plantilla | Competencia probable de otra autoridad | Verificación |
|---|---|---|---|
| Constancia de Residencia | Sin plantilla | Alcaldía / Distrito (sección 2) | Verificado en línea |
| Constancia de Convivencia | Sin plantilla | Suele acreditarse con declaración ante notario **[Interpretación]** | **No verificado en línea** |
| Constancia de Estrato | Sin plantilla | El Distrito de Medellín ofrece un certificado de estratificación digital y gratuito, según una noticia de medellin.gov.co (título leído, contenido no) | **No verificado en línea** en detalle |
| Constancia de Buenos Antecedentes | Sin plantilla | Autoridades como la Policía Nacional **[Interpretación]** | **No verificado en línea** |
| Certificado de Servicio Social | Sin plantilla | Ver sección 3 | Parcial |

**Recomendación técnica (no aplicada):** que el instalador cree esos tipos **inactivos**, o no los cree, y que cada JAL los active solo con concepto jurídico. **Estado: PENDIENTE TÉCNICO** (cambio en el seeder) y **REQUIERE VALIDACIÓN JURÍDICA** (si alguno se quiere usar).

---

## 8. Temas comunes a todos los documentos

| Tema | Situación | Estado |
|---|---|---|
| **Firma** | El sistema inserta una **imagen** de la firma. Un auxiliar puede emitir con la firma de un edil. No es firma digital (Ley 527 de 1999) ni, sola, firma electrónica confiable. El Decreto 2150, art. 11, permite firma y cargo sin sello. Detalle: DJ-09 en [Decisiones jurídicas pendientes](../../10_LEGAL_Y_LICENCIAS/DECISIONES_JURIDICAS_PENDIENTES.md) | REQUIERE VALIDACIÓN JURÍDICA |
| **Firmantes autorizados** | El aplicativo no distingue quién puede firmar cada tipo. Cualquier usuario activo con firma registrada puede emitir | PENDIENTE INSTITUCIONAL (definir por tipo y, si se pide, configurarlo) |
| **Radicado** | `AAAA-JALC12-SERIE-000000`: único por JAL, consecutivo, se reinicia el 1 de enero, anulación con motivo. Cumple lo técnico del Acuerdo AGN 001 de 2024, art. 4.2.2 a 4.2.7 (verificado el 26-11-2026 en [RADICADOS.md §7](../../14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md#7-qué-pide-la-norma-y-cómo-cumple-el-gestor)). Falta saber si la JAL debe usar la ventanilla única del Distrito (D-2) | PENDIENTE INSTITUCIONAL |
| **Encabezados** | Unos dicen "MUNICIPIO DE MEDELLÍN", otros "DISTRITO ESPECIAL…", y el de residencia "ALCALDÍA DE MEDELLÍN…". Uso del escudo sin autorización documentada ([Informe de PI §9](INFORME_PROPIEDAD_INTELECTUAL.md#9-símbolos-escudos-y-logos-en-las-plantillas)) | PENDIENTE INSTITUCIONAL |
| **Datos personales** | Cédula, dirección, teléfono y correo de ciudadanos. Cada JAL responde por sus datos personales (decisión del 16-12-2026). Se trata en `03-Proteccion-de-Datos/` | PENDIENTE INSTITUCIONAL |
| **Retención** | Sin tabla de retención documental (D-1). Se trata en `04-Gestion-Documental/` | PENDIENTE INSTITUCIONAL |
| **Prueba en papel** | No se ha impreso un documento de cada tipo en la JAL (V-02) | REQUIERE PRUEBA PRESENCIAL |

---

## 9. Fuentes que no se pudieron verificar en línea (30-11-2026)

- Texto oficial del Decreto 767 de 2013 en una fuente del Distrito (solo copia no oficial).
- Decreto 032 de 2023 de Medellín (servicio social de nuevos beneficiarios).
- "Acuerdo 025 de 1991" citado en la Citación.
- Texto completo del Acuerdo 028 de 2017 y del Acuerdo 061 de 2026 de Medellín.
- Código Penal, arts. 288 y 442, y Ley 890 de 2004 (verificados el 20-11-2026 en el paquete previo; hoy la página no cargó).
- Código Civil, art. 82, y Decreto 1260 de 1970, art. 25.
- Notas de vigencia de la Ley 11 de 1986 y de la Ley 136 de 1994 (no cargaron).
- Gestor Normativo de Función Pública en su versión web (`norma.php`): bloqueó la lectura automática. Sí cargaron sus PDF (`norma_pdf.php`).
- Competencias para constancias de convivencia, estrato y antecedentes.
- Reglamento interno de la JAL Comuna 12 (no se tuvo).
