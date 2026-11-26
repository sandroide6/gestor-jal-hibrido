# Inventario maestro de entregables

**Corte:** 26-11-2026. Lista todo lo que compone la entrega del Gestor JAL, dónde está, para qué sirve, para quién es y con qué nivel de acceso se puede compartir. El estado de completitud de cada uno está en la [matriz de completitud](03_MATRIZ_DE_COMPLETITUD.md).

**Ubicaciones:** «Repo» = repositorio `sandroide6/gestor-jal-hibrido` (privado). «Proyecto» = carpeta compartida del proyecto, fuera del repositorio. «Portal» = `https://gestor-jal.pages.dev/portal/`. «PR #58» = plan de distribución aún sin fusionar.

**Acceso:** **Pública** (se puede publicar) · **Institucional** (JAL y entidad operadora) · **Técnica** (responsable técnico) · **Restringida** (solo quien opera; contiene datos o accesos).

## 1. Documentación pública

| Entregable | Ubicación | Propósito | Público |
|---|---|---|---|
| Portal de ayuda, tutoriales y tráiler | Portal (fuente en `portal/content/`) | Aprender a usar el aplicativo y resolver problemas | Usuarios y público |
| Manual de usuario | `docs/15_DISTRIBUCION/manuales/MANUAL_DE_USUARIO.md` (PR #58), `docs/04_PRODUCTO/MANUAL_FUNCIONAL.md` | Uso por rol | Ediles y auxiliares |
| Resumen ejecutivo institucional | [11_RESUMEN_EJECUTIVO_INSTITUCIONAL.md](11_RESUMEN_EJECUTIVO_INSTITUCIONAL.md) + PDF | Presentar el proyecto con transparencia | Instituciones, ediles |
| Alcance y limitaciones | [04_ALCANCE_Y_LIMITACIONES.md](04_ALCANCE_Y_LIMITACIONES.md) + PDF | Qué hace y qué no | Todos |

## 2. Documentación institucional

| Entregable | Ubicación | Propósito | Público |
|---|---|---|---|
| Propuesta ejecutiva de implementación | PR #58 + PDF/DOCX en Proyecto `distribucion-2026-11-26/` | Proponer la adopción | Ediles, entidades |
| Plan maestro de distribución | `docs/15_DISTRIBUCION/01_…` (PR #58) | Cómo llevarlo a otras JAL | Directivos |
| Gratuidad y sostenibilidad | [05_GRATUIDAD_Y_SOSTENIBILIDAD.md](05_GRATUIDAD_Y_SOSTENIBILIDAD.md) | Condiciones del costo cero | Directivos, técnicos |
| Responsabilidades y condiciones de entrega | [10_RESPONSABILIDADES.md](10_RESPONSABILIDADES.md) + PDF | Base del acta | Directivos, jurídica |
| Informe final de preparación | [13_INFORME_FINAL_DE_PREPARACION.md](13_INFORME_FINAL_DE_PREPARACION.md) + PDF | Veredicto de distribución | Directivos |

## 3. Documentación técnica

| Entregable | Ubicación | Propósito | Público |
|---|---|---|---|
| README y estructura | `README.md` | Punto de entrada técnico | Técnicos |
| Arquitectura, modelo de datos, API, decisiones | `docs/03_ARQUITECTURA/` | Entender el sistema | Técnicos |
| Instalación y despliegue | `docs/06_DESPLIEGUE/` | Instalar desde cero | Técnicos |
| Configuración institucional y radicado | `docs/14_CONFIGURACION_INSTITUCIONAL/` | Configurar una JAL | Técnicos, administrador |
| Sistema de diseño | `docs/design/` | Mantener la interfaz coherente | Desarrolladores |
| Requisitos y trazabilidad | `docs/01_GESTION/`, `docs/02_REQUISITOS/` | Relación requisito → código → prueba | Supervisión, técnicos |
| Calidad y pruebas | `docs/11_CALIDAD/`, `docs/13_CIERRE/TEST_REPORT.md`, [evidencias de hoy](evidencias/) | Qué se probó | Técnicos |
| Hoja de ruta de mejoras | [08_HOJA_DE_RUTA_DE_MEJORAS.md](08_HOJA_DE_RUTA_DE_MEJORAS.md) | Evolución | Técnicos, directivos |
| Comparación de madurez | [09_COMPARACION_DE_MADUREZ.md](09_COMPARACION_DE_MADUREZ.md) | Hasta dónde puede crecer | Directivos |
| Historial de versiones | `CHANGELOG.md` | Cambios | Técnicos |

## 4. Documentación de administración y operación

| Entregable | Ubicación | Propósito | Público |
|---|---|---|---|
| Guía de administración | `docs/04_PRODUCTO/GUIA_DE_ADMINISTRACION.md`, `docs/15_DISTRIBUCION/manuales/MANUAL_DE_ADMINISTRACION.md` (PR #58) | Usuarios, plantillas, copias | Administrador de la JAL |
| Mantenimiento | `docs/13_CIERRE/MAINTENANCE_GUIDE.md`, `docs/07_OPERACION/` | Tareas periódicas | Responsable técnico |
| Respaldo, restauración e incidentes | `docs/07_OPERACION/RESPALDO_Y_RESTAURACION.md`, `RUNBOOK_INCIDENTES.md` | Recuperar el servicio | Responsable técnico |
| Continuidad y transferencia | `docs/15_DISTRIBUCION/11_…`, `13_…` (PR #58), `docs/12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md` | Que funcione sin el autor | Operador |

## 5. Documentación legal

| Entregable | Ubicación | Propósito | Público |
|---|---|---|---|
| Informe de licenciamiento Open Source | [06_LICENCIAMIENTO_OPEN_SOURCE.md](06_LICENCIAMIENTO_OPEN_SOURCE.md) | Estado real de la licencia | Autor, jurídica |
| Licencias, PI, normativa, decisiones | `docs/10_LEGAL_Y_LICENCIAS/` | Base jurídica | Jurídica |
| Paquete jurídico del 20-11-2026 | Proyecto `auditoria-juridica-2026-11-20/Legal Gestor JAL/` | Informe, matriz, políticas y modelos de autorización | Jurídica (Institucional) |
| Anexo privado de titularidad | Proyecto `auditoria-juridica-2026-11-20/ANEXO_PRIVADO_TITULARIDAD.md` | Datos del contrato | **Restringida** |
| Protección de datos | `docs/09_SEGURIDAD_Y_PRIVACIDAD/PROTECCION_DE_DATOS.md` | Tratamiento de datos | Jurídica |

## 6. Seguridad (acceso restringido)

| Entregable | Ubicación | Acceso |
|---|---|---|
| Informe de seguridad 17-11 | `docs/13_CIERRE/SECURITY_REPORT.md` | Técnica |
| Correcciones de la auditoría del 26-11-2026 | PR #56 | Técnica |
| Política de reporte | `SECURITY.md` | Pública |
| Secretos, contraseñas, frase de los respaldos | Paneles de los proveedores y entrega en sobre cerrado | **Restringida**: nunca en documentos |
| Configuración real y respaldos de producción | Proyecto `configuracion-real-2026-11-24/` | **Restringida** |

## 7. Evidencias

| Entregable | Ubicación |
|---|---|
| Pruebas y verificaciones del 26-11-2026 | [`evidencias/`](evidencias/) |
| Evidencias de octubre y 17-11 | `docs/11_CALIDAD/evidencias/` |
| Correcciones de noviembre (antes y después) | Proyecto `auditoria/correcciones-2026-11/evidencias/` |
| Auditoría final del 19-11 con capturas | Proyecto `auditoria-final-2026-11-19/` |

## 8. Capacitación

| Entregable | Ubicación |
|---|---|
| 12 tutoriales en video y capturas | Proyecto `tutoriales/`, portal |
| Tráiler | Portal (inicio) y Proyecto `trailer-portal-2026-11-26/` |
| Plan de capacitación | `docs/15_DISTRIBUCION/14_PLAN_DE_CAPACITACION.md` (PR #58), `docs/05_TUTORIALES/` |
| Material para reunión con ediles | Proyecto `MATERIAL_REUNION_EDILES.pdf` (última versión del 23-11) |

## 9. Planes de mejora

[08_HOJA_DE_RUTA_DE_MEJORAS.md](08_HOJA_DE_RUTA_DE_MEJORAS.md), `docs/15_DISTRIBUCION/09_…` (M-01 a M-13) y `16_INTEGRACION_FUTURA.md` (PR #58).

## 10. Actas y formatos

| Formato | Ubicación |
|---|---|
| F-01 Lista de verificación previa a producción | `docs/15_DISTRIBUCION/formatos/` (PR #58) + DOCX en Proyecto |
| F-02 Acta de entrega | Ídem |
| F-03 Acta de aceptación | Ídem |
| F-04 Formulario de diagnóstico institucional | Ídem |
| Modelos de autorización de uso y licencia | Proyecto `auditoria-juridica-2026-11-20/Legal Gestor JAL/entrega-institucional/` |
| Lista de verificación de entrega (esta auditoría) | [12_LISTA_DE_VERIFICACION_DE_ENTREGA.md](12_LISTA_DE_VERIFICACION_DE_ENTREGA.md) |

## 11. Versiones institucionales (PDF)

Generadas desde estos Markdown con la identidad visual del aplicativo (verde institucional `#193B35`, Public Sans y Source Serif 4) y guardadas en la carpeta del proyecto `entrega-final-2026-11-26/`, fuera del repositorio, igual que hizo el plan maestro: resumen ejecutivo, alcance y limitaciones, gratuidad y sostenibilidad, responsabilidades e informe final de preparación.
