# 03 · Protección de datos personales (frente 4.2)

> **BORRADOR — sujeto a aprobación de ______________________________** (responsable del tratamiento que designe la entidad).
> Corte: 30-11-2026. No es un concepto jurídico. Todos los datos de ejemplo son ficticios.
> **Decisión del 16-12-2026:** cada JAL responde por sus datos personales. Donde este documento diga que el responsable del tratamiento está sin definir, o proponga al Distrito, vale esta decisión. Ver el [resumen para administrativos](../RESUMEN_PARA_ADMINISTRATIVOS.md).

Consolida y actualiza el material anterior. No lo reemplaza:

- Repositorio: [Protección de datos](../../09_SEGURIDAD_Y_PRIVACIDAD/PROTECCION_DE_DATOS.md), [Revisión de seguridad](../../09_SEGURIDAD_Y_PRIVACIDAD/REVISION_DE_SEGURIDAD.md), [Matriz normativa](../../10_LEGAL_Y_LICENCIAS/MATRIZ_NORMATIVA.md), [Decisiones jurídicas pendientes](../../10_LEGAL_Y_LICENCIAS/DECISIONES_JURIDICAS_PENDIENTES.md), [Modelo de datos](../../03_ARQUITECTURA/MODELO_DE_DATOS.md), [Respaldo y restauración](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md), [Plan de seguridad y cumplimiento](../../15_DISTRIBUCION/10_SEGURIDAD_PRIVACIDAD_Y_CUMPLIMIENTO.md), [Traspaso de cuentas](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md).
- Paquete jurídico del 20-11-2026 (carpeta compartida, fuera del repositorio: `auditoria-juridica-2026-11-20/Legal Gestor JAL/`): `PRIVACY-POLICY.md`, `DATA-PROCESSING.md`, `DATA-RETENTION.md`, `SECURITY-POLICY.md`, `LEGAL-COMPLIANCE-MATRIX.md`, `entrega-institucional/05_TRATAMIENTO_DE_DATOS_PERSONALES.md`.

## Índice

| Documento | Para qué sirve | Estado |
|---|---|---|
| [POLITICA_DE_TRATAMIENTO.md](POLITICA_DE_TRATAMIENTO.md) | Política o anexo específico a la política del Distrito (Decreto 0268 de 2025) | PENDIENTE INSTITUCIONAL |
| [AVISO_DE_PRIVACIDAD.md](AVISO_DE_PRIVACIDAD.md) | Texto corto para cartel en sede, pantalla y pie del documento | PENDIENTE INSTITUCIONAL |
| [FORMATO_DE_AUTORIZACION.md](FORMATO_DE_AUTORIZACION.md) | Cuándo se necesita autorización (art. 10) y formato con campos en blanco | REQUIERE VALIDACIÓN JURÍDICA |
| [INVENTARIO_DE_DATOS_PERSONALES.md](INVENTARIO_DE_DATOS_PERSONALES.md) | Datos por tabla y campo, dónde se guardan, quién accede, sensibilidad | COMPLETADO |
| [MATRIZ_DE_RIESGOS_DE_DATOS.md](MATRIZ_DE_RIESGOS_DE_DATOS.md) | 20 riesgos con tratamiento propuesto | COMPLETADO (falta aprobación) |
| [PROCEDIMIENTO_CONSULTAS_Y_RECLAMOS.md](PROCEDIMIENTO_CONSULTAS_Y_RECLAMOS.md) | Plazos verificados y pasos | PENDIENTE INSTITUCIONAL |
| [PROTOCOLO_DE_INCIDENTES.md](PROTOCOLO_DE_INCIDENTES.md) | Pasos y reporte a la SIC en 15 días hábiles | PENDIENTE INSTITUCIONAL |
| [PROCEDIMIENTO_CONSERVACION_Y_ELIMINACION.md](PROCEDIMIENTO_CONSERVACION_Y_ELIMINACION.md) | Plazos parametrizables, eliminación segura y acta, respaldos con datos reales | PENDIENTE INSTITUCIONAL |
| [RESPONSABILIDADES_INSTITUCIONALES_DATOS.md](RESPONSABILIDADES_INSTITUCIONALES_DATOS.md) | Escenarios de responsable y encargados (sin designar) | REQUIERE VALIDACIÓN JURÍDICA |
| [LISTA_DE_VERIFICACION_CUMPLIMIENTO.md](LISTA_DE_VERIFICACION_CUMPLIMIENTO.md) | 28 requisitos con estado | EN PROCESO |
| [ANALISIS_RNBD_Y_TRANSFERENCIAS.md](ANALISIS_RNBD_Y_TRANSFERENCIAS.md) | Quién inscribe en el RNBD y transmisión a EE. UU. | REQUIERE VALIDACIÓN JURÍDICA |

