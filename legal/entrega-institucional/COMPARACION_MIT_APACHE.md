# MIT o Apache 2.0: comparación y recomendación

**Gestor Documental JAL · 20-11-2026 · para validación de un abogado**

> **Conclusión corta.** Se recomienda **MIT**, acompañada de una autorización escrita del titular que diga expresamente el **plazo** y el **territorio** y que **excluya** escudos, plantillas institucionales y datos. Apache 2.0 sería la alternativa si el titular quiere una cláusula expresa sobre marcas y nombres dentro de la propia licencia. **Ninguna de las dos se puede aplicar todavía**: primero hay que aclarar quién es el titular de los derechos patrimoniales (sección 1).

## 1. Verificaciones previas que pidió el autor

| Verificación | Resultado | Estado |
|---|---|---|
| **Titularidad del software** | Santiago Echeverri es el autor declarado. Los derechos patrimoniales pueden estar repartidos: lo anterior a agosto de 2026 sería del autor; lo hecho en el contrato PS 2779 puede ser de la I.U. Pascual Bravo o del Distrito; la actividad académica tiene efectos por confirmar (ver [`../INFORME_ANALISIS_JURIDICO.md`](../INFORME_ANALISIS_JURIDICO.md), §6) | **Pendiente de validación jurídica.** No está demostrado que el autor pueda otorgar solo la licencia sobre todo el software |
| **Obligaciones institucionales** | Si el titular resulta ser una entidad pública, la licencia la firma quien tenga facultad (rector, representante legal u ordenador del gasto) y puede requerir un acto administrativo previo. No se encontró una norma del Distrito que lo regule. El art. 169 de la Ley 1753 de 2015 (proyectos TIC con recursos públicos) podría cambiar el análisis | **Pendiente de autorización institucional** y **pendiente de verificación** |
| **Dependencias** | 512 paquetes de producción revisados. 386 MIT, 58 ISC, 15 Apache-2.0, 12 BSD-3, otros permisivos. Ninguna impide licenciar el código propio bajo MIT **ni** bajo Apache 2.0. Excepciones ya registradas: `sentry` (FSL, no es Open Source, uso permitido) y 3 paquetes sin licencia declarada (ver [`../THIRD-PARTY-NOTICES.md`](../THIRD-PARTY-NOTICES.md)) | **Cumplimiento verificado** para ambas licencias, con las excepciones anotadas |
| **Derechos de terceros** | Escudos de Colombia, Antioquia y Medellín, gráfica de los ODS, textos y datos de contacto de las plantillas de la JAL Comuna 12, fuentes tipográficas (OFL) y LibreOffice (MPL-2.0, se instala aparte) | **Riesgo**: ninguno de ellos queda cubierto por la licencia del código. Deben excluirse expresamente y, para replicar, reemplazarse por plantillas genéricas |

## 2. Comparación para el caso concreto

Lo que el autor quiere permitir: que la JAL Comuna 12 instale, use, mantenga, modifique y adapte el sistema, y que otras JAL lo repliquen.

| Criterio | MIT | Apache 2.0 |
|---|---|---|
| Usar, instalar, copiar | Sí | Sí |
| Modificar y adaptar | Sí | Sí |
| Replicar en otras JAL y redistribuir | Sí | Sí |
| Contratar a un tercero (incluso privado) para mantenerlo o adaptarlo | Sí | Sí |
| Obligaciones de quien lo reutiliza | Conservar el aviso de copyright y el texto de la licencia | Entregar la licencia; **marcar los archivos modificados** con un aviso visible; conservar los avisos; reproducir el archivo `NOTICE` si existe (sección 4) |
| Plazo y territorio | El texto dice "sin restricción", pero **no** dice "perpetua" ni "mundial" | Dice expresamente **"perpetua, mundial, no exclusiva, gratuita e irrevocable"** (sección 2) |
| Marcas, nombres y escudos | No los menciona | **Excluye expresamente** el uso de nombres comerciales y marcas del licenciante (sección 6) |
| Patentes | No las menciona | Licencia expresa de patentes y terminación si el licenciatario demanda por patentes (sección 3) |
| Aportes de terceros al proyecto | No los regula | Los aportes enviados se entienden bajo Apache 2.0 salvo aviso en contrario (sección 5) |
| Exclusión de garantías y de responsabilidad | Sí | Sí (secciones 7 y 8) |
| Compatibilidad con GPL-2.0 | Compatible | **No** compatible según la FSF (sí con GPL-3.0) |
| Extensión y facilidad de lectura | Unas 170 palabras | Unas 1 600 palabras |
| Traducción oficial al español | No existe | No existe |

