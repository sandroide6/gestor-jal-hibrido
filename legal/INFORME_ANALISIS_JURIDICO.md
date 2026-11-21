# INFORME DE ANÁLISIS JURÍDICO Y CUMPLIMIENTO DEL GESTOR DOCUMENTAL JAL

> **Actualización 21-11-2026.** El autor decidió aplicar la licencia MIT a su nombre (archivo `LICENSE` en la raíz). Este informe se conserva como análisis de respaldo; el riesgo de titularidad descrito en la sección 6 sigue vigente y se resume en [`LEEME-PRIMERO.md`](LEEME-PRIMERO.md).

**Fecha:** 20 de noviembre de 2026 · **Versión analizada:** 2.1.0 (rama `main`, commit `3a6e8b6`)
**Naturaleza:** análisis técnico-jurídico para tomar decisiones. **No es un concepto jurídico** y no reemplaza la revisión de un abogado colombiano. No garantiza que el proyecto quede libre de problemas jurídicos.

**Cómo leer este informe.** Cada conclusión se marca como:
**[Verificado]** comprobado en el código o en un documento · **[Obligación legal]** lo dice una norma leída en fuente oficial · **[Interpretación]** lectura razonada de las fuentes · **[Recomendación]** buena práctica · **[Pendiente jurídico]** requiere abogado · **[Pendiente institucional]** requiere una decisión o autorización de una entidad.

---

## Resumen para quien tiene cinco minutos

1. **El autor es Santiago Echeverri, pero eso no basta para publicar bajo MIT.** El software se hizo en tres marcos: antes de todo vínculo, durante una actividad académica de apoyo a la JAL Comuna 12 y dentro del contrato PS 2779 con la I.U. Pascual Bravo (desde agosto de 2026). Lo hecho en el contrato puede ser, en derechos patrimoniales, de la Pascual Bravo o del Distrito, según lo que diga el contrato. **Sin leerlo, la titularidad es indeterminada y no se puede concluir quién puede autorizar la licencia.**
2. **Licencia recomendada: MIT, cuando el titular o los titulares la autoricen por escrito.** Está preparada como borrador, no publicada.
3. **El mayor riesgo nuevo no es de software sino de competencia:** no se encontró una norma que faculte a las JAL para expedir "certificados de residencia". Las fuentes asignan esa certificación a los alcaldes, y el Distrito de Medellín tiene su propio trámite gratuito. Además, la plantilla cita normas de forma inexacta (por ejemplo, llama "firma digital" a lo que el Decreto 2150 de 1995 regula como supresión de sellos y firma mecánica).
4. **Datos personales:** el sistema trata nombre, cédula, dirección y contacto de ciudadanos sin responsable del tratamiento definido, sin política adoptada, sin aviso y sin contrato con los proveedores. Son obligaciones de la entidad, no del software. Se dejan los modelos listos.
5. **Urgente por seguridad:** mientras el repositorio sea público, cualquier usuario de GitHub puede descargar el respaldo diario cifrado de toda la base durante 30 días. Conviene pasarlo a privado ya.
6. **Ajustes técnicos preparados (PR aparte, pendiente de fusión):** el navegador deja de guardar datos de ciudadanos y firmas después de usarlos, la política que aceptan los usuarios internos describe el sistema real y el año del radicado se calcula en hora de Colombia. Probado: 144 pruebas del frontend y las 21 del radicado pasan.

---

## 1. Introducción y contexto

El Gestor Documental JAL es una aplicación web para que la Junta Administradora Local de la Comuna 12 – La América (Medellín) elabore, numere, guarde y consulte sus documentos. Se pidió determinar cómo dejarlo jurídicamente organizado para entregarlo, usarlo, mantenerlo y, eventualmente, replicarlo en otras JAL, sin atribuir al desarrollador responsabilidades institucionales que no le corresponden.

**Documentos revisados [Verificado]:**
- El repositorio completo (`sandroide6/gestor-jal-hibrido`, 494 archivos versionados) y su historial de Git.
- Informes previos del proyecto: `docs/09_SEGURIDAD_Y_PRIVACIDAD`, `docs/10_LEGAL_Y_LICENCIAS`, `docs/12_ENTREGA`, `docs/13_CIERRE`.
- Informe de ejecución contractual de noviembre del contrato PS 2779 (formato FO-FOCI-104) y evidencias cargadas a SECOP II.
- Documentos de una **actividad académica** de apoyo a la JAL realizada por el autor en 2026. Contienen datos personales del autor, así que su análisis detallado está en un **anexo que no se publica** en el repositorio y se entregó aparte.

**Documentos que no se tuvieron:** el contrato PS 2779 firmado, el contrato interadministrativo 4600108028 de 2026, el reglamento de la actividad académica, los reglamentos de propiedad intelectual de las instituciones educativas involucradas (salvo el de la Pascual Bravo, que está publicado), la política de datos del Distrito y la tabla de retención documental aplicable.

## 2. Descripción del software [Verificado]

