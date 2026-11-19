# Plan de implementación territorial

**Horizonte:** 12 meses desde la autorización, en tres olas. **Supuesto central:** la fase 0 (prerrequisitos) se cumple antes de usar datos reales de cualquier JAL nueva. Las fechas son relativas ("mes 1" = mes en que se autoriza el plan) porque dependen de decisiones institucionales que no han ocurrido.

## Fase 0 · Prerrequisitos (antes de todo)

| # | Prerrequisito | Responsable propuesto | Evidencia de cierre |
|---|---|---|---|
| P-1 | Contratos PS 2779 y 4600108028 a la vista; acuerdo de titularidad o licencia firmado | Autor, I. U. Pascual Bravo, Secretaría de Participación | Acuerdo firmado ([modelo](../10_NORMATIVA/MODELO_DE_LICENCIAMIENTO_Y_TRANSFERENCIA.md)) |
| P-2 | Responsable del tratamiento designado y aviso de privacidad aprobado | Distrito | Acto o documento de designación |
| P-3 | Cuentas institucionales para GitHub, hosting, base de datos y Drive | Secretaría de Participación | Cuentas creadas a nombre institucional |
| P-4 | Plantillas genéricas sin datos de la Comuna 12 en el repositorio; radicado impreso en certificados | Responsable técnico | PR fusionada (T-07, T-11) |
| P-5 | Cambios técnicos bloqueantes T-01 a T-06 | Responsable técnico | PR fusionadas con pruebas de aislamiento en CI |
| P-6 | Autorización escrita para contactar a las JAL | Responsable del proyecto | Correo o acta |

## Las 12 etapas

