# Auditoría de costo cero del Gestor JAL

**Fecha de consulta de todas las fuentes:** 30-11-2026 · **Instalación auditada:** JAL de la Comuna 12 La América, Medellín.

**Conclusión en una línea:** hoy el Gestor funciona **sin pagar a ningún proveedor**, pero esa gratuidad **depende de planes gratuitos que los proveedores pueden cambiar o retirar**, no está garantizada y exige personas que la vigilen. No se promete gratuidad ni disponibilidad permanente.

Este documento actualiza, sin repetirlos, [Infraestructura gratuita](../../15_DISTRIBUCION/05_INFRAESTRUCTURA_GRATUITA.md) (26-11-2026), [Capacidad y escalabilidad](../../15_DISTRIBUCION/06_CAPACIDAD_Y_ESCALABILIDAD.md) y [Gratuidad y sostenibilidad](../../17_PAQUETE_DE_ENTREGA/05_GRATUIDAD_Y_SOSTENIBILIDAD.md). Las diferencias con ellos están en la sección 9.

Marcas: **[Verificado]** leído hoy en la documentación oficial o en el panel; **[Estimación]** cálculo propio; **[No verificado]** no se pudo comprobar.

## 1. Componentes

| # | Componente | Proveedor y plan | Costo hoy | Indispensable |
|---|---|---|---|---|
| 1 | Aplicación, portal y proxy `/v1` | Cloudflare Pages + Functions, gratis | 0 | Sí |
| 2 | Servidor (Node + LibreOffice) | Render, instancia Free en espacio Hobby | 0 | Sí |
| 3 | Base de datos y bandeja temporal | Supabase Free | 0 | Sí |
| 4 | Código, pruebas, respaldo diario, monitor | GitHub Free, repositorio privado | 0 | Sí (respaldo y monitor) |
| 5 | Repositorio público de descargas | GitHub Free, repositorio público | 0 | Para la versión de Windows |
| 6 | Documentos definitivos | Google Drive de cuenta gratuita | 0 | Recomendado |
| 7 | «Continuar con Google» y permiso de Drive | Google Cloud (OAuth) | 0 | Opcional (hay ingreso con contraseña) |
| 8 | Despertador | cron-job.org | 0 | Recomendado |
| 9 | Avisos | ntfy.sh, Slack o Discord (webhook) | 0 | Opcional |
| 10 | Registro de errores | Sentry | 0 (inactivo) | Opcional |
| 11 | Software libre | LibreOffice, PostgreSQL, Node, bibliotecas npm | 0 | Sí |
| 12 | Versión local de Windows | Instalador propio (NSIS), PostgreSQL portátil | 0 | Alternativa |
| 13 | Certificado de firma del instalador | No se compró | 0 | No (Windows muestra aviso) |
| 14 | IA, SMS, correo transaccional | No se usan | 0 | — |

## 2. Límites verificados en la documentación oficial (30-11-2026)

