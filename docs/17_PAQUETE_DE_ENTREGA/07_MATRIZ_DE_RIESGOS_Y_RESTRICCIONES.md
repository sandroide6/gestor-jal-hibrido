# Matriz de riesgos y restricciones

**Corte:** 26-11-2026. Probabilidad (P) e impacto (I) de 1 a 5; nivel = P × I (15 o más: atender primero).

La matriz de riesgos de distribución RD-01 a RD-23 del plan maestro ([`docs/15_DISTRIBUCION/15_MATRIZ_DE_RIESGOS.md`](../15_DISTRIBUCION/15_MATRIZ_DE_RIESGOS.md), PR #58) sigue vigente y no se copia aquí. Este documento (1) separa las **restricciones**, que son condiciones fijas y no probabilidades, (2) agrega los riesgos que encontró esta auditoría y (3) actualiza los que cambiaron.

## 1. Restricciones (condiciones que no se pueden quitar, solo administrar)

| ID | Restricción | Origen | Consecuencia | Cómo se administra |
|---|---|---|---|---|
| RS-01 | Costo monetario objetivo de $0 COP | Decisión del proyecto | Solo planes gratuitos, sin acuerdo de servicio | [Gratuidad y sostenibilidad](05_GRATUIDAD_Y_SOSTENIBILIDAD.md) §4 |
| RS-02 | Ninguna tarjeta registrada en las cuentas | Regla de protección contra cobros | Al superar un límite, el servicio se suspende en vez de cobrar | Alertas mensuales |
| RS-03 | Límites de los planes gratuitos (750 h de Render por workspace, 500 MB de Supabase, 2 proyectos activos por persona, 100 000 peticiones diarias de Cloudflare, 2 000 min de Actions) | Proveedores, leídos el 26-11-2026 | Cada JAL necesita su propia instalación y cuentas propias | Una instalación por JAL; revisión mensual de consumos |
| RS-04 | Servidores fuera de Colombia | Proveedores gratuitos disponibles | Transferencia internacional de datos personales | Decisión del responsable del tratamiento |
| RS-05 | Normativa de datos personales (Ley 1581 de 2012) y de gestión documental (Acuerdo AGN 001 de 2024) | Ley | Obligaciones de autorización, finalidad, conservación y radicación | `docs/10_LEGAL_Y_LICENCIAS/MATRIZ_NORMATIVA.md` |
| RS-06 | Derechos de autor sin licencia publicada | Ley 23 de 1982 | Nadie más puede instalarlo legalmente hasta publicar la licencia | [Licenciamiento](06_LICENCIAMIENTO_OPEN_SOURCE.md) |
| RS-07 | Conectividad a internet para emitir con radicado | Arquitectura web | Sin red solo se preparan documentos | Modo sin conexión |
| RS-08 | Disponibilidad de personas (autor temporal, sin responsable técnico designado) | Situación del proyecto | Continuidad en riesgo | Transferencia (RD-03) |

## 2. Riesgos nuevos o actualizados por esta auditoría

| ID | Riesgo | Tipo | P | I | Nivel | Mitigación | Responsable | Señal de alerta | Relación |
|---|---|---|---|---|---|---|---|---|---|
| RA-01 | Se presenta el Gestor como «Open Source» o «gratuito garantizado» ante instituciones sin que lo sea | Reputacional y jurídico | 3 | 4 | 12 | Usar las fórmulas de este paquete: «modelo Open Source previsto, sujeto a titularidad»; «$0 COP hoy, con condiciones» | Albert, autor | Material de divulgación con esas frases | RS-06 |
| RA-02 | Un técnico nuevo sigue documentación de octubre con componentes retirados (Vercel, chat, Windows local) | Operativo | 3 | 2 | 6 | Correcciones y avisos de vigencia del [informe documental](01_INFORME_DE_AUDITORIA_DOCUMENTAL.md); el [índice maestro](14_INDICE_MAESTRO.md) marca qué es histórico | RT | Preguntas sobre Vercel u Ollama | — |
| RA-03 | No se sabe qué versión corre en producción (sin etiquetas, y `/v1/health` dejó de mostrar la versión a propósito por seguridad, hallazgo B-10 del 26-11-2026; queda el commit en el panel de Render) | Operativo | 3 | 3 | 9 | N1-02: etiquetar `v2.2.0` | Autor | Incidente sin poder volver a una versión conocida | F-01 |
| RA-04 | Se fusionan PR abiertas desactualizadas (#42, #45, #47 son anteriores a varios cambios de `main`) y rompen algo | Técnico | 2 | 3 | 6 | Actualizar cada PR con `main` y exigir CI en verde antes de fusionar | Albert | Conflictos o CI en rojo | D-08 del plan maestro |
| RA-05 | La retención de respaldos de 30 días en GitHub deja sin copia de más de un mes | Continuidad | 2 | 4 | 8 | Copia mensual fuera de GitHub (M-09) en unidad institucional | RT | No hay copia del mes anterior | A-07 |
| RA-06 | Se pierde la frase de cifrado de los respaldos (`BACKUP_PASSPHRASE`) | Continuidad | 2 | 5 | 10 | Sobre cerrado y gestor de contraseñas institucional en la transferencia | Autor, OP | Nadie sabe dónde está | — |
| RA-07 | El autor deja el proyecto antes de la transferencia y las cuentas siguen siendo personales | Continuidad | 4 | 5 | **20** | Es RD-03 del plan maestro: sigue siendo el riesgo mayor | Albert | Fecha de salida sin operador | RD-03 |

## 3. Riesgos que bajaron

| ID anterior | Riesgo | Antes | Ahora | Por qué |
|---|---|---|---|---|
| A-01 (17-11) | El respaldo diario automático nunca había corrido solo | Alto | Bajo | 8 ejecuciones programadas seguidas con éxito del 22 al 26-11-2026 ([evidencia](evidencias/2026-11-26-verificaciones.txt) §2) |
| Repositorio público (17-11) | Código e información interna expuestos | Alto | Bajo | Repositorio privado desde el 21-11-2026 |
| Auditoría de seguridad (26-11) | 21 hallazgos (3 altos) | Alto | Medio | Corregidos todos salvo A-3 (PR #56) |

## 4. Los cinco riesgos que mandan

1. **RD-03 / RA-07** (20): continuidad si el autor sale con las cuentas personales.
2. **RD-01** (15): titularidad indeterminada frente a la I.U. Pascual Bravo.
3. **RD-02** (15): datos reales en una JAL nueva sin responsable del tratamiento.
4. **RA-01** (12): presentar como hecho lo que es propuesta (Open Source, gratuidad garantizada).
5. **RD-05** (12): agotar un límite gratuito al crecer.

Ninguno se resuelve escribiendo código. Los riesgos técnicos (A-3, versiones, secretos) son de nivel medio o bajo y tienen arreglo en horas.
