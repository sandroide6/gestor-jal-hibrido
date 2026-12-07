# Política de tratamiento de datos personales del Gestor JAL

> **BORRADOR — sujeto a aprobación de ______________________________** (responsable del tratamiento que designe la entidad).
> Versión 1.0 · 30-11-2026 · No es un concepto jurídico. No está vigente hasta que el responsable la adopte por escrito.

## Cómo usar este documento

Este texto actualiza el modelo del paquete jurídico del 20-11-2026 (`PRIVACY-POLICY.md`, carpeta compartida `auditoria-juridica-2026-11-20/Legal Gestor JAL/`). Cambia en tres puntos:

1. El Distrito de Medellín ya tiene una política de tratamiento adoptada: **Decreto 0268 de 2025 (1 de abril), Gaceta Oficial 5580**. Esa política obliga a "todas las dependencias" del Distrito. No nombra a las JAL. Fuente en la sección 13.
2. Por eso hay dos formas de usar este borrador. La decisión es de la entidad ([Responsabilidades](RESPONSABILIDADES_INSTITUCIONALES_DATOS.md)):

| Escenario | Qué hacer con este texto |
|---|---|
| **A.** El Distrito es el responsable y la JAL es un área que usa el sistema | No adoptar una política nueva. Usar este texto como **anexo específico** del tratamiento "Gestor JAL" dentro de la política del Distrito (Decreto 0268 de 2025). Borrar las secciones que repiten la política del Distrito |
| **B.** Otra entidad con personería jurídica asume como responsable | Completar los campos en blanco y adoptarlo como política propia |

3. Se corrigieron datos técnicos con el código actual (30-11-2026): limpieza del navegador al cerrar sesión, secreto TOTP cifrado, consulta por cédula registrada en la auditoría, plantillas que permiten tarjeta de identidad (posibles menores).

Los campos `____` se llenan solo cuando la entidad lo decida. **No** se llenan con datos del desarrollador.

---

## 1. Responsable del tratamiento

| Campo | Dato |
|---|---|
| Nombre | ______________________________ |
| NIT | ______________________________ |
| Dirección | ______________________________ |
| Canal para datos personales (correo, formulario o ventanilla) | ______________________________ |
| Teléfono | ______________________________ |
| Dependencia que atiende consultas y reclamos | ______________________________ |
| Oficial o enlace de protección de datos | ______________________________ |

Nota: si se elige el escenario A, estos datos son los de la política del Distrito. En el Decreto 0268 de 2025 el responsable es el Distrito Especial de Ciencia, Tecnología e Innovación de Medellín; los derechos se ejercen por el formulario de PQRSD del Distrito. Confirmarlo con la Secretaría o dependencia que el Distrito indique. **REQUIERE VALIDACIÓN JURÍDICA.**

## 2. Alcance

Aplica a los datos personales que se registran en el Gestor JAL de la Junta Administradora Local ________________, en todas sus modalidades:

- aplicativo web (frontend en Cloudflare Pages, servidor en Render, base y almacenamiento temporal en Supabase);
- copias de documentos en Google Drive y en el equipo de la sede;
- respaldos cifrados de la base en GitHub Actions;
- instalador local para Windows, con base en el equipo y copias cifradas en memoria USB.

## 3. Titulares y datos

| Titulares | Datos | Detalle |
|---|---|---|
| Personas que piden un documento | Nombre, tipo y número de identificación, lugar de expedición, dirección, tiempo de residencia, teléfono, celular, correo, institución educativa, programa, horas de servicio y los demás campos de cada plantilla | [Inventario](INVENTARIO_DE_DATOS_PERSONALES.md) |
| Destinatarios de citaciones y comunicados | Nombre, cargo, entidad, dirección de la entidad | Ídem |
| Usuarios internos (auxiliares, ediles, administradores) | Nombre, correo, rol, cargo, **imagen escaneada de la firma**, contraseña cifrada de forma no reversible, segundo factor (cifrado), fecha de aceptación de la política, acciones con fecha e IP | Ídem |

