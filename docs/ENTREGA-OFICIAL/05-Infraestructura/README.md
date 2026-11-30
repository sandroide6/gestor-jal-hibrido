# 05. Infraestructura

Corte: 30-11-2026. Decisión vigente: las cuentas del Gestor pasan a nombre de la JAL de la Comuna 12; cada otra JAL tendrá sus propias cuentas.

| Documento | Para qué sirve | Para quién |
|---|---|---|
| [INVENTARIO_DE_INFRAESTRUCTURA.md](INVENTARIO_DE_INFRAESTRUCTURA.md) | Qué servicios usa el Gestor, titular actual, límites, riesgos, copias y reversión; estado real consultado en Render y Supabase | Responsable técnico, auditoría |
| [PROCEDIMIENTO_DE_TRANSFERENCIA.md](PROCEDIMIENTO_DE_TRANSFERENCIA.md) | Cómo pasar las cuentas a la JAL por fases, con preverificaciones, puntos de no retorno, prueba de humo, reversión y evidencia | Desarrollador saliente, responsable receptor, custodios |
| [MANUAL_ADMINISTRACION_SIN_DESARROLLADOR.md](MANUAL_ADMINISTRACION_SIN_DESARROLLADOR.md) | Administrar los servicios sin el desarrollador: accesos, secretos, registros, redespliegue, restauración y qué hacer ante suspensiones | Responsable técnico, custodios |

Base sobre la que se construyen (no se repiten): [Traspaso de cuentas a la JAL](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md) (PR 64), [Guía de transferencia técnica](../../12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md), [Runbook de incidentes](../../07_OPERACION/RUNBOOK_INCIDENTES.md), [Respaldo y restauración](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md), [Traslado y restauración entre entornos](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md), [`render.yaml`](../../../render.yaml), [`frontend/wrangler.toml`](../../../frontend/wrangler.toml).

## Hallazgos principales del 30-11-2026

1. **Todas las cuentas siguen siendo personales.** Render y Supabase se confirmaron en vivo.
2. **El espacio de Render no es exclusivo:** comparte las 750 horas gratuitas con dos servicios ajenos al Gestor.
3. **Render no se puede «traspasar» en el plan gratuito:** no admite miembros ni mover servicios. Hay que crear el servicio de nuevo en la cuenta de la JAL (corrige PR 64 §3.3).
4. **Supabase debe transferirse proyecto por proyecto**, no compartiendo la organización actual, que tiene proyectos ajenos y dos proyectos viejos del Gestor que deben borrarse con constancia.
5. **No se pudo ver si alguna cuenta tiene tarjeta registrada.** Es un punto de verificación humana antes de firmar el acta.

Cada documento cierra con su sección «Contradicciones detectadas».
