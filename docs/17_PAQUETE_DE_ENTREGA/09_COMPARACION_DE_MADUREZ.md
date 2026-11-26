# Comparación de niveles de madurez

**Corte:** 26-11-2026. Compara tres versiones del Gestor JAL. La primera existe; las otras dos son posibilidades descritas en la [hoja de ruta](08_HOJA_DE_RUTA_DE_MEJORAS.md). No se usan porcentajes ni calificaciones: cada celda describe hechos o propuestas.

- **Actual:** lo que está en producción en la Comuna 12 (commit `f983d77`).
- **Optimizada a costo cero:** actual + niveles 1, 2 y 3, en la misma infraestructura gratuita.
- **Institucional avanzada:** optimizada + nivel 4, con infraestructura pagada o propia de una entidad.

| Aspecto | Actual | Optimizada a costo cero | Institucional avanzada |
|---|---|---|---|
| Funcionalidades | Emisión con radicado, PDF y Word, firma registrada, anulación, libro de radicación, búsqueda, revisión, reportes, auditoría, copias, modo sin conexión, ingreso con Google | Lo mismo + alta de JAL sin programar, búsqueda por contenido, exportación estándar, integración con Memoria Institucional | Lo mismo + firma digital certificada e integración con sistemas del Distrito |
| Seguridad | Auditoría del 26-11-2026 corregida salvo A-3; 2FA opcional; datos separados por JAL en el código | A-3 cerrado; 2FA del administrador; aislamiento por JAL impuesto por la base; avisos de fallas | Prueba de penetración externa; monitoreo de seguridad; datos en Colombia si se exige |
| Rendimiento | PDF de uno en uno en 0,1 CPU; espera de hasta un minuto al despertar | Igual, con menos consumo de cuotas | Sin reposo; más CPU; PDF más rápidos |
| Escalabilidad | 1 JAL en producción, con su propia instalación | Una instalación por cada JAL que lo adopte, instalada sin programar | Según capacidad contratada |
| Disponibilidad | Sin acuerdo de servicio; depende de planes gratuitos | Igual, con alertas tempranas | Acuerdo de servicio del proveedor o interno |
| Almacenamiento | Drive de la JAL (15 GB) + base de 500 MB | Igual, con archivo por años y respaldo adaptado | Almacenamiento institucional |
| Automatización | CI en cada cambio, despliegue automático, respaldo cifrado con restauración de prueba, monitor horario | + canal estable de versiones, prueba en producción tras desplegar | + monitoreo profesional |
| Mantenimiento | Manual de mantenimiento; Dependabot mensual; 2–4 h al mes | Igual, con tablero de uso | Equipo técnico con horas dedicadas |
| Monitoreo | `/health`, monitor de GitHub, avisos opcionales sin configurar | Avisos activos y tablero de uso | Monitoreo y alertas 24/7 |
| Soporte | Administrador de la JAL y responsable técnico; sin soporte del autor garantizado | Igual, con comunidad de colaboradores si el código se abre | Soporte contratado |
| Continuidad | Respaldos verificados; cuentas personales del autor | Cuentas institucionales; ensayos trimestrales | Plan de continuidad institucional |
| Costos monetarios | $0 | $0 | Desde ≈ 32 USD al mes por JAL (Render 7 + Supabase 25, precios del 26-11-2026) más lo que se agregue |
| Recursos humanos | Autor (temporal), administrador de la JAL | Responsable técnico (2–4 h/mes), administrador por JAL, entidad operadora | Equipo técnico institucional |
| Dependencias | Render, Supabase, Cloudflare, GitHub, Google, cron-job.org | Las mismas, con salida documentada | Proveedores contratados o infraestructura propia |
| Complejidad | Baja de operar para una JAL | Media (varias JAL instaladas) | Alta |

## Qué haría falta para el máximo potencial

1. **Decisiones institucionales** (no técnicas): titularidad y licencia, responsable del tratamiento, entidad operadora, horas asignadas.
2. **≈ 40 a 70 horas** de desarrollo para las mejoras M-07 a M-13 (≈ 12 a 21 h; M-01 a M-04 ya no hacen falta) y otras 50 a 100 horas para el resto del nivel 3 (estimación).
3. **Presupuesto opcional** solo si se busca el nivel institucional avanzado.

La versión actual no es una versión incompleta de la avanzada: es una solución terminada para su propósito (una JAL, costo cero, operación sencilla). Las otras dos columnas describen hacia dónde puede crecer si alguien decide invertir tiempo o dinero.