**Datos sensibles.** El sistema no tiene campos pensados para datos sensibles (Ley 1581, art. 5). Las plantillas son configurables. Antes de crear una plantilla que pida un dato sensible, el responsable debe revisarla. Responder preguntas sobre datos sensibles es **facultativo** (Decreto 1074 de 2015, art. 2.2.2.25.2.3).

**Niños, niñas y adolescentes.** Varias plantillas ofrecen "Tarjeta de identidad" como tipo de documento. Eso indica que pueden llegar datos de menores (por ejemplo, en la carta de labor social). La Ley 1581, art. 7, restringe ese tratamiento. El responsable debe definir la regla antes de usar esas plantillas con menores. **REQUIERE VALIDACIÓN JURÍDICA.**

## 4. Finalidades

Los datos se usan **solo** para:

1. Elaborar el documento que pide la persona y entregarlo.
2. Asignar el radicado y llevar el libro de radicación.
3. Verificar después la autenticidad de un documento (radicado y huella SHA-256 del archivo).
4. Conservar los documentos según la tabla de retención documental (TRD) que fije el Archivo del Distrito.
5. Controlar quién entra al sistema y qué hace (seguridad y auditoría).
6. Elaborar estadísticas internas **sin** identificar personas.

No se usan para publicidad ni perfiles. No se venden.

## 5. Base del tratamiento

| Titulares | Base posible | Estado |
|---|---|---|
| Personas que piden un documento | **a)** Función legal de la entidad (Ley 1581, art. 10, literal a). Exige identificar la norma que da esa función para **cada** tipo de documento. **b)** Autorización previa, expresa e informada (Ley 1581, art. 9) | Por decidir. Análisis en [Formato de autorización](FORMATO_DE_AUTORIZACION.md) |
| Destinatarios de citaciones | Función de la JAL de citar a funcionarios (a confirmar la norma) | Por decidir |
| Usuarios internos | Relación de trabajo o contractual con la entidad | Por decidir |

Aunque no se pida autorización, **siempre** se cumplen los demás deberes: informar (aviso), seguridad, atención de derechos.

## 6. Cómo se tratan los datos

Se recogen, guardan, consultan, usan para generar documentos, copian, respaldan y, cuando corresponda, se eliminan. Lo hacen proveedores que actúan **por cuenta del responsable**:

| Proveedor | Para qué | Ubicación (según documentación del proyecto) | Estado |
|---|---|---|---|
| Supabase | Base de datos y almacenamiento temporal | EE. UU., región `us-west-2` | Verificar en el panel |
| Render | Servidor | EE. UU., Oregon. `render.yaml` **no fija la región**; el dato sale de `docs/13_CIERRE/MAINTENANCE_GUIDE.md` | Verificar en el panel |
| Cloudflare | Publica el aplicativo y pasa las solicitudes al servidor | Red global | Verificar términos |
| Google (Drive y, si se usa, ingreso con Google) | Copia de documentos; comprobar el correo al entrar | Según Google | Verificar |
| GitHub | Respaldo diario cifrado de la base (30 días) | EE. UU. | Verificar |
| Sentry (si se activa) | Errores, configurado sin datos personales | Según Sentry | Verificar |

Entregar datos a estos proveedores para que los guarden es una **transmisión**. Se regula con un contrato de transmisión entre responsable y encargado (Decreto 1074 de 2015, art. 2.2.2.25.5.2, antes art. 25 del Decreto 1377 de 2013). Análisis completo: [RNBD y transferencias](ANALISIS_RNBD_Y_TRANSFERENCIAS.md).

## 7. Derechos de los titulares (Ley 1581, art. 8)

