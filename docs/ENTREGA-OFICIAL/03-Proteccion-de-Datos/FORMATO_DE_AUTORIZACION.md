# Formato de autorización y análisis de cuándo se requiere

> **BORRADOR — sujeto a aprobación de ______________________________** (responsable del tratamiento, con su área jurídica).
> Versión 1.0 · 30-11-2026 · No es un concepto jurídico.

## 1. Regla general y excepciones

- **Regla:** tratar datos personales requiere autorización previa e informada del titular (Ley 1581 de 2012, art. 9). El responsable debe tener procedimientos para pedirla a más tardar al recoger los datos (Decreto 1074 de 2015, art. 2.2.2.25.2.2).
- **Excepciones (art. 10 de la Ley 1581).** No se necesita autorización cuando se trata de:
  - a) información pedida por una entidad pública o administrativa **en ejercicio de sus funciones legales** o por orden judicial;
  - b) datos de naturaleza pública;
  - c) urgencia médica o sanitaria;
  - d) tratamiento autorizado por la ley con fines históricos, estadísticos o científicos;
  - e) datos del Registro Civil de las personas.
- Aunque aplique una excepción, se deben cumplir los **demás deberes** de la ley: informar, seguridad, atención de derechos.

Fuente: Ley 1581 de 2012, texto leído en https://normograma.dian.gov.co/dian/compilacion/docs/ley_1581_2012.htm (30-11-2026).

## 2. Análisis por tipo de documento del aplicativo

La excepción a) solo sirve si existe una **norma que dé a la entidad la función** de expedir ese documento. Sin esa norma, se debe pedir autorización.

| Tipo de documento (plantilla) | Datos que pide | ¿Función legal identificada? | Conclusión provisional | Estado |
|---|---|---|---|---|
| Certificado de Residencia | Nombre, tipo y número de identificación, lugar de expedición, dirección, tiempo de residencia; teléfono y correo opcionales | **No se encontró** norma que asigne a las JAL certificar residencia. En Medellín es un trámite del Distrito (informe jurídico del 20-11-2026, fila 16 de `LEGAL-COMPLIANCE-MATRIX.md`) | No usar la excepción a). Pedir autorización, o resolver antes si la JAL puede expedirlo | REQUIERE VALIDACIÓN JURÍDICA |
| Certificado de Liderazgo | Nombre, identificación, dirección, tiempo de liderazgo | No identificada | Pedir autorización mientras no se identifique | REQUIERE VALIDACIÓN JURÍDICA |
| Carta Labor Social | Nombre, identificación, lugar de expedición, **celular y correo obligatorios**, institución, programa, horas, fechas, periodo | No identificada | Pedir autorización. Revisar si celular y correo son necesarios (principio de finalidad) | REQUIERE VALIDACIÓN JURÍDICA |
| Citación a Sesión | Nombre y cargo del citado, entidad, dirección de la entidad | Posible: funciones de control político de la JAL (Constitución art. 318; Ley 136 de 1994). No se verificó el artículo exacto hoy | Probablemente no requiere autorización si el citado es un servidor público en su cargo. Igual se informa | REQUIERE VALIDACIÓN JURÍDICA |
| Comunicado Oficial | Destinatario, asunto, contenido libre | Depende del contenido | Revisar caso a caso; el contenido libre puede incluir datos de terceros | REQUIERE VALIDACIÓN JURÍDICA |
| Tipos nuevos que cree la JAL | Los que defina la plantilla | — | Revisión previa del responsable antes de activarlos | PENDIENTE INSTITUCIONAL |

**Datos de naturaleza pública (excepción b).** El nombre y el número de cédula no son, por sí solos, datos públicos para este fin. Dirección, teléfono y correo son datos privados o semiprivados. No se recomienda apoyarse en la excepción b).

**Menores de edad.** Las plantillas aceptan "Tarjeta de identidad". Si el titular es menor, la autorización la da su representante legal y se respeta su interés superior (Ley 1581, art. 7). El formato tiene un bloque para eso.

**Usuarios internos.** Hoy aceptan una política en pantalla al primer ingreso (`users.consent_accepted_at`). Como es condición para trabajar, la base más sólida es la relación laboral o contractual, no un consentimiento libre. Ajuste del texto: propuesta técnica PT-01 en el [README](README.md#propuestas-técnicas-sin-implementar).

## 3. Formato de autorización para ciudadanos

> **BORRADOR — sujeto a aprobación de ______________________________**
>
> **AUTORIZACIÓN PARA EL TRATAMIENTO DE DATOS PERSONALES**
>
> Junta Administradora Local ________________ · Radicado del documento: ________________
>
> Yo, ______________________________, identificado(a) con ________ No. ________________ de ________________, autorizo a ______________________________ (responsable), NIT ________________, para tratar mis datos personales con estas finalidades:
>
> 1. Elaborar el documento que solicito: ______________________________ (tipo).
> 2. Asignarle radicado, registrarlo y conservarlo según las normas de archivo.
> 3. Verificar después su autenticidad.
>
> Me informaron que:
> - Mis datos se guardan en servicios tecnológicos contratados, algunos ubicados en Estados Unidos.
> - No estoy obligado(a) a responder preguntas sobre datos sensibles.
> - Puedo conocer, actualizar, corregir y pedir la supresión de mis datos, y revocar esta autorización cuando no exista un deber legal de conservarlos, en: ______________________________.
> - La política de tratamiento está en: ______________________________.
>
> Datos de contacto (opcionales, solo para avisarme sobre mi solicitud): Teléfono ________________ Correo ________________ ☐ No deseo darlos.
>
> Firma: ______________________________ Fecha: ____ / ____ / ________
>
> **Si el titular es menor de edad:**
> Nombre del representante legal: ______________________________ Identificación: ________________ Parentesco o calidad: ________________ Firma: ______________________________
>
> **Para uso de la JAL:** Recibió: ______________________________ Cargo: ________________ Fecha: ____ / ____ / ________

## 4. Custodia del formato firmado

| Punto | Propuesta | Estado |
|---|---|---|
| Dónde se guarda el original | Carpeta física de la JAL, ordenada por radicado | PENDIENTE INSTITUCIONAL |
| Cuánto tiempo | El mismo de la serie documental del documento al que se refiere. **Por definir por el Archivo del Distrito** | PENDIENTE INSTITUCIONAL |
| Registro en el aplicativo | Campos `autorizacion_tipo`, `autorizacion_fecha`, `autorizacion_soporte` y `aviso_version` (propuesta técnica PT-03) | PENDIENTE TÉCNICO |
| Prueba si se pide por pantalla | Casilla sin marcar por defecto, con fecha, usuario y versión del aviso | PENDIENTE TÉCNICO |

## 5. Decisión pendiente

DJ-06 de [Decisiones jurídicas pendientes](../../10_LEGAL_Y_LICENCIAS/DECISIONES_JURIDICAS_PENDIENTES.md): papel en la sede, en el mismo documento o casilla en el sistema. Depende de DJ-05 (responsable).
