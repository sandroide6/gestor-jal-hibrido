# 04. Responsabilidades de mantenimiento

**Cubre:** responsabilidades de mantenimiento (6).

> **Propuesta para acordar entre las partes.** Una licencia abierta **no obliga a nadie** a mantener el software. Las obligaciones de mantenimiento solo existen si un contrato o un acto las asigna. Hoy la única fuente conocida es el contrato PS 2779, cuyo texto no se ha revisado.

## 1. Qué obliga y qué no

| Fuente | ¿Crea obligaciones de mantenimiento? |
|---|---|
| Licencia MIT | **No**. Excluye garantías y soporte |
| Contrato PS 2779 | Las que diga el contrato, **solo durante su vigencia** y frente a la I.U. Pascual Bravo **[Pendiente: leer el contrato]** |
| Acta de entrega | Las que se pacten en ella (documento 07) |
| Contrato futuro de soporte | Las que se pacten |

## 2. Matriz de responsabilidades propuesta

| Tarea | Responsable propuesto | Hasta cuándo / cómo |
|---|---|---|
| Corrección de errores y ajustes pactados | Contratista del PS 2779 | Hasta el fin del contrato, en los términos del contrato |
| Operación diaria (usuarios, contraseñas, revisión de copias) | Administrador funcional designado por la JAL | Permanente |
| Infraestructura (cuentas, pagos, renovaciones, secretos) | Responsable técnico de la entidad | Permanente, desde la transferencia de cuentas |
| Respaldos y prueba de restauración | Responsable técnico de la entidad | Mensual, con registro ([`../../docs/07_OPERACION/RESPALDO_Y_RESTAURACION.md`](../../docs/07_OPERACION/RESPALDO_Y_RESTAURACION.md)) |
| Actualizaciones de seguridad de dependencias | Responsable técnico o contratista de soporte | Al menos trimestral |
| Incidentes de seguridad y reporte a la SIC | Responsable del tratamiento | Según [`../SECURITY-POLICY.md`](../SECURITY-POLICY.md) |
| Cambios de plantillas y textos normativos | JAL con su asesor jurídico | Cuando cambie la norma o el trámite |
| Soporte a otras JAL | Entidad que promueva la replicación (E-3) | Lo que esa entidad decida |
| Aportes voluntarios del autor después del contrato | Autor, sin obligación | Voluntario; no genera responsabilidad |

## 3. Al terminar el contrato (plan de salida)

1. Transferir todas las cuentas a la entidad y retirar los accesos personales (E-4).
2. Regenerar los secretos.
3. Borrar las copias personales del desarrollador y dejar constancia escrita.
4. Entregar la documentación técnica y hacer la sesión de transferencia ([`../../docs/12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md`](../../docs/12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md)).
5. Dejar por escrito quién asume el mantenimiento desde ese día. Si nadie lo asume, el sistema queda **sin mantenimiento**, y así debe constar en el acta.
