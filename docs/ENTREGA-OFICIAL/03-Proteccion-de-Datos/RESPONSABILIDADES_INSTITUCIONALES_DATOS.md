# Responsabilidades institucionales sobre los datos

> **BORRADOR — sujeto a aprobación de ______________________________** (área jurídica del Distrito de Medellín).
> Versión 1.0 · 30-11-2026 · **Este documento no designa a nadie.** Analiza escenarios para que la entidad decida (decisión DJ-05 de [Decisiones jurídicas pendientes](../../10_LEGAL_Y_LICENCIAS/DECISIONES_JURIDICAS_PENDIENTES.md)).
> **Decisión del 16-12-2026:** cada JAL responde por sus datos personales. Donde este documento diga que el responsable del tratamiento está sin definir, o proponga al Distrito, vale esta decisión. Ver el [resumen para administrativos](../RESUMEN_PARA_ADMINISTRATIVOS.md).

## 1. Definiciones (Ley 1581 de 2012, art. 3)

- **Responsable:** persona natural o jurídica, pública o privada, que decide sobre la base de datos o el tratamiento.
- **Encargado:** persona natural o jurídica, pública o privada, que trata los datos **por cuenta** del responsable.

Ambas figuras requieren una **persona** (natural o jurídica). Esto importa para la JAL.

## 2. Hechos verificados

| Hecho | Fuente (consulta 30-11-2026) |
|---|---|
| El concepto 264501 de 2020 de Función Pública describe a las JAL como "corporaciones de elección popular" creadas por los concejos. **No se pronuncia expresamente** sobre su personería jurídica. La única mención de personería es para los Fondos de Desarrollo Local | https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=137536 |
| El Distrito tiene política de tratamiento: Decreto 0268 de 2025. Responsable: Distrito Especial de Ciencia, Tecnología e Innovación de Medellín, NIT 890.905.211-1. Obliga a "todas las dependencias" del nivel central, servidores, contratistas y terceros que actúen como encargados. **No menciona a las JAL** | https://www.medellin.gov.co/es/wp-content/uploads/2025/05/GACETA-OFICIAL-5580-POLITICA-TRATAMIENTO.-DATOS.pdf |
| La misma política exige gestionar la **declaración de conformidad** cuando hay encargados fuera del país (num. 1.4.2, según la lectura parcial) | Ídem |
| La cuenta de servicios se pasará a nombre de la JAL (DJ-10, decidido el 30-11-2026) | [Traspaso de cuentas](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md) |
| Hasta ahora el desarrollador opera producción y tomó decisiones técnicas de tratamiento (proveedores, copias, plazos técnicos) | `DATA-PROCESSING.md`, sección 3 (paquete jurídico) |

**No se encontró** en esta revisión una norma que dé personería jurídica propia a las JAL de Medellín. No se revisó la Ley 2286 de 2023 (régimen de Medellín como Distrito Especial) ni los acuerdos del Concejo. **REQUIERE VALIDACIÓN JURÍDICA.**

## 3. Escenarios

### Escenario 1 (el más probable según lo revisado): Distrito responsable, JAL área usuaria

| Actor | Rol | Qué le toca |
|---|---|---|
| Distrito de Medellín | **Responsable** | Política (ya tiene la suya), aviso, base legal, RNBD, contratos con encargados, atención de titulares (PQRSD), reporte de incidentes, TRD |
| Dependencia del Distrito que acompaña a las JAL (por definir; por ejemplo, la secretaría a cargo de la participación) | Dueña del proceso dentro del Distrito | Incluir el Gestor JAL en su inventario de bases; coordinar con el oficial de protección de datos y con la Unidad de Gestión Documental |
| JAL | **Área usuaria** (no es responsable ni encargado: actúa dentro del responsable) | Usar el sistema según la política; entregar el aviso; recibir y remitir solicitudes; custodiar formatos; administrar usuarios |
| Ediles y personal de apoyo | Usuarios internos | Reserva y confidencialidad; uso de su firma |

Ventaja: usa la política, el canal PQRSD y la estructura que el Distrito ya tiene. Requisito: que el Distrito acepte expresamente el sistema como parte de su tratamiento.

### Escenario 2: Otra entidad con personería asume como responsable

