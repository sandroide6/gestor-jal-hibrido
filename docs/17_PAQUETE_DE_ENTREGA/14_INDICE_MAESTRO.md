# Índice maestro de documentación del Gestor JAL

**Corte:** 26-11-2026. Punto de entrada único: qué leer según quién es usted, qué está vigente y qué se puede compartir. Si un documento anterior contradice a los de esta carpeta, valen estos.

## 1. Qué leer según quién es usted

| Usted es… | Lea primero | Después, si lo necesita | No necesita |
|---|---|---|---|
| **Edil o funcionario de una institución interesada** | [Resumen ejecutivo](11_RESUMEN_EJECUTIVO_INSTITUCIONAL.md) | [Alcance y limitaciones](04_ALCANCE_Y_LIMITACIONES.md) §1 y §2; propuesta ejecutiva (`docs/15_DISTRIBUCION/`) | Arquitectura, API, seguridad técnica |
| **Directivo o responsable administrativo** | [Informe final de preparación](13_INFORME_FINAL_DE_PREPARACION.md) | [Responsabilidades](10_RESPONSABILIDADES.md), [gratuidad](05_GRATUIDAD_Y_SOSTENIBILIDAD.md), [riesgos](07_MATRIZ_DE_RIESGOS_Y_RESTRICCIONES.md), plan maestro (`15_DISTRIBUCION/01_…`) | Detalles de código |
| **Área jurídica** | [Licenciamiento](06_LICENCIAMIENTO_OPEN_SOURCE.md) | `docs/10_LEGAL_Y_LICENCIAS/`, `docs/09_SEGURIDAD_Y_PRIVACIDAD/PROTECCION_DE_DATOS.md`, paquete jurídico (carpeta del proyecto) | — |
| **Usuario (edil o auxiliar)** | Portal: `https://gestor-jal.pages.dev/portal/` | `docs/04_PRODUCTO/MANUAL_FUNCIONAL.md`, manual de usuario (`15_DISTRIBUCION/manuales/`) | Todo lo demás |
| **Administrador del aplicativo en la JAL** | `docs/04_PRODUCTO/GUIA_DE_ADMINISTRACION.md` | `docs/14_CONFIGURACION_INSTITUCIONAL/`, portal › Documentación › Administración | Infraestructura |
| **Responsable técnico** | `README.md`, `docs/13_CIERRE/MAINTENANCE_GUIDE.md` | `docs/03_ARQUITECTURA/`, `docs/06_DESPLIEGUE/`, `docs/07_OPERACION/`, [hoja de ruta](08_HOJA_DE_RUTA_DE_MEJORAS.md), [alcance](04_ALCANCE_Y_LIMITACIONES.md) §3 | — |
| **Desarrollador futuro o colaborador** | `README.md`, [licenciamiento](06_LICENCIAMIENTO_OPEN_SOURCE.md) §6 | `docs/design/`, `docs/11_CALIDAD/`, `CHANGELOG.md`, `SECURITY.md` | — |
| **Supervisor del contrato** | [Informe de auditoría documental](01_INFORME_DE_AUDITORIA_DOCUMENTAL.md), [matriz de completitud](03_MATRIZ_DE_COMPLETITUD.md) | `docs/01_GESTION/`, `docs/12_ENTREGA/` | — |
| **Coordinador de implementación en otra JAL** | Plan maestro y protocolo (`docs/15_DISTRIBUCION/`) | [Lista de verificación](12_LISTA_DE_VERIFICACION_DE_ENTREGA.md), formatos F-01 a F-04 | — |

## 2. Los 14 documentos de esta carpeta

| # | Documento | Para qué | Versión PDF |
|---|---|---|---|
| 01 | [Informe de auditoría documental](01_INFORME_DE_AUDITORIA_DOCUMENTAL.md) | Qué se revisó, qué se encontró y qué se corrigió | — |
| 02 | [Inventario maestro de entregables](02_INVENTARIO_MAESTRO_DE_ENTREGABLES.md) | Qué compone la entrega, dónde está y con qué acceso | — |
| 03 | [Matriz de completitud](03_MATRIZ_DE_COMPLETITUD.md) | Estado verificable de cada entregable | — |
| 04 | [Alcance y limitaciones](04_ALCANCE_Y_LIMITACIONES.md) | Qué hace, qué no y en qué condiciones | Sí |
| 05 | [Gratuidad y sostenibilidad](05_GRATUIDAD_Y_SOSTENIBILIDAD.md) | Condiciones del costo cero | Sí |
| 06 | [Licenciamiento Open Source](06_LICENCIAMIENTO_OPEN_SOURCE.md) | Estado real de la licencia y ruta para abrir el código | — |
| 07 | [Matriz de riesgos y restricciones](07_MATRIZ_DE_RIESGOS_Y_RESTRICCIONES.md) | Riesgos nuevos y restricciones fijas | — |
| 08 | [Hoja de ruta de mejoras](08_HOJA_DE_RUTA_DE_MEJORAS.md) | Mejoras en 4 niveles | — |
| 09 | [Comparación de madurez](09_COMPARACION_DE_MADUREZ.md) | Actual, optimizada y avanzada | — |
| 10 | [Responsabilidades](10_RESPONSABILIDADES.md) | Quién responde por qué | Sí |
| 11 | [Resumen ejecutivo institucional](11_RESUMEN_EJECUTIVO_INSTITUCIONAL.md) | Presentación para instituciones | Sí |
| 12 | [Lista de verificación de entrega](12_LISTA_DE_VERIFICACION_DE_ENTREGA.md) | Lo que falta para firmar | — |
| 13 | [Informe final de preparación](13_INFORME_FINAL_DE_PREPARACION.md) | Veredicto y bloqueantes | Sí |
| 14 | Este índice | Orientación | — |