| # | Etapa | Qué se hace | Producto | Responsable propuesto | Mes |
|---|---|---|---|---|---|
| 1 | Investigación documental | Fichas, base territorial, ecosistema, normativa | **Este paquete** | Equipo del proyecto | Hecho |
| 2 | Acercamiento institucional | Presentar la propuesta a la Secretaría de Participación (Subsecretarías de Organización Social y de Planeación Local) y al equipo de GeoJAL; preguntar por plataformas en curso del Plan de Transformación Digital | Acta de reunión; aval o ajustes | Autor + supervisión del contrato | 1 |
| 3 | Levantamiento de necesidades | Aplicar I-00 a I-08 en las JAL invitadas | Instrumentos diligenciados | Equipo de campo | 1–2 |
| 4 | Diagnóstico individual | Matriz de necesidades, índice de madurez, decisión por JAL | Informe por JAL validado por ella | Equipo de campo + técnico | 2 |
| 5 | Selección de territorios piloto | Aplicar los [criterios](../04_DIAGNOSTICOS/DIAGNOSTICO_COMPARATIVO.md#4-criterios-para-elegir-territorios-piloto) | 2 o 3 JAL piloto con acta de aceptación | Coordinación + JAL | 2 |
| 6 | Configuración | Alta de la JAL, código de radicado, plantillas validadas, usuarios | Instalación lista con datos ficticios (L-3) | Responsable técnico | 3 |
| 7 | Capacitación | Sesiones prácticas y guías ([plan](../11_CAPACITACION/PLAN_DE_CAPACITACION_Y_ADOPCION.md)) | Personas capacitadas con tarea completada | Formador | 3 |
| 8 | Validación funcional | Lista L-4 con la JAL | Acta de validación | JAL + técnico | 3 |
| 9 | Implementación progresiva | Uso real; ola 2 (+6 JAL) y ola 3 (resto) | JAL activas | Coordinación | 4–10 |
| 10 | Evaluación de resultados | I-09 a 30 y 90 días; indicadores | Informe de resultados del piloto y de cada ola | Equipo de investigación | 5, 8, 11 |
| 11 | Transferencia tecnológica | Entrega de código, documentación, cuentas y conocimiento al operador institucional | Acta de transferencia | Autor + Distrito | 11–12 |
| 12 | Seguimiento y mantenimiento | Rutinas del [plan de mantenimiento](../12_SEGUIMIENTO/PLAN_DE_MANTENIMIENTO.md) | Informes trimestrales | Operador técnico | Permanente |

## Cronograma por olas

```
Mes:        1    2    3    4    5    6    7    8    9    10   11   12
Fase 0    ████
Acerc.    ████
Diagn.         ████
Piloto(2-3)         ████ ████                                   ← decisión de continuar
Ola 2 (+6)                    ████ ████ ████
Ola 3 (resto)                               ████ ████ ████
Evaluación               ▲         ▲              ▲         ▲
Transferencia                                             ████ ████
```

**Puntos de decisión:** al final del mes 4 (¿se amplía?) y del mes 7 (¿se completa?). Criterios para continuar: SUS ≥ 70 en el piloto, cero incidentes de mezcla de datos entre JAL, cero radicados duplicados, respaldo exitoso ≥ 95 % de los días, al menos una JAL piloto que siga usando el sistema a los 30 días.

**Criterios para detener una incorporación:** datos de otra JAL visibles, radicado duplicado o documento perdido. Se suspenden nuevas emisiones en la JAL afectada, se conservan registros, se reconcilian consecutivos y se prueba la restauración antes de reactivar.

## Responsables propuestos (RACI)

| Actividad | Autor / responsable técnico | Secretaría de Participación | JAL | Universidad aliada | Operador técnico |
|---|---|---|---|---|---|
| Acuerdo de licencia | R | A | I | C | — |
| Cuentas institucionales | C | A/R | I | — | C |
| Diagnóstico de campo | C | A | C | R | — |
| Configuración | R | I | C | — | R (tras la transferencia) |
| Capacitación | C | A | C | R | C |
| Validación funcional | R | I | A | — | — |
| Operación y respaldos | R (hasta la transferencia) | A | I | — | R |
| Evaluación de resultados | C | A | C | R | — |

R = realiza · A = aprueba · C = consultado · I = informado.

## Recursos necesarios

| Recurso | Cantidad estimada [Hipótesis] |
|---|---|
| Responsable técnico | 40–70 h para cambios bloqueantes + ~2 h por JAL de configuración + soporte |
| Suplente técnico | Formación de 16 h; disponible desde la ola 2 |
| Equipo de campo | ~3 h por JAL (diagnóstico) + 2 h de seguimiento |
| Formador | ~2 h por JAL + preparación de material |
| Infraestructura | 0 USD en piloto; ≈ 32 USD/mes en operación estable |
| Desplazamientos | Según sedes; prever más tiempo para corregimientos |
| Equipos y conectividad de las sedes | A cargo del Distrito (art. 15 del proyecto de decreto del Acuerdo 061), no del proyecto |

## Indicadores y riesgos

Indicadores en [Indicadores de impacto](../12_SEGUIMIENTO/INDICADORES_DE_IMPACTO.md); riesgos en [Matriz de riesgos](../12_SEGUIMIENTO/MATRIZ_DE_RIESGOS.md).

## Anexo: acta de entrega y acuerdo de uso

```text
ACTA DE ENTREGA Y ACUERDO DE USO – GESTOR JAL
JAL: ____________________ Código territorial: ____ Fecha: ____/____/______
Versión del software: ______ (etiqueta) Dirección de acceso: ____________________
Funciones activadas: ☐ Documentos ☐ Reportes ☐ Notificaciones ☐ Copia en Drive
Código de radicado: ________ Último consecutivo previo confirmado: ________
Administrador(a) de la JAL (cargo): ____________________ Suplente: ______________
Responsable del tratamiento de datos: ____________________
Encargado (operador técnico): ____________________
Respaldo: diario, cifrado; restauración probada el ____/____/______
Soporte: canal ____________ horario ____________ escalamiento ____________
Al terminar el uso, la JAL recibe la exportación completa de sus documentos y datos.
Decisión de la JAL: ☐ Acepta ☐ Acepta con ajustes (listar) ☐ Aplaza
Firmas: Presidencia de la JAL ________________ Operador/Distrito ________________
```
