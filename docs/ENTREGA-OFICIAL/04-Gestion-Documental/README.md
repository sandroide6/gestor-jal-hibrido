# 04 · Gestión documental (frente 4.4)

> **BORRADOR — sujeto a aprobación de ______________________________** (Unidad de Gestión Documental del Distrito de Medellín o quien haga sus veces).
> Corte: 30-11-2026. No fija series, tiempos ni disposición final.

Consolida el material anterior sin reemplazarlo: [Cómo funciona el radicado](../../14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md), [Configuración institucional](../../14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md), [Respaldo y restauración](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md), [Matriz normativa](../../10_LEGAL_Y_LICENCIAS/MATRIZ_NORMATIVA.md), [Decisiones jurídicas pendientes](../../10_LEGAL_Y_LICENCIAS/DECISIONES_JURIDICAS_PENDIENTES.md) y `DATA-RETENTION.md` del paquete jurídico (carpeta compartida `auditoria-juridica-2026-11-20/Legal Gestor JAL/`).

## Índice

| Documento | Para qué sirve | Estado |
|---|---|---|
| [ANALISIS_ARCHIVISTICO.md](ANALISIS_ARCHIVISTICO.md) | TRD, series posibles, radicación frente al Acuerdo AGN 001 de 2024, documento electrónico, firma, conservación, transferencias, eliminación; qué hace hoy y qué falta | COMPLETADO (análisis); temas de fondo pendientes |
| [CONSULTA_ARCHIVO_DISTRITO.md](CONSULTA_ARCHIVO_DISTRITO.md) | Borrador de oficio con 19 preguntas | PENDIENTE INSTITUCIONAL (enviar) |
| [PROPUESTA_TECNICA_ADAPTACION.md](PROPUESTA_TECNICA_ADAPTACION.md) | 15 cambios propuestos al aplicativo, sin implementar | PENDIENTE TÉCNICO |

## Conclusiones clave

1. **Quién decide:** la Unidad de Gestión Documental del Distrito es la autoridad archivística (Política de Gestión Documental v2, 2026). Esa política no menciona a las JAL. Hay que preguntar.
2. **TRD:** no se encontró TRD aplicable a la JAL. Sin TRD no se fijan plazos ni se elimina nada. Plazos: **por definir por el Archivo del Distrito**.
3. **Radicación:** el aplicativo cumple lo técnico del Acuerdo 001 de 2024 (consecutivo anual sin huecos, anulación sin borrado, libro de control). Falta confirmar: ventanilla única, consecutivo por serie o único, y quién firma el acta de anulación.
4. **Documento electrónico:** hay integridad (huella SHA-256, copias verificadas, sin regenerar). Faltan metadatos archivísticos, expediente e índice electrónico y formato de preservación.
5. **Firma:** la imagen escaneada no es firma digital. Como firma electrónica es débil porque no está bajo control exclusivo del firmante.

## Pendientes

| # | Qué | Por qué | Quién (rol) | Documento | ¿Bloquea la entrega? |
|---|---|---|---|---|---|
| G-01 | Enviar la consulta al Archivo del Distrito | Todo lo demás depende de su respuesta | Presidencia de la JAL | Consulta | No |
| G-02 | Obtener TRD y serie por tipo documental | Plazos y disposición final | Archivo del Distrito | Análisis, sección 3 | No |
| G-03 | Confirmar radicado propio vs ventanilla única, y consecutivo por serie vs único | Acuerdo 001, arts. 4.2.2 y 4.2.3 | Archivo del Distrito | Análisis, sección 4 | No (el aplicativo puede ajustarse después, PTA-11) |
| G-04 | Formato y firmante del acta de anulación | Acuerdo 001, art. 4.2.3 par. 4 | Archivo y JAL | Análisis; PTA-10 | No |
| G-05 | Definir el original (impreso o electrónico) | Valor probatorio y requisitos | Archivo y jurídica | Análisis, sección 5 | No |
| G-06 | Decidir sobre la firma (DJ-09) | Confiabilidad de la firma | JAL y jurídica | Análisis, sección 6; PTA-09 | No para entregar; sí para dar valor pleno a los documentos electrónicos |
| G-07 | Competencia para el certificado de residencia | Riesgo jurídico alto | Jurídica del Distrito | Matriz del paquete jurídico, fila 16 | No para el software; sí para seguir usando esa plantilla |
| G-08 | Plan de Preservación Digital aplicable | Acuerdo 001, art. 4.3.2.6 | Archivo del Distrito | PTA-05 | No |
| G-09 | Implementar las adaptaciones | Cumplir lo que el Archivo decida | Responsable técnico | Propuesta | No |

## Fuentes verificadas en línea (30-11-2026)

- **Leídas:** Ley 594 de 2000 y Ley 527 de 1999 (normograma DIAN); Decreto 2364 de 2012 (normograma DIAN, con nota de compilación en el Decreto 1074); Decreto 1080 de 2015, arts. 2.8.2.7.1 a 2.8.2.7.3 (normograma Cancillería); Acuerdo AGN 001 de 2024, Títulos 4 (normograma Cancillería y JEP); Política de Gestión Documental del Distrito de Medellín v2.
- **No se pudieron leer completas:** el Título 5 (TRD) y las derogatorias del Acuerdo 001 de 2024 (las páginas se cortaron, también el PDF firmado en normativa.archivogeneral.gov.co); arts. 2.8.2.5.8 y 2.8.2.5.10 del Decreto 1080.
- **No leídas:** PGD 2025, PINAR 2025–2028 y Sistema Integrado de Conservación del Distrito (solo se encontraron los enlaces); guías técnicas del AGN sobre metadatos y documento electrónico; suin-juriscol.gov.co.
