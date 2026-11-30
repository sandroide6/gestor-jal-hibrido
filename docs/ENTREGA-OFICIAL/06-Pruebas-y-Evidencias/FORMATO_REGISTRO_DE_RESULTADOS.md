# Formato de registro de resultados

Sirve para el [Protocolo de aceptación (UAT)](PROTOCOLO_PRUEBAS_DE_ACEPTACION.md) y el [Protocolo presencial en Windows](PROTOCOLO_PRESENCIAL_WINDOWS.md). Llénelo en papel o en una copia interna de la JAL. **No** escriba datos reales de ciudadanos. Los nombres de las personas que prueban van solo en la copia firmada, no en el repositorio.

## 1. Datos de la sesión

| Campo | Valor |
|---|---|
| Protocolo | ☐ UAT ☐ Windows |
| Fecha | ____ |
| Lugar | ____ |
| Entorno (prueba / producción) y dirección | ____ |
| Versión del aplicativo | ____ |
| Equipo y versión de Windows / navegador | ____ |
| Quién guía la prueba | ____ |

## 2. Resultados por caso

Resultado: **P** = pasa · **F** = falla · **NA** = no aplica. Ayuda: **0** = sin ayuda · **1** = una ayuda · **2+** = varias.

| Caso | Persona (código P-0x) | Resultado | Tiempo (min) | Ayuda | Error o mensaje observado | Evidencia (archivo) | Observaciones | ¿Se acepta? (Sí / No / Con observación) |
|---|---|---|---|---|---|---|---|---|
| UAT-01 | | | | | | | | |
| UAT-02 | | | | | | | | |
| UAT-03 | | | | | | | | |
| UAT-04 | | | | | | | | |
| UAT-05 | | | | | | | | |
| UAT-06 | | | | | | | | |
| UAT-07 | | | | | | | | |
| UAT-08 | | | | | | | | |
| UAT-09 | | | | | | | | |
| UAT-10 | | | | | | | | |
| UAT-11 | | | | | | | | |
| UAT-12 | | | | | | | | |
| UAT-13 | | | | | | | | |
| UAT-14 | | | | | | | | |
| UAT-15 | | | | | | | | |
| UAT-16 | | | | | | | | |
| UAT-17 | | | | | | | | |
| UAT-18 | | | | | | | | |
| UAT-19 | | | | | | | | |
| UAT-20 | | | | | | | | |
| UAT-21 | | | | | | | | |
| UAT-22 | | | | | | | | |
| UAT-23 | | | | | | | | |
| UAT-24 | | | | | | | | |
| UAT-25 | | | | | | | | |
| UAT-26 | | | | | | | | |
| UAT-27 | | | | | | | | |
| UAT-28 | | | | | | | | |
| UAT-29 | | | | | | | | |
| UAT-30 | | | | | | | | |
| UAT-31 | | | | | | | | |
| UAT-32 | | | | | | | | |
| UAT-33 | | | | | | | | |
| UAT-34 | | | | | | | | |
| UAT-35 | | | | | | | | |
| UAT-36 | | | | | | | | |
| UAT-37 | | | | | | | | |
| UAT-38 | | | | | | | | |
| UAT-39 | | | | | | | | |
| UAT-40 | | | | | | | | |
| W-C01 a W-C11 (Windows) | | | | | | | | |

Agregue filas si una misma persona repite un caso o si hay más tipos de documento.

## 3. Registro de errores

| N.º | Caso | Fecha y hora | Qué pasó (pasos para repetirlo) | Mensaje exacto | Gravedad (Bloqueante / Alta / Media / Baja) | Evidencia | Responsable | Estado (Abierto / Corregido / Aceptado como está) |
|---|---|---|---|---|---|---|---|---|
| E-01 | | | | | | | | |
| E-02 | | | | | | | | |
| E-03 | | | | | | | | |

**Gravedad:** Bloqueante = impide emitir o expone datos · Alta = un rol no puede trabajar · Media = hay forma de rodearlo · Baja = texto o apariencia.

## 4. Resumen y decisión

| Indicador | Valor |
|---|---|
| Casos ejecutados | ____ |
| Casos que pasan | ____ |
| Personas que completaron crear, imprimir y buscar sin ayuda | ____ de ____ (____ %) |
| Errores bloqueantes abiertos | ____ |
| Radicados de prueba usados (si fue en producción) | del ____ al ____ |

Decisión propuesta: ☐ Aceptar ☐ Aceptar con observaciones ☐ No aceptar

| | Quién guió la prueba | Representante de la JAL |
|---|---|---|
| Nombre | ____ | ____ |
| Cargo | ____ | ____ |
| Firma | ____ | ____ |
| Fecha | ____ | ____ |
