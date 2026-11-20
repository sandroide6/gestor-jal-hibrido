# 05. Tratamiento de datos personales en la entrega

**Cubre:** tratamiento de datos personales (7).

> **La licencia del código no autoriza a tratar datos personales.** Son regímenes distintos: la licencia da permisos sobre el software (derecho de autor); el tratamiento de datos lo regula la Ley 1581 de 2012 y exige un **responsable** que decida para qué se usan los datos y responda por ellos. Instalar el sistema con una licencia válida no convierte a nadie en responsable autorizado ni reemplaza la autorización de los ciudadanos cuando se necesite.

## 1. Tres instrumentos que no se deben confundir

| Instrumento | Entre quiénes | Para qué | Dónde está |
|---|---|---|---|
| Licencia del código (MIT) | Titular de derechos de autor → cualquier persona | Usar, modificar y replicar el software | Documento 01 (borrador) |
| **Autorización de tratamiento** | Ciudadano (titular de los datos) → responsable | Que el responsable recoja y use sus datos, si la ley la exige (Ley 1581, art. 9; excepciones del art. 10) | Anexo B de [`../PRIVACY-POLICY.md`](../PRIVACY-POLICY.md) (modelo) |
| **Contrato de transmisión** | Responsable → encargado (quien opera el sistema) | Fijar qué puede hacer el encargado con los datos (Decreto 1074 de 2015, art. 2.2.2.25.5.2) | [`../DATA-PROCESSING.md`](../DATA-PROCESSING.md) |

## 2. Lo que debe existir antes de usar el sistema con datos reales

| # | Requisito | Quién | Estado |
|---|---|---|---|
| 1 | Designar por escrito al **responsable del tratamiento** | Distrito u otra entidad (B-1) | **Pendiente** |
| 2 | Definir si la JAL recoge los datos en ejercicio de una función legal o si necesita autorización, y cómo se guarda la prueba | Responsable (B-2) | **Pendiente** |
| 3 | Adoptar la política y publicar el aviso de privacidad | Responsable (B-3) | Modelo listo |
| 4 | Firmar el contrato de transmisión con quien opere el sistema | Responsable y encargado (B-4) | **Pendiente** |
| 5 | Inscribir la base en el Registro Nacional de Bases de Datos, si aplica | Responsable (B-5) | **Pendiente** |
| 6 | Revisar los proveedores fuera de Colombia (Supabase, Render, Cloudflare, Google) | Responsable | Descrito en `DATA-PROCESSING.md` |

Mientras ninguna entidad asuma por escrito el papel de responsable, quien decide cómo funciona la instalación (hoy, el desarrollador) podría ser considerado responsable de hecho **[Interpretación]**. Por eso este punto es prioritario.

## 3. En la entrega y en la replicación

- La entrega del software **no incluye** la entrega de la base de datos con datos reales, salvo que el responsable lo decida y quede en el acta. Los datos se transfieren solo entre responsable y encargado, con contrato.
- Cada JAL nueva arranca con una base vacía y su propio responsable designado. **Nunca** se copian datos de la Comuna 12.
- Las copias personales del desarrollador se borran al terminar y se deja constancia (documento 04, sección 3).