Por ejemplo, la institución universitaria del contrato o un tercero que preste el servicio a la JAL. Esa entidad debería adoptar su propia política, inscribir la base, firmar contratos con los proveedores y atender titulares. Es menos natural porque los documentos son de la JAL y del Distrito.

### Escenario 3 (no recomendable): nadie asume

Quien de hecho decide cómo se tratan los datos podría ser considerado responsable (interpretación del paquete jurídico, art. 3 lit. e). Hoy esa persona sería el desarrollador. Es la situación que hay que cerrar antes de la entrega.

## 4. Encargados y subencargados

| Actor | Rol posible | Condición | Documento que falta |
|---|---|---|---|
| Desarrollador | **Encargado solo mientras opere** la instalación por cuenta del responsable | Termina con el plan de salida; luego no conserva datos | Contrato o cláusula de transmisión con fecha de fin; constancia de borrado |
| Responsable técnico que la JAL o el Distrito designe | Encargado (si es externo) o usuario interno (si es servidor) | Según su vínculo | Contrato de transmisión si es externo |
| Supabase (base y Storage, EE. UU. `us-west-2`) | Encargado o subencargado | Servidores fuera de Colombia → **transmisión internacional** | Aceptación de sus términos y acuerdo de tratamiento de datos **a nombre de la entidad**; verificar región |
| Render (servidor, EE. UU., Oregon según la documentación; `render.yaml` no fija región) | Ídem | Ídem | Ídem |
| Cloudflare (aplicativo y proxy, red global) | Ídem | Ídem | Ídem |
| Google (Drive e ingreso con Google) | Ídem | Ídem | Ídem |
| GitHub (respaldos cifrados, EE. UU.) | Ídem; guarda datos cifrados | Ídem | Ídem |
| Sentry (si se activa) | Proveedor sin datos personales por configuración | Verificar | Ídem |

Base normativa de la transmisión: Ley 1581, art. 26 (transferencias); Decreto 1074 de 2015, arts. 2.2.2.25.5.1 y 2.2.2.25.5.2 (antes Decreto 1377 de 2013, arts. 24 y 25: con contrato de transmisión no se necesita informar ni pedir autorización al titular). Ver [Análisis RNBD y transferencias](ANALISIS_RNBD_Y_TRANSFERENCIAS.md).

## 5. Lo que la entidad debe decidir

| # | Decisión | Opciones | Quién decide | Estado |
|---|---|---|---|---|
| RD-1 | Quién es el responsable | Escenario 1 o 2 | Jurídica del Distrito | REQUIERE VALIDACIÓN JURÍDICA |
| RD-2 | Qué dependencia del Distrito es dueña del proceso | — | Distrito | PENDIENTE INSTITUCIONAL |
| RD-3 | Quién opera la instalación después de la entrega y con qué contrato | Servidor del Distrito, contratista, JAL | Distrito y JAL | PENDIENTE INSTITUCIONAL |
| RD-4 | A nombre de quién quedan las cuentas de los proveedores (la JAL no tiene NIT propio conocido) | JAL (decidido en DJ-10), Distrito | Distrito y JAL | REQUIERE VALIDACIÓN JURÍDICA |
| RD-5 | Si se mantienen proveedores fuera de Colombia | Mantener con acuerdos; cambiar | Responsable | REQUIERE VALIDACIÓN JURÍDICA |
| RD-6 | Fecha de fin del rol del desarrollador como encargado | — | Responsable | PENDIENTE INSTITUCIONAL |

Nota sobre RD-4: DJ-10 decidió poner las cuentas a nombre de la JAL. Si la JAL no tiene personería, conviene confirmar quién firma los términos de servicio y los acuerdos de tratamiento de datos con cada proveedor.

## 6. Acto de designación (modelo en blanco)

> **BORRADOR — sujeto a aprobación de ______________________________**
>
> La entidad ______________________________, NIT ________________, actuando por medio de ______________________________ (cargo), declara que es **responsable del tratamiento** de los datos personales registrados en el Gestor JAL de la Junta Administradora Local ________________ desde el ____ / ____ / ________, y que este tratamiento se rige por ______________________________ (política aplicable).
>
> Designa como encargado(s): ______________________________, hasta ____ / ____ / ________, con el contrato o cláusula de transmisión No. ________.
>
> Dependencia que atiende consultas y reclamos: ______________________________.
>
> Firma: ________________ Nombre: ________________ Cargo: ________________ Fecha: ________
