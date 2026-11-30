# Plan de continuidad operativa

**Fecha:** 30-11-2026 · **Estado:** EN PROCESO. Los objetivos de recuperación son un **borrador** pendiente de aprobación por el dueño del servicio y el responsable del tratamiento.

Este plan dice qué hacer para que la JAL **siga atendiendo** si algo falla. No repite los pasos técnicos: enlaza el [Runbook de incidentes](../../07_OPERACION/RUNBOOK_INCIDENTES.md), [Respaldo y restauración](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md), [Trasladar o restaurar](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md) y el [Plan de continuidad de distribución](../../15_DISTRIBUCION/11_CONTINUIDAD_Y_RESPALDOS.md). Roles (AF, RT, DS, RTD): ver el [Plan de mantenimiento](PLAN_DE_MANTENIMIENTO.md#quién).

## 1. Objetivos de recuperación (borrador)

**RPO** = cuánto se puede perder como máximo. **RTO** = cuánto se tarda como máximo en volver a atender.

| Qué | RPO propuesto | RTO propuesto | De dónde sale |
|---|---|---|---|
| Base de datos en la nube (registros, radicados, usuarios) | 24 horas | 1 día hábil | Respaldo diario cifrado ([Respaldo §4](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md#4-política-propuesta-propuesta-pendiente-de-aprobación)) |
| Archivos de los documentos (PDF y Word) en la nube | 0 para los ya guardados en Drive | Un documento: minutos. Todos: menos de una hora con el volumen actual | Drive de la JAL y copias verificadas |
| Versión Windows, con copia semanal en memoria USB | Hasta 7 días (lo hecho desde la última copia a la memoria) | 1 día hábil (instalar y recuperar) | Centro de control. REQUIERE PRUEBA PRESENCIAL |
| Versión Windows, sin copia en memoria y con el disco dañado | **Todo** | — | Las 7 copias automáticas están en el mismo disco |
| Atención al público | — | Inmediato, con el plan de emergencia (escenario 8) | Plantillas Word y libro de contingencia |

Aprobación del borrador: DS ____ · RTD ____ · Fecha ____

## 2. Escenarios y respuesta

| # | Escenario | Cómo se nota | Respuesta | Quién | Detalle |
|---|---|---|---|---|---|
| 1 | Render dormido | «El servidor se está despertando» | Esperar hasta 1 min; si pasa de 2 min, despertarlo con el Deploy Hook | Usuarios, RT | [Runbook §2](../../07_OPERACION/RUNBOOK_INCIDENTES.md#2-render-caído-o-lento) |
| 2 | Render sin horas o caído | Monitor en rojo; no abre | Revisar Events/Logs; volver a la versión anterior si fue un despliegue; si se agotaron horas, esperar al mes siguiente o decidir pago con acta | RT, DS | Runbook §2 y §6 |
| 3 | Supabase pausado o caído | «La base de datos no responde» | *Restore project* en Supabase | RT | [Runbook §1](../../07_OPERACION/RUNBOOK_INCIDENTES.md#1-supabase-pausado-o-base-caída) |
| 4 | Base cerca de 500 MB | Aviso de tamaño | Archivar con respaldo verificado o pasar a plan pago | RT, DS | Runbook §3 |
| 5 | Datos dañados o borrados | Datos raros o faltantes | Restaurar el último respaldo en una base nueva; ajustar el radicado si el respaldo es anterior al último documento | RT | [Recuperación §1](../07-Manuales/MANUAL_DE_RECUPERACION.md#1-restaurar-copias-de-la-nube-técnico) |
| 6 | Drive desconectado | Copias «en atención» | Reconectar Drive con la cuenta de la JAL | AF | Manual del administrador §8 |
| 7 | Pérdida de una cuenta de servicio o del correo titular | No se puede entrar al panel | Recuperación del proveedor con 2FA y códigos de respaldo de los custodios | Custodios, RT | [Traspaso de cuentas](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md) |
| 8 | Nada funciona y hay que atender | El Gestor no abre por horas | **Plan de emergencia**: una persona radica a mano continuando la serie, libro de contingencia, Word; al volver, el RT ajusta el consecutivo antes del primer documento | AF, RT | [Traslado, caso D](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#d-plan-de-emergencia-excel-word-y-drive). REQUIERE VALIDACIÓN JURÍDICA |
| 9 | Hay que salir de la nube (plan gratuito cambia, sin presupuesto) | Decisión | Trasladar al computador con **Trasladar la JAL**, respetando la regla de oro | AF, RT | [Traslado, caso B](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md#b-de-la-nube-al-computador-de-la-jal) |
| 10 | Computador de la JAL dañado o robado (versión Windows) | No enciende | Instalar en otro equipo y recuperar la copia de la memoria; si fue robo, cambiar contraseñas | AF, RT | [Recuperación §2](../07-Manuales/MANUAL_DE_RECUPERACION.md#2-recuperar-una-copia-en-el-computador-windows) |
| 11 | El único administrador pierde el acceso | Nadie puede administrar | Si hay suplente, él asigna una contraseña temporal. Si no, intervención del RT en la base (procedimiento PENDIENTE TÉCNICO) | AS, RT | [Recuperación §3](../07-Manuales/MANUAL_DE_RECUPERACION.md#3-olvidé-mi-contraseña) |
| 12 | Incidente de datos personales (filtración, equipo perdido con copias) | Sospecha o aviso | Contener (desactivar cuentas, cambiar claves), registrar, avisar al RTD, que decide si reporta a la SIC | RT, RTD | [Operación §4](../../07_OPERACION/OPERACION_Y_MANTENIMIENTO.md#4-incidentes) |
| 13 | El técnico o el desarrollador se va | Nadie sabe operar | Transferencia y acta antes de su salida; documentación vigente; cuentas a nombre de la JAL | DS | [Acta de transferencia tecnológica](../12-Actas-y-Formatos/ACTA_DE_TRANSFERENCIA_TECNOLOGICA.md) |
| 14 | Cambio de periodo de ediles | Personas que salen | Desactivar y crear cuentas; revisar custodios | AF | Plan de mantenimiento, «Por evento» |

## 3. Cadena de aviso

Usuario → **AF** (primera respuesta) → **RT** (técnico) → **DS** (decisiones y gastos) → **RTD** (si hay datos personales comprometidos).

| Rol | Contacto (se llena en la copia interna) |
|---|---|
| AF | ____ |
| AS | ____ |
| RT | ____ |
| DS | ____ |
| RTD | ____ |

## 4. Pruebas del plan

| Prueba | Frecuencia | Quién | Última fecha | Resultado |
|---|---|---|---|---|
| Restaurar un respaldo en una base vacía | Trimestral | RT | ____ | ____ |
| Simulacro del plan de emergencia (escenario 8) con datos ficticios | Anual | AF, RT | ____ | ____ |
| (Windows) Recuperar la copia de la memoria en otro equipo | Semestral | AF, RT | ____ | ____ |
| Revisar contactos y custodios | Anual | DS | ____ | ____ |