| Aspecto | Situación |
|---|---|
| Arquitectura | Servidor Node.js/Express con PostgreSQL (Sequelize) en Supabase; aplicación web React instalable (PWA) con modo sin conexión; conversión Word→PDF con LibreOffice; portal estático de ayuda |
| Despliegue actual | Render (servidor, EE. UU.), Supabase (base de datos y almacenamiento, EE. UU.), Cloudflare Pages (aplicación), GitHub (código y respaldos cifrados), Google Drive y equipo de la JAL (copias de los archivos) |
| Funciones | Plantillas Word configurables; generación de documentos con radicado consecutivo anual y huella SHA-256; firma escaneada del usuario o de un edil; búsqueda por persona y cédula; reportes y exportación a Excel; usuarios con roles (auxiliar, edil, administrador); auditoría; copias de seguridad con restauración probada |
| Plantillas incluidas | Certificado de Residencia, Certificado de Liderazgo, Carta de Labor Social, Citaciones a Sesiones, Comunicado Oficial |
| Seguridad | Ver `SECURITY-POLICY.md`: bcrypt, cookies `httpOnly`, RS256, CSRF, roles, bloqueo por intentos, auditoría, respaldos cifrados |
| Secretos en el repositorio | Ninguno (verificado en el historial en el informe del 17-11-2026; los `.env` están ignorados) |
| Licencia actual | Ninguna abierta. El README declara "Copyright © 2026 Santiago Echeverri. Todos los derechos reservados" |

## 3. Alcance del análisis

Se analizaron: propiedad intelectual y titularidad; licencias abiertas; protección de datos personales; gestión documental; competencia para expedir los documentos que genera el sistema; seguridad con implicaciones legales; dependencias de terceros. No se hicieron pruebas contra producción ni se usaron datos reales. No se cambió la arquitectura ni las funciones.

**Método de investigación.** La investigación normativa la hicieron tres líneas especializadas en paralelo (propiedad intelectual y licencias; protección de datos; gestión documental y sector público), con la regla de leer solo fuentes oficiales y marcar como pendiente lo que no se pudiera leer. Después, una revisión independiente contrastó las conclusiones con los documentos y el código; sus hallazgos se incorporaron y se resumen en el anexo final.

## 4. Normativa colombiana relevante

La tabla completa, con artículos, aplicabilidad, enlaces y fecha de consulta, está en [`LEGAL-COMPLIANCE-MATRIX.md`](LEGAL-COMPLIANCE-MATRIX.md). En resumen:

| Tema | Normas principales | ¿Aplica? |
|---|---|---|
| Derecho de autor | Decisión Andina 351 de 1993; Ley 23 de 1982 (arts. 20, 30, 182, 183, con las modificaciones de la Ley 1450 de 2011); Ley 1915 de 2018; Decreto 1066 de 2015 (registro de software) | Sí |
| Reglas institucionales de PI | I.U. Pascual Bravo, Acuerdo Directivo 009 de 2018; régimen de la actividad académica (anexo no publicado); Ley 1753 de 2015, art. 169 (pendiente de verificación) | Depende del marco de cada parte del trabajo |
| Datos personales | Ley 1581 de 2012; Decreto 1074 de 2015 (caps. 25 y 26); Decreto 090 de 2018; SIC: Circulares Externas 005 de 2017 y 003 de 2018 | Sí |
| Archivo | Ley 594 de 2000; Decreto 1080 de 2015; Acuerdo AGN 001 de 2024 | Sí, a la entidad |
| Transparencia y accesibilidad | Ley 1712 de 2014; Resolución MinTIC 1519 de 2020 | Probablemente, a la entidad |
| Firma | Ley 527 de 1999; Decreto 1074 de 2015 (cap. 47); Decreto 2150 de 1995 | Sí |
| Competencia de las JAL | Constitución, art. 318; Ley 136 de 1994, arts. 117 a 131; Ley 1551 de 2012 | Sí |
| Gobierno digital | Decreto 767 de 2022; Resolución MinTIC 500 de 2021 (MSPI) | Al Distrito |
| Responsabilidad | Código Civil, arts. 1522 y 1604; Ley 1480 de 2011 | Para el alcance de las garantías |
| No aplican | Ley 1266 de 2008 (datos financieros); Ley 2166 de 2021 (rige las JAC, no las JAL) | — |

## 5. Análisis de protección de datos

**Qué datos trata [Verificado].** De ciudadanos: nombre, tipo, número y lugar de expedición del documento de identidad, dirección, tiempo de residencia, teléfono, correo y los demás campos de cada plantilla. De usuarios internos: nombre, correo, cargo, firma escaneada, hash de contraseña, secreto TOTP, acciones con IP. Detalle en [`DATA-PROCESSING.md`](DATA-PROCESSING.md).

**Quién es responsable [Interpretación].** La JAL es una corporación de elección popular creada por el concejo (Constitución, art. 318). Según el concepto 264501 de 2020 de Función Pública, no tiene personería jurídica propia. Por eso el responsable del tratamiento probablemente sea el **Distrito de Medellín**, que además, como persona jurídica de naturaleza pública, está obligado a inscribir sus bases en el Registro Nacional de Bases de Datos (Decreto 1074 de 2015, art. 2.2.2.26.1.2, modificado por el Decreto 090 de 2018). **[Pendiente institucional]** lo define el Distrito.