| Servicio | Límite gratuito | Qué pasa al superarlo sin método de pago | Fuente |
|---|---|---|---|
| Render Free | 750 h **por espacio de trabajo** al mes, no se acumulan | Suspende **todos** los servicios gratuitos del espacio hasta el mes siguiente | https://render.com/docs/free |
| Render Free | Se duerme tras 15 min sin tráfico; despierta en «about one minute»; puede reiniciarse en cualquier momento; disco efímero; «Do not use them for production applications» | — | https://render.com/docs/free |
| Render Free | Puede suspender un servicio que genere un volumen de tráfico saliente inusualmente alto; para restaurarlo exige plan de pago | Suspensión | https://render.com/docs/free |
| Render Hobby | 0 USD; 5 GB de salida al mes; 500 minutos de compilación al mes; 1 miembro, 1 espacio | Salida agotada: suspende los servicios del espacio hasta el mes siguiente. Minutos agotados: no compila, pero sigue sirviendo | https://render.com/pricing ; https://render.com/docs/outbound-bandwidth ; https://render.com/docs/free |
| Render Hobby | No se pueden agregar miembros | — | https://render.com/docs/team-members |
| Render, traspaso | Sin traspaso de servicios entre espacios (respuesta del personal de Render; no aparece en la documentación) | — | https://community.render.com/t/possible-to-transfer-a-service-to-another-team/1776 |
| Supabase Free | 500 MB de base por proyecto; 1 GB de Storage; subida máx. 50 MB; 5 GB de egress + 5 GB en caché; 50 000 usuarios activos al mes; **2 proyectos activos**; **sin copias automáticas**; registros de 1 día; soporte de comunidad | Aviso; luego restricciones: pausa, base en solo lectura, error 402, bloqueo de proyectos nuevos y de transferencias, hasta el siguiente ciclo | https://supabase.com/pricing ; https://supabase.com/docs/guides/platform/billing-faq |
| Supabase pausa | Proyecto con poca actividad en 7 días puede pausarse; aviso por correo ~1 semana antes; se restaura desde el panel. Ventana para restaurar: el texto dice 1 año y un título dice 90 días (contradicción del proveedor) | Servicio caído hasta restaurar | https://supabase.com/docs/guides/platform/free-project-pausing |
| Supabase cupo | Los proyectos gratuitos de todos los Owner y Admin de una organización se cuentan juntos; los pausados no cuentan | No deja crear otro proyecto gratuito | https://supabase.com/docs/guides/platform/billing-faq |
| Supabase transferencia | Requiere ser Owner en origen y miembro en destino con la misma cuenta; bloqueada por conexión a GitHub o factura vencida; conserva datos, dirección y claves; sin deshacer | — | https://supabase.com/docs/guides/platform/project-transfer |
| Cloudflare Pages | 500 compilaciones al mes; 1 a la vez; 20 min cada una; 20 000 archivos; 25 MiB por archivo; 100 proyectos por cuenta | [No verificado: consecuencia exacta de pasar las 500] | https://developers.cloudflare.com/pages/platform/limits/ |
| Cloudflare Functions | Cuentan como Workers: 100 000 peticiones al día (se reinicia a medianoche UTC = 7:00 p. m. en Colombia); 10 ms de CPU por petición; cuerpo de petición hasta 100 MB (plan gratuito del dominio). Los archivos estáticos son gratis e ilimitados | Error 1027 hasta la medianoche UTC | https://developers.cloudflare.com/workers/platform/limits/ ; https://developers.cloudflare.com/workers/platform/pricing/ |
| GitHub Free, repositorio privado | 12 USD de cómputo al mes (≈ 2 000 min de Linux de 2 núcleos a 0,006 USD/min); cada trabajo se redondea al minuto; 500 MB de artefactos (compartidos con Packages); 10 GB de caché por repositorio | «usage is blocked»: se detienen respaldo y monitor | https://docs.github.com/en/billing/concepts/product-billing/github-actions ; https://docs.github.com/en/billing/reference/actions-runner-pricing |
| GitHub, repositorio público | Ejecutores estándar gratis sin descontar del cupo. Los cron se desactivan tras 60 días sin actividad (la página solo lo dice para públicos) | Reactivar a mano | Mismas fuentes; https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows |
| GitHub, transferencia | Pasan incidencias, PR, wiki; secretos, webhooks y llaves siguen asociados; redirección de enlaces; el dueño original queda como colaborador | — | https://docs.github.com/en/enterprise-cloud@latest/repositories/creating-and-managing-repositories/transferring-a-repository (página de Enterprise Cloud; reglas generales) |
| Google Drive | 15 GB por cuenta, compartidos con Gmail y Fotos | Solo descargar, borrar o Takeout; tras 2 años excedida, el contenido puede borrarse con al menos 3 meses de aviso | https://support.google.com/drive/answer/9312312?hl=en |
| Google OAuth | «Testing»: máximo 100 usuarios de prueba y **autorizaciones que vencen a los 7 días**. Pantalla de app no verificada solo con permisos sensibles o restringidos | Drive se desconecta cada semana | https://support.google.com/cloud/answer/15549945?hl=en |
| Google Drive API | `drive.file` es permiso **no sensible** y recomendado | — | https://developers.google.com/workspace/drive/api/guides/api-specific-auth |
| cron-job.org | «entirely free of charge»; desactiva un trabajo tras más de 25 fallos seguidos; tiempo máximo 30 s | Reactivar a mano | https://cron-job.org/en/faq/ |

