# Relación de entregables

Corte: 01-12-2026. Lista lo que se entrega, dónde está y en qué estado. «Ubicación» es una ruta del repositorio salvo que diga otra cosa.

## 1. Software

| Entregable | Ubicación | Estado |
|---|---|---|
| Código fuente (frontend, backend, portal, scripts, migraciones) | Repositorio `sandroide6/gestor-jal-hibrido`, rama `main` tras fusionar el cierre | COMPLETADO CON EVIDENCIA |
| Aplicativo en producción (Comuna 12) | `https://gestor-jal.pages.dev` | COMPLETADO; cuentas por traspasar |
| Portal público de ayuda | `https://gestor-jal.pages.dev/portal/` | COMPLETADO CON EVIDENCIA |
| Instalador de Windows v2.1.0 (SHA-256 `664fa96f…c782c`) | Repositorio público `sandroide6/gestor-jal-descargas`, publicación v2.1.0 | REQUIERE PRUEBA PRESENCIAL |
| Respaldo diario cifrado | `.github/workflows/respaldo-diario.yml` | COMPLETADO CON EVIDENCIA |
| Plantillas vigentes | `backend/plantillas/` y producción | REQUIERE VALIDACIÓN JURÍDICA |

## 2. Expediente (`docs/ENTREGA-OFICIAL/`)

| Documento pedido | Documento | Estado |
|---|---|---|
| Informe ejecutivo | [00-Informe-Ejecutivo/INFORME_EJECUTIVO.md](../00-Informe-Ejecutivo/INFORME_EJECUTIVO.md) | Para revisión |
| Informe final de desarrollo y cierre | [INFORME_FINAL_DE_CIERRE.md](../INFORME_FINAL_DE_CIERRE.md) | Para revisión |
| Inventario de funcionalidades | [ESTADO_FUNCIONAL_Y_TECNICO.md](../01-Auditoria-Tecnica/ESTADO_FUNCIONAL_Y_TECNICO.md) | Vigente al corte |
| Inventario de infraestructura | [INVENTARIO_DE_INFRAESTRUCTURA.md](../05-Infraestructura/INVENTARIO_DE_INFRAESTRUCTURA.md) | Vigente al corte |
| Relación de entregables | Este documento | — |
| Acta de entrega y recepción | [ACTA_DE_ENTREGA_Y_RECEPCION.md](../12-Actas-y-Formatos/ACTA_DE_ENTREGA_Y_RECEPCION.md) | BORRADOR para firmar |
| Acta de transferencia tecnológica | [ACTA_DE_TRANSFERENCIA_TECNOLOGICA.md](../12-Actas-y-Formatos/ACTA_DE_TRANSFERENCIA_TECNOLOGICA.md) | BORRADOR para firmar |
| Acta de capacitación | [ACTA_DE_CAPACITACION.md](../12-Actas-y-Formatos/ACTA_DE_CAPACITACION.md) | BORRADOR para firmar |
| Formato de aceptación funcional | [FORMATO_DE_ACEPTACION_FUNCIONAL.md](../12-Actas-y-Formatos/FORMATO_DE_ACEPTACION_FUNCIONAL.md) | Para usar |
| Acta de aceptación de usuarios | [ACTA_DE_ACEPTACION_DE_USUARIOS.md](../12-Actas-y-Formatos/ACTA_DE_ACEPTACION_DE_USUARIOS.md) | BORRADOR para firmar |
| Documento de limitaciones | [DOCUMENTO_DE_LIMITACIONES.md](../11-Limitaciones-y-Costos/DOCUMENTO_DE_LIMITACIONES.md) | Para revisión |
| Plan de mantenimiento | [PLAN_DE_MANTENIMIENTO.md](../13-Mantenimiento/PLAN_DE_MANTENIMIENTO.md) | BORRADOR |
| Plan de continuidad operativa | [PLAN_DE_CONTINUIDAD_OPERATIVA.md](../13-Mantenimiento/PLAN_DE_CONTINUIDAD_OPERATIVA.md) | BORRADOR (RPO/RTO por aprobar) |
| Plan de distribución | [PLAN_DE_DISTRIBUCION_ACTUALIZADO.md](../10-Distribucion/PLAN_DE_DISTRIBUCION_ACTUALIZADO.md) | BORRADOR |
| Registro de pendientes institucionales | Documento interno, se entrega aparte (no está en el repositorio) | Vigente al corte |
| Consultas formales a Jurídica | [Titularidad y licencia](../02-Juridico-y-Legal/CONSULTA_JURIDICA_TITULARIDAD_Y_LICENCIA.md), [competencias y certificados](../02-Juridico-y-Legal/CONSULTA_JURIDICA_COMPETENCIAS_Y_CERTIFICADOS.md) | BORRADOR para radicar |
| Consulta formal al Archivo del Distrito | [CONSULTA_ARCHIVO_DISTRITO.md](../04-Gestion-Documental/CONSULTA_ARCHIVO_DISTRITO.md) | BORRADOR para radicar |
| Delimitación de responsabilidades | [DELIMITACION_DE_RESPONSABILIDADES.md](DELIMITACION_DE_RESPONSABILIDADES.md) | BORRADOR |
| Manuales, capacitación, protocolos, datos, archivo, costos | Carpetas 03 a 11 | Ver cada README |

## 3. Material fuera del repositorio

| Material | Ubicación | Nota |
|---|---|---|
| Tráiler final con intro, cierre y subtítulos (55 s, 1080p60) | Carpeta compartida del proyecto, `material-audiovisual-2026-11-30/` | Voz de ElevenLabs: confirmar licencia (H-41) |
| Tráiler final (45 s) y versiones anteriores | Carpeta compartida, raíz | Archivar borradores (H-43) |
| Capturas del flujo E2E del 30-11-2026 | Carpeta compartida, `cierre-oficial-2026-11-30/evidencias/e2e-capturas/` | Datos ficticios |
| Paquete jurídico del 20-11-2026 y Anexo privado de titularidad | Carpeta compartida, `auditoria-juridica-2026-11-20/` | El anexo es privado: solo para Jurídica |
| Respaldos con datos reales | Carpeta compartida, `configuracion-real-2026-11-24/respaldo-produccion/` | No se entregan sin decisión (H-07) |

## 4. Versiones en PDF

Los documentos principales se generaron en PDF en [`../pdf/`](../pdf/) a partir de estos Markdown. Si se edita un Markdown, el PDF debe regenerarse (`pandoc` + LibreOffice).
