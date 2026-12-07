# Análisis del RNBD y de la transmisión internacional

> **BORRADOR — sujeto a aprobación de ______________________________** (área jurídica del responsable).
> Versión 1.0 · 30-11-2026 · No es un concepto jurídico.

## 1. Registro Nacional de Bases de Datos (RNBD)

### 1.1 Qué dice la norma (verificado)

| Punto | Regla | Fuente |
|---|---|---|
| Qué es | Directorio público de las bases de datos sujetas a tratamiento en el país, administrado por la SIC | Ley 1581, art. 25 |
| Quién debe inscribir | **(a)** Sociedades y entidades sin ánimo de lucro con activos totales superiores a 100.000 UVT. **(b)** **Personas jurídicas de naturaleza pública** | Decreto 1074 de 2015, art. 2.2.2.26.1.2, modificado por el Decreto 090 de 2018 (18-01-2018) |
| Plazo de las públicas | Inscribir las bases existentes a más tardar el 31-01-2019 | Decreto 1074, art. 2.2.2.26.3.1 (mod. Decreto 090 de 2018) |
| Bases nuevas | Inscribir dentro de los **2 meses** siguientes a su creación | Art. 2.2.2.26.3.1, citado en la Circular Externa SIC 003 de 2018 |
| Actualización | Cambios sustanciales: en los primeros 10 días hábiles de cada mes. Anual: entre el 2 de enero y el 31 de marzo. Reclamos: primeros 15 días hábiles de febrero y agosto | Circular Externa SIC 003 de 2018, num. 2.3 |
| Quien no está obligado | Igual debe cumplir la Ley 1581 y sus decretos | Concepto SIC 18-36981 |

### 1.2 ¿Aplica a la JAL?

1. El RNBD obliga a **personas jurídicas**. La JAL no figura como persona jurídica propia en lo revisado (el concepto 264501 de 2020 de Función Pública la describe como corporación de elección popular y no se pronuncia sobre su personería; no se encontró norma que se la dé).
2. Por tanto, **la JAL no puede inscribirse por sí misma** como responsable en el RNBD. Esto se apoya en lo revisado, pero **REQUIERE VALIDACIÓN JURÍDICA** (no se revisaron la Ley 2286 de 2023 ni los acuerdos del Concejo de Medellín).
3. El Distrito de Medellín **sí** es persona jurídica de naturaleza pública (NIT 890.905.211-1 según el Decreto 0268 de 2025). Está obligado a inscribir las bases de las que es responsable.

### 1.3 Conclusión

| Escenario ([Responsabilidades](RESPONSABILIDADES_INSTITUCIONALES_DATOS.md)) | ¿Se inscribe? | Quién | Cómo |
|---|---|---|---|
| 1. Distrito responsable | **Sí** | El Distrito | Como base nueva ("Gestor JAL — Comuna ___") o incluyéndola en una base ya inscrita que tenga las mismas finalidades. Lo decide su oficial de protección de datos |
| 2. Otra entidad pública responsable | **Sí** | Esa entidad | Igual |
| 2. Entidad privada responsable | Solo si es sociedad o ESAL con activos > 100.000 UVT | Esa entidad | Igual |

**Plazo:** la base opera con datos reales desde antes de la entrega. Si es una base nueva, el plazo de 2 meses **probablemente ya venció**. Conviene inscribirla cuanto antes. PENDIENTE INSTITUCIONAL.

**No verificado:** si el Distrito ya tiene inscrita una base que cubra este tratamiento. Se puede revisar en la consulta pública del RNBD de la SIC. No se hizo en esta revisión.

### 1.4 Datos que pedirá la inscripción (para preparar)

Responsable y encargados; canales de atención; política; finalidades; forma de tratamiento (manual o automatizada); ubicación; medidas de seguridad; **transferencias y transmisiones internacionales** (países y destinatarios); tipos de datos (sensibles, menores); origen; número de titulares. Insumos en este paquete: [Inventario](INVENTARIO_DE_DATOS_PERSONALES.md), [Política](POLITICA_DE_TRATAMIENTO.md), sección 2 de este documento. *Lista orientativa; el formulario del RNBD no se consultó en esta revisión.*

## 2. Transmisión internacional

### 2.1 Dónde están los datos

| Proveedor | Ubicación | Fuente del dato | Estado |
|---|---|---|---|
| Supabase | EE. UU., `us-west-2` | `docs/DESPLIEGUE_HIBRIDO.md`, `docs/13_CIERRE/MAINTENANCE_GUIDE.md` | Verificar en el panel |
| Render | EE. UU., Oregon | `MAINTENANCE_GUIDE.md`. **`render.yaml` no tiene campo `region`**: la región se eligió en el panel o es la predeterminada | Verificar en el panel |
| Cloudflare Pages | Red global | Documentación del proyecto | Verificar |
| Google Drive | Según Google | — | Verificar |
| GitHub Actions | EE. UU. | — | Verificar |
| Instalador local | Equipo de la sede, Colombia | — | No hay transmisión |

### 2.2 ¿Transmisión o transferencia?

