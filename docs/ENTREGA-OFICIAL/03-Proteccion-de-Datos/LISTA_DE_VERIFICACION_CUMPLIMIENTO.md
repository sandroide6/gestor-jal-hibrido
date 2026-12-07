# Lista de verificación de cumplimiento en datos personales

> **BORRADOR — sujeto a aprobación de ______________________________** (responsable del tratamiento).
> Versión 1.0 · 30-11-2026 · Estado al corte. Se actualiza en cada revisión. Marcar "Verificó" con nombre y fecha.

| # | Requisito | Norma | Evidencia o documento | Estado | Verificó |
|---|---|---|---|---|---|
| 1 | Responsable del tratamiento designado por escrito | Ley 1581, art. 3 | [Responsabilidades](RESPONSABILIDADES_INSTITUCIONALES_DATOS.md), sección 6 | REQUIERE VALIDACIÓN JURÍDICA | |
| 2 | Política de tratamiento adoptada (o anexo a la del Distrito) | Decreto 1074, art. 2.2.2.25.3.1 | [Política](POLITICA_DE_TRATAMIENTO.md) | PENDIENTE INSTITUCIONAL | |
| 3 | Aviso de privacidad entregado al recoger los datos | Decreto 1074, arts. 2.2.2.25.3.2 y 3.3 | [Aviso](AVISO_DE_PRIVACIDAD.md) | PENDIENTE INSTITUCIONAL | |
| 4 | Base legal definida por tipo de documento (función legal o autorización) | Ley 1581, arts. 9 y 10 | [Formato de autorización](FORMATO_DE_AUTORIZACION.md), sección 2 | REQUIERE VALIDACIÓN JURÍDICA | |
| 5 | Prueba de la autorización, cuando se pida | Decreto 1074, art. 2.2.2.25.2.2 | Formato firmado; PT-03 | PENDIENTE INSTITUCIONAL | |
| 6 | Regla para datos de menores | Ley 1581, art. 7 | Formato (bloque de representante); R-08 | REQUIERE VALIDACIÓN JURÍDICA | |
| 7 | Plantillas revisadas con el principio de finalidad (sin datos innecesarios ni sensibles) | Ley 1581, art. 4 | [Inventario](INVENTARIO_DE_DATOS_PERSONALES.md), sección 2 | PENDIENTE INSTITUCIONAL | |
| 8 | Inventario de datos personales | Responsabilidad demostrada (Decreto 1377, art. 26, compilado en el 1074) | [Inventario](INVENTARIO_DE_DATOS_PERSONALES.md) | COMPLETADO | |
| 9 | Matriz de riesgos | Ídem | [Matriz](MATRIZ_DE_RIESGOS_DE_DATOS.md) | COMPLETADO (borrador; falta aprobación) | |
| 10 | Controles técnicos de seguridad | Ley 1581, art. 4 lit. g; arts. 17 y 18 | [Revisión de seguridad](../../09_SEGURIDAD_Y_PRIVACIDAD/REVISION_DE_SEGURIDAD.md); pruebas automáticas del repositorio | COMPLETADO CON EVIDENCIA (controles base) | |
| 11 | Limpieza de datos del navegador al cerrar sesión | Ídem | `frontend/src/db/index.js` (`clearPrivateCache`), `authStore.logout` | COMPLETADO (falta cubrir vencimiento de sesión, PT-04) | |
| 12 | Secreto del segundo factor cifrado | Ídem | Migración 37 | COMPLETADO | |
| 13 | Segundo factor obligatorio para administradores | Ídem | Decisión de política | PENDIENTE INSTITUCIONAL | |
| 14 | Canal y procedimiento de consultas y reclamos (10+5 y 15+8 días hábiles) | Ley 1581, arts. 14 y 15 | [Procedimiento](PROCEDIMIENTO_CONSULTAS_Y_RECLAMOS.md) | PENDIENTE INSTITUCIONAL | |
| 15 | Marca "reclamo en trámite" en la base | Ley 1581, art. 15 | PT-07 | PENDIENTE TÉCNICO | |
| 16 | Protocolo de incidentes con reporte a la SIC en 15 días hábiles | Ley 1581, arts. 17 n y 18 k; Circular SIC 003 de 2018 | [Protocolo](PROTOCOLO_DE_INCIDENTES.md) | PENDIENTE INSTITUCIONAL | |
| 17 | Base inscrita en el RNBD (si el responsable es persona jurídica pública) | Decreto 1074, art. 2.2.2.26.1.2 (mod. Decreto 090 de 2018) | [Análisis RNBD](ANALISIS_RNBD_Y_TRANSFERENCIAS.md) | PENDIENTE INSTITUCIONAL | |
| 18 | Contrato de transmisión o acuerdos de tratamiento con proveedores, a nombre de la entidad | Decreto 1074, arts. 2.2.2.25.5.1 y 5.2 | Ídem, sección 2 | PENDIENTE INSTITUCIONAL | |
| 19 | Región de los proveedores confirmada | Ley 1581, art. 26 | Captura del panel | PENDIENTE TÉCNICO | |
| 20 | Declaración de conformidad, si la exige la política del Distrito | Decreto 0268 de 2025 (Distrito), num. 1.4.2 | — | REQUIERE VALIDACIÓN JURÍDICA | |
| 21 | Plazos de conservación definidos | Ley 594, art. 24; Decreto 1074, art. 2.2.2.25.2.8 | [Conservación](PROCEDIMIENTO_CONSERVACION_Y_ELIMINACION.md) | PENDIENTE INSTITUCIONAL | |
| 22 | Inventario y eliminación con acta de respaldos y documentos reales fuera del sistema | Principio de seguridad y circulación restringida | Ídem, sección 5 | PENDIENTE INSTITUCIONAL | |
| 23 | Cuentas de servicio a nombre de la entidad | — | [Traspaso de cuentas](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md) | EN PROCESO | |
| 24 | Compromiso de confidencialidad firmado por usuarios internos y operadores | Ley 1581, art. 4 lit. h | Formato por definir | PENDIENTE INSTITUCIONAL | |
| 25 | Texto de la política en pantalla actualizado | Decreto 1074, art. 2.2.2.25.3.1 | `frontend/src/pages/HabeasDataPage.jsx`: corregido el 30-11-2026 (cita el 1074, ya no dice "firma digital", informa de proveedores fuera de Colombia). Falta el texto aprobado por el responsable (PT-01) | EN PROCESO | |
| 26 | Capacitación de usuarios en datos personales | Responsabilidad demostrada | Material de [08-Capacitacion](../08-Capacitacion/) | PENDIENTE INSTITUCIONAL | |
| 27 | Prueba del instalador local en la sede: cifrado de disco, cuentas de Windows separadas, copia USB cifrada | Seguridad | Acta de prueba | REQUIERE PRUEBA PRESENCIAL | |
| 28 | Repositorio privado o respaldos fuera de artefactos públicos | Seguridad | R-13 | PENDIENTE INSTITUCIONAL | |

Resumen al 30-11-2026: 5 completados o con evidencia (todos técnicos o documentales), 1 en proceso, 22 pendientes (la mayoría institucionales). El software no puede cumplir por el responsable las obligaciones institucionales.
