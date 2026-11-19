# Informe general de investigación

**Fecha de corte:** 19-11-2026 · **Fase ejecutada:** A, documental · **Fase pendiente:** B, de campo ([metodología](METODOLOGIA_DE_INVESTIGACION.md))

Este informe reúne los resultados. El detalle y la evidencia están en los documentos que se enlazan; aquí no se repiten.

## 1. Pregunta de investigación

¿Es viable replicar el Gestor JAL, hoy en uso en la JAL de la Comuna 12, en las 21 JAL de Medellín (16 comunas y 5 corregimientos)? Si lo es, ¿con qué modelo, en qué orden y bajo qué condiciones?

## 2. Qué se hizo y qué no

| Actividad | Estado |
|---|---|
| Línea base del Gestor JAL: código, documentación, auditoría final del 19-11 | **Hecho** ([línea base](../01_CONTEXTO/LINEA_BASE_DEL_GESTOR_JAL.md)) |
| Caracterización documental de las 21 JAL | **Hecho**: 21 fichas y base territorial ([fichas](../03_CARACTERIZACION_JAL/README.md), [CSV](../06_BASES_DE_DATOS/README.md)) |
| Revisión del ecosistema digital distrital | **Hecho** con fuentes públicas ([ecosistema](ECOSISTEMA_DIGITAL_DISTRITAL.md)) |
| Revisión normativa | **Hecho en parte**: varias normas quedaron sin leer por bloqueo de las fuentes ([marco normativo](../10_NORMATIVA/MARCO_NORMATIVO.md)) |
| Límites reales de los servicios gratuitos | **Hecho**, consultados el 19-11-2026 ([límites](../08_DISTRIBUCION/LIMITES_DE_SERVICIOS_GRATUITOS.md)) |
| Instrumentos de campo I-00 a I-09 | **Diseñados**, sin aplicar ([instrumentos](../05_INSTRUMENTOS/)) |
| Encuestas, entrevistas, observación y diagnóstico por JAL | **Pendiente**: requiere autorización para contactar a las JAL (P-6) |
| Validación de las fichas con cada JAL | **Pendiente** |

No hay entrevistas, encuestas ni estadísticas propias. Las cifras provienen de fuentes publicadas y se citan en cada caso.

## 3. Hallazgos

### 3.1 Sobre el territorio

1. Los 21 territorios suman **2.634.570 habitantes** (2025). Van de 5.924 en Palmitas a 221.797 en Belén. [Verificado]
2. **17 de 21** JAL tienen un canal de contacto publicado. Solo **2** usan un buzón @medellin.gov.co (Robledo y Villa Hermosa); las demás usan cuentas gratuitas genéricas. [Verificado]
3. **Ninguna** JAL tiene presencia digital propia verificada. **12** publican un PDL actualizado en 2019 con horizonte 2027. [Verificado]
4. Las sedes, horarios y canales son desiguales, y los corregimientos tienen menos información pública. La conectividad de cada sede no consta en fuentes públicas. [Pendiente de campo]

### 3.2 Sobre la institucionalidad

5. El **Acuerdo 061 de 2026** y su proyecto de decreto reglamentario (v3, art. 15) prevén conectividad, equipos y **plataformas de gestión documental** para las JAL. El análisis de impacto normativo estima $305.400.890 para conectividad y dotación tecnológica. Es la ventana institucional más clara para la expansión. [Verificado]
6. **GeoJAL** (14-06-2026) es un visor de Presupuesto Participativo y de información territorial. No emite documentos con radicado, así que el Gestor JAL lo **complementa** y no lo duplica. [Verificado en la fuente oficial; el alcance completo de GeoJAL está por confirmar]
7. No se encontró una fuente pública sobre el sistema de gestión documental que usa el Distrito para las JAL. Hay que preguntarlo en el acercamiento (riesgo R-05). [Pendiente]
8. Las JAL hacen parte de la administración distrital. Por eso el interlocutor natural para adoptar el software es la **Secretaría de Participación Ciudadana**, y cada JAL decide su uso. [Verificado, N-1]

### 3.3 Sobre el software

9. El Gestor JAL **ya es multi-JAL en su modelo de datos**: aislamiento entre dos JAL probado (S27-S34) y configuración por JAL en la base. No hay que rehacerlo. [Verificado en código y pruebas]
10. Faltan cambios acotados (T-01 a T-07, 40-70 h estimadas): radicado por JAL, alta de JAL, aislamiento impuesto por la base, nombre de la JAL en tiempo de ejecución y plantillas genéricas. [Verificado el problema; la estimación es una hipótesis]
11. Con los planes gratuitos se puede hacer un **piloto**, pero tienen límites que importan: Render suspende a los 15 minutos de inactividad, Supabase Free no incluye respaldos y pausa el proyecto tras una semana sin uso, y ningún proveedor tiene región en Colombia. La operación estable recomendada cuesta **≈ 32 USD/mes**. [Verificado el 19-11-2026]

### 3.4 Sobre lo jurídico y la sostenibilidad

12. Los bloqueos son **jurídicos e institucionales, no tecnológicos**: titularidad del software según el contrato PS 2779, falta de licencia publicada, falta de responsable del tratamiento de datos y cuentas personales en producción (riesgos R-01, R-02, R-10 y R-09).
13. El modelo de licenciamiento propuesto protege la autoría del desarrollador: registro ante la DNDA, acuerdo con el Distrito y licencia Apache-2.0 con NOTICE ([modelo](../10_NORMATIVA/MODELO_DE_LICENCIAMIENTO_Y_TRANSFERENCIA.md)).

## 4. Conclusión

La expansión es **viable con condiciones** ([estudio de viabilidad](../07_VIABILIDAD/ESTUDIO_DE_VIABILIDAD.md)). Se recomienda:

- una **instalación compartida multi-JAL** con aislamiento por JAL ([plan de distribución](../08_DISTRIBUCION/PLAN_ESTRATEGICO_DE_DISTRIBUCION.md));
- empezar con un piloto de 2 o 3 JAL y crecer por olas a 12 meses ([plan de implementación](../09_IMPLEMENTACION/PLAN_DE_IMPLEMENTACION.md));
- no iniciar sin resolver antes los prerrequisitos P-1 a P-6.

## 5. Limitaciones

- No hay datos de campo. Las fichas describen lo que las JAL publican, no cómo trabajan.
- Varias fuentes no se pudieron leer: MEData, acuerdos locales de PP, PDL de 2015, la Circular SIC 002 de 2025 y la normativa del AGN. Están marcadas en [fuentes.csv](../06_BASES_DE_DATOS/fuentes.csv).
- El correo de El Poblado viene de un estudio previo y no se pudo verificar.
- El número de ediles por JAL (7) es una inferencia a partir del total (147).
