# I-06 · Matriz de necesidades

Una fila por necesidad identificada en la JAL. La columna "Fuente" debe citar el instrumento (I-01 a I-04) y la fecha. La plantilla en hoja de cálculo está en [`06_BASES_DE_DATOS/plantilla_matriz_necesidades.csv`](../06_BASES_DE_DATOS/plantilla_matriz_necesidades.csv).

## Columnas

| Columna | Contenido |
|---|---|
| ID | `NEC-<código JAL>-<n>`, p. ej. `NEC-05-03` |
| Necesidad | Redacción en términos del problema, no de la solución ("No se encuentran certificados anteriores") |
| Categoría | Elaboración · Numeración · Firma · Archivo · Datos personales · Infraestructura · Competencias · Coordinación |
| Fuente | Instrumento, fecha, cargo de quien la expresó |
| Frecuencia del problema | 1–5 |
| Impacto en la atención | 1–5 |
| Riesgo legal o de pérdida | 1–5 |
| Esfuerzo con el Gestor JAL (inverso) | 5 = ya lo resuelve · 3 = configuración · 1 = desarrollo nuevo |
| Disposición de la JAL | 1–5 |
| Puntaje | Fórmula de la [metodología](../04_DIAGNOSTICOS/DIAGNOSTICO_ORIGINAL_Y_METODOLOGIA_REPLICABLE.md#22-criterios-de-priorización-de-necesidades) |
| Respuesta del Gestor JAL | Función existente que la atiende, o "no cubierta" |
| Tipo de respuesta | Transversal · Configurable · Adaptación · Fuera de alcance |
| Responsable | Rol propuesto |
| Estado | Identificada · Validada por la JAL · Atendida · Descartada |

## Ejemplo ilustrativo (no son datos reales)

| ID | Necesidad | Categoría | Fuente | Frec. | Imp. | Riesgo | Esf. | Disp. | Puntaje | Respuesta | Tipo |
|---|---|---|---|---|---|---|---|---|---|---|---|
| NEC-XX-01 | Los certificados no llevan número consecutivo | Numeración | Ejemplo | 5 | 4 | 4 | 5 | 4 | 87 | Radicado automático | Transversal |
| NEC-XX-02 | La firma del presidente no está cuando se necesita | Firma | Ejemplo | 3 | 4 | 2 | 5 | 3 | 68 | Emisión a nombre de un edil con firma registrada | Configurable |
| NEC-XX-03 | Se necesita registrar actas de sesión | Elaboración | Ejemplo | 2 | 2 | 3 | 3 | 3 | 51 | Plantilla de acta como nuevo tipo | Configurable |

Cálculo del primer ejemplo: (5×0,20 + 4×0,30 + 4×0,25 + 5×0,15 + 4×0,10) / 5 × 100 = (1,0 + 1,2 + 1,0 + 0,75 + 0,4) / 5 × 100 = 87.
