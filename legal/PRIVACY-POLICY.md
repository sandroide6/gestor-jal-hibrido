# Política de tratamiento de datos personales — Gestor Documental JAL

> **MODELO PARA ADOPTAR. NO ESTÁ VIGENTE.**
> Esta política solo tendrá efecto cuando la adopte, por escrito, quien sea el **responsable del tratamiento** y complete los campos marcados con `[POR COMPLETAR]`. El desarrollador del software **no** es el responsable del tratamiento y no puede adoptarla en nombre de la JAL ni del Distrito.
> Base: Ley 1581 de 2012 y Decreto 1074 de 2015, Libro 2, Parte 2, Título 2, Capítulo 25 (que compila el Decreto 1377 de 2013), en particular el artículo 2.2.2.25.3.1 (contenido mínimo de la política). Fuentes y fecha de consulta en [`LEGAL-COMPLIANCE-MATRIX.md`](LEGAL-COMPLIANCE-MATRIX.md).
> Modelo preparado el 20-11-2026 a partir del funcionamiento real del sistema, versión 2.1.0. Debe revisarlo un abogado antes de adoptarlo.

---

## 1. Responsable del tratamiento

| Campo | Dato |
|---|---|
| Nombre | `[POR COMPLETAR: entidad que decide sobre los datos. Ver nota]` |
| NIT | `[POR COMPLETAR]` |
| Dirección | `[POR COMPLETAR]` |
| Correo para asuntos de datos personales | `[POR COMPLETAR]` |
| Teléfono | `[POR COMPLETAR]` |
| Área que atiende consultas y reclamos | `[POR COMPLETAR]` |

**Nota para quien la adopte.** La Constitución (art. 318) crea las JAL, pero en la revisión no se encontró una norma que les dé personería jurídica propia. Si la JAL no tiene personería, el responsable probablemente sea el **Distrito de Medellín** (por medio de la dependencia que corresponda), con la JAL como la oficina que atiende a los ciudadanos. **Esto debe confirmarlo el área jurídica del Distrito**; no se decidió en este documento.

## 2. A quién se aplica

A los datos personales que se registran en el Gestor Documental JAL de la `[POR COMPLETAR: nombre de la JAL]`:

- de las **personas que solicitan un documento** a la JAL (ciudadanos);
- de los **usuarios internos** del sistema (personal de apoyo, ediles y administradores);
- de las **personas o entidades destinatarias** de citaciones y comunicados.

## 3. Datos que se tratan

| Titulares | Datos | Dónde se guardan |
|---|---|---|
| Ciudadanos | Nombre, tipo y número de identificación, lugar de expedición, dirección, tiempo de residencia, teléfono, correo y los demás campos que pida cada plantilla | Base de datos del sistema; archivos Word y PDF de cada documento; copias de seguridad |
| Usuarios internos | Nombre, correo, cargo, imagen escaneada de la firma, contraseña (guardada de forma no reversible), registro de acciones con fecha y dirección IP | Base de datos del sistema |
| Destinatarios de citaciones y comunicados | Nombre, cargo, entidad y dirección | Base de datos y documentos |

El sistema **no** está diseñado para datos sensibles (salud, origen étnico, condición de víctima, orientación política o religiosa, datos biométricos) ni para datos de niños, niñas y adolescentes. Si una plantilla los llegara a pedir, se aplicarán las reglas especiales de los artículos 5, 6 y 7 de la Ley 1581 de 2012, y el responsable deberá revisar antes esa plantilla.

## 4. Finalidades

Los datos se usan **solo** para:

1. Elaborar el documento que el ciudadano solicita y entregárselo.
2. Asignar el número de radicado y llevar el registro de los documentos emitidos.
3. Verificar después la autenticidad de un documento emitido (número de radicado y huella SHA-256 del archivo).
4. Conservar los documentos según las reglas de archivo aplicables.
5. Controlar quién accede al sistema y qué hace (seguridad y auditoría).
6. Elaborar estadísticas internas **sin** identificar a las personas.

No se usan para publicidad, perfiles comerciales ni se venden.

## 5. Tratamiento

Los datos se recogen, guardan, consultan, usan para generar documentos, respaldan y, cuando corresponda, se suprimen. El tratamiento se hace con medios electrónicos en servicios de alojamiento en la nube que actúan **por cuenta del responsable** (encargados):

| Proveedor | Para qué | Ubicación informada |
|---|---|---|
| Supabase | Base de datos y almacenamiento temporal de archivos | Estados Unidos `[confirmar región]` |
| Render | Servidor de la aplicación | Estados Unidos `[confirmar región]` |
| Cloudflare | Publicación de la aplicación web | Red global |
| Google (Drive) | Copia de los documentos, si está activada | `[confirmar]` |
| GitHub | Copias de seguridad cifradas de la base (30 días) | Estados Unidos `[confirmar]` |
| Sentry | Registro de errores sin datos personales, si está activado | `[confirmar]` |

Entregar datos a estos proveedores para que los alojen es una **transmisión** (Decreto 1074 de 2015, art. 2.2.2.25.5.1). El **contrato de transmisión** entre el responsable y el encargado (art. 2.2.2.25.5.2) permite hacerla sin pedir autorización adicional al titular y fija las obligaciones del encargado. `[POR COMPLETAR: referencia a los contratos o términos aceptados]`.

## 6. Autorización

