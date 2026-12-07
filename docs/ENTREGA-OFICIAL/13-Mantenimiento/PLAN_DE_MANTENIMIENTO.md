# Plan de mantenimiento

**Fecha:** 30-11-2026 · **Estado:** EN PROCESO (plan listo; responsables por designar).

Este plan **reúne en un solo calendario** las tareas que ya están descritas en la [Guía de mantenimiento](../../13_CIERRE/MAINTENANCE_GUIDE.md) §2, [Operación y mantenimiento](../../07_OPERACION/OPERACION_Y_MANTENIMIENTO.md) §3, el [Manual de mantenimiento de distribución](../../15_DISTRIBUCION/manuales/MANUAL_DE_MANTENIMIENTO.md) y el [Runbook](../../07_OPERACION/RUNBOOK_INCIDENTES.md). El **cómo** detallado está en esos documentos; aquí se dice **qué, cuándo y quién**.

## Quién

| Sigla | Rol | Persona |
|---|---|---|
| AF | Administrador funcional de la JAL (rol Administrador) | ____ |
| AS | Administrador suplente | ____ |
| RT | Responsable técnico | ____ |
| ED | Ediles | — |
| DS | Dueño del servicio (quien decide y aprueba gastos) | ____ |
| RTD | Responsable del tratamiento de datos | ____ |

## Diarias

| Tarea | Quién | Cómo | Si falla |
|---|---|---|---|
| Ver si llegó un aviso de falla («Respaldo diario» o «Monitor y keepalive» en rojo) | RT | Correo de GitHub o webhook de avisos. Solo avisa si falla | [Runbook](../../07_OPERACION/RUNBOOK_INCIDENTES.md) |
| (Versión Windows) Encender el Gestor y confirmar que abre | AF | Acceso del Escritorio | [Recuperación](../07-Manuales/MANUAL_DE_RECUPERACION.md) |

## Semanales

| Tarea | Quién | Cómo |
|---|---|---|
| «Respaldo diario» con al menos una ejecución verde en los últimos 2 días | RT | GitHub › Actions |
| La app abre e inicia sesión; `/v1/health` en `ok` | RT | Navegador |
| Revisar los documentos pendientes de revisión | ED, AF | **Buscar documentos › Solo pendientes** |
| (Versión Windows) **Copiar a la memoria** la última copia; guardar la memoria fuera de la oficina | AF | Centro de control |

## Mensuales

| Tarea | Quién | Cómo |
|---|---|---|
| Revisar la **Auditoría** (accesos raros, anulaciones, cambios de configuración) | AF | Pantalla Auditoría |
| Revisar usuarios activos; desactivar a quien ya no esté | AF | Pantalla Usuarios |
| Revisar **Copias de seguridad**: Drive «Conectado» y sin copias en atención | AF | Pantalla Copias de seguridad |
| Preparar la carpeta «Contingencia»: libro de radicación, Excel de reportes y ZIP de copia, en el Drive de la JAL | AF | [Traslado, caso D](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#preparar-ahora-una-vez-al-mes-10-minutos) |
| Descargar un respaldo cifrado y guardarlo fuera de línea | RT | Artefacto de «Respaldo diario» |
| Tamaño de la base (alerta a 350 MB; límite 500 MB) | RT | Paso de tamaño del respaldo o Supabase › Usage |
| Horas de Render y minutos de GitHub (día 20) | RT | Paneles de Billing |
| Que ningún panel tenga método de pago registrado | RT | Paneles |
| Fusionar las actualizaciones de Dependabot que pasen la CI | RT | GitHub › Pull requests |

## Trimestrales

| Tarea | Quién | Cómo |
|---|---|---|
| **Ensayo de restauración** en una base vacía, con registro | RT (aprueba RTD) | `deploy/backup/restaurar.sh` ([Runbook §4](../../07_OPERACION/RUNBOOK_INCIDENTES.md#4-restaurar-un-respaldo)) |
| (Versión Windows) Ensayo de recuperación de la copia de la memoria en otro equipo | RT, AF | [Recuperación §2](../07-Manuales/MANUAL_DE_RECUPERACION.md#2-recuperar-una-copia-en-el-computador-windows) |

## Semestrales

| Tarea | Quién | Cómo |
|---|---|---|
| Revisar plantillas y textos legales con la JAL | AF, JAL | **Tipos de documento** |
| Revisar las condiciones de los planes gratuitos | RT | Páginas oficiales; actualizar `05_INFRAESTRUCTURA_GRATUITA.md` |
| Actualizar dependencias menores | RT | [Guía de mantenimiento §3](../../13_CIERRE/MAINTENANCE_GUIDE.md#3-hacer-un-cambio) |

## Anuales

| Tarea | Quién | Cómo |
|---|---|---|
| Cerrar el año: descargar y archivar el **Libro de radicación** | AF | **Reportes › Libro de radicación** |
| Rotar secretos (cierra todas las sesiones; avisar antes) | RT | [Runbook §5](../../07_OPERACION/RUNBOOK_INCIDENTES.md#5-rotar-secretos) |
| Revisar quién tiene acceso a cada cuenta y los custodios | DS, RT | [Traspaso §5](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md#5-plantilla-de-cuentas-para-cada-jal) |
| Revisar este plan y el de continuidad | DS, RT, AF | — |

## Por evento

| Evento | Tarea | Quién |
|---|---|---|
| Llega o sale una persona | Crear o desactivar su cuenta el mismo día | AF |
| Cambio de periodo de ediles | Desactivar salientes, crear entrantes, revisar cargos | AF |
| Cambio de custodio o de junta directiva | Entregar y rotar las claves que conocía | DS, RT |
| Versión nueva | Respaldo antes; probar; publicar; comprobar `/v1/health` y un documento | RT ([Guía §3](../../13_CIERRE/MAINTENANCE_GUIDE.md#3-hacer-un-cambio)) |
| Más de 60 días sin cambios en el repositorio | Reactivar los workflows desactivados | RT |
| Sospecha de filtración | [Operación §5](../../07_OPERACION/OPERACION_Y_MANTENIMIENTO.md#5-cambio-de-claves-ante-sospecha-de-filtración) | RT, RTD |

## Registro

Anote cada tarea hecha: fecha, quién, resultado, observación. Puede usar una hoja simple o el [Formato de registro de resultados](../06-Pruebas-y-Evidencias/FORMATO_REGISTRO_DE_RESULTADOS.md) para los ensayos de restauración.