**El desarrollador [Interpretación].** Escribir el código no lo convierte en responsable ni en encargado. Pero hoy administra la producción con sus cuentas personales, tiene acceso a datos reales y tomó decisiones de tratamiento (proveedores, copias, plazos). Mientras ninguna entidad asuma por escrito, **podría ser considerado responsable de hecho** (Ley 1581, art. 3 e). Si el contrato PS 2779 lo vincula, lo más probable es que actúe como encargado por cuenta de la Pascual Bravo, que a su vez actuaría por cuenta del Distrito. Esto debe formalizarse, y al terminar el contrato hace falta un plan de salida: entregar cuentas o datos a la entidad y borrar las copias personales.

**Brechas [Obligación legal, institucional]:** sin responsable definido, sin política adoptada (art. 2.2.2.25.3.1), sin aviso de privacidad para ciudadanos (arts. 2.2.2.25.3.2 y 3.3), sin decisión sobre la autorización (arts. 9 y 10 de la Ley 1581), sin contrato de transmisión con los proveedores (art. 2.2.2.25.5.2, la vía para transmitir sin autorización adicional), sin inscripción en el RNBD (el plazo de dos meses para bases nuevas probablemente ya venció), sin canal de consultas y reclamos (arts. 14 y 15). Además, el registro de auditoría guarda indefinidamente las cédulas consultadas, y la aceptación de la política por los usuarios internos es condición para entrar, por lo que es dudoso que funcione como consentimiento libre.

**Autorización [Interpretación].** El art. 10 a) de la Ley 1581 exime de autorización cuando una entidad pública necesita los datos para sus funciones legales. Esa vía exige identificar la función legal concreta y cumplir todos los demás deberes. Como no se encontró la competencia de la JAL para certificar residencia (sección 8), no conviene apoyarse en esa excepción para ese documento sin concepto jurídico.

**Proveedores en el exterior [Interpretación].** Supabase, Render y GitHub están en EE. UU. Alojar datos por cuenta del responsable es una **transmisión**, que requiere contrato. EE. UU. figura en la lista de países con nivel adecuado de la SIC (Circular Externa 005 de 2017, según su concepto 17-364969), lo que reduce el riesgo pero no elimina el contrato.

**Incidentes [Obligación legal].** Responsable y encargado deben informar a la SIC las violaciones de seguridad (arts. 17 n) y 18 k) de la Ley 1581), dentro de los 15 días hábiles siguientes a su detección, por el Registro Nacional de Bases de Datos (Circular Externa 003 de 2018). Si la base no está inscrita, el canal lo debe confirmar un abogado.

## 6. Análisis de propiedad intelectual

### 6.1 Lo que dice la ley [Obligación legal]
- El software es una obra protegida como obra literaria e incluye su documentación técnica (Decisión 351, arts. 3, 4 y 23).
- **Autor** es la persona natural que lo crea. Sus derechos **morales** (paternidad, integridad) son irrenunciables (Decisión 351, art. 11; Ley 23, art. 30).
- Los derechos **patrimoniales** (reproducir, distribuir, transformar, licenciar) pueden ser de otra persona (Decisión 351, art. 9).
- Toda transferencia o licencia se limita a lo pactado expresamente (Decisión 351, art. 31). Los actos que transfieren o limitan derechos deben constar **por escrito**; si no fijan plazo se entienden por 5 años y si no fijan territorio, para Colombia (Ley 23, art. 183, modificado por la Ley 1450 de 2011, art. 30).
- En obras hechas por **contrato de prestación de servicios**, se **presume**, salvo pacto en contrario y si el contrato es escrito, que los derechos patrimoniales pasan al contratante en la medida necesaria para sus actividades habituales (Ley 23, art. 20, modificado por la Ley 1450, art. 28). La Ley 1955 de 2019 no lo incluyó en sus derogatorias; falta confirmar la Ley 2294 de 2023 **[Pendiente de verificación]**.