1. Conocer, actualizar y rectificar sus datos.
2. Pedir prueba de la autorización, cuando se haya pedido.
3. Saber cómo se usaron sus datos.
4. Presentar quejas ante la Superintendencia de Industria y Comercio (SIC).
5. Revocar la autorización o pedir la supresión cuando no haya un deber legal de conservar.
6. Acceder gratis a sus datos.

## 8. Cómo ejercer los derechos

| Trámite | Plazo (Ley 1581) |
|---|---|
| Consulta | 10 días hábiles. Prórroga de hasta 5 días hábiles, avisando el motivo (art. 14) |
| Reclamo | 15 días hábiles. Prórroga de hasta 8 días hábiles, avisando el motivo (art. 15) |

Canal: ______________________________. Procedimiento completo: [Consultas y reclamos](PROCEDIMIENTO_CONSULTAS_Y_RECLAMOS.md).

## 9. Seguridad

Control de acceso por usuario, rol y JAL; contraseñas no reversibles; cookies seguras; segundo factor disponible; conexiones cifradas; auditoría; respaldos cifrados; limpieza de los datos del navegador al cerrar sesión. Detalle: [Revisión de seguridad](../../09_SEGURIDAD_Y_PRIVACIDAD/REVISION_DE_SEGURIDAD.md) y `SECURITY-POLICY.md` del paquete jurídico.

## 10. Incidentes

Los incidentes que afecten datos personales se reportan a la SIC dentro de los **15 días hábiles** siguientes a su detección. Canal: el RNBD si el responsable está obligado a inscribir bases; si no, el aplicativo de reporte de incidentes de la SIC. Ver [Protocolo de incidentes](PROTOCOLO_DE_INCIDENTES.md).

## 11. Conservación

Los datos se conservan mientras sirvan a las finalidades y durante el plazo que fije la TRD del Distrito. **Plazos: por definir por el Archivo del Distrito.** Mientras no haya TRD, no se elimina ningún documento emitido. Ver [Conservación y eliminación](PROCEDIMIENTO_CONSERVACION_Y_ELIMINACION.md).

## 12. Registro Nacional de Bases de Datos

Las personas jurídicas de naturaleza pública deben inscribir sus bases en el RNBD (Decreto 1074 de 2015, art. 2.2.2.26.1.2, modificado por el Decreto 090 de 2018). Inscripción: fecha ________ número ________. Ver [RNBD y transferencias](ANALISIS_RNBD_Y_TRANSFERENCIAS.md).

## 13. Vigencia

Rige desde ________. Los cambios importantes se informan por ________ antes de aplicarse.

Aprobó: Nombre ________________ Cargo ________________ Firma ________________ Fecha ________

---

### Fuentes de este documento (consulta 30-11-2026)

| Fuente | Enlace | Resultado |
|---|---|---|
| Política de tratamiento del Distrito, Decreto 0268 de 2025 | https://www.medellin.gov.co/es/wp-content/uploads/2025/05/GACETA-OFICIAL-5580-POLITICA-TRATAMIENTO.-DATOS.pdf | Leída en parte. El capítulo de transferencias y la sección de plazos no cargaron completos |
| Página de transparencia del Distrito | https://www.medellin.gov.co/es/transparencia/politica-de-tratamientos-de-datos/ | Leída |
| Ley 1581 de 2012 (normograma DIAN) | https://normograma.dian.gov.co/dian/compilacion/docs/ley_1581_2012.htm | Leída (arts. 3, 5, 7, 10, 14, 15, 17, 18, 25, 26). La Secretaría del Senado y Función Pública no se pudieron abrir |
| Decreto 1074 de 2015, cap. 25 | https://cancilleria.gov.co/sites/default/files/Normograma/docs/pdf/decreto_1074_2015_pr025.pdf | Leídos arts. 2.2.2.25.2.2 a 2.2.2.25.3.3. La sección de transmisiones no cargó; se leyó su texto de origen (Decreto 1377, arts. 24 a 27) |
| Decreto 1377 de 2013 | https://www1.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=53646 | Leídos arts. 24 a 27 |