Fuentes: texto de la licencia MIT (https://spdx.org/licenses/MIT.html) y de Apache 2.0 (https://www.apache.org/licenses/LICENSE-2.0), consultadas el 20-11-2026; compatibilidad: https://www.apache.org/licenses/GPL-compatibility.html.

## 3. Puntos que pesan en Colombia

1. **Plazo y territorio (Ley 23 de 1982, art. 183, modificado por la Ley 1450 de 2011, art. 30).** Los actos que transfieren o limitan derechos patrimoniales deben constar por escrito y, si no fijan plazo ni territorio, se entienden por cinco años y para Colombia. Si esa regla se aplica a una licencia abierta es discutible **[Pendiente de validación jurídica]**. Apache 2.0 lo resuelve dentro de su propio texto. Con MIT se resuelve igual de bien si la **autorización escrita del titular** (documento [`01_AUTORIZACION_DE_USO_Y_LICENCIA.md`](01_AUTORIZACION_DE_USO_Y_LICENCIA.md)) dice "por todo el término de protección de los derechos y para todos los países". Así quedó redactada.
2. **Patentes.** La Decisión Andina 486 de 2000, art. 15, literal e), dice que los programas de ordenador "como tales" no se consideran invenciones **[Pendiente de verificación en fuente oficial: comunidadandina.org no se pudo leer desde el entorno de trabajo]**. Por eso la licencia de patentes de Apache aporta poco en este caso **[Interpretación]**.
3. **Marcas y escudos.** La cláusula de marcas de Apache ayuda, pero no basta: los escudos y la gráfica de los ODS no son del licenciante. En los dos casos hay que excluirlos por escrito y retirarlos de lo que se replique.
4. **Carga para las JAL.** Una JAL que adapta el sistema con un auxiliar o un contratista cumple MIT con solo dejar el archivo `LICENSE`. Con Apache, además, debe marcar cada archivo que modifique, lo que en la práctica se olvida y genera incumplimientos involuntarios **[Interpretación]**.

## 4. Recomendación

**MIT**, porque permite todo lo que se busca con una sola obligación fácil de cumplir y es compatible con todas las dependencias. Se compensa lo que MIT no dice con tres medidas que ya están en este paquete:

- La **autorización escrita** del titular fija plazo, territorio, objeto y exclusiones.
- El aviso de atribución propuesto ([`03_DERECHOS_DE_AUTOR_Y_ATRIBUCION.md`](03_DERECHOS_DE_AUTOR_Y_ATRIBUCION.md), sección 4) deja claro qué no se licencia (escudos, plantillas, datos, nombres).
- El acta de entrega ([`07_ACTA_DE_ENTREGA_Y_ACEPTACION.md`](07_ACTA_DE_ENTREGA_Y_ACEPTACION.md)) separa la entrega del software de la licencia y de la cesión de derechos.

**Cuándo elegir Apache 2.0 en su lugar:** si el titular institucional lo exige, si quiere que la exclusión de marcas y el plazo perpetuo queden dentro de la licencia misma, o si el proyecto empieza a recibir aportes de muchas personas externas.

**Condición para aplicar cualquiera de las dos:** autorización escrita de **cada** titular de derechos patrimoniales. Mientras no exista, el código sigue con "todos los derechos reservados".