**No se pudo verificar hoy:** si Cloudflare permite miembros en cuentas gratuitas (la página no lo dice); si se puede transferir un proyecto de Pages entre cuentas (no se encontró documentación); la consecuencia exacta de pasar las 500 compilaciones de Pages; si los cron de repositorios **privados** se desactivan por inactividad; condiciones de uso (ToS) completas de cada proveedor para entidades públicas; límites de Releases de GitHub para el instalador; cuotas de las API de Google (no se consultaron porque el uso es muy bajo).

## 3. Estado real (consulta de solo lectura, 30-11-2026)

| Dato | Valor | Fuente |
|---|---|---|
| Render | Servicio del Gestor en plan free, región Oregón, activo. En el **mismo espacio** hay otros 2 servicios gratuitos personales | Panel de Render |
| Supabase | Organización en plan **free**; proyecto del Gestor activo (us-west-2); otros 3 proyectos **pausados** (no consumen cupo) | Panel de Supabase |
| Cloudflare, GitHub, Google | No consultados en vivo | — |

## 4. Consumo estimado actual (una JAL)

| Recurso | Límite | Consumo | Base |
|---|---|---|---|
| Horas de Render | 750 h/espacio | ≈ 510–530 h/mes del Gestor (despierto de 6 a. m. a 11 p. m.) **más** lo que usen los otros 2 servicios del espacio | [Estimación] `selfKeepalive.js`; otros servicios [No verificado] |
| Minutos de compilación de Render | 500/mes | ≈ 30 compilaciones del despertador + 1 por fusión a `main`; cada una de 30 a 65 s → del orden de 30 a 60 min/mes | [Verificado] duraciones en la lista de despliegues; total [Estimación] |
| Salida de Render | 5 GB/mes | ≈ 0,15–0,4 GB | [Estimación] de capacidad |
| Base Supabase | 500 MB | 20 MB el 17-11-2026; aviso automático a 350 MB | `PROJECT_STATUS.md`; `respaldo-diario.yml` |
| Egress Supabase | 5 GB/mes | < 1,5 GB (2 `pg_dump` al día) | [Estimación] |
| Storage Supabase | 1 GB | Decenas de MB (bandeja de 7 días) | [Estimación] |
| Peticiones a Functions | 100 000/día | ≈ 4 000–6 000/día | [Estimación]; el sondeo del navegador es ≈ 240 peticiones por hora por pestaña |
| GitHub Actions | ≈ 2 000 min/mes | Monitor: hasta 19 ejecuciones al día, mínimo 1 min cada una (≈ 570 min/mes o más si espera a que Render despierte); respaldo: 2 al día; CI en cada PR. Total ≈ 1 000–1 800 min | [Estimación] |
| Artefactos de GitHub | 500 MB | 60 respaldos cifrados guardados 30 días (2 al día) | [No verificado]: depende del tamaño del respaldo; revisar en *Billing* |
| Drive | 15 GB | ≈ 0,8 GB/año con 150 documentos al mes | [Estimación] |

**Lo más cercano a un límite:** horas de Render (por los servicios ajenos en el mismo espacio), minutos y artefactos de GitHub.

## 5. Riesgos de cobro automático: puntos de verificación humana

Ningún proveedor consultado cobra **sin un método de pago registrado**: al llegar al límite suspenden o bloquean. El riesgo de cobro aparece **si alguien registra una tarjeta** o activa un plan de pago. Verificar en cada cuenta, cada semestre y al terminar el traspaso:

