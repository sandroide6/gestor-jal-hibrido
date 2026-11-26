# Arquitectura de infraestructura gratuita

**Corte:** 26-11-2026. Límites leídos ese día en la documentación oficial de cada proveedor (enlaces en la tabla). Amplía y actualiza la tabla del 19-11-2026 de la investigación territorial (PR #45, `LIMITES_DE_SERVICIOS_GRATUITOS.md`), sin repetirla entera.

> **Regla de lectura.** «Plan gratuito» no significa «ilimitado» ni «gratis para siempre». Cada proveedor puede cambiar sus condiciones. Por eso la arquitectura propuesta (a) no depende de ninguna tarjeta, (b) avisa antes de llegar a cada límite y (c) tiene una salida gratuita documentada para cada componente.

## 1. Principio: no cambiar lo que funciona

La infraestructura actual (Cloudflare Pages + Render + Supabase + Google Drive + GitHub) **se conserva**. No se propone migrar de proveedor. Lo que cambia para distribuir es **de quién son las cuentas** y que **cada JAL tiene su propio juego de cuentas** (ver [04_MODELO_DE_DISTRIBUCION.md](04_MODELO_DE_DISTRIBUCION.md)).

## 2. Límites vigentes de lo que ya se usa

| Servicio | Límite gratuito (26-11-2026) | Qué pasa al superarlo sin tarjeta | Fuente oficial |
|---|---|---|---|
| **Render** web service | 750 h de instancia Free **por workspace** al mes, sin acumulación; 512 MB de RAM; se duerme tras 15 min sin tráfico y tarda «about one minute» en despertar; puede reiniciarse en cualquier momento; disco efímero | Se suspenden **todos** los servicios Free del workspace hasta el mes siguiente | https://render.com/docs/free |
| Render workspace Hobby | 0 USD; 5 GB de salida al mes; 500 min de build al mes | Sin método de pago: salida agotada suspende los servicios Free el resto del mes; build agotado bloquea compilaciones nuevas | https://render.com/pricing |
| Render: uso permitido | La documentación dice textualmente «Do not use them for production applications» | — (riesgo de condiciones, no técnico) | https://render.com/docs/free |
| **Supabase** Free | 500 MB de base por proyecto; 1 GB de Storage (subida máx. 50 MB); 5 GB de egress + 5 GB en caché; 50 000 MAU; **2 proyectos activos** (cuentan los de todas las organizaciones donde la persona es Owner o Admin; los pausados no cuentan); **pausa tras 1 semana sin actividad**; **sin copias automáticas** | Restricciones del uso justo: pausa, base en solo lectura, HTTP 402 en la API; se levantan al iniciar el siguiente ciclo | https://supabase.com/pricing , https://supabase.com/docs/guides/platform/billing-faq |
| **Cloudflare Pages** | 500 compilaciones al mes, 1 a la vez, 20 min cada una; 20 000 archivos por sitio; 25 MiB por archivo; 100 dominios por proyecto | Compilaciones bloqueadas hasta el mes siguiente [Documentado como límite; consecuencia exacta no publicada] | https://developers.cloudflare.com/pages/platform/limits/ |
| Cloudflare Pages Functions (proxy `/v1`) | Cuentan para la cuota de Workers Free: **100 000 peticiones al día** (se reinicia a medianoche UTC, 7:00 p. m. en Colombia); 10 ms de CPU por petición | Error 1027 (la app deja de hablar con el servidor hasta medianoche UTC) | https://developers.cloudflare.com/workers/platform/limits/ |
| **GitHub** Free, repositorio privado | Actions: 12 USD de cómputo al mes (≈ 2 000 min de Linux a 0,006 USD/min); **500 MB de artefactos** (compartidos con Packages); 10 GB de caché | «usage is blocked once you consume the included compute usage»: respaldos y monitor se detienen | https://docs.github.com/en/billing/concepts/product-billing/github-actions |
| GitHub cron | En repositorios **públicos** se desactivan tras 60 días sin actividad. Para privados la página no lo dice | Reactivar a mano | https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows |
| **Google Drive** (cuenta gratuita) | 15 GB compartidos con Gmail y Fotos | Solo descargar, borrar o Takeout; tras 2 años excedida, el contenido puede borrarse (con al menos 3 meses de aviso) | https://support.google.com/drive/answer/9312312?hl=en |
| Google para Organizaciones sin Ánimo de Lucro | **No aplica** a entidades gubernamentales | — | https://support.google.com/nonprofits/answer/3215869?hl=en |
| cron-job.org | Gratis, sostenido con donaciones; se desactiva tras más de 25 fallos seguidos | Reactivar a mano | https://cron-job.org/en/faq/ (leído el 19-11-2026, PR #45) |

**No encontrado en la documentación oficial (26-11-2026):** una afirmación expresa de que Render o Supabase no piden tarjeta para el plan gratuito. En la práctica las cuentas actuales funcionan sin tarjeta [Documentado en el proyecto]. Regla: **no registrar ninguna tarjeta** en las cuentas institucionales; así el peor caso es una suspensión, nunca un cobro.

## 3. Arquitectura de una instalación gratuita (una por JAL)

```
      Repositorio oficial (código único, versiones etiquetadas, lo controla la coordinación)
                       │  cada JAL toma la misma versión estable
                       ▼
 ┌──────── INSTALACIÓN DE UNA JAL (cuentas de la JAL, correo de la JAL, sin tarjeta) ────────┐
 │  Cloudflare Pages ── frontend + portal + proxy /v1                                        │
 │        └── Render (1 web service Free, workspace solo para el Gestor) ── backend          │
 │                └── Supabase (1 proyecto Free, la JAL es Owner) ── base solo de esta JAL   │
 │  GitHub (copia del repositorio en la organización de la JAL) ── respaldo cifrado + monitor │
 │  Google Drive de la JAL ── documentos definitivos                                         │
 │  Coordinación invitada como miembro (en Supabase, rol Developer)                          │
 └───────────────────────────────────────────────────────────────────────────────────────────┘
        La JAL 2, la JAL 3… tienen cada una su propia instalación, igual a esta.
```

- **Una instalación = una JAL = un web service de Render + un proyecto de Supabase.** Las 750 h y los 500 MB son solo de esa JAL.
- **Las cuentas de cada JAL deben ser distintas de las de las demás JAL.** Supabase permite 2 proyectos gratuitos activos por persona que sea Owner o Administrador, contados en todas sus organizaciones; Render da 750 h por workspace. La coordinación entra en cada cuenta como miembro y, en Supabase, como Developer, que no consume ese cupo [Inferencia de la documentación de Supabase; confirmar en la primera instalación].
- **Los documentos definitivos viven en el Drive de la JAL**, no en la base. La base solo guarda metadatos y una bandeja temporal que se vacía sola.

## 4. Componente por componente: límite, alerta y salida gratuita

| Componente | Límite que manda | Alerta preventiva | Si se supera: alternativa gratuita | Si no hay alternativa gratuita |
|---|---|---|---|---|
| Render | 750 h por workspace; 500 min de build | Revisar *Billing* el día 20 de cada mes; no poner otros servicios en el workspace de la JAL | Dejar dormir el servicio de noche (ya se hace); M-10 para no compilar al despertar | Plan 0.5c-512mb: 7 USD/mes |
| Supabase base | 500 MB; aviso del respaldo diario a 350 MB (`DB_SIZE_ALERT_MB`) | Ya existe; bajar el umbral a 250 MB para dar margen de un trimestre | Archivar por año (ver capacidad); con una JAL por base tarda años | Pro: 25 USD/mes |
| Supabase egress | 5 GB al mes, incluidos los `pg_dump` del respaldo | Revisar *Usage* cada mes [Pendiente: activar aviso] | Un respaldo al día en vez de dos cuando la base pase de 40 MB | Pro |
| Supabase pausa | 1 semana sin actividad | El monitor horario mantiene actividad | Restaurar desde el panel (gratis) | — |
| Supabase Storage | 1 GB; presupuesto 80 %, retención 7 días (`TEMP_RETENTION_DAYS`) | Panel «Copias de seguridad» de la app | Drive sigue siendo el principal: Storage lleno **no bloquea** | — |
| Cloudflare Functions | 100 000 peticiones al día | [Pendiente] Revisar el panel de Workers semanalmente en el piloto | Reducir el sondeo del navegador (mejora M-08) | Workers Paid: 5 USD/mes |
| GitHub Actions | 2 000 min y 500 MB de artefactos al mes | GitHub › Billing el día 20 | Copia del repositorio de la JAL solo con respaldo y monitor (el CI corre en el oficial); retener respaldos 14 días en vez de 30; guardar copia mensual fuera de GitHub | Ninguna necesaria a esta escala |
| Google Drive de la JAL | 15 GB por cuenta | La app ya avisa si Drive no responde | Archivar años cerrados fuera de la cuenta (descarga) | Google One |
| cron-job.org | Cuenta personal | — | Cuenta de la JAL o de la coordinación | — |

## 5. Garantías contra cobros inesperados

1. **Sin tarjeta en ninguna cuenta.** Sin método de pago, los proveedores suspenden o bloquean, no cobran (Render, GitHub y Supabase lo describen así en las páginas citadas).
2. **Ningún plan de pago se activa sin acta.** Cualquier paso a pago lo decide y lo paga la entidad responsable, por escrito.
3. **Revisión mensual** de las cinco cifras (horas de Render, build de Render, base y egress de Supabase, Actions de GitHub) en la lista de [manuales/MANUAL_DE_MANTENIMIENTO.md](manuales/MANUAL_DE_MANTENIMIENTO.md).
4. **Ninguna API de pago indispensable.** No hay IA, SMS ni correo transaccional de pago. El ingreso con Google y Drive usan cuotas gratuitas de Google. El asistente de chat (Ollama) se retiró el 19-11-2026.
5. **Ninguna dependencia de suscripciones personales de IA.** Ninguna función del aplicativo llama a un modelo de IA.

## 6. Alternativas evaluadas y por qué no se adoptan ahora

| Alternativa | Gratuita | Por qué no ahora |
|---|---|---|
| Neon (Postgres, 100 proyectos, región São Paulo) | Sí | Salida válida si Supabase cambia su plan; hoy no aporta nada y obliga a migrar |
| Oracle Cloud Always Free (VM 2 OCPU, 12 GB) | Sí | Exige registrar tarjeta para verificar identidad [Pendiente verificar] y un técnico que administre el servidor; Oracle recupera VM ociosas |
| Google Apps Script + Sheets | Sí | Reescribir todo el aplicativo; las hojas no son una base de datos con integridad para un radicado |
| Firebase | Plan Spark gratis | Reescribir el backend; la generación de PDF con LibreOffice no corre ahí |
| Cloudflare Workers + D1 + R2 | Sí | Reescribir el backend; LibreOffice no corre en Workers |
| Servidor propio de la JAL o del Distrito | Sin costo de servicio | Posible en el Modelo D (paquete autogestionado), si la entidad tiene equipo, red y técnico |

**Conclusión:** la infraestructura actual es la más barata y la que menos cambios exige. El riesgo no está en el proveedor elegido sino en meter demasiadas JAL o demasiados servicios en un mismo juego de cuentas.