## Conclusiones clave

1. **Responsable.** Lo más probable, según lo revisado, es que sea el **Distrito de Medellín** y que la JAL actúe como área usuaria. El Distrito ya tiene política (Decreto 0268 de 2025). No se encontró norma que dé personería jurídica a la JAL. **La decisión es del Distrito.**
2. **RNBD.** Deben inscribir las personas jurídicas de naturaleza pública (Decreto 090 de 2018). La JAL no puede inscribirse sola. La base la inscribe **el Distrito** (si es responsable). El plazo de 2 meses para bases nuevas probablemente ya venció.
3. **Incidentes.** 15 días hábiles para reportar a la SIC. Por el RNBD si el responsable está obligado a inscribir; si no, por el aplicativo de la SIC.
4. **Transmisión internacional.** Los proveedores están en EE. UU. Es transmisión a encargados. Necesita contrato o acuerdos de tratamiento a nombre de la entidad. EE. UU. está en la lista de la SIC, pero la política del Distrito pide declaración de conformidad para encargados fuera del país.
5. **Autorización.** Para el certificado de residencia no se encontró función legal de la JAL: hoy no sirve la excepción del art. 10 a). Hay que decidir.
6. **Retención.** Sin plazos. **Por definir por el Archivo del Distrito.** Mientras tanto no se elimina ningún documento emitido.

## Pendientes

| # | Qué | Por qué | Quién (rol) | Documento | ¿Bloquea la entrega? |
|---|---|---|---|---|---|
| P-01 | Responsable del tratamiento | Casi todas las obligaciones son suyas | **Decidido el 16-12-2026:** cada JAL | Responsabilidades | No: cada JAL adopta este paquete como responsable |
| P-02 | Decidir base legal por tipo de documento | Sin función legal se necesita autorización | Responsable y jurídica | Formato de autorización | **Sí** para el uso con ciudadanos; no para entregar el software |
| P-03 | Adoptar política (o anexo) y aviso | Deber de informar | Responsable | Política, Aviso | Sí para el uso con ciudadanos |
| P-04 | Inscribir la base en el RNBD | Obligación de la persona jurídica pública | Distrito | Análisis RNBD | No para la entrega; sí es obligación vigente |
| P-05 | Acuerdos con proveedores y región confirmada | Transmisión internacional | Responsable; responsable técnico | Análisis RNBD | No para la entrega; sí para operar conforme |
| P-06 | Regla para datos de menores | Plantillas aceptan tarjeta de identidad | Responsable y jurídica | Formato; Matriz R-08 | No (se puede restringir mientras tanto) |
| P-07 | Plazos de conservación (TRD) | No se puede eliminar sin TRD | Archivo del Distrito | Conservación; [04-Gestion-Documental](../04-Gestion-Documental/README.md) | No |
| P-08 | Inventario y eliminación con acta de respaldos y documentos reales fuera del sistema | Datos fuera del control de la entidad | Responsable; desarrollador | Conservación, sección 5 | **Sí**: es parte del plan de salida del desarrollador |
| P-09 | Canal de consultas y reclamos | Plazos legales | Responsable | Consultas y reclamos | No |
| P-10 | Protocolo de incidentes con contactos | Plazo de 15 días hábiles | Responsable | Protocolo | No |
| P-11 | Segundo factor obligatorio para administradores | Riesgo R-14 | JAL | Matriz | No |
| P-12 | Prueba presencial del instalador local | Riesgo R-19 | JAL y responsable técnico | Matriz | No |
| P-13 | Propuestas técnicas PT-01 a PT-12 | Facilitan el cumplimiento | Desarrollador o quien mantenga | Esta página | No |

## Propuestas técnicas (sin implementar)

Ninguna se implementó. Varias dependen de decisiones institucionales.

