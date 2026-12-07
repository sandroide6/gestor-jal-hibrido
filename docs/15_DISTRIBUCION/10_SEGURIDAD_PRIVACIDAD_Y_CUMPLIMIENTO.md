# Plan de seguridad, privacidad y cumplimiento normativo

**Corte:** 26-11-2026. Parte de la matriz jurídica del 20-11-2026 (`LEGAL-COMPLIANCE-MATRIX.md` y `INFORME_ANALISIS_JURIDICO.md`, en la carpeta jurídica del proyecto, fuera del repositorio), de [`docs/10_LEGAL_Y_LICENCIAS/MATRIZ_NORMATIVA.md`](../10_LEGAL_Y_LICENCIAS/MATRIZ_NORMATIVA.md) y de la auditoría de seguridad del 26-11-2026. **No es un concepto jurídico**: lo que dice «validación jurídica» lo decide un abogado de la entidad.

## 1. Normativa aplicable

| Tema | Norma | A quién obliga | Qué exige al Gestor JAL o a quien lo usa | Fuente del dato |
|---|---|---|---|---|
| Protección de datos y habeas data | Constitución art. 15; Ley Estatutaria 1581 de 2012; Decreto 1074 de 2015 (caps. 25 y 26, antes Decreto 1377 de 2013) | Responsable y encargado del tratamiento | Política de tratamiento, aviso de privacidad, autorización o base legal (art. 10 a), seguridad, atención de consultas y reclamos, registro de bases (RNBD) | Matriz 20-11-2026 |
| Transferencia internacional | Ley 1581, art. 26; Circular SIC 005 de 2017 | Responsable | Los servidores están en EE. UU. (Render en Oregon, Supabase us-west-2): requiere contrato de transmisión o declaración de conformidad | Matriz 20-11-2026; `MAINTENANCE_GUIDE.md` |
| Archivo y gestión documental | Ley 594 de 2000; Decreto 1080 de 2015; Acuerdo AGN 001 de 2024 (radicación) | Entidad | Tablas de retención, programa de gestión documental, ventanilla o consecutivo de radicación | Matriz; `RADICADOS.md` |
| Conservación documental | Acuerdo AGN 006 de 2014 (Sistema Integrado de Conservación) | Entidad | Plan de preservación digital a largo plazo (formatos, copias, migración) | [Pendiente de verificar el texto en esta revisión] |
| Transparencia y acceso a la información | Ley 1712 de 2014; Decreto 1081 de 2015 | Entidad | Publicar información mínima y responder solicitudes; reserva de datos personales | Matriz |
| Seguridad digital | Decreto 767 de 2022 (Política de Gobierno Digital); Resolución MinTIC 500 de 2021 (Modelo de Seguridad y Privacidad, MSPI); Decreto 338 de 2022 | Distrito | Evaluar la herramienta con su MSPI; gestión de incidentes | Matriz; Decreto 338 [Pendiente de verificar] |
| Firma | Ley 527 de 1999; Decreto 1074 de 2015 (cap. 47); Decreto 2150 de 1995 | Quien firma | La imagen escaneada no es firma digital; las plantillas no deben llamarla así | Informe jurídico §8 |
| Propiedad intelectual del software | Decisión Andina 351 de 1993; Ley 23 de 1982; Ley 1915 de 2018 | Autor y titulares | Ver [12_PROPUESTA_DE_LICENCIAMIENTO.md](12_PROPUESTA_DE_LICENCIAMIENTO.md) | Matriz |
| Accesibilidad digital | Ley 1618 de 2013; Resolución MinTIC 1519 de 2020 (anexo de accesibilidad, WCAG 2.1 AA) | Entidad | Contenidos y servicios accesibles. El aplicativo pasó axe-core sin violaciones (WCAG 2.2 AA automático); falta prueba con personas y lectores de pantalla | Matriz; `docs/design/07-accesibilidad.md` |
| Competencia de las JAL | Constitución art. 318; Ley 136 de 1994, arts. 117–131; Ley 1551 de 2012 | JAL | Validar que cada documento que emite la JAL esté dentro de sus funciones (riesgo alto con el «certificado de residencia») | Informe jurídico §8 |

## 2. Responsabilidades

| Parte | Responde por | No responde por |
|---|---|---|
| **Autor** (Santiago Andrés Echeverri Montoya) | Autoría; entregar el código, la documentación y la licencia; corregir defectos mientras participe, según lo acordado | El tratamiento de datos de los ciudadanos; la operación después de la transferencia; el contenido jurídico de las plantillas |
| **Responsable del tratamiento** (por designar, probablemente el Distrito) | Política, aviso, base legal, RNBD, contratos con proveedores, atención de titulares, decisión de transferencia internacional | El código |
| **Coordinación del programa** (encargada del tratamiento, como miembro invitado de las cuentas de cada JAL) | Seguridad de la infraestructura, respaldos, restauración, actualizaciones, incidentes, accesos técnicos mínimos | Las decisiones de cada JAL sobre sus documentos |
| **JAL** | Contenido de sus documentos y plantillas, sus usuarios, su Drive, su archivo físico | La infraestructura |
| **Administrador funcional** | Altas y bajas de usuarios, cargos, plantillas, conexión de Drive, primera respuesta a usuarios | Cambios técnicos |
| **Usuarios** | Su contraseña, su firma, el uso correcto | — |