### 6.2 Los hechos
| Periodo | Marco | Evidencia | Consecuencia probable |
|---|---|---|---|
| Antes de agosto de 2026 | Ninguno conocido | **[Indicio]** El primer commit del repositorio (19-08-2026) ya trae 280 archivos y 44 247 líneas, señal de código preexistente. El `CHANGELOG.md`, que edita el propio autor, registra una versión 2.0.0 del 14-05-2026 y una historia previa 1.x; las plantillas tienen fecha interna 11-05-2026 | El autor sería titular de esa parte **[Interpretación]**. Hace falta evidencia fechada independiente |
| 2026 (meses intermedios) | **Actividad académica** de apoyo a la JAL Comuna 12, cuyo producto incluía el Gestor JAL y la entrega del código | Documentos de la actividad (anexo no publicado) | Entregar el código no equivale a ceder derechos (Decisión 351, art. 31) **[Interpretación]**. El régimen de la actividad podría prever reglas sobre los derechos; una norma reglamentaria no cede derechos de autor sin un escrito del autor, así que su efecto depende de lo firmado **[Pendiente jurídico]** |
| Desde agosto de 2026 | **Contrato PS 2779** con la I.U. Pascual Bravo, derivado del interadministrativo 4600108028 de 2026 con el Distrito (Secretaría de Participación Ciudadana) | Informe de ejecución de noviembre | Si el contrato tiene cláusula de cesión, manda la cláusula. Si no, opera la presunción del art. 20 de la Ley 23, pero **solo "en la medida necesaria para las actividades habituales"** del contratante, que difícilmente incluyen hacer software para una JAL. El Acuerdo 009 de 2018 de la Pascual Bravo (art. 12: el contratista por encargo conserva los morales y la institución es titular de los patrimoniales) es una norma interna: su efecto depende de que el contrato la incorpore. **Indeterminado hasta leer el contrato [Pendiente jurídico]** |
| Todo el periodo | Asistencia de un modelo de IA: 73 de 99 commits (74 %) son del asistente o lo declaran como coautor, dirigidos y revisados por el autor | `git log` | La DNDA (concepto 2-2024-24010, no vinculante) reconoce como obra la creación humana que usa IA; lo generado sin aporte humano identificable no se protege. Conviene documentar la dirección humana (planteamiento de cada cambio, revisión, selección) **[Interpretación]** |

**Otras normas que podrían cambiar el análisis [Pendiente de verificación]:** el art. 169 de la Ley 1753 de 2015 sobre los derechos en proyectos de ciencia, tecnología e innovación y TIC financiados con recursos públicos.

**Discrepancias registradas, sin resolver.** Hay coincidencias de fechas y actividades entre los distintos marcos y diferencias en algunos documentos de soporte. Por contener datos personales del autor, se detallan en el anexo no publicado, para revisión de un abogado. Ningún documento revisado atribuye derechos a una institución educativa distinta de la Pascual Bravo.

### 6.3 Conclusión sobre titularidad
**La titularidad de los derechos patrimoniales es indeterminada.** No se puede afirmar que el autor sea el único titular del software completo, ni que lo sea la Pascual Bravo o el Distrito, hasta leer el contrato PS 2779, el interadministrativo y los documentos firmados de la actividad académica. El escenario más probable es una **titularidad dividida** por periodos. **Por eso no se concluye que se pueda publicar bajo MIT hoy.**

## 7. Análisis de licencias abiertas

### 7.1 Comparación
| Criterio | MIT | Apache-2.0 | GPL-3.0 | AGPL-3.0 | BSD-3-Clause |
|---|---|---|---|---|---|
| Otras JAL pueden usar, modificar, redistribuir | Sí | Sí | Sí | Sí | Sí |
| Uso comercial (p. ej., un proveedor que cobre por instalarlo) | Sí | Sí | Sí | Sí | Sí |
| Obliga a publicar mejoras | No | No | Sí, al distribuir | Sí, también al ofrecerlo por red | No |
| Atribución | Conservar aviso y licencia | Licencia, avisos, NOTICE, marcar cambios | Licencia y código fuente | Ídem + código a usuarios en red | Aviso; no usar nombres para promoción |
| Patentes | No las menciona | Licencia expresa | Licencia expresa | Licencia expresa | No |
| Garantía | Ninguna | Ninguna | Ninguna, "en la medida que permita la ley" | Ídem | Ninguna |
| Compatible con las dependencias actuales | Sí | Sí | Sí | Sí | Sí |
| Facilidad para una JAL sin abogado | **Muy alta** | Alta | Media | Baja | Muy alta |

Fuentes: SPDX, Apache Software Foundation, GNU (ver matriz).