Evidencias del 26-11-2026: [`evidencias/`](evidencias/). Las versiones PDF están en la carpeta del proyecto `entrega-final-2026-11-26/`, fuera del repositorio.

## 3. Mapa de toda la documentación

| Carpeta | Contenido | Vigencia |
|---|---|---|
| `docs/00_LEEME/` | Índice general, resumen y estado de octubre | Índice actualizado el 26-11; resumen y estado son históricos |
| `docs/01_GESTION/`, `02_REQUISITOS/` | Contexto, requisitos, trazabilidad, contrato, riesgos del proyecto | Octubre; válidos como base de requisitos |
| `docs/03_ARQUITECTURA/` | Arquitectura, datos, API, decisiones | API actualizada el 26-11 |
| `docs/04_PRODUCTO/` | Manual funcional, administración, accesibilidad | Catálogo actualizado el 26-11 |
| `docs/05_TUTORIALES/` | Inventario de videos y capacitación | Vigente; videos por mejorar |
| `docs/06_DESPLIEGUE/` | Instalación, Cloudflare Pages, ingreso con Google | Vigente (variables completadas el 26-11) |
| `docs/07_OPERACION/` | Operación, respaldo, incidentes, agente de Windows | Vigente |
| `docs/08_REPLICACION/` | Estrategia multi-JAL | Vigente; ampliada por `15_DISTRIBUCION/` |
| `docs/09_SEGURIDAD_Y_PRIVACIDAD/` | Revisión de seguridad y protección de datos | Octubre; ver también `13_CIERRE/SECURITY_REPORT.md` y PR #56 |
| `docs/10_LEGAL_Y_LICENCIAS/` | Licencias, PI, normativa, terceros | Vigente; terceros corregido el 26-11 |
| `docs/11_CALIDAD/` | Estrategia, informe de pruebas y evidencias | Vigente; última corrida en `17_PAQUETE_DE_ENTREGA/evidencias/` |
| `docs/12_ENTREGA/` | Inventario, acta previa, pendientes, transferencia | Histórico con avisos de vigencia |
| `docs/13_CIERRE/` | Cierre 2.1.0 del 17-11 | Histórico con avisos de vigencia; `MAINTENANCE_GUIDE.md` sigue vigente |
| `docs/14_CONFIGURACION_INSTITUCIONAL/` | Configuración, radicado y pendientes | Vigente |
| `docs/15_DISTRIBUCION/` | Plan maestro de distribución (PR #58) | Propuesta, sin fusionar |
| `docs/16_…` | Reservado para la investigación territorial (PR #45), según la decisión D-09 del plan maestro | — |
| `docs/17_PAQUETE_DE_ENTREGA/` | Esta carpeta | Vigente |
| `docs/design/` | Sistema de diseño | Vigente |
| `docs/AUDITORIA_2026-10.md`, `DESPLIEGUE_HIBRIDO.md` | Auditoría de octubre y despliegue con Vercel | Históricos |

## 4. Qué se puede compartir y con quién

| Nivel | Qué | Con quién |
|---|---|---|
| **Pública** | Portal, resumen ejecutivo, alcance y limitaciones, manual de usuario, tráiler | Cualquiera |
| **Institucional** | Plan de distribución, responsabilidades, informe final, gratuidad, riesgos, lista de verificación, actas, paquete jurídico (sin el anexo privado) | JAL, entidad operadora, jurídica |
| **Técnica** | Repositorio, arquitectura, API, instalación, operación, seguridad, hoja de ruta | Responsable técnico y desarrolladores autorizados |
| **Restringida** | Secretos y contraseñas, frase de cifrado de respaldos, respaldos de producción, `configuracion-comuna12.privado.json`, `ANEXO_PRIVADO_TITULARIDAD.md`, datos de ciudadanos | Solo quien opera, por canal privado; nunca en documentos ni en el repositorio |

A los funcionarios y ediles se les entrega el nivel público y, si lo piden, el institucional. No necesitan la documentación técnica para usar el aplicativo.
