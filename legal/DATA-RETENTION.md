# Conservación, eliminación y respaldo de la información

**Gestor Documental JAL · versión 2.1.0 · 20-11-2026**

> **Propuesta.** Los plazos de conservación de los documentos de archivo **no los decide el software ni el desarrollador**: los fija la tabla de retención documental (TRD) de la entidad, aprobada por su comité. Este documento separa lo que el sistema hace hoy, lo que exige la norma y lo que falta decidir.

## 1. Dos tipos de información distintos

| Tipo | Qué es | Quién decide cuánto se guarda |
|---|---|---|
| **Documentos de archivo** | Los certificados, constancias, citaciones y comunicados emitidos, con su radicado | La entidad, con su **TRD** (Ley 594 de 2000, art. 24; Acuerdo AGN 001 de 2024) |
| **Datos operativos del sistema** | Cuentas de usuarios, registro de auditoría, notificaciones, copias temporales, copias en el navegador, respaldos | El responsable del tratamiento, según la finalidad (Ley 1581 de 2012, principio de finalidad; Decreto 1074 de 2015, art. 2.2.2.25.2.8) |

## 2. Obligaciones institucionales (no del software)

Verificadas el 20-11-2026 (fuentes en [`LEGAL-COMPLIANCE-MATRIX.md`](LEGAL-COMPLIANCE-MATRIX.md)):

- **Ley 594 de 2000.** Las entidades públicas deben tener programas de gestión documental (art. 21) y las TRD son obligatorias (art. 24).
- **Decreto 1080 de 2015.** Toda entidad del Estado, también del orden distrital, debe tener un Programa de Gestión Documental (art. 2.8.2.5.10) y los instrumentos archivísticos, entre ellos la TRD (art. 2.8.2.5.8). Los documentos electrónicos de archivo deben conservar autenticidad, integridad, fiabilidad y disponibilidad (arts. 2.8.2.7.1 y 2.8.2.7.2).
- **Acuerdo AGN 001 de 2024** (Acuerdo Único de la Función Archivística, vigente; derogó, entre otros, los Acuerdos 004 de 2019 y 003 de 2015). Regula la TRD, el expediente electrónico, el radicado y el borrado seguro.

**Interpretación:** como la JAL no tiene personería jurídica propia (concepto 264501 de 2020 de Función Pública), lo previsible es que sus documentos se integren al sistema de gestión documental y a la TRD del **Distrito de Medellín**. Debe confirmarlo el archivo del Distrito.

## 3. Qué hace hoy el sistema (comprobado en el código)

| Información | Conservación actual | Eliminación actual |
|---|---|---|
| Registro de cada documento (datos del ciudadano, radicado, huella) | Indefinida | Solo borrado **lógico** (`deleted_at`): desaparece de la pantalla, pero el registro sigue en la base |
| Archivos Word y PDF en la base (bandeja) | Hasta que haya dos copias verificadas en otros destinos | Automática al verificar las copias |
| Copia temporal en Supabase Storage | 7 días por defecto (`TEMP_RETENTION_DAYS`) después de tener copia en Drive y en el equipo | Automática, con registro en la auditoría |
| Archivos en Google Drive | Indefinida; los de más de 730 días son candidatos a archivo histórico | Solo con un procedimiento manual que exige copia verificada en el equipo y en un disco externo. Va a la papelera de Drive (30 días) |
| Copia en el equipo de la JAL y disco externo | Indefinida | Manual |
| Copia en el navegador (modo sin conexión) y firmas guardadas | Indefinida en la versión 2.1.0. **Con la PR técnica de esta revisión (pendiente de fusión)**: los documentos ya guardados en el servidor se borran al abrir la aplicación y al cerrar sesión; las firmas, al cerrar sesión | Automática tras la fusión |
| Respaldo cifrado de la base (GitHub) | 30 días | Automática (GitHub) |
| Registro de auditoría (incluye las cédulas consultadas y las IP) | Indefinido | No hay |
| Usuarios | Indefinido mientras estén activos o desactivados | El administrador puede borrar definitivamente a un usuario **sin documentos**; los demás solo se desactivan |

## 4. Propuesta de criterios, pendiente de aprobación

| Información | Criterio propuesto | Quién aprueba |
|---|---|---|
| Documentos emitidos | El plazo de la TRD para la serie que corresponda (por ejemplo, "certificaciones" o "comunicaciones oficiales"). **Mientras no haya TRD, no se elimina nada** | Comité de archivo del Distrito o de la entidad responsable |
| Formato de conservación | Conservar el **PDF** como versión final; el Word es un borrador de trabajo. Evaluar PDF/A si el archivo lo exige | Archivo de la entidad |
| Registro de auditoría | Al menos el mismo plazo que los documentos que respalda, porque prueba quién hizo cada actuación | Responsable del tratamiento |
| Usuarios desactivados | Conservar nombre y rol mientras existan documentos o registros de auditoría a su nombre; borrar firma y segundo factor al desactivar | Responsable del tratamiento |
| Copias temporales y del navegador | Lo mínimo técnico necesario (ya implementado) | — |
| Respaldos | 30 días de respaldos diarios, más uno mensual fuera de la nube guardado por la entidad `[propuesta]` | Responsable del tratamiento |

## 5. Solicitudes de supresión de un ciudadano

1. El responsable revisa si existe un deber legal de conservar el documento (TRD). Si existe, **no se suprime**; se informa al titular la razón.
2. Si no existe, el administrador elimina el documento en el sistema (borrado lógico) y, con un procedimiento técnico supervisado, elimina el registro y los archivos de la base, Storage, Drive y las copias locales. Los respaldos cifrados desaparecen al vencer sus 30 días.
3. Se deja constancia en la auditoría y se responde al titular dentro de los plazos de la Ley 1581 (15 días hábiles para reclamos).

**Brecha técnica:** hoy no hay una función de supresión definitiva en la pantalla. Se recomienda desarrollarla **después** de que exista la TRD, para no construir un borrado que contradiga las reglas de archivo.

## 6. Radicado y documentos electrónicos: diferencias con el Acuerdo 001 de 2024

| Requisito del Acuerdo 001 de 2024 | Sistema | Estado |
|---|---|---|
| Consecutivo que vuelve a 1 cada 1 de enero, sin saltos, repetidos ni corregidos, con fecha y hora (art. 4.2.3, numeración por confirmar en el texto oficial) | Consecutivo por año, asignado en la misma transacción que crea el documento (sin huecos si falla), con fecha y hora. **Es un consecutivo por tipo de trámite**, no uno único. En la versión 2.1.0 el año se tomaba en hora UTC (desde las 7:00 p. m. del 31 de diciembre salía el año siguiente); **corregido en la PR técnica**, pendiente de fusión | Cumplimiento **parcial**: confirmar con el archivo si se acepta un consecutivo por tipo o si la JAL debe usar el radicado de la ventanilla única del Distrito |
| Integridad y autenticidad del documento electrónico | Huella SHA-256 de cada archivo emitido, guardada y verificada en cada copia | Implementado |
| Expediente electrónico con índice y metadatos, plan de preservación digital | No | **Brecha**; corresponde a la entidad decidir si este sistema hace parte de su SGDEA |
