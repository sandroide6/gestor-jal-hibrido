# Gratuidad y sostenibilidad del Gestor JAL

**Corte:** 26-11-2026 · **Pregunta que responde:** ¿puede el Gestor JAL operar realmente con un costo monetario de $0 COP, y qué se necesita para que siga así?

**Respuesta corta.** Sí, **hoy** opera con $0 COP en pagos a proveedores, y puede seguir así mientras se respeten las condiciones de la sección 4. No es gratuito para siempre ni sin esfuerzo: depende de planes gratuitos que los proveedores pueden cambiar, y necesita horas de personas para operarlo. Esa gratuidad es una decisión consciente, ligada al propósito social del proyecto, no una carencia.

Los límites de cada proveedor y su fuente oficial están en [`docs/15_DISTRIBUCION/05_INFRAESTRUCTURA_GRATUITA.md`](../15_DISTRIBUCION/05_INFRAESTRUCTURA_GRATUITA.md) (PR #58, leídos el 26-11-2026). Render y Supabase se volvieron a comprobar en su página oficial ese mismo día ([evidencia](evidencias/2026-11-26-verificaciones.txt)). Aquí no se repiten: se completan con el consumo, el riesgo de cobro y el tipo de cada componente.

## 1. Tipos de componentes

| Tipo | Qué es | Componentes del Gestor JAL |
|---|---|---|
| Software Open Source | Código con licencia que permite usarlo, estudiarlo, modificarlo y redistribuirlo | Las bibliotecas que usa (React, Express, Sequelize, docxtemplater, LibreOffice, PostgreSQL, tipografías OFL). **El Gestor JAL mismo todavía no**: ver [licenciamiento](06_LICENCIAMIENTO_OPEN_SOURCE.md) |
| Software gratuito no abierto | Se usa sin pagar, pero su código no es libre | Ninguno indispensable en el funcionamiento |
| Infraestructura gratuita | Servicios en la nube con plan sin costo | Cloudflare Pages, Render Free, Supabase Free, GitHub Free, Google Drive gratuito, cron-job.org |
| Servicios con plan gratuito limitado | Gratis hasta un límite; luego suspenden o cobran | Todos los anteriores tienen límites (sección 2) |
| Servicios opcionales de pago | Mejoran capacidad o soporte, nunca son obligatorios | Render de pago, Supabase Pro, Google Workspace, firma digital certificada (nivel 4 de la [hoja de ruta](08_HOJA_DE_RUTA_DE_MEJORAS.md)) |
| Recursos humanos | Personas que operan | Administrador funcional por JAL, responsable técnico, entidad operadora |

## 2. Componente por componente

Consumo «conocido» = medido o leído en un documento del proyecto. Consumo «estimado» = cálculo propio, marcado así.

| Componente | Proveedor y plan | Costo actual | Límite que manda | Consumo conocido | Consumo estimado | Capacidad restante | Requisito de facturación | Riesgo de cobro | Alternativa gratuita |
|---|---|---|---|---|---|---|---|---|---|
| Frontend, portal y proxy `/v1` | Cloudflare Pages (Free) | $0 | 500 compilaciones al mes; 100 000 peticiones diarias a Functions | Bajo con 1 JAL (`PRODUCTION_READINESS.md` §4) | ≈ 4 000 peticiones al día con 1 JAL | Amplia con 1 JAL | Sin tarjeta | Ninguno sin tarjeta | Otro hosting estático (GitHub Pages, Netlify) |
| Backend (Node + LibreOffice) | Render (Free, workspace Hobby) | $0 | 750 h por workspace al mes; 512 MB; 500 min de compilación; 5 GB de salida | Pendiente de validación (panel *Billing*) | ≈ 527 h al mes si duerme de 11 p. m. a 6 a. m. | ≈ 220 h si el workspace es exclusivo | Sin tarjeta | Ninguno sin tarjeta; con tarjeta, cobro por uso adicional | Otro proveedor de contenedores o servidor propio de la entidad |
| Base de datos y depósito temporal | Supabase (Free) | $0 | 500 MB de base; 5 GB de transferencia; 1 GB de archivos; 2 proyectos activos por persona | Base de 20 MB el 17-11-2026 (`PROJECT_STATUS.md`); se reinició el radicado el 25-11-2026 | ≈ 16 MB al año con 1 JAL de volumen medio | > 95 % libre | Sin tarjeta | Ninguno sin tarjeta | Neon u otro PostgreSQL gratuito; PostgreSQL propio |
| Documentos definitivos | Google Drive de la JAL (cuenta gratuita) | $0 | 15 GB por cuenta | Pendiente de validación (ver la cuota en la cuenta) | ≈ 0,8 GB al año con volumen medio | Muchos años | Ninguno | Ninguno | Almacenamiento institucional |
| Código, CI, respaldo y monitor | GitHub (Free, repositorio privado) | $0 | 2 000 min de Actions y 500 MB de artefactos al mes | Pendiente de validación (*Billing*); respaldo ≈ 1 min por ejecución (corridas del 22 al 26-11) | 1 000 a 1 800 min al mes | Pendiente de validación | Sin tarjeta | Ninguno sin tarjeta | Repositorio público (minutos ilimitados en Actions estándar), una vez publicada la licencia |
| Despertador del servidor | cron-job.org | $0 | Se desactiva tras más de 25 fallos seguidos | 2 llamadas al día | — | Amplia | Ninguno | Ninguno | Programar el despertador en GitHub Actions |
| Ingreso con Google y conexión a Drive | Google Cloud (cliente OAuth) | $0 | Cuotas gratuitas de las APIs | Bajo | — | Amplia | No requerido para estas APIs | Ninguno | Ingreso solo con contraseña |
| Dependencias de software | npm (licencias abiertas) | $0 | — | — | — | — | — | Ninguno | — |
| IA, SMS, correo transaccional | No se usan | $0 | — | — | — | — | — | — | — |

**Fecha de verificación:** 26-11-2026 para todos los límites. **Fuentes oficiales:** render.com/docs/free, render.com/pricing, supabase.com/pricing, developers.cloudflare.com/pages/platform/limits, developers.cloudflare.com/workers/platform/limits, docs.github.com (facturación de Actions), support.google.com/drive (ver enlaces completos en `05_INFRAESTRUCTURA_GRATUITA.md` de la PR #58).

## 3. Lo que no es gratis

La infraestructura y el software no cuestan dinero; **la operación sí cuesta tiempo**:

| Rol | Tiempo aproximado | Base |
|---|---|---|
| Responsable técnico | 2 a 4 h al mes por cada JAL instalada | `11_CONTINUIDAD_Y_RESPALDOS.md` §4 (PR #58), estimación |
| Administrador funcional de cada JAL | 1 a 2 h al mes | Ídem |
| Incorporación de una JAL nueva | 30 a 60 h en total (sobre todo capacitación) | Ídem |

Estas horas deben quedar asignadas por escrito en el acuerdo de mantenimiento. Sin ellas la gratuidad no es sostenible.

## 4. Condiciones para seguir en $0 COP

1. **Ninguna tarjeta registrada** en ninguna cuenta de servicio. Sin método de pago, los proveedores suspenden o bloquean; no cobran.
2. **Cuentas exclusivas**: el workspace de Render y el proyecto de Supabase solo para el Gestor JAL (las 750 h son por workspace).
3. **Una instalación por JAL**: cada JAL con sus propias cuentas gratuitas, sin compartir servidor ni cuotas con otras JAL. Como Supabase permite 2 proyectos gratuitos activos por cuenta, las cuentas de cada JAL no pueden ser las mismas de otras JAL.
4. **Documentos en el Drive de cada JAL**, no en la base.
5. **Revisión mensual** de cinco cifras el día 20: horas y minutos de compilación de Render, tamaño y transferencia de Supabase, minutos de GitHub Actions.
6. **Revisión semestral** de las condiciones de cada proveedor.
7. **Ningún plan de pago sin acta** firmada por quien lo vaya a pagar.

## 5. Si un proveedor cambia sus condiciones

1. Leer el aviso del proveedor y anotar la fecha en que aplica.
2. Medir el consumo real en el panel.
3. Si el nuevo límite alcanza: ajustar (por ejemplo, menos respaldos al día) y documentar.
4. Si no alcanza: usar la alternativa gratuita de la tabla de la sección 2. El aplicativo usa tecnología estándar (PostgreSQL, Node en Docker, sitio estático), así que cambiar de proveedor es una migración, no una reescritura.
5. Si no hay alternativa gratuita viable: la entidad operadora decide por escrito si paga (nivel 4) o si reduce el servicio. Nunca se activa un pago como solución automática.
6. Mientras tanto: los documentos ya emitidos están en el Drive de la JAL y los respaldos cifrados se pueden descargar, así que no se pierde la información.

## 6. Qué no se puede afirmar

- Que la gratuidad esté garantizada indefinidamente: depende de terceros.
- Que el plan gratuito de Render sea apto para producción según el propio Render: su documentación dice lo contrario. El proyecto acepta ese riesgo de forma consciente y tiene salida documentada.
- Que una instalación gratuita alcance para una JAL de volumen mucho mayor que la Comuna 12: es **pendiente de validación** hasta tener esa JAL en uso.
