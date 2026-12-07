# Integración futura: Desde el Código y Memoria Institucional

**Corte:** 26-11-2026 · **Estado:** [Propuesta]. Nada de esto se ha implementado y nada es requisito para implementar el Gestor JAL.

## 1. Qué es cada cosa

| Iniciativa | Qué hace | Dónde vive | Estado |
|---|---|---|---|
| **Gestor JAL** | Emite y guarda los documentos de la operación diaria, con radicado, firma y auditoría | Este repositorio; nube gratuita | En producción en la Comuna 12 |
| **Memoria Institucional** | Busca y recupera conocimiento en documentos históricos (actas, informes) | Otro proyecto, otro repositorio; programa local en un computador (prueba del 23-11-2026), con arquitectura distinta (SQLite) | Prototipo en evaluación |
| **Desde el Código** | Iniciativa de divulgación y formación (tráiler y material audiovisual en la carpeta del proyecto) | Material de comunicación | En preparación |

Fuentes: [Estado real del proyecto](../00_LEEME/ESTADO_REAL_DEL_PROYECTO.md) §2 (aclara que la arquitectura de Memoria Institucional no corresponde a este repositorio); hilos «Evaluar Memoria Institucional y probar búsqueda» y «Auditar Desde el Código y Gestor JAL».

## 2. Principio: compatibles, no dependientes

- El Gestor JAL **no llama** a Memoria Institucional ni la necesita para funcionar.
- Memoria Institucional **lee** lo que el Gestor JAL ya produce en formatos abiertos; no se conecta a su base.
- Ninguna integración puede agregar costos, APIs de pago, modelos de IA obligatorios ni cuentas personales al Gestor JAL.
- Cada JAL decide si conecta su archivo a Memoria Institucional.

## 3. Puntos de contacto que ya existen (sin desarrollar nada)

| Salida del Gestor JAL | Formato | Uso en Memoria Institucional |
|---|---|---|
| Documentos definitivos en el Drive de la JAL | PDF y Word | Fuente de indexación (lectura) |
| Libro de radicación anual | Excel | Índice con radicado, fecha, tipo y estado |
| Exportación por JAL | Zip con PDF y metadatos | Carga inicial o periódica |

## 4. Contrato mínimo de compatibilidad [Propuesta]

1. **Identificador estable:** el radicado (`AÑO-CÓDIGO-SERIE-CONSECUTIVO`) es la llave para enlazar un documento entre los dos sistemas.
2. **Metadatos mínimos** en la exportación: radicado, fecha y hora, tipo de documento, serie, estado (vigente o anulado), JAL. Sin datos personales del ciudadano salvo que el responsable del tratamiento lo autorice.
3. **Documentos anulados** se marcan como tales; Memoria Institucional no debe presentarlos como vigentes.
4. **Datos personales:** la búsqueda sobre documentos con datos de ciudadanos requiere la misma base legal y el mismo responsable del tratamiento; por defecto se indexan solo actas, comunicados y documentos sin datos sensibles.
5. **Sin IA obligatoria:** si Memoria Institucional usa un modelo de lenguaje, debe ser opcional, local o gratuito, y nunca recibir datos personales sin autorización.

## 5. Cuándo considerarlo

Después de la fase 4 (transferencia), con al menos una JAL que lo pida y con el responsable del tratamiento de acuerdo. Hasta entonces, la implementación del Gestor JAL se hace de forma completamente independiente.