| # | Dónde | Qué mirar | Por qué |
|---|---|---|---|
| C-1 | Render › *Billing* | Sin método de pago; plan Hobby | Con tarjeta, Render **cobra** la salida extra (0,15 USD/GB) y los minutos extra (5 USD por 1 000) en vez de suspender (https://render.com/pricing) |
| C-2 | Supabase › organización › *Billing* | Plan Free; sin tarjeta | En Pro (25 USD/mes) el tope de gasto viene activo, pero **si alguien lo desactiva** se cobra el uso extra (https://supabase.com/pricing) |
| C-3 | GitHub › organización › *Billing* | Sin método de pago; sin presupuestos mayores a 0 | Con tarjeta y presupuesto, el uso sobre el cupo se cobra (https://docs.github.com/en/billing/concepts/product-billing/github-actions) |
| C-4 | Cloudflare › *Billing* | Sin tarjeta; sin suscripción a Workers Paid | Workers Paid cobra mínimo 5 USD al mes por cuenta (https://developers.cloudflare.com/workers/platform/pricing/) |
| C-5 | Google Cloud › *Facturación* | El proyecto del Gestor **no** tiene cuenta de facturación vinculada | Con facturación vinculada, cualquier API de pago habilitada por error podría cobrar [Inferencia] |
| C-6 | Cuenta de Google de Drive › Google One | Sin suscripción de almacenamiento | — |
| C-7 | Correo titular | Sin facturas de ninguno de los servicios | Detecta un plan activado por error |

**Hallazgo:** no se pudo ver el estado de facturación de ninguna cuenta (las herramientas de lectura no lo muestran). C-1 a C-7 quedan **pendientes de verificación humana**.

## 6. Suspensión, compilaciones y disponibilidad

- **Disponibilidad:** ninguno de los planes gratuitos ofrece garantía de disponibilidad (SLA) [No se encontró SLA para planes gratuitos en las páginas consultadas]. Render dice expresamente que su plan gratuito no es para producción.
- **Suspensión por inactividad:** Render duerme a los 15 min (el Gestor lo mantiene despierto de 6 a. m. a 11 p. m. y lo despierta con cron-job.org); Supabase puede pausar tras 7 días de poca actividad (lo evita el uso diario y el monitor).
- **Compilaciones:** Render compila con Docker en cada despliegue y cada mañana; Cloudflare en cada cambio de `main`. Ambas muy por debajo de su límite.
- **Primer uso del día:** si el despertador falla, la primera persona espera 1 a 2 minutos.

## 7. Condiciones de uso y dependencia de terceros

| Tema | Situación |
|---|---|
| Uso en producción | Render advierte no usar su plan gratuito en producción. El proyecto acepta el riesgo y tiene salida (instalador local, otras cuentas) |
| Uso por entidad pública | No se revisaron los términos completos de cada proveedor para uso gubernamental [No verificado]. Debe revisarlo el área jurídica junto con la [matriz normativa](../../10_LEGAL_Y_LICENCIAS/MATRIZ_NORMATIVA.md) |
| Ubicación de los datos | Base en us-west-2 (EE. UU.) y servidor en Oregón (EE. UU.): hay **transferencia internacional de datos personales**, pendiente de decisión del responsable del tratamiento |
| Google para Organizaciones sin Ánimo de Lucro | No aplica a entidades gubernamentales (fuente del 26-11-2026 en [05_INFRAESTRUCTURA_GRATUITA](../../15_DISTRIBUCION/05_INFRAESTRUCTURA_GRATUITA.md); no reverificado hoy) |
| Dependencia | Si cualquiera de los cinco proveedores principales cambia su plan, el Gestor puede detenerse hasta migrar. Salidas documentadas: [Traslado y restauración](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md) |

## 8. Escenarios

### Escenario A: una sola JAL, solo servicios gratuitos

| Requisito | Estado |
|---|---|
| Cuentas a nombre de la JAL, sin tarjeta | Pendiente ([procedimiento](../05-Infraestructura/PROCEDIMIENTO_DE_TRANSFERENCIA.md)) |
| Espacio de Render **exclusivo** del Gestor | **No se cumple hoy**; se cumple al crear el servicio en la cuenta de la JAL |
| Proyecto de Supabase en organización propia | Pendiente |
| Respaldo y monitor activos | Cumple |
| Revisión mensual de consumos (día 20) | Debe asignarse a una persona |

**Costo monetario:** 0. **Viable:** sí, con los consumos de la sección 4. **Riesgo principal:** suspensión por límites o cambios del proveedor, nunca cobro si no hay tarjeta.

### Escenario B: replicación, cada JAL con sus cuentas y datos aislados

Cada JAL repite el escenario A con **su propio** correo y **sus propias** cuentas. Ningún dato de una JAL pasa a otra.

- Los cupos gratuitos son por cuenta (Render por espacio; Supabase 2 proyectos por Owner o Admin), así que cada JAL tiene los suyos.
- La coordinación del programa **no puede** ser miembro en Render Hobby. En Supabase debe entrar con rol que no consuma cupo (Developer) y sin ser Owner de varias JAL a la vez. En GitHub y Cloudflare puede ser miembro.
- **Costo monetario:** 0 por JAL. **Costo humano:** administrador funcional de cada JAL y tiempo de la coordinación ([capacidad §3](../../15_DISTRIBUCION/06_CAPACIDAD_Y_ESCALABILIDAD.md#3-escenarios)).
- Alternativa sin nube: el [instalador local de Windows](../../../deploy/windows-local/LEEME.md), sin cuentas de nube, con copias cifradas a USB.

### Escenario C: evolución con presupuesto (solo informativo, no es requisito)

Precios leídos hoy, en dólares, sin impuestos. No se recomienda contratar nada sin acta.

| Mejora | Qué resuelve | Precio | Fuente |
|---|---|---|---|
| Render, instancia paga más barata (0.5c-512mb) | No se duerme; sin límite de 750 h | 7 USD/mes | https://render.com/pricing |
| Render Pro (espacio) | Miembros del equipo (coordinación) | 25 USD/mes + cómputo | https://render.com/pricing |
| Supabase Pro | Sin pausa por inactividad, más base y egress, copias automáticas | Desde 25 USD/mes, tope de gasto activo por defecto | https://supabase.com/pricing |
| Cloudflare Workers Paid | Más de 100 000 peticiones al día | Mínimo 5 USD/mes | https://developers.cloudflare.com/workers/platform/pricing/ |
| Certificado de firma de código | Quitar el aviso de Windows al instalar | [No consultado] | — |
| Google Workspace o almacenamiento | Más de 15 GB, correo institucional | [No consultado] | — |

## 9. Contradicciones detectadas

| Archivo | Qué dice | Qué es correcto | Fuente |
|---|---|---|---|
| [`17_PAQUETE_DE_ENTREGA/05_GRATUIDAD_Y_SOSTENIBILIDAD.md`](../../17_PAQUETE_DE_ENTREGA/05_GRATUIDAD_Y_SOSTENIBILIDAD.md) §2 | Render: «≈ 220 h si el workspace es exclusivo» | El espacio actual **no** es exclusivo: tiene 2 servicios ajenos que comparten las 750 h | Panel de Render, 30-11-2026 |
| `05_GRATUIDAD_Y_SOSTENIBILIDAD.md` §2 | Repositorio público como alternativa para «minutos ilimitados» | Cierto para ejecutores estándar, pero en públicos los cron se desactivan tras 60 días sin actividad y el código quedaría visible sin licencia publicada | https://docs.github.com/en/billing/concepts/product-billing/github-actions ; https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows |
| [`15_DISTRIBUCION/05_INFRAESTRUCTURA_GRATUITA.md`](../../15_DISTRIBUCION/05_INFRAESTRUCTURA_GRATUITA.md) §2 | Supabase: «pausa tras 1 semana sin actividad»; restaurar «gratis» sin plazo | La pausa es por **poca** actividad en 7 días, con aviso previo; la ventana de restauración es 1 año o 90 días según la misma página | https://supabase.com/docs/guides/platform/free-project-pausing |
| `05_INFRAESTRUCTURA_GRATUITA.md` §2 | «No encontrado… que Render no pida tarjeta» | La página de Render indica que el método de pago solo importa para excedentes; sin él, suspende | https://render.com/docs/free |
| `05_INFRAESTRUCTURA_GRATUITA.md` §3 y §4 | Coordinación invitada como miembro en cada cuenta; «revisar *Billing*» de Render | En Hobby no hay miembros: solo el titular ve *Billing* | https://render.com/docs/team-members |
| `05_INFRAESTRUCTURA_GRATUITA.md` §2 | Render: se suspende al agotar horas | Además, Render puede suspender por tráfico saliente inusualmente alto y exige plan pago para restaurar | https://render.com/docs/free |
| [`15_DISTRIBUCION/06_CAPACIDAD_Y_ESCALABILIDAD.md`](../../15_DISTRIBUCION/06_CAPACIDAD_Y_ESCALABILIDAD.md) §2 | ≈ 60 compilaciones del despertador al mes, duración por medir | ≈ 30 al mes, de 30 a 65 s | Lista de despliegues de Render, 30-11-2026 |
| `06_CAPACIDAD_Y_ESCALABILIDAD.md` §3 | Referencia de pago «Render 7 + Supabase 25» | Sigue vigente hoy (7 y 25 USD) | https://render.com/pricing ; https://supabase.com/pricing |
