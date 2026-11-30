# 06 · Pruebas y evidencias

**Fecha:** 30-11-2026

| Documento | Para qué | Estado |
|---|---|---|
| [PROTOCOLO_PRESENCIAL_WINDOWS.md](PROTOCOLO_PRESENCIAL_WINDOWS.md) | Obtener evidencia del instalador en Windows real: instalación limpia, primer inicio, autenticación, documentos, impresión, copias y recuperación, actualización, desinstalación, reinstalación | REQUIERE PRUEBA PRESENCIAL |
| [PROTOCOLO_PRUEBAS_DE_ACEPTACION.md](PROTOCOLO_PRUEBAS_DE_ACEPTACION.md) | Prueba con cada persona autorizada (40 casos por rol) | REQUIERE PRUEBA PRESENCIAL |
| [FORMATO_REGISTRO_DE_RESULTADOS.md](FORMATO_REGISTRO_DE_RESULTADOS.md) | Anotar resultados, errores, observaciones y aceptación por caso | COMPLETADO (formato en blanco) |
| `capturas-2026-11-30/` | Capturas reales de la versión de cierre con datos ficticios (15 pantallas) | COMPLETADO CON EVIDENCIA |
| `evidencias-2026-11-30/` | Salidas de lint, pruebas, compilación, migraciones, E2E, lanzador y `npm audit` del 30-11-2026 (generadas aparte de estos protocolos) | COMPLETADO CON EVIDENCIA |

## Relación con lo que ya existe

| Documento existente | Qué cubre | Relación |
|---|---|---|
| [Estrategia y casos de prueba](../../11_CALIDAD/ESTRATEGIA_Y_CASOS_DE_PRUEBA.md) | Pruebas automáticas y casos CP-01 a CP-32 | Vigente. El UAT cubre CP-29 (prueba con usuarios) y parte de CP-26, CP-27 |
| [Informe de pruebas](../../11_CALIDAD/INFORME_DE_PRUEBAS.md), [TEST_REPORT](../../13_CIERRE/TEST_REPORT.md), `docs/11_CALIDAD/evidencias/`, `docs/17_PAQUETE_DE_ENTREGA/evidencias/` | Evidencia de pruebas automáticas | Vigentes |
| [Accesibilidad y usabilidad §4](../../04_PRODUCTO/ACCESIBILIDAD_Y_USABILIDAD.md) | Protocolo propuesto de prueba con usuarios | Lo concreta y reemplaza en la práctica el UAT de esta carpeta |
| `deploy/windows-local/INFORME_DEL_PROTOTIPO.md` | Pruebas del lanzador en Linux | Vigente; el protocolo Windows completa lo que no se pudo probar |
| Carpeta compartida `auditoria-instalador-local-2026-11-27/PENDIENTES_INSTALADOR_LOCAL.md` §9 | Plan de prueba en Windows | Convertido en el protocolo presencial (casos 1 a 11) |

## Qué guardar como evidencia

1. El formato de registro firmado (escaneado en PDF).
2. Fotos y capturas con el nombre que indica cada protocolo.
3. Los PDF y Word de prueba (solo datos ficticios).
4. En Windows: la carpeta `%LOCALAPPDATA%\GestorJAL\registros` de cada equipo.

Guárdelos en una subcarpeta con la fecha (por ejemplo `evidencias-uat-AAAA-MM-DD/`). No suba al repositorio fotos donde se vean claves, correos o nombres reales.
