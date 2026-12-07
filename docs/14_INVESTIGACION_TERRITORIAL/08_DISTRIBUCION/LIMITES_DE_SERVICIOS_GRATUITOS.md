# Límites reales de los servicios gratuitos

**Fecha de consulta:** 19-11-2026, documentación oficial de cada proveedor. Los planes gratuitos cambian sin aviso: revisar esta tabla cada seis meses y antes de incorporar cada grupo de JAL. Precios en USD.

## Lo que esto significa para la expansión

1. **Render gratuito no alcanza para varias instalaciones.** Las 750 horas son por *workspace*: una sola instancia despierta todo el mes consume 720 h. Con 21 instalaciones independientes (una por JAL) en el mismo workspace, las horas se agotan y se suspenden todas. Esto descarta el modelo "una instalación Render gratuita por JAL" salvo que cada JAL tenga su propio workspace institucional.
2. **Supabase gratuito permite solo 2 proyectos activos por persona administradora.** 21 bases separadas exigirían 11 cuentas administradoras distintas o el plan Pro (desde 25 USD/mes, más 10 USD por proyecto extra). Una **base compartida** con aislamiento por `jal_id` cabe holgadamente: hoy la Comuna 12 usa 20 MB de 500 MB.
3. **No hay copias automáticas en los planes gratuitos** de Supabase ni de Render Postgres. El respaldo diario cifrado propio (GitHub Actions) no es opcional.
4. **Render Postgres Free caduca a los 30 días y se borra**: no debe usarse para datos reales.
5. **Ningún proveedor tiene región en Colombia.** São Paulo (Supabase, Neon) reduce la latencia, pero sigue siendo transferencia o transmisión internacional de datos: debe resolverse con el responsable del tratamiento (DJ-07).
6. **Google para Organizaciones sin Ánimo de Lucro no aplica a entidades gubernamentales**, así que no es una vía para obtener Workspace gratuito para las JAL.
7. **Un repositorio privado en GitHub Free pierde GitHub Pages** (el portal) y queda con una cuota de Actions limitada.

## Diferencias frente a supuestos previos
- **Oracle Always Free ARM**: ya **no son 4 OCPU / 24 GB**. La documentación vigente dice 1.500 OCPU-h y 9.000 GB-h al mes, que equivalen a **2 OCPU y 12 GB**.
- **GitHub Actions**: la documentación de facturación expresa ahora la cuota gratis como **12 USD al mes de cómputo**, no como minutos. La página de precios aún dice "2,000 minutes/month". Las dos cifras coinciden con Linux a 0,006 USD/min.
- **Render "Starter"**: la página de precios ya no usa el nombre "Starter". El plan equivalente se llama `0.5c-512mb` y cuesta **7 USD al mes**.
- **Supabase**: en la página de precios el límite es de "2 active projects". Según el FAQ de facturación, ese límite cuenta todas las organizaciones donde la persona es Owner o Admin, no cada organización por separado. Los proyectos pausados no cuentan.

## Tabla comparativa

