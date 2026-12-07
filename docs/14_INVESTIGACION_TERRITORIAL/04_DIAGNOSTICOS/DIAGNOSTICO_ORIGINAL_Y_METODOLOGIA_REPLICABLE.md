# Diagnóstico original y metodología replicable

## 1. Cómo se diagnosticó la Comuna 12 (lo que dicen las evidencias)

Se revisaron las actas de acompañamiento técnico en formato **FO-FOCI-104 v2** de la Secretaría de Participación Ciudadana – Subsecretaría de Organización Social y las evidencias técnicas del informe de actividades del contrato PS 2779:

| Evidencia | Período | Qué registra |
|---|---|---|
| `AcC12_220926_DiagnosticoReqJAL` (acta) | 01 a 30-09-2026 | "Diagnóstico y levantamiento de requerimientos tecnológicos de la JAL". Revisión y actualización continua, de forma remota, de qué debía cubrir cada módulo (generación de documentos, radicación, usuarios y roles, auditoría) "a partir del uso real de la herramienta por parte de la corporación". Sin reunión presencial formal |
| `AcTecC12_220926_DiagnosticoReqJAL` (evidencia técnica) | 20-08 a 22-09-2026 | Requerimientos derivados de una auditoría técnica del sistema, clasificados por categoría (rendimiento, configuración, funcional) y priorizados "según su impacto en la continuidad del servicio para los usuarios de la JAL y su severidad técnica" |
| `AcC12_251026_DiagReq` (acta) | 01 a 31-10-2026 | "Diagnóstico técnico y de seguridad": auditoría con línea base, hallazgos clasificados por severidad, seguimiento a los requerimientos del 22-09-2026 y pendientes P1 a P8 |
| Decisión del 09-09-2026 | — | Modo sin conexión por conectividad irregular en la sede (citada en la matriz de requisitos) |

### Caracterización del método original

| Rasgo | Descripción |
|---|---|
| Tipo | Diagnóstico **iterativo y basado en el uso**: los requerimientos surgieron de observar y atender el uso real del aplicativo, no de una encuesta inicial |
| Técnicas | Observación del uso, retroalimentación directa de auxiliares y ediles, auditoría técnica del sistema, registro en actas mensuales |
| Priorización | Impacto en la continuidad del servicio y severidad técnica (seguridad, errores funcionales, rendimiento, configuración) |
| Registro | Acta institucional FO-FOCI-104 y evidencia técnica mensual con marcación de evidencias del contrato |
| Fortalezas | Requerimientos anclados en problemas reales; ciclo corto entre diagnóstico y solución |
| Debilidades para replicar | No hubo línea base cuantitativa (tiempos, volumen, errores); no hay instrumentos estandarizados ni caracterización de usuarios (edad, experiencia digital) ni de equipos; depende de que el sistema ya esté instalado; un solo informante técnico |

**Conclusión:** el método original es válido para mejorar un sistema en uso, pero **no sirve tal cual** para decidir si conviene llevarlo a otra JAL. Para eso hace falta diagnosticar **antes** de instalar y con instrumentos comparables entre JAL.

## 2. Metodología estandarizada para cualquier JAL

Conserva lo que funcionó (anclaje en tareas reales, priorización por impacto y severidad, registro en acta FO-FOCI-104) y agrega lo que faltó (línea base, instrumentos comunes, caracterización de usuarios y equipos).

### 2.1 Etapas