- **Transmisión:** el responsable entrega datos a un **encargado** para que los trate por su cuenta. Es el caso de estos proveedores de alojamiento.
- **Transferencia:** el responsable envía datos a **otro responsable**. No es el caso.

Reglas (Decreto 1377 de 2013, arts. 24 y 25, compilados en el Decreto 1074 de 2015, arts. 2.2.2.25.5.1 y 2.2.2.25.5.2):

- Las transmisiones internacionales entre responsable y encargado **no requieren informar al titular ni pedir su consentimiento** si existe un **contrato de transmisión**.
- El contrato señala el alcance del tratamiento y las actividades del encargado. El encargado se obliga, entre otros, a tratar los datos según la política del responsable, salvaguardar la seguridad y guardar confidencialidad.

### 2.3 Nivel adecuado de protección

- La Ley 1581, art. 26, prohíbe transferir datos a países sin nivel adecuado, salvo excepciones.
- La SIC, Circular Externa 005 de 2017, num. 3.2, lista a **Estados Unidos** entre los países con nivel adecuado. La SIC puede revisar la lista en cualquier momento.
- La Circular Externa 002 de 2025 de la SIC (transferencia de tecnología con datos personales) **no cambia** la lista; recomienda cláusulas contractuales, privacidad desde el diseño y gestión de riesgos.
- **Ojo:** la política del propio Distrito (Decreto 0268 de 2025, num. 1.4.2, lectura parcial) indica gestionar la **declaración de conformidad** para encargados fuera del país. Es una regla interna del Distrito que va más allá de la lista. Si el Distrito es responsable, debe aplicarla o aclarar cómo aplica. **REQUIERE VALIDACIÓN JURÍDICA.**

### 2.4 Qué falta

| # | Acción | Quién | Estado |
|---|---|---|---|
| T-1 | Confirmar región real de Supabase y Render en sus paneles; dejar captura con fecha | Responsable técnico | PENDIENTE TÉCNICO |
| T-2 | Aceptar a nombre de la entidad los términos y el acuerdo de tratamiento de datos (DPA) de cada proveedor, o firmar contrato de transmisión | Responsable | PENDIENTE INSTITUCIONAL |
| T-3 | Decidir si aplica la declaración de conformidad exigida por la política del Distrito | Jurídica del Distrito | REQUIERE VALIDACIÓN JURÍDICA |
| T-4 | Informar en el aviso que hay datos en EE. UU. (ya incluido en el borrador) | Responsable | PENDIENTE INSTITUCIONAL |
| T-5 | Evaluar alternativa: servidores en Colombia o instalador local, si el Distrito no acepta la transmisión | Responsable y responsable técnico | PENDIENTE INSTITUCIONAL |
| T-6 | Contrato o cláusula de transmisión con el desarrollador mientras opere, con fecha de fin | Responsable y desarrollador | PENDIENTE INSTITUCIONAL |

## 3. Fuentes consultadas el 30-11-2026

| Fuente | Enlace | Resultado |
|---|---|---|
| Decreto 090 de 2018 (Función Pública, PDF) | https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=85039 | Leído |
| Circular Externa SIC 003 de 2018 (normograma JEP) | https://jurinfo.jep.gov.co/Normograma/Compilacion/docs/circular_superindustria_0003_2018.htm | Leída |
| Concepto SIC sobre obligados al RNBD (rad. 18-36981) | https://sedeelectronica.sic.gov.co/sites/default/files/normatividad/042018/18036981RNBDobligados.PDF | Leído (el documento no tiene fecha completa legible) |
| Concepto SIC 21-17773 de 2021 (reporte de incidentes) | https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/cumplimiento-de-la-obligacion-del-reporte-de-incidentes-de-seguridad | Leído |
| Circular Externa SIC 005 de 2017 (normograma Cancillería) | https://cancilleria.gov.co/normograma/compilacion/docs/circular_superindustria_0005_2017.htm | Leída |
| Circular Externa SIC 002 de 2025 (normograma Cancillería) | https://cancilleria.gov.co/normograma/compilacion/docs/circular_superindustria_0002_2025.htm | Leída |
| Decreto 1377 de 2013 (Función Pública, PDF) | https://www1.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=53646 | Leídos arts. 24 a 27 |
| Ley 1581 de 2012 (normograma DIAN) | https://normograma.dian.gov.co/dian/compilacion/docs/ley_1581_2012.htm | Leída |
| Concepto Función Pública 264501 de 2020 | https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=137536 | Leído |
| Decreto 0268 de 2025, Distrito de Medellín | https://www.medellin.gov.co/es/wp-content/uploads/2025/05/GACETA-OFICIAL-5580-POLITICA-TRATAMIENTO.-DATOS.pdf | Leído en parte |
| Guía SIC sobre datos personales en entidades estatales (2021) y Guía de gestión de incidentes (2020) | www.sic.gov.co | **No se pudieron abrir** (el sitio no respondió a la lectura automática) |
| Consulta pública del RNBD | rnbd.sic.gov.co | **No consultada** |
