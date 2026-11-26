# Informe final de preparación para distribución

**Fecha:** 26-11-2026 · **Código evaluado:** `main`, commit `f983d77` · **Base:** este paquete, el plan maestro (PR #58), la auditoría de seguridad del 26-11-2026 (PR #56) y las evidencias citadas.

## 1. Veredicto

### Listo únicamente para implementación piloto

El Gestor JAL **funciona** y está en uso en la JAL Comuna 12, que es hoy su piloto. Técnicamente es una solución sólida para una JAL: pruebas en verde, respaldos verificados, seguridad auditada y documentación amplia.

**No está listo para distribuirse a otras instituciones**, por razones que en su mayoría no son técnicas:

| Bloqueante real | Tipo | Esfuerzo |
|---|---|---|
| No hay licencia publicada y la titularidad frente a la I.U. Pascual Bravo está sin aclarar: nadie más puede instalarlo legalmente | Jurídico | Semanas (depende de terceros) |
| No hay responsable del tratamiento de datos designado | Jurídico-institucional | Semanas |
| Las cuentas de servicio son personales del autor y no hay operador designado | Institucional | Semanas |
| A-3: el servidor acepta una firma distinta a la registrada | Técnico | 1–2 h |
| No hay versión etiquetada que entregar | Técnico | 1–2 h |

Cuando se resuelvan estos cinco puntos, el estado pasa a **«Listo para distribución con condiciones»** (las condiciones son las de [gratuidad](05_GRATUIDAD_Y_SOSTENIBILIDAD.md) §4 y las de [responsabilidades](10_RESPONSABILIDADES.md) §4).

**No son bloqueantes** (son mejoras): tutoriales con voz, mejoras M-08 a M-13, búsqueda por contenido, integraciones, firma digital, todo el nivel 4.

## 2. Evaluación por dimensión

Escala: **Cumple** (el criterio se verificó) · **Cumple con observaciones** · **No cumple** · **Pendiente de validación** (no hay evidencia suficiente para calificar).

| Dimensión | Criterio medible | Evidencia | Resultado |
|---|---|---|---|
| Calidad del código | Lint sin errores; pruebas automáticas en verde; CI en cada PR | 590 + 154 + 15 pruebas y lint en verde el 26-11-2026 | **Cumple** |
| Arquitectura | Componentes documentados; sin dependencia de un proveedor que impida migrar | `ARQUITECTURA_GENERAL.md`; PostgreSQL, Node en Docker y frontend estático | **Cumple** |
| Seguridad | Auditoría reciente sin hallazgos altos ni medios abiertos | 21 hallazgos del 26-11, todos corregidos salvo A-3 (medio) | **Cumple con observaciones** (A-3, 2FA del administrador, rotar clave del proxy) |
| Rendimiento | Tiempo de creación de documento en producción medido | Solo medido en local (p95 11,7 s con ráfaga de 10) | **Pendiente de validación** en Render |
| Funcionalidad | Flujo principal de punta a punta; funciones del catálogo presentes en el código | E2E 10/10 (17-11); catálogo contrastado con rutas el 26-11 | **Cumple** |
| Experiencia de usuario | Prueba con usuarios reales | Ninguna registrada | **Pendiente de validación** |
| Accesibilidad | 0 violaciones automáticas WCAG 2.2 AA; prueba manual con lector de pantalla | axe-core sin violaciones (17-11); prueba manual no hecha | **Cumple con observaciones** |
| Documentación | Matriz de completitud sin entregables «No existe»; índice por lector | [Matriz](03_MATRIZ_DE_COMPLETITUD.md): 0 inexistentes, 5 por actualizar, 1 incompleto (licencia) | **Cumple con observaciones** |
| Distribución | Licencia publicada; versión etiquetada; procedimiento de incorporación | Procedimiento en PR #58; sin licencia ni etiqueta | **No cumple** |
| Mantenibilidad | Guía de mantenimiento; dependencias vigiladas; responsable técnico | Guía y Dependabot sí; responsable técnico no | **Cumple con observaciones** |
| Escalabilidad | Una instalación por JAL, repetible sin programar | Modelo definido; instalar otra JAL todavía requiere un técnico que siga el manual de instalación (M-12 lo simplifica) | **Cumple con observaciones** |
| Sostenibilidad | Operación sin el autor | Cuentas personales; sin operador | **No cumple** |
| Gratuidad | $0 en pagos; sin tarjeta; límites conocidos y vigilados | $0 hoy; límites leídos el 26-11; vigilancia mensual definida pero no asignada | **Cumple con observaciones** |
| Cumplimiento normativo | Responsable del tratamiento; autorización; radicado según AGN 001 de 2024 | Radicado y anulación sí (PR #54); datos personales no | **No cumple** (datos personales) |
| Transferencia tecnológica | Un tercero desplegó y restauró solo | No ocurrido | **No cumple** |

## 3. Qué se entrega hoy

Un aplicativo en producción, el código fuente con su historial, 38 migraciones reversibles, pruebas automáticas, respaldos cifrados con restauración de prueba, un portal público de ayuda, el plan de distribución y este paquete documental. Ver el [inventario](02_INVENTARIO_MAESTRO_DE_ENTREGABLES.md).

## 4. Problema crítico encontrado

Ninguno nuevo. El único defecto abierto es A-3 (gravedad media), ya conocido y pendiente por decisión de Albert. Impacto y solución están documentados ([alcance](04_ALCANCE_Y_LIMITACIONES.md) H-01, [hoja de ruta](08_HOJA_DE_RUTA_DE_MEJORAS.md) N1-01). No se modificó el software.

## 5. Orden recomendado para pasar a «Listo para distribución con condiciones»

1. Cerrar A-3 (1–2 h) y etiquetar `v2.2.0`.
2. Enviar las preguntas de titularidad y datos (paquete jurídico, preguntas A y B).
3. Designar operador y responsable técnico; transferir cuentas.
4. Publicar la licencia con la respuesta sobre titularidad.
5. Capacitar y firmar actas.