### 7.2 Respuestas a las diez preguntas
1. **¿Puedo publicar legalmente el código bajo MIT?** Hoy **no con seguridad**. Solo puede otorgar la licencia quien tenga los derechos patrimoniales, y no se sabe todavía si lo hecho dentro del contrato PS 2779 es solo del autor.
2. **¿Quién debe autorizarlo?** El autor, por lo que sea suyo (con seguridad, lo anterior a cualquier vínculo); y, si el contrato o la ley se los atribuyen, la I.U. Pascual Bravo o el Distrito por lo hecho dentro del contrato. Todos por escrito (modelos en `borradores/`). Si la titularidad no se puede aclarar, la vía más segura es que todos los posibles titulares firmen la misma autorización.
3. **¿Y si se hizo en un marco académico o institucional?** Depende del documento que rija ese marco y de lo que se haya firmado. No hay una norma general colombiana: cada institución lo regula. Una regla reglamentaria no cede derechos sin un escrito del autor (Ley 23, art. 183).
4. **¿Y si participaron otras personas?** Cada coautor es titular de su aporte y debe autorizar o ceder por escrito. El historial de Git muestra varias cuentas humanas: el autor debe confirmar si todas son suyas.
5. **¿Y los recursos de terceros?** Las dependencias son permisivas y compatibles. Los escudos, la gráfica de los ODS, los textos y datos de contacto de las plantillas **no** son tuyos ni se licencian con el código.
6. **¿Qué obligaciones antes de publicar?** Resolver la titularidad; obtener autorizaciones; quitar o reemplazar las plantillas institucionales; revisar que no haya datos personales ni información interna; incluir `LICENSE` y `THIRD-PARTY-NOTICES.md`.
7. **¿MIT permite que otras JAL lo usen, modifiquen y distribuyan?** Sí, sin pedir permiso, con la única condición de conservar el aviso de copyright y de licencia.
8. **¿Una organización puede adaptarlo?** Sí, incluso un proveedor privado que cobre por hacerlo, y no está obligado a compartir sus cambios.
9. **¿Qué responsabilidad asumo al entregarlo?** Frente a quien recibe el software gratis bajo MIT, una responsabilidad reducida (ver 10). Frente a la Pascual Bravo, el Distrito o la JAL, **la del contrato PS 2779**: la licencia no reduce las obligaciones contractuales de calidad, soporte o garantía.
10. **¿Qué protege la cláusula de ausencia de garantías de MIT?** Excluye garantías implícitas y la responsabilidad por daños por culpa leve frente a quienes reciben el software gratis, lo que es razonable porque el Código Civil permite graduar la responsabilidad por estipulación (art. 1604) **[Interpretación]**. **No** protege frente al dolo (art. 1522: "la condonación del dolo futuro no vale") ni, probablemente, frente a la culpa grave **[Pendiente de verificación: art. 63]**. Si quien entrega el software actuara como proveedor habitual en una relación de consumo, el Estatuto del Consumidor dejaría sin efecto la limitación (Ley 1480, arts. 5 y 43), escenario poco probable para un autor individual que publica gratis **[Interpretación]**.

## 8. Análisis de gestión documental y competencia

**Archivo [Obligación legal, a la entidad].** Las tablas de retención documental, el programa de gestión documental, el expediente electrónico y la ventanilla única son obligaciones de la entidad (Ley 594 de 2000, arts. 21 y 24; Decreto 1080 de 2015, arts. 2.8.2.5.8 y 2.8.2.5.10; Acuerdo AGN 001 de 2024). El software no puede crearlas. Lo previsible es que la JAL use las del Distrito **[Interpretación]**. Ver [`DATA-RETENTION.md`](DATA-RETENTION.md).

**Radicado [Verificado + Interpretación].** El sistema asigna un consecutivo anual, sin huecos y con fecha y hora, como pide el Acuerdo 001 de 2024 (art. 4.2.3, numeración por cotejar), pero lleva una secuencia por tipo de trámite. Debe confirmarlo el archivo del Distrito. En la versión 2.1.0 el año se tomaba en hora UTC: desde las 7:00 p. m. del 31 de diciembre los documentos salían con el año siguiente. **Corregido en la PR técnica** (pendiente de fusión).

**Competencia para certificar residencia [Interpretación, riesgo alto].**
- El art. 318 de la Constitución y el art. 131 de la Ley 136 de 1994 no incluyen entre las funciones de las JAL la expedición de certificados.
- La Ley 1551 de 2012 (art. 29) asigna a los **alcaldes** la certificación de residencia **solo** en un caso específico (zonas de proyectos petroleros y mineros); no es una regla general. El concepto 118681 de 2011 de Función Pública indica que el certificado de residencia lo expide tradicionalmente el alcalde o, por delegación, el alcalde local.
- En Medellín el certificado de residencia es un **trámite gratuito del Distrito** (Secretaría de Gestión Humana y Servicio a la Ciudadanía).
- La plantilla de la JAL se titula "Certificado de Residencia", "hace constar" la residencia "bajo la gravedad de juramento" y cita como fundamento el art. 318 de la Constitución, la Ley 11 de 1986, el art. 131 de la Ley 136, la Ley 1551 de 2012 y el "Decreto Municipal 767 de 2013".

**Conclusión:** no se encontró base normativa para que la JAL expida certificados de residencia. **El análisis está incompleto:** falta revisar el régimen de distritos especiales (Ley 1617 de 2013, Ley 2286 de 2023), los acuerdos del Concejo de Medellín y para qué trámite piden los ciudadanos este documento (la plantilla dice que es para postulación a educación superior). Puede inducir a error al ciudadano y exponer a quien firma; cambiarle el nombre no elimina el riesgo si quien firma certifica algo que no le consta. Alternativas a evaluar con la jurídica del Distrito: remitir al trámite oficial del Distrito o convertir el documento en una declaración del propio ciudadano. **[Pendiente jurídico]** El software no se cambió: la plantilla es contenido de la JAL.

**Citas inexactas en las plantillas [Verificado contra fuente].** Los arts. 11 y 12 del Decreto 2150 de 1995 regulan la **supresión de sellos** y la **firma mecánica** (esta, para firmas masivas y con acto administrativo general previo), no la "firma digital". La plantilla escribe "Ley 599 de 2002"; el Código Penal es la Ley 599 de 2000.