## 3. Mecanismos

| Mecanismo | Qué hay hoy | Qué se propone para distribuir |
|---|---|---|
| Separación entre instituciones | `jal_id` en todas las tablas; verificado; radicado único por JAL | Separación física: **cada JAL con su propia base y sus propias cuentas**; Drive propio de cada JAL |
| Control de acceso | Roles administrador/edil/auxiliar; bloqueo por intentos; 2FA opcional; ingreso con Google solo para cuentas existentes; proxy con clave compartida | 2FA **obligatoria** para administradores (decisión de política, no de código); el RT no tiene cuenta dentro de las JAL salvo soporte temporal |
| Protección de credenciales | Secretos solo en variables de Render, Cloudflare y GitHub; claves RS256; tokens de Drive cifrados (`ENCRYPTION_KEY`) | Gestor de contraseñas institucional; secretos regenerados en cada transferencia; ninguna contraseña por chat; rotar la clave del proxy que quedó visible en una captura del 26-11-2026 |
| Registro de actividades | Auditoría por JAL, sin cédulas en los registros (PR #56) | Revisión trimestral por el administrador funcional |
| Copias de seguridad | Ver [11_CONTINUIDAD_Y_RESPALDOS.md](11_CONTINUIDAD_Y_RESPALDOS.md) | — |
| Restauración | `deploy/backup/restaurar.sh` (la base de una JAL) | No hace falta más con una base por JAL |
| Gestión de incidentes | [Runbook](../07_OPERACION/RUNBOOK_INCIDENTES.md); avisos por webhook | Matriz de escalamiento: AF → RT → responsable del tratamiento; aviso a la SIC si hay violación de seguridad de datos (Decreto 1074) [Validación jurídica] |
| Eliminación autorizada | Documentos emitidos no se borran: se anulan con motivo (Acuerdo AGN 001); hay un script de purga solo para datos de prueba | La eliminación de datos personales sigue la tabla de retención del Archivo; acta de eliminación firmada por el RI y el responsable del tratamiento |
| Exportación y portabilidad | Zip por JAL desde el panel; documentos en el Drive de la JAL; libro de radicación en Excel | Formato de entrega en el acta de retiro |
| Transferencia de responsabilidades | [Guía de transferencia técnica](../12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md) | [13_TRANSFERENCIA_TECNOLOGICA.md](13_TRANSFERENCIA_TECNOLOGICA.md) |

## 4. Reglas para pruebas y configuración

1. **Nunca** se prueba con datos personales reales sin autorización escrita del responsable del tratamiento.
2. Los archivos de configuración con personas viven fuera de Git (`*.privado.json`) y se borran del equipo de quien configuró al terminar.
3. Las capturas de pantalla para manuales y evidencias usan datos ficticios.
4. El desarrollador no conserva copias personales de la base después de la transferencia; queda constancia en el acta (pregunta E-4 del paquete jurídico).

## 5. Lo que necesita validación jurídica o aprobación institucional antes de implementar

| # | Asunto | Quién valida |
|---|---|---|
| V-J1 | Titularidad del software y autorización de la licencia (contrato PS 2779) | Jurídica de la I.U. Pascual Bravo y del Distrito |
| V-J2 | Designación del responsable del tratamiento y del encargado (coordinación del programa) | Distrito |
| V-J3 | Base legal para tratar datos de ciudadanos (función legal o autorización) | Responsable del tratamiento |
| V-J4 | Transferencia internacional a servidores en EE. UU. | Responsable del tratamiento |
| V-J5 | Competencia de la JAL para cada tipo de documento (en especial el certificado de residencia) | Jurídica del Distrito con cada JAL |
| V-J6 | Validez del consecutivo de radicación propio frente a la ventanilla del Distrito | Archivo del Distrito |
| V-J7 | Uso de escudos y gráfica de los ODS en plantillas | Distrito |
| V-J8 | Firma con imagen escaneada y emisión por auxiliares a nombre de un edil | JAL con su asesor |
| V-J9 | Evaluación de la herramienta con el MSPI del Distrito | Secretaría de Innovación Digital |
| V-J10 | Texto de las actas, la limitación de garantías y el acuerdo de mantenimiento | Jurídica de la entidad receptora |
