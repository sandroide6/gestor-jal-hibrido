# Plan de implementación institucional, hoja de ruta y cronograma

**Corte:** 26-11-2026 · **Estado:** [Propuesta]. Ninguna implementación institucional está aprobada. Las fechas son una referencia: cada fase empieza solo cuando se cumple el criterio de la anterior.

## 1. Fases

| Fase | Objetivo | Actividades | Responsables | Depende de | Entregables | Indicadores | Criterio para avanzar |
|---|---|---|---|---|---|---|---|
| **0. Diagnóstico y planificación** | Saber el estado real y decidir el camino | Este plan; revisión de Albert | Albert, autor | — | Esta carpeta fusionada | Plan aprobado | Albert aprueba el plan y las decisiones D-01 a D-12 |
| **1. Preparación para distribución** | Quitar lo que impide entregar | Fusionar o cerrar PR #45, #46, #47 y #42; cerrar A-3; etiquetar `v2.2.0`; pedir al Pascual Bravo y al Distrito las respuestas A-1 a A-3 y B-1; preparar política de datos (modelo existente); mejoras M-12 y M-13 si se aprueban | Autor, Albert, jurídica de la Pascual Bravo y del Distrito | Fase 0 | Licencia publicada, responsable de datos designado, versión etiquetada | Bloqueantes «Impide» cerrados: 4 de 4 | Titularidad aclarada por escrito y responsable de datos designado |
| **2. Implementación piloto** | Probar con 1–2 JAL nuevas | Protocolo etapas 1–15; cada JAL piloto con su propia instalación y sus cuentas; medir consumo real | Coordinador, RT, JAL piloto | Fase 1 | Informe del piloto | ≥ 80 % de documentos de la JAL piloto emitidos en el Gestor; 0 incidentes de datos; p95 de creación < 30 s; instalación en verde | Indicadores en meta durante 4 semanas seguidas |
| **3. Validación y ajustes** | Corregir lo que el piloto mostró | Encuesta a usuarios (I-09), ajustes de plantillas, manuales y, si se aprueban, de software; reemplazar estimaciones de capacidad por datos | Coordinador, RT, autor (si está) | Fase 2 | Informe de validación; versión ajustada | Satisfacción ≥ 4/5; tareas del manual hechas sin ayuda por ≥ 80 % de usuarios | JAL piloto firma la validación (etapa 16) |
| **4. Transferencia tecnológica** | Que el sistema no dependa del autor | Pasar la instalación de la Comuna 12 a cuentas de la JAL, regenerar secretos, designar la entidad que asumirá la coordinación, capacitar al RT, ensayo de restauración hecho por el receptor | Autor, entidad coordinadora | Fase 3 | [Acta de entrega](formatos/ACTA_DE_ENTREGA.md) y [aceptación](formatos/ACTA_DE_ACEPTACION.md) | 0 cuentas personales en producción; restauración ensayada por el receptor | Actas firmadas; el RT despliega una versión sin ayuda |
| **5. Distribución progresiva** | Llevarlo al resto de Medellín por olas | Olas de 4–6 JAL, cada una con su propia instalación | Coordinación | Fase 4 | JAL incorporadas con actas | JAL activas; instalaciones en verde | Cada ola cerrada con sus actas |
| **6. Expansión territorial** | Otros municipios | Presentación a otros municipios; cada JAL del municipio abre su instalación con el paquete | El municipio interesado | Fase 5 con ≥ 5 JAL estables | Paquete de instalación probado por un tercero | Un municipio instalado sin ayuda del autor | Instalación externa verificada |
| **7. Sostenibilidad y mejora continua** | Mantenerlo vivo | Revisión mensual de límites, actualizaciones de seguridad, revisión anual de condiciones de proveedores y del plan | Coordinación, cada JAL, comunidad de mantenimiento | Fase 4 | Informe anual | Respaldos verdes ≥ 95 % de los días; versiones de seguridad en < 30 días | — |

## 2. Cronograma de referencia

Supone que las respuestas institucionales llegan a tiempo; si no llegan, la fase 1 se alarga y todo se corre.

| Fase | Dic 2026 | Ene 2027 | Feb | Mar | Abr | May | Jun | Jul–Dic 2027 | 2028 |
|---|---|---|---|---|---|---|---|---|---|
| 0. Diagnóstico | ■ | | | | | | | | |
| 1. Preparación | ■ | ■ | ■ | | | | | | |
| 2. Piloto | | | ■ | ■ | ■ | | | | |
| 3. Validación | | | | | ■ | ■ | | | |
| 4. Transferencia | | | | | | ■ | ■ | | |
| 5. Distribución | | | | | | | ■ | ■ | |
| 6. Expansión | | | | | | | | | ■ |
| 7. Sostenibilidad | | | | | | | ■ | ■ | ■ |

**Punto crítico:** la fase 4 debería terminar **antes de que el autor termine su servicio**. Si esa fecha llega antes de mayo de 2027, la transferencia de la instalación de la Comuna 12 se adelanta y se hace aunque el piloto no haya terminado (ver [continuidad](11_CONTINUIDAD_Y_RESPALDOS.md) §3).

## 3. Orden exacto de ejecución (lo primero, primero)

1. Albert revisa y aprueba este plan (o pide cambios).
2. Decidir las PR abiertas: #46 (licencia), #47 (privacidad en el navegador), #45 (investigación, con renumeración de carpeta), #42 (depuración visual).
3. Decidir y cerrar A-3 (firma al crear el documento).
4. Etiquetar la versión estable (`v2.2.0`) y cerrar las secciones «Sin publicar» del `CHANGELOG.md`.
5. Enviar a la I.U. Pascual Bravo y al Distrito las preguntas A-1 a A-3, B-1 y D-1 a D-3 (requiere autorización para contactar).
6. Con la respuesta: publicar la licencia y el aviso de autoría; adoptar la política de datos.
7. Definir la entidad que asumirá la coordinación del programa.
8. Pasar la instalación de la Comuna 12 a cuentas de la JAL (correo de la JAL, sin tarjeta) y regenerar secretos.
9. Aprobar o no las mejoras M-07 a M-13.
10. Invitar a 1–2 JAL piloto (requiere autorización), que abran sus cuentas, y aplicar el protocolo.
11. Validar, ajustar y firmar actas.
12. Distribuir por olas y, después, a otros municipios.

## 4. Indicadores de seguimiento

| Indicador | Meta | Fuente |
|---|---|---|
| JAL activas que emiten al menos un documento al mes | Todas las incorporadas | Libro de radicación |
| Documentos emitidos fuera del aplicativo en las JAL incorporadas | < 20 % | Encuesta trimestral |
| Respaldos verificados | ≥ 95 % de los días | GitHub Actions |
| Incidentes de seguridad o de datos | 0 graves | Registro de incidentes |
| Instalaciones en verde | 100 % | Revisión mensual y lista de estado (M-13) |
| Tiempo de atención de soporte de primer nivel | < 2 días hábiles | Registro de soporte |
| Usuarios que completan las tareas básicas sin ayuda | ≥ 80 % | Evaluación de capacitación |
| Costo monetario de operación | 0 | Paneles de facturación |