**Firma [Interpretación].** La firma digital exige un valor criptográfico bajo control exclusivo del firmante (Ley 527, arts. 2 c) y 28); la firma electrónica confiable exige que los datos de creación correspondan solo al firmante (Decreto 1074, art. 2.2.2.47.4). Una imagen escaneada que un auxiliar puede insertar a nombre de un edil no cumple esas condiciones por sí sola.

## 9. Riesgos jurídicos

| # | Riesgo | Probabilidad | Impacto | Responsable de tratarlo |
|---|---|---|---|---|
| RJ-1 | Expedir "certificados de residencia" sin competencia | Media-alta | Alto (ciudadanos, firmantes) | JAL y jurídica del Distrito |
| RJ-2 | Publicar o licenciar el código sin ser el único titular | Alta si se hace hoy | Alto | Autor |
| RJ-3 | Tratamiento de datos sin responsable, política, aviso ni contratos | Cierta (hoy) | Alto (sanciones de la SIC al responsable) | Distrito |
| RJ-4 | Repositorio público con datos de contacto de la sede, escudos, documentación interna y **respaldos cifrados de la base descargables por cualquier usuario de GitHub** | Cierta | Alto | Autor |
| RJ-5 | Coincidencias entre los marcos en que se hizo el trabajo (anexo no publicado) | Por determinar | Medio | Autor, con abogado |
| RJ-6 | Uso de símbolos institucionales sin autorización documentada | Media | Bajo-medio | JAL / Distrito |
| RJ-7 | Firma de un edil usada sin su intervención | Media | Medio | JAL |
| RJ-8 | Citas legales inexactas en documentos oficiales | Cierta | Medio | JAL |
| RJ-9 | Que el desarrollador sea considerado responsable de hecho del tratamiento mientras ninguna entidad lo asuma, y que conserve datos en cuentas personales al terminar el contrato | Media | Alto | Autor y Distrito |
| RJ-10 | Creer que la exclusión de garantías de MIT protege frente a todos: no obliga a terceros perjudicados (por ejemplo, ciudadanos) ni reemplaza las obligaciones del contrato | — | Medio | Autor |

## 10. Riesgos técnicos con implicaciones jurídicas

| # | Riesgo | Estado |
|---|---|---|
| RT-1 | Copias de datos de ciudadanos y de firmas escaneadas en el navegador sin fecha de borrado | Corregido en la PR técnica, **pendiente de fusión y despliegue** |
| RT-2 | Política en pantalla inexacta ("firma digital", decreto compilado, sin mencionar proveedores, base legal que da por hecha la función de la JAL) | Corregido en la PR técnica, **pendiente de fusión** (texto sujeto a aprobación del responsable) |
| RT-2b | Año del radicado calculado en UTC | Corregido en la PR técnica, **pendiente de fusión** |
| RT-2c | Respaldo completo de la base (cifrado) descargable desde los artefactos de GitHub Actions mientras el repositorio sea público | **Abierto, urgente** (decisión del autor) |
| RT-3 | Nadie usa verificación en dos pasos | Abierto (decisión de usuarios) |
| RT-4 | Cuentas de servicio personales | Abierto (decisión institucional) |
| RT-5 | Sin supresión definitiva por titular | Abierto; desarrollar después de la TRD |
| RT-6 | Exportaciones y descargas sin cifrar | Mitigado con procedimiento |
| RT-7 | Secreto TOTP sin cifrar | Abierto (bajo) |
| RT-8 | Dependencia sin licencia declarada (`buffers`) y una con licencia no abierta (`sentry` CLI, FSL) | Bajo; vigilado |

## 11. Recomendaciones

**Inmediatas (esta semana):**
0. Pasar el repositorio a privado (o sacar los respaldos de los artefactos públicos) y confirmar que la clave de cifrado de los respaldos es larga y aleatoria.
1. Pedir el contrato PS 2779 y la respuesta de la Pascual Bravo (A-1, A-2).
2. Pedir concepto al Distrito sobre la competencia para certificar residencia (C-1) y, mientras tanto, que la JAL revise con su asesor la plantilla y sus citas.
3. Decidir si el repositorio pasa a privado mientras se resuelve la titularidad (E-2).

**Corto plazo:**
4. Que el Distrito defina responsable y encargado, adopte la política y el aviso, y firme el contrato de transmisión (B-1 a B-4).
5. Trasladar las cuentas de servicio a la entidad.
6. Activar la verificación en dos pasos para administradores.

**Antes de replicar en otras JAL:**
7. Obtener las autorizaciones de licencia y publicar con `LICENSE` MIT.
8. Crear plantillas genéricas sin símbolos ni datos de la Comuna 12.
9. Definir con el archivo la TRD y el radicado.

## 12. Licencia recomendada y justificación

**Licencia: MIT** (identificador SPDX `MIT`), **condicionada** a las autorizaciones escritas de quienes resulten titulares.