| # | Etapa | Instrumentos | Producto | Duración estimada [Hipótesis] |
|---|---|---|---|---|
| 0 | Autorización y acercamiento | Carta de presentación aprobada por el responsable; [I-00 Consentimiento](../05_INSTRUMENTOS/I00_CONSENTIMIENTO_INFORMADO.md) | Interlocutor designado por la JAL y consentimiento firmado | 1 a 2 semanas (depende de la JAL) |
| 1 | Caracterización institucional | [I-03 Formulario de caracterización](../05_INSTRUMENTOS/I03_FORMULARIO_DE_CARACTERIZACION.md) | Ficha de la JAL completa (sección "campo") | 45 min |
| 2 | Entrevista | [I-02 Entrevista semiestructurada](../05_INSTRUMENTOS/I02_ENTREVISTA_SEMIESTRUCTURADA.md) con presidencia o secretaría y con quien emite documentos | Transcripción resumida y codificada | 40 a 60 min por persona |
| 3 | Observación de un trámite | [I-04 Guía de observación](../05_INSTRUMENTOS/I04_GUIA_DE_OBSERVACION.md), con un caso ficticio | Tiempo, pasos, errores y puntos de dolor del método actual (**línea base**) | 30 min |
| 4 | Encuesta a usuarios | [I-01 Encuesta](../05_INSTRUMENTOS/I01_ENCUESTA_DE_NECESIDADES_Y_USO.md) a ediles y personal de apoyo | Perfil digital y necesidades declaradas | 15 min por persona |
| 5 | Infraestructura | [I-08 Evaluación de infraestructura](../05_INSTRUMENTOS/I08_EVALUACION_DE_INFRAESTRUCTURA.md) | Equipos, navegador, conectividad, impresión | 30 min |
| 6 | Madurez digital | [I-07 Índice de madurez digital](../05_INSTRUMENTOS/I07_INDICE_DE_MADUREZ_DIGITAL.md) | Puntaje 0–100 por dimensión | Gabinete |
| 7 | Análisis | [I-06 Matriz de necesidades](../05_INSTRUMENTOS/I06_MATRIZ_DE_NECESIDADES.md) y [I-05 Listas de verificación](../05_INSTRUMENTOS/I05_LISTAS_DE_VERIFICACION.md) | Necesidades priorizadas, compatibilidad con el Gestor JAL y decisión sugerida | Gabinete |
| 8 | Devolución | Informe de diagnóstico individual + acta FO-FOCI-104 | La JAL valida o corrige el diagnóstico | 30 min |
| 9 | Evaluación posterior | [I-09 Evaluación de resultados](../05_INSTRUMENTOS/I09_EVALUACION_DE_RESULTADOS.md) a 30 y 90 días | Comparación con la línea base | 45 min |

### 2.2 Criterios de priorización de necesidades

Se mantiene el criterio original y se le dan pesos explícitos para que sea comparable:

| Criterio | Peso | Escala |
|---|---|---|
| Impacto en la atención al ciudadano | 30 % | 1 (bajo) a 5 (alto) |
| Frecuencia del trámite | 20 % | 1 (ocasional) a 5 (diario) |
| Riesgo legal o de pérdida de información | 25 % | 1 a 5 |
| Esfuerzo para resolverlo con el Gestor JAL (inverso) | 15 % | 5 (ya lo resuelve) a 1 (requiere desarrollo) |
| Disposición de la JAL | 10 % | 1 a 5 |

Puntaje = Σ (valor × peso) / 5 × 100. Mayor o igual a 70: prioridad alta.

### 2.3 Decisión al final del diagnóstico

| Resultado | Condición | Siguiente paso |
|---|---|---|
| **Apta para piloto** | Madurez ≥ 40, infraestructura mínima cumplida (lista L-2), necesidad prioritaria cubierta por el Gestor JAL, interlocutor designado | Configuración |
| **Apta con apoyo** | Cumple lo anterior salvo infraestructura o madurez < 40 | Plan de apoyo (equipo, conectividad, más capacitación) antes de configurar |
| **No prioritaria** | La necesidad principal no es documental o ya está cubierta por otra herramienta | Registrar y no instalar |
| **Aplazada** | Falta consentimiento, interlocutor o condición jurídica | Volver a contactar en la fecha acordada |

### 2.4 Calidad del dato

- Dos personas del equipo codifican las entrevistas por separado en al menos el 20 % de los casos; se registran las diferencias.
- La observación usa un **caso ficticio estándar** (Certificado de Residencia de una persona inventada) para que los tiempos sean comparables entre JAL.
- Toda cifra del diagnóstico queda con su fuente: instrumento, fecha y quién la recogió.
