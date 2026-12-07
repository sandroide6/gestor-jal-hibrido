# Propuesta de autorización de distribución del Gestor JAL

**BORRADOR — sujeto a revisión jurídica.** No es una autorización vigente. No está firmada. No adopta licencia. Los campos `____` se llenan en el original firmado, no en el repositorio.

**De dónde sale:** actualiza el "Modelo 1" de `borradores/MODELO_AUTORIZACION_LICENCIA_ABIERTA.md` y el documento `entrega-institucional/01_AUTORIZACION_DE_USO_Y_LICENCIA.md` del paquete jurídico del 20-11-2026 (fuera del repositorio).

**Qué cambia frente al borrador anterior (30-11-2026):**

| Cambio | Por qué |
|---|---|
| La licencia queda como **campo a elegir** (MIT o Apache-2.0; AGPL-3.0 como opción) | El borrador anterior fijaba MIT. La decisión es del titular ([Informe de PI §8](INFORME_PROPIEDAD_INTELECTUAL.md#8-propuesta-de-licencia-recomendación-razonada-no-adopción)) |
| Se agregan **cuatro variantes** según el escenario de titularidad (E1 a E5) | La titularidad sigue indeterminada |
| Se separan expresamente la **entrega**, las **cuentas** y los **derechos** | Las cuentas ya se decidieron a nombre de la JAL; eso no cede derechos |
| Se agrega la licencia de uso **mínima** a favor de la JAL (variante D) | Para que la entrega no dependa de resolver la licencia abierta |
| Se cita la norma de plazo y territorio con el texto vigente (Ley 1450 de 2011, art. 30) | Verificado en línea el 30-11-2026 |
| Se agregan las elecciones de licencia de dependencias con doble licencia | `docxtemplater-image-module-free`, `pizzip`, `jszip` |

---

## 1. Antes de firmar

| Paso | Quién | Estado |
|---|---|---|
| Respuesta escrita a la [consulta de titularidad](CONSULTA_JURIDICA_TITULARIDAD_Y_LICENCIA.md) | Pascual Bravo y Distrito | PENDIENTE INSTITUCIONAL |
| Respuesta de la entidad de la actividad académica | Esa entidad | PENDIENTE INSTITUCIONAL (Anexo privado de titularidad, fuera del repositorio) |
| Confirmar que no hay otros contribuidores o firmar sus declaraciones (modelo en la sección 5) | Autor | PENDIENTE INSTITUCIONAL |
| Definir quién firma por cada entidad y si hace falta acto administrativo | Oficina jurídica de cada entidad | REQUIERE VALIDACIÓN JURÍDICA |
| Plantillas genéricas sin escudos ni datos de la Comuna 12 en el código que se distribuye (M-11) | Técnico | PENDIENTE TÉCNICO |
| Aviso de terceros actualizado | Técnico | PENDIENTE TÉCNICO |

## 2. Cómo elegir la variante

| Si la jurídica concluye que... | Escenario | Variante | Firma |
|---|---|---|---|
| Todo el software es del autor | E1 | **A** | El autor |
| Todo lo relevante es de una entidad | E2 o E3 | **B** | La entidad; el autor firma solo como reconocimiento de autoría |
| Los derechos están repartidos o no se pueden separar | E4, vía E5 | **C** | Todos los posibles titulares en el mismo documento (la vía más segura) |
| Aún no hay decisión sobre licencia abierta, pero hay que entregar | Cualquiera | **D** | Quien sea titular, o todos los posibles titulares |

---

## 3. Texto propuesto (variantes A, B y C)

> **AUTORIZACIÓN DE DISTRIBUCIÓN Y LICENCIA DEL SOFTWARE "GESTOR JAL"**
>
> **1. Quién autoriza.**
>
> *Variante A.* ______________________________ (nombre del autor), identificado como consta en el original firmado, en calidad de autor y titular de los derechos patrimoniales.
>
> *Variante B.* ______________________________ (entidad), NIT ____________, representada por ______________________________ (nombre y cargo), facultado por ______________________________ (acto o norma), en calidad de titular de los derechos patrimoniales según ______________________________ (cláusula, contrato o norma).
>
> *Variante C.* Las personas y entidades firmantes, **cada una por la parte de los derechos que le corresponda**. Esta autorización no implica que ninguna reconozca titularidad a otra sobre parte alguna.
>
> **2. Objeto.** El código fuente y la documentación técnica del software "Gestor JAL", versión ________, tal como constan en el repositorio ______________________________, commit ______________________________ (huella completa). En adelante, "el Software".
>
> **3. Licencia que se autoriza.** Se autoriza publicar y distribuir el Software bajo la licencia (marcar una):
> ☐ MIT  ☐ Apache-2.0  ☐ AGPL-3.0  ☐ Otra: ____________
> cuyo texto oficial en inglés se adjunta como anexo 1.
>
> En consecuencia, cualquier persona, incluidas la Junta Administradora Local de la Comuna 12 – La América, otras juntas administradoras locales, el Distrito de Medellín y otras entidades públicas o privadas, puede, con las condiciones de la licencia elegida:
> a) instalarlo y usarlo en sus propios servidores o servicios de alojamiento;
> b) mantenerlo, corregirlo, modificarlo y adaptarlo, directamente o por medio de terceros contratados;
> c) replicarlo en otras juntas administradoras locales o entidades, y distribuir copias originales o modificadas;
> d) sublicenciarlo cuando la licencia elegida lo permita.
>
> **4. Plazo y territorio.** La autorización se otorga **por todo el término de protección** de los derechos patrimoniales y **para todos los países**, de forma **gratuita y no exclusiva**, e **irrevocable** respecto de las copias ya distribuidas. *(Se escribe expresamente porque la Ley 23 de 1982, art. 183, modificado por la Ley 1450 de 2011, art. 30, limita a cinco años y al país la transferencia que no fija tiempo ni territorio.)*
>
> **5. Exclusiones.** Esta autorización **no** comprende:
> a) escudos, logotipos, marcas, símbolos y nombres de entidades públicas, incluidos los del Distrito de Medellín, el Departamento de Antioquia y la Nación;
> b) la gráfica de los Objetivos de Desarrollo Sostenible u otros contenidos de terceros;
> c) los textos, lemas, datos de contacto y diseño de las plantillas propias de la JAL Comuna 12;
> d) datos personales de cualquier persona;
> e) documentos generados con el Software;
> f) el nombre "Gestor JAL" como marca.
>
> Los componentes de terceros se rigen por sus propias licencias (anexo 2). Para los que tienen doble licencia (`docxtemplater-image-module-free`, `pizzip`, `jszip`: "MIT o GPL-3.0"), se deja constancia de que el Software los usa **bajo MIT**.
>
> **6. Lo que esta autorización no es.**
> a) **No es una cesión.** Quien autoriza sigue siendo titular.
> b) **No es la entrega del aplicativo.** La entrega consta en el acta de entrega.
> c) **No transfiere cuentas ni infraestructura.** Las cuentas de servicio de la JAL Comuna 12 quedan a su nombre según el documento de traspaso de cuentas. Cada otra JAL abre y administra las suyas.
> d) **No es una autorización de tratamiento de datos personales.** Cada entidad que use el Software responde por los datos que trate.
> e) **No crea obligaciones de soporte ni de mantenimiento** a cargo de quien autoriza, salvo contrato aparte.
> f) **No modifica** el contrato PS 2779 ni ningún otro contrato.
>
> **7. Autoría.** Se reconoce como autor a ______________________________, quien conserva sus derechos morales (Decisión Andina 351 de 1993, art. 11). El aviso de copyright será: "Copyright (c) ________ (año o años) ______________________________ (titular o titulares)". Toda copia conservará ese aviso y el archivo `NOTICE`, si existe.
>
> **8. Garantías.** El Software se entrega sin garantías, en los términos de la licencia elegida, sin perjuicio de lo que disponga la ley colombiana sobre dolo y culpa grave.
>
> **9. Registro.** El titular ☐ sí ☐ no solicitará la inscripción de esta autorización ante la Dirección Nacional de Derecho de Autor.
>
> Anexo 1: texto de la licencia elegida. Anexo 2: inventario de componentes de terceros. Anexo 3: identificación de la versión (etiqueta y huella).
>
> Lugar y fecha: ______________________________
>
> | Firma | Nombre | Calidad | Documento de facultad |
> |---|---|---|---|
> | ____________ | ____________ | ____________ | ____________ |
> | ____________ | ____________ | ____________ | ____________ |
> | ____________ | ____________ | ____________ | ____________ |