| Servicio | Recurso | Límite gratis | Qué pasa al excederlo | Precio del primer plan de pago | Regiones | URL | Leído |
|---|---|---|---|---|---|---|---|
| Render | Web service: horas | 750 h de instancia Free por workspace al mes, sin acumulación | Se suspenden **todos** los web services Free hasta el mes siguiente | Instancia 0.5c-512mb (antes "starter"): 7 USD/mes, 0,5 CPU, 512 MB | Oregon, Ohio, Virginia, Frankfurt, Singapur. **Ninguna en Sudamérica** | https://render.com/docs/free | sí |
| Render | Web service: RAM y CPU | 512 MB de RAM y 0,1 CPU | — | (igual) | (igual) | https://render.com/docs/compute-plans , https://render.com/pricing | sí |
| Render | Suspensión por inactividad | Se apaga tras **15 min** sin tráfico entrante. Volver a arrancar tarda unos 1 min. El sistema de archivos local se pierde | — | — | — | https://render.com/docs/free | sí |
| Render | Ancho de banda de salida | 5 GB/mes (cuota del workspace Hobby, según la página de precios) | Con tarjeta registrada se cobra un extra. Sin método de pago se suspenden todos los servicios Free durante el resto del mes. Un tráfico de salida inusual también puede causar suspensión | — | — | https://render.com/pricing , https://render.com/docs/free | sí |
| Render | Minutos de build | 500 min/mes (workspace Hobby) | Sin método de pago, o al llegar al límite de gasto, se bloquean los builds nuevos y los servicios siguen corriendo | — | — | https://render.com/pricing , https://render.com/docs/free | sí |
| Render | Postgres Free | 1 GB, 256 MB de RAM, 100 conexiones. Una base Free por workspace. Sin backups | **Caduca a los 30 días** de crearse. Hay 14 días de gracia para pasar a pago y después **se borra con sus datos** | Postgres de pago más barato: 6 USD/mes (256 MB de RAM) | Las mismas 5 regiones | https://render.com/docs/free , https://render.com/pricing | sí |
| Supabase | Tamaño de la base | 500 MB por proyecto | El FAQ dice que, si se excede de forma continua, puede haber "service restrictions": pausar el proyecto, poner la base en solo lectura o devolver HTTP 402 | Pro: desde 25 USD/mes (incluye 1 proyecto y 10 USD de cómputo; cada proyecto extra desde 10 USD/mes). Incluye 8 GB de disco, 100 GB de storage, 250 GB de egress y backups diarios guardados 7 días | **Sí hay São Paulo (sa-east-1)**. [Pendiente: confirmar que se puede elegir en el plan Free] | https://supabase.com/pricing , https://supabase.com/docs/guides/platform/billing-faq , https://supabase.com/docs/guides/platform/regions | sí |
| Supabase | Storage de archivos | 1 GB | Igual que la fila anterior | (Pro: 100 GB) | — | https://supabase.com/pricing | sí |
| Supabase | Egress | 5 GB, más 5 GB de egress en caché | Igual | (Pro: 250 GB) | — | https://supabase.com/pricing | sí |
| Supabase | Usuarios activos al mes (MAU) | 50.000 | Igual | (Pro: 100.000) | — | https://supabase.com/pricing | sí |
| Supabase | Pausa por inactividad | Se pausa tras **1 semana** de inactividad | El proyecto queda pausado y hay que restaurarlo a mano | En Pro no se pausa | — | https://supabase.com/pricing | sí |
| Supabase | Número de proyectos | **2 proyectos activos**, contando todas las organizaciones donde la persona es Owner o Admin. Los pausados no cuentan | — | — | — | https://supabase.com/pricing , https://supabase.com/docs/guides/platform/billing-on-supabase | sí |
| Supabase | Backups | **Sin backups automáticos** en Free | — | Pro: diarios, guardados 7 días | — | https://supabase.com/pricing | sí |
| Neon | Proyectos | 100 | — | Launch: sin mínimo mensual, se paga por uso: 0,106 USD por CU-h y 0,35 USD por GB-mes | AWS us-east-1, us-east-2, us-west-2, eu-central-1, eu-west-2, ap-southeast-1, ap-southeast-2 y **sa-east-1 (São Paulo)**. En São Paulo solo están Postgres y Better Auth | https://neon.com/pricing , https://neon.com/docs/introduction/regions | sí |
| Neon | Almacenamiento | 1 GB por proyecto y 20 GB en total | Se bloquean las escrituras. No se borran datos | (igual) | (igual) | https://neon.com/pricing | sí |
| Neon | Horas de cómputo | 100 CU-h por proyecto al mes, autoescalado hasta 2 CU (8 GB). Se suspende a los 5 min sin uso (no se puede desactivar) | Se suspende el cómputo hasta el siguiente periodo | (igual) | — | https://neon.com/pricing | sí |
| Neon | Egress | 5 GB por proyecto al mes | Se suspende el cómputo hasta el siguiente periodo | — | — | https://neon.com/pricing | sí |
| Neon | Branching e historial | 10 ramas por proyecto, historial de 6 h (máx. 1 GB), 1 snapshot manual | Se bloquea la creación de ramas nuevas | — | — | https://neon.com/pricing | sí |
| Cloudflare Pages | Sitio estático | Sitios, ancho de banda y peticiones estáticas **ilimitados**. Hasta 20.000 archivos por sitio y 25 MiB por archivo | — | Plan Pro: 20 USD/mes facturado anual o 25 USD/mes facturado mensual | Red global (CDN) | https://pages.cloudflare.com/ , https://developers.cloudflare.com/pages/platform/limits/ | sí |
| Cloudflare Pages | Builds | 500 al mes, 1 a la vez, máximo 20 min cada uno | [Pendiente: qué pasa al excederlo] | — | — | https://developers.cloudflare.com/pages/platform/limits/ | sí |
| Cloudflare Workers / Pages Functions | Peticiones | 100.000 al día (se reinicia a medianoche UTC). 10 ms de CPU por petición. Las Pages Functions cuentan para esta cuota | Error 1027, o se salta el Worker si la ruta está en modo "fail open" | Workers Paid: mínimo 5 USD/mes, incluye 10 M de peticiones al mes y luego 0,30 USD por millón | Red global | https://developers.cloudflare.com/workers/platform/limits/ , https://developers.cloudflare.com/workers/platform/pricing/ | sí |
| Cloudflare R2 | Almacenamiento de objetos | 10 GB-mes, 1 M de operaciones clase A, 10 M de clase B. **Egress gratis**. Solo aplica a almacenamiento Standard | Se cobra el excedente: 0,015 USD por GB-mes, 4,50 USD por M de clase A, 0,36 USD por M de clase B | Pago por uso | [Pendiente] | https://developers.cloudflare.com/r2/pricing/ | sí |
| GitHub Free | Actions en repos privados | 12 USD/mes de cómputo según la documentación (unos 2.000 min de Linux). La página de precios dice "2,000 minutes/month". En repos públicos es gratis | Sin método de pago se **bloquea** el uso hasta el mes siguiente | Team: 4 USD por usuario al mes | — | https://docs.github.com/en/billing/concepts/product-billing/github-actions , https://github.com/pricing | sí |
| GitHub Free | Artefactos, Packages y caché | 500 MB de artefactos (compartidos con Packages). 10 GB de caché por repo | [Pendiente: qué pasa al excederlo sin método de pago] | — | — | https://docs.github.com/en/billing/concepts/product-billing/github-actions | sí |
| GitHub Free | Pages en repos privados | **No incluido**: Free solo publica Pages desde repos públicos (en privados hace falta Pro, Team o Enterprise). Límites: sitio de 1 GB, 100 GB/mes de ancho de banda (límite blando), 10 builds por hora | — | Team: 4 USD por usuario al mes | CDN | https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits , https://github.com/pricing | sí |
| GitHub | Workflows programados (cron) | En **repos públicos** se desactivan solos tras **60 días** sin actividad en el repositorio | Hay que reactivarlos a mano | — | — | https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows | sí |
| Google Drive (cuenta personal) | Almacenamiento | 15 GB compartidos entre Gmail, Drive y Fotos | Con la cuota excedida, en Drive solo se puede descargar, borrar o usar Takeout. Si se pasa la cuota durante 2 años o más, el contenido **puede borrarse**, con aviso al menos 3 meses antes | Google One [Pendiente: no se consultó el precio] | — | https://support.google.com/drive/answer/9312312?hl=en | sí |
| Google para Organizaciones sin Ánimo de Lucro | Elegibilidad | **No aplica a entidades gubernamentales**: la página dice textualmente que no es elegible "A governmental entity or organization". Tampoco lo son hospitales ni colegios o universidades (sí sus fundaciones). Colombia está entre los países admitidos | — | — | — | https://support.google.com/nonprofits/answer/3215869?hl=en | sí |
| Fly.io | Capa gratuita | **Ya no existe para organizaciones nuevas.** Hay una prueba de 1 USD de crédito durante 7 días, sin tarjeta. Si la factura personal es menor de 5 USD/mes, se condona. Los planes antiguos (Hobby) conservan sus cuotas gratis | Se cobra por uso | shared-cpu-1x con 256 MB: desde 2,19 USD/mes (iad/ewr) | [Pendiente: no se verificó São Paulo (gru)] | https://docs.fly.io/about/pricing | sí |
| Koyeb | Web service Free | 1 por organización: 512 MB de RAM, 0,1 vCPU, 2 GB de SSD | [Pendiente: qué pasa al excederlo y si escala a cero] | Starter: pago por uso (precio no indicado). Pro: 29 USD/mes con 10 USD de cómputo incluidos | Instancia Free solo en **Frankfurt o Washington D.C.** | https://www.koyeb.com/docs/faqs/pricing , https://www.koyeb.com/pricing | sí |
| Koyeb | Postgres Free | 1 base con 5 h de tiempo activo y 1 GB | [Pendiente] | (igual) | Postgres: Washington, Frankfurt o Singapur | https://www.koyeb.com/docs/faqs/pricing | sí |
| Oracle Cloud Always Free | VM ARM (A1.Flex) | **2 OCPU y 12 GB** (1.500 OCPU-h y 9.000 GB-h al mes), **no 4/24**. Además: 2 VM AMD micro (1 GB), 200 GB de block storage, 10 TB/mes de salida, 2 Autonomous DB de 20 GB. Solo en la región "home" | Una VM se recupera (reclaim) si durante 7 días su CPU p95, su red y su memoria (esta solo en A1) están por debajo del 20% | Pago por uso [Pendiente: tarifa] | La página no menciona São Paulo ni Bogotá. [Pendiente: disponibilidad de A1 por región] | https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm | sí |
| UptimeRobot | Monitorización | 50 monitores, intervalo de 5 min. Permite uso comercial. Hasta 5 integraciones | — | Solo: 12 USD/mes con pago anual (13 USD aparece tachado) | — | https://uptimerobot.com/pricing/ | sí |
| cron-job.org | Tareas cron por HTTP | Gratis, financiado con donaciones. Sin tope de jobs (con uso razonable). Mínimo 1 por minuto, timeout de 30 s, lee hasta 64 KB de respuesta | El job se desactiva solo tras más de 25 fallos seguidos | No tiene plan de pago (solo donaciones) | — | https://cron-job.org/en/ , https://cron-job.org/en/faq/ | sí |

## Ubicación de los datos (transferencia internacional, Colombia)
- **Supabase**: tiene **São Paulo (sa-east-1)**. No se confirmó que se pueda elegir en Free [Pendiente].
- **Neon**: tiene **São Paulo (aws-sa-east-1)** para Postgres.
- **Render**: **no tiene región en Sudamérica**, solo EE. UU., Frankfurt y Singapur.
- **Koyeb**: la instancia Free solo está en Frankfurt o Washington.
- **Oracle**: [Pendiente] (la página no lo menciona).
- **Cloudflare y GitHub Pages**: son CDN globales.

Ningún servicio tiene región en Colombia. Elegir São Paulo sigue siendo una transferencia internacional de datos, aunque más cercana.