| | |
|---|---|
| **Razones jurídicas** | Permite exactamente lo que se busca: que otras JAL usen, adapten y redistribuyan sin pedir permiso. Una sola obligación (conservar el aviso). Excluye garantías en la medida que permite la ley. Compatible con todas las dependencias |
| **Razones técnicas** | Texto corto y conocido; no exige publicar cambios, lo que facilita que JAL con pocos recursos contraten adaptaciones; no requiere un archivo NOTICE |
| **Ventajas** | Máxima sencillez y adopción; cero carga de cumplimiento para las JAL |
| **Desventajas** | No obliga a que las mejoras vuelvan al proyecto; no trae licencia expresa de patentes (riesgo bajo en este software) |
| **Riesgos** | Publicar sin ser el único titular; que alguien ofrezca el sistema cerrado y cobrado. Si al titular institucional le preocupa lo segundo, la alternativa es AGPL-3.0; si quiere patentes y avisos formales, Apache-2.0 |
| **Requisitos previos** | Ver `README-LEGAL.md`, sección 4 |
| **Condición para publicarla legalmente** | Autorización escrita de cada titular de derechos patrimoniales, con el alcance del objeto licenciado |

Comparación detallada con Apache 2.0 y paquete de entrega institucional en [`entrega-institucional/`](entrega-institucional/README.md). Punto nuevo: MIT no dice expresamente que la licencia sea perpetua y mundial; como la Ley 23 (art. 183) presume cinco años y Colombia cuando no se fija, la autorización escrita del titular debe fijar plazo y territorio.

## 13. Documentación preparada

**PR de documentos legales (carpeta `legal/`):** `README-LEGAL.md`, este informe, `LEGAL-COMPLIANCE-MATRIX.md`, `PREGUNTAS_Y_AUTORIZACIONES.md`, `PRIVACY-POLICY.md` (modelo), `DATA-PROCESSING.md`, `DATA-RETENTION.md`, `SECURITY-POLICY.md`, `TERMS-OF-USE.md`, `DISCLAIMER.md`, `THIRD-PARTY-NOTICES.md` con inventario CSV de 512 paquetes, `borradores/MODELO_AUTORIZACION_LICENCIA_ABIERTA.md` (el borrador del texto MIT se reemplazó por el `LICENSE` de la raíz el 21-11-2026). Se actualizó el aviso del `README.md` para remitir a esta carpeta sin cambiar los derechos declarados.

**No se creó** un archivo `LICENSE` en la raíz: GitHub lo mostraría como licencia vigente sin que exista autorización.

**PR técnica (separada):**
| Archivo | Cambio | Problema que resuelve |
|---|---|---|
| `frontend/src/db/index.js` | Nuevas funciones `purgeSyncedDocuments` y `clearUserCache`; `updateDocument` borra el registro con el id local cuando pasa al id del servidor | Datos de ciudadanos y firmas guardados sin fecha de borrado en el navegador, y duplicados |
| `frontend/src/stores/authStore.js` | Al cerrar sesión borra las copias sincronizadas y las firmas y el perfil guardados (si falla, igual cierra) | Equipos compartidos en la sede |
| `frontend/src/main.jsx` | Borra las copias sincronizadas al abrir la aplicación | Ídem, para quien no cierra sesión |
| `frontend/src/pages/HabeasDataPage.jsx` | Corrige el texto de la política que aceptan los usuarios internos | Inexactitudes, base legal que daba por hecha la función de la JAL y falta del compromiso de reserva |
| `backend/src/services/radicadoService.js` | El año del radicado se calcula en hora de Colombia | Documentos del 31 de diciembre en la noche con el año siguiente |
| Pruebas: `dbMinimizacion.test.js`, `HabeasDataPage.test.jsx`, `authStore.test.js`, `radicadoService.test.js` | 9 pruebas nuevas o ampliadas | Verificar lo anterior |

**Resultado de pruebas (20-11-2026):** frontend 19 archivos, **144 pruebas pasan**; radicado, **21 pruebas pasan**; lint sin errores; compilación del frontend correcta. En este entorno sin base de datos fallan 13 pruebas de integración del servidor, **las mismas que fallan sin los cambios** (necesitan PostgreSQL y LibreOffice); la integración continua de GitHub las corre completas. Los documentos pendientes y en conflicto se conservan, así que no se pierde trabajo sin conexión. Después de cerrar sesión, el modo sin conexión vuelve a necesitar un inicio de sesión con internet para descargar la firma.

## 14. Asuntos pendientes de autorización institucional

Ver la lista priorizada en [`PREGUNTAS_Y_AUTORIZACIONES.md`](PREGUNTAS_Y_AUTORIZACIONES.md). Los cinco que más pesan:
1. Pascual Bravo: titularidad de lo hecho en el contrato PS 2779.
2. Distrito: responsable del tratamiento.
3. Distrito: competencia de la JAL para certificar residencia.
4. Entidad que administró la actividad académica: efectos sobre los derechos (detalle en el anexo no publicado).
5. Archivo del Distrito: TRD y radicado.

## 15. Revisión jurídica independiente y lista de verificación previa a la entrega

**Revisión independiente.** Ver el anexo al final de este informe.

**Lista de verificación:**