---

## 4. Variante D. Licencia de uso institucional mínima (sin licencia abierta)

*Para entregar sin esperar la decisión sobre licencia abierta. Se basa en el "Modelo 2" del paquete previo.*

> **LICENCIA DE USO NO EXCLUSIVA DEL SOFTWARE "GESTOR JAL"**
>
> ______________________________ (titular o titulares, como en la cláusula 1 anterior) concede(n) a ______________________________ (entidad: JAL Comuna 12 o Distrito de Medellín) una licencia **no exclusiva y gratuita**, por un plazo de ________ (si no se fija, la ley presume cinco años) y para el territorio de ________ (si no se fija, Colombia), para:
> a) usar el Software en la Junta Administradora Local de la Comuna 12 – La América;
> b) recibir y conservar el código fuente;
> c) corregirlo, adaptarlo y mantenerlo;
> d) contratar su mantenimiento con terceros;
> e) ☐ sí ☐ no instalarlo en otras juntas administradoras locales de ______________________________.
>
> No incluye: vender el Software; sublicenciarlo fuera del ámbito indicado; ______________________________.
>
> Se aplican las cláusulas 5 (exclusiones), 6 (lo que no es), 7 (autoría) y 8 (garantías) de la autorización de distribución.
>
> Lugar y fecha: ______________________________
> Firmas: ______________________________

## 5. Declaración de contribuidor (si aplica)

> Yo, ______________________________, declaro que aporté ______________________________ (descripción) al software "Gestor JAL" y ☐ autorizo que se licencie bajo ________ ☐ cedo a ______________________________ mis derechos patrimoniales sobre ese aporte. Conservo mis derechos morales.
>
> Lugar y fecha: ____________ · Firma: ____________

---

## 6. Puntos que debe revisar el abogado

1. Si la regla de plazo y territorio del art. 183 aplica a una licencia abierta y si la cláusula 4 basta.
2. Si una entidad pública puede otorgar una licencia gratuita e irrevocable sobre un bien suyo, con qué acto y quién firma.
3. Si el art. 169 de la Ley 1955 de 2019 aplica y exige una reserva de licencia a favor del Estado.
4. Si la cláusula 3 c) (replicación) requiere algún trámite del Distrito.
5. Si la autorización debe inscribirse en el Registro Nacional del Derecho de Autor para oponibilidad (Ley 23, art. 183).
6. El efecto de la actividad académica previa y de una eventual cláusula de confidencialidad (Anexo privado de titularidad, fuera del repositorio).
7. Si, con licencia AGPL-3.0, cada JAL debe mostrar en la aplicación un enlace al código fuente, y quién lo mantiene.