| # | Propuesta | Detalle | Depende de |
|---|---|---|---|
| PT-01 | **Texto de la política en pantalla** | `frontend/src/pages/HabeasDataPage.jsx` se corrigió en el cierre del 30-11-2026 (cita el Decreto 1074, ya no llama "firma digital" a la imagen escaneada, avisa de proveedores fuera de Colombia), pero aún dice "consentimiento expreso" y "correo institucional indicado en la plataforma" sin indicarlo. Proponer: texto configurable por JAL (en `jals.config`), con versión; guardar en `users` la versión aceptada (`consent_version`) y volver a pedir aceptación si cambia | P-01, P-03 |
| PT-02 | **Aviso en el formulario de creación** | Mostrar el texto corto del aviso sobre el botón de emitir, configurable por JAL | P-03 |
| PT-03 | **Campos de autorización** | En `documents`: `autorizacion_tipo` (no requerida por función legal / escrita en sede / casilla), `autorizacion_fecha`, `autorizacion_soporte` (referencia al formato físico), `aviso_version`; casilla sin marcar por defecto; bloquear emisión si el tipo de documento la exige y falta | P-02 |
| PT-04 | **Minimización en el navegador** | Hoy `clearPrivateCache` se ejecuta al pulsar "Salir". Agregar: limpieza al vencer la sesión o fallar la renovación, al entrar un usuario distinto en el mismo navegador, y borrado de cada documento local apenas el servidor confirma. No guardar la firma de ediles en `user_cache`, o guardarla solo durante la emisión | — |
| PT-05 | **Auditoría sin cédula en claro** | En `document.person_lookup` guardar una huella con sal o los últimos 3 dígitos en lugar de `beneficiary_id` completo | — |
| PT-06 | **Notificaciones sin nombre del beneficiario** | Mostrar radicado y tipo, no el nombre | — |
| PT-07 | **Solicitudes de titulares** | Tabla de solicitudes (tipo, fechas, plazo legal calculado en días hábiles, estado) y marca "reclamo en trámite" visible en los documentos del titular | P-09 |
| PT-08 | **Supresión o anonimización por titular** | Función supervisada que respete la TRD: si la serie exige conservar, bloquear y explicar; si no, borrar registro, archivos y copias, con acta | P-07 |
| PT-09 | **Plazos parametrizables** | Variables o tabla de configuración para auditoría, notificaciones, `sync_queue` procesada, sesiones vencidas, con tarea de depuración y registro | P-07 |
| PT-10 | **Marcas en campos de plantilla** | En `doc_types.fields`: `sensible: true` (forzar opcional y advertir) y detección de "Tarjeta de identidad" para pedir datos del representante | P-06 |
| PT-11 | **Exportaciones cifradas** | Zip y Excel del panel con clave, o advertencia y registro de quién descargó | — |
| PT-12 | **Al desactivar un usuario** | Borrar `signature_data` y el segundo factor; conservar nombre y rol para la trazabilidad | P-01 |

## Fuentes verificadas en línea (30-11-2026)

Detalle y enlaces en cada documento, sobre todo en [ANALISIS_RNBD_Y_TRANSFERENCIAS.md](ANALISIS_RNBD_Y_TRANSFERENCIAS.md#3-fuentes-consultadas-el-30-11-2026).

- **Leídas:** Ley 1581 de 2012 (normograma DIAN); Decreto 090 de 2018 y Decreto 1377 de 2013 (PDF de Función Pública); Decreto 1074 de 2015, cap. 25, hasta el art. 2.2.2.25.4.1 (normograma Cancillería); Circulares Externas SIC 003 de 2018 (normograma JEP), 005 de 2017 y 002 de 2025 (normograma Cancillería); conceptos SIC 18-36981 y 21-17773 (sede electrónica SIC); concepto Función Pública 264501 de 2020; Decreto 0268 de 2025 del Distrito de Medellín (parcial) y su página de transparencia.
- **No se pudieron abrir:** secretariasenado.gov.co (Ley 1581), páginas HTML del Gestor Normativo de Función Pública, www.sic.gov.co (guías de entidades estatales, de incidentes y de responsabilidad demostrada), consulta pública del RNBD. suin-juriscol.gov.co no se intentó.
- **No verificado:** Ley 2286 de 2023 (Medellín Distrito Especial); acuerdos del Concejo sobre las JAL; formulario de inscripción del RNBD; región real en los paneles de Supabase y Render.