| # | Ítem | Estado |
|---|---|---|
| 1 | Contrato PS 2779 leído y titularidad confirmada | ☐ |
| 2 | Autorizaciones escritas de los titulares | ☐ |
| 3 | `LICENSE` MIT en la raíz con año y titular | ☐ (borrador listo) |
| 4 | `THIRD-PARTY-NOTICES.md` actualizado | ☑ |
| 5 | Plantillas institucionales fuera de lo licenciado o reemplazadas | ☐ |
| 6 | Repositorio sin datos de contacto personales ni información interna (o privado) | ☐ |
| 7 | Responsable del tratamiento designado por escrito | ☐ |
| 8 | Política de tratamiento y aviso adoptados | ☐ (modelos listos) |
| 9 | Contrato de transmisión con el operador y proveedores | ☐ |
| 10 | Base inscrita en el RNBD | ☐ |
| 11 | Concepto sobre competencia para certificar residencia | ☐ |
| 12 | Citas legales de las plantillas revisadas | ☐ |
| 13 | TRD y criterio de radicado definidos | ☐ |
| 14 | Cuentas de servicio a nombre de la entidad | ☐ |
| 15 | Verificación en dos pasos para administradores | ☐ |
| 16 | Copias de ciudadanos y firmas fuera del navegador | ☐ (PR técnica lista, pendiente de fusión) |
| 17 | Política en pantalla corregida | ☐ (PR técnica lista, texto sujeto a aprobación) |
| 18 | Repositorio privado o respaldos fuera de artefactos públicos | ☐ **urgente** |
| 19 | Plan de salida de cuentas y datos al terminar el contrato | ☐ |
| 20 | Revisión de un abogado colombiano de esta carpeta | ☐ |

## 16. Fuentes oficiales consultadas

La lista completa, con URL y grado de lectura de cada fuente, está en [`LEGAL-COMPLIANCE-MATRIX.md`](LEGAL-COMPLIANCE-MATRIX.md), sección 2. Fecha de consulta de todas: **20-11-2026**. Las que no se pudieron leer están en la sección 3 de esa matriz.

---

## Anexo. Revisión jurídica independiente

Una revisión independiente, hecha sobre estos documentos, el código y el historial de Git, encontró 23 observaciones. Todas se incorporaron. Las principales:

| Hallazgo | Cómo se resolvió |
|---|---|
| Los documentos daban por "hecho" un cambio técnico que aún no está en `main` | Se marcó como "pendiente de fusión" en todos |
| El bloqueo de cuentas se describía mal (son 30 fallos por cuenta; 10 por IP) | Corregido en `SECURITY-POLICY.md` |
| El auxiliar puede consultar por cédula a cualquier persona ya atendida y pedir la firma de cualquier edil; el administrador puede borrar usuarios sin documentos | Agregado a `DATA-PROCESSING.md` y ajustado en los demás |
| Las firmas escaneadas quedaban guardadas en el navegador | Agregado al inventario y **corregido** en la PR técnica |
| La política en pantalla seguía afirmando que el tratamiento se basa en la función de la JAL | Corregido en la PR técnica |
| Se atribuía al reglamento interno de la Pascual Bravo y a la norma de la actividad académica un efecto de cesión que no tienen por sí solos | Reformulado: titularidad **indeterminada** hasta leer los documentos firmados |
| La competencia para certificar residencia se generalizaba desde una norma de alcance específico | Matizado; se marcó el análisis como incompleto y se propusieron alternativas |
| Decir que el desarrollador "no es responsable" excedía la evidencia | Se indicó que podría ser responsable de hecho mientras ninguna entidad asuma |
| Los respaldos cifrados de la base son descargables por cualquier usuario de GitHub mientras el repositorio sea público | Agregado como riesgo urgente |
| El año del radicado se calculaba en UTC | Corregido en la PR técnica |
| El repositorio público iba a exponer datos personales del autor (actividad académica, discrepancias) | Se movieron a un anexo que no se publica |
| Faltaban normas por revisar (Ley 1753 de 2015, art. 169; Ley 1755 de 2015; Ley 962 de 2005) | Agregadas como pendientes de verificación |
| La participación de la IA estaba subestimada (73 de 99 commits, no 49) | Corregido |

**Conclusión de la revisión.** La carpeta es un buen punto de partida, pero la titularidad es indeterminada: no se debe publicar ninguna licencia hasta leer el contrato PS 2779, el interadministrativo y los documentos firmados de la actividad académica. Mientras ninguna entidad asuma por escrito el papel de responsable del tratamiento, el desarrollador carga con el riesgo, por lo que urge trasladar las cuentas, cerrar el repositorio y formalizar los roles. La competencia de la JAL para certificar residencia es el principal riesgo para ciudadanos y firmantes y necesita concepto del Distrito.

**Deben validarlos un abogado colombiano antes de adoptarlos o firmarlos:** las secciones 6 a 8 de este informe; las filas 2, 7 y 13 a 18 de la matriz; `PRIVACY-POLICY.md` con sus anexos; los modelos de `borradores/`; las secciones 7 y 8 de `TERMS-OF-USE.md`; la sección 4 de `DISCLAIMER.md`; y la plantilla "Certificado de Residencia".
