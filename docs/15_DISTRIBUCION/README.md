# 15 · Distribución e implementación institucional

Carpeta del **plan maestro de distribución** del Gestor JAL (26-11-2026): cómo se entregará, distribuirá, implementará, administrará y mantendrá el software en otras JAL de Medellín y de Colombia, sin rehacer el desarrollo.

**Empiece por:** [01_PLAN_MAESTRO_DE_DISTRIBUCION.md](01_PLAN_MAESTRO_DE_DISTRIBUCION.md) (informe consolidado de 10 preguntas, hoja de ruta y decisiones para aprobar). Para presentar a ediles y entidades: [PROPUESTA_EJECUTIVA_DE_IMPLEMENTACION.md](PROPUESTA_EJECUTIVA_DE_IMPLEMENTACION.md).

**Estado:** propuesta, salvo el modelo de distribución, que Albert decidió el 26-11-2026: **cada JAL con su propia instalación y sus propias cuentas**. Nada de lo que aquí se describe se ha ejecutado. Etapa solo de investigación y documentación: sin cambios en el aplicativo, la arquitectura, la licencia ni producción; sin cuentas ni recursos nuevos; sin contacto con instituciones; sin datos personales reales.

## Contenido

| # | Documento | Para quién |
|---|---|---|
| 01 | [Plan maestro e informe consolidado](01_PLAN_MAESTRO_DE_DISTRIBUCION.md) | Albert, directivos |
| 02 | [Diagnóstico técnico](02_DIAGNOSTICO_TECNICO.md) | Técnicos, supervisión |
| 03 | [Investigación territorial](03_INVESTIGACION_TERRITORIAL.md) | Directivos, coordinación |
| 04 | [Modelo de distribución seleccionado](04_MODELO_DE_DISTRIBUCION.md) | Directivos, técnicos |
| 05 | [Infraestructura gratuita](05_INFRAESTRUCTURA_GRATUITA.md) | Técnicos |
| 06 | [Capacidad y escalabilidad](06_CAPACIDAD_Y_ESCALABILIDAD.md) | Técnicos |
| 07 | [Protocolo de incorporación de nuevas JAL](07_PROTOCOLO_DE_INCORPORACION.md) | Coordinación de implementación |
| 08 | [Plan de implementación y cronograma](08_PLAN_DE_IMPLEMENTACION_Y_CRONOGRAMA.md) | Directivos |
| 09 | [Sistema de configuración y versiones](09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md) | Técnicos |
| 10 | [Seguridad, privacidad y cumplimiento](10_SEGURIDAD_PRIVACIDAD_Y_CUMPLIMIENTO.md) | Jurídica, técnicos |
| 11 | [Continuidad, respaldos y sostenibilidad](11_CONTINUIDAD_Y_RESPALDOS.md) | Coordinación, técnicos |
| 12 | [Propuesta de licenciamiento](12_PROPUESTA_DE_LICENCIAMIENTO.md) | Autor, jurídica |
| 13 | [Transferencia tecnológica y retiro](13_TRANSFERENCIA_TECNOLOGICA.md) | Coordinación, autor |
| 14 | [Plan de capacitación](14_PLAN_DE_CAPACITACION.md) | Coordinación |
| 15 | [Matriz de riesgos](15_MATRIZ_DE_RIESGOS.md) | Todos |
| 16 | [Integración futura](16_INTEGRACION_FUTURA.md) | Directivos |
| — | [Manuales](manuales/): instalación, configuración, usuario, administración y mantenimiento | Según el rol |
| — | [Formatos](formatos/): F-01 lista de verificación, F-02 acta de entrega, F-03 acta de aceptación, F-04 formulario de diagnóstico | Coordinación, JAL |
| — | [Propuesta ejecutiva](PROPUESTA_EJECUTIVA_DE_IMPLEMENTACION.md) | Ediles, entidades |

## Qué reutiliza y no repite

| Tema | Fuente vigente |
|---|---|
| Estado, auditoría y cierre 2.1.0 | [`13_CIERRE/`](../13_CIERRE/) |
| Configuración institucional y radicado | [`14_CONFIGURACION_INSTITUCIONAL/`](../14_CONFIGURACION_INSTITUCIONAL/) |
| Multi-JAL (brechas MJ-01 a MJ-06) | [`08_REPLICACION/ESTRATEGIA_MULTIJAL.md`](../08_REPLICACION/ESTRATEGIA_MULTIJAL.md) |
| Instalación, respaldo, incidentes, mantenimiento | [`06_DESPLIEGUE/`](../06_DESPLIEGUE/), [`07_OPERACION/`](../07_OPERACION/), [`13_CIERRE/MAINTENANCE_GUIDE.md`](../13_CIERRE/MAINTENANCE_GUIDE.md) |
| Transferencia técnica | [`12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md`](../12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md) |
| Investigación de las 21 JAL, fichas e instrumentos de campo | PR #45 (sin fusionar; carpeta `14_INVESTIGACION_TERRITORIAL`, a renumerar) |
| Paquete jurídico (informe, matriz normativa, preguntas, modelos de autorización) | Carpeta del proyecto `auditoria-juridica-2026-11-20/`, fuera del repositorio |

## Versiones institucionales

Las versiones en PDF y Word para entregar o imprimir (propuesta ejecutiva, informe consolidado, protocolo, manual de usuario, formatos F-01 a F-04) se guardan en la carpeta del proyecto `distribucion-2026-11-26/`, fuera del repositorio, para no versionar archivos binarios que se desactualizan. Se generan desde estos Markdown.

## Marcas que usan los documentos

**[Verificado]** comprobado en el código, una prueba o una fuente oficial con fecha · **[Documentado]** según un documento del proyecto · **[Estimación]** cálculo propio, a confirmar · **[Inferencia]** deducción razonable · **[Pendiente]** no se pudo comprobar · **[Propuesta]** recomendación sin aprobar.