- **Ciudadanos.** `[POR DEFINIR por el responsable con su área jurídica]`. Dos caminos posibles:
  - **a)** Si la expedición del documento es una **función legal** de la entidad, el artículo 10, literal a) de la Ley 1581 permite tratar los datos sin autorización, **siempre que se cumplan todos los demás deberes de la ley** (informar, asegurar, atender derechos). Para usar esta vía, el responsable debe identificar la norma que le da esa función. **Advertencia:** en la revisión no se encontró una norma que asigne a las JAL la expedición de certificados de residencia (ver [`INFORME_ANALISIS_JURIDICO.md`](INFORME_ANALISIS_JURIDICO.md), sección 8); si no la hay, esta vía no sirve para ese documento.
  - **b)** Si no hay esa función legal, o para datos que no son necesarios para el trámite (por ejemplo, el correo o el teléfono), se pide **autorización previa, expresa e informada** (arts. 9 y 12 de la Ley 1581; arts. 2.2.2.25.2.2 y 2.2.2.25.2.4 del Decreto 1074), por escrito en la sede o con otro medio que permita probarla después.
- **Usuarios internos.** Aceptan esta política la primera vez que entran al sistema; la fecha queda registrada. Como la aceptación es condición para usar el sistema de trabajo, el tratamiento de sus datos se apoya mejor en la relación con la entidad que en un consentimiento libre: el responsable debe valorarlo con su abogado.

## 7. Derechos de los titulares

Toda persona cuyos datos estén en el sistema puede:

1. Conocer, actualizar y corregir sus datos.
2. Pedir prueba de la autorización, cuando se haya requerido.
3. Saber cómo se han usado sus datos.
4. Presentar quejas ante la Superintendencia de Industria y Comercio.
5. Pedir que se borren sus datos o revocar la autorización, cuando no exista un deber legal o contractual de conservarlos.
6. Acceder gratis a sus datos.

## 8. Cómo ejercer los derechos

| Trámite | Plazo de respuesta (Ley 1581) |
|---|---|
| **Consulta** (saber qué datos hay y cómo se usan) | 10 días hábiles, prorrogables 5 días hábiles más avisando el motivo (art. 14) |
| **Reclamo** (corregir, actualizar, suprimir o denunciar un incumplimiento) | 15 días hábiles, prorrogables 8 días hábiles más avisando el motivo (art. 15) |

Se presentan por escrito a `[POR COMPLETAR: correo y dirección]`, indicando nombre, identificación, qué se pide y un medio para responder. Si el reclamo está incompleto, se pedirá completarlo en 5 días; si pasan dos meses sin hacerlo, se entiende desistido.

**Límite del sistema:** hoy el sistema permite consultar los documentos de una persona, pero no corregir un documento ya emitido ni borrar por completo los datos de una persona desde la pantalla. Esas solicitudes se atienden con un procedimiento del administrador. Ver [`DATA-RETENTION.md`](DATA-RETENTION.md).

## 9. Seguridad

El sistema usa control de acceso por usuario y rol, contraseñas no reversibles, conexiones cifradas, registro de auditoría y copias de seguridad cifradas. Las medidas y los procedimientos están en [`SECURITY-POLICY.md`](SECURITY-POLICY.md). Los incidentes que afecten datos personales se reportan a la Superintendencia de Industria y Comercio dentro de los 15 días hábiles siguientes a su detección, por el Registro Nacional de Bases de Datos (Circular Externa 003 de 2018 de la SIC).

## 10. Conservación

Los datos se conservan mientras sean necesarios para las finalidades y durante el tiempo que exijan las reglas de archivo aplicables. Ver [`DATA-RETENTION.md`](DATA-RETENTION.md).

## 11. Registro Nacional de Bases de Datos

Si el responsable está obligado (las personas jurídicas de naturaleza pública lo están, según el art. 2.2.2.26.1.2 del Decreto 1074 de 2015, modificado por el Decreto 090 de 2018), debe inscribir esta base de datos en el RNBD de la SIC dentro de los dos meses siguientes a su creación. `[POR COMPLETAR: fecha y número de inscripción]`.

## 12. Vigencia y cambios

Rige desde `[POR COMPLETAR: fecha de adopción]`. Los cambios sustanciales se informarán a los titulares por `[POR COMPLETAR]` antes de aplicarse.

---

## Anexo A. Aviso de privacidad corto (para la sede o el formulario)

> **MODELO — sin validez hasta que el responsable lo adopte.**
>
> `[NOMBRE DEL RESPONSABLE]` tratará los datos que usted entrega (nombre, identificación, dirección, datos de contacto y los demás que requiera el documento) para elaborar el documento que solicita, registrarlo y permitir verificar su autenticidad. Sus datos se guardan en servicios tecnológicos contratados, algunos ubicados fuera de Colombia. Usted puede conocer, actualizar, corregir y pedir la supresión de sus datos escribiendo a `[CORREO]` o en `[DIRECCIÓN]`. La política completa está en `[LUGAR O ENLACE]`.

## Anexo B. Autorización del titular (solo si el responsable decide que se requiere)

> **MODELO.** Autorizo a `[NOMBRE DEL RESPONSABLE]` para tratar mis datos personales con las finalidades indicadas en el aviso de privacidad. Me informaron que responder preguntas sobre datos sensibles o de menores es facultativo y que puedo ejercer mis derechos en `[CANAL]`.
> Nombre: ________ Identificación: ________ Fecha: ________ Firma: ________
