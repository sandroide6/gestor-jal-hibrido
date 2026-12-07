# Preparación para producción — Gestor JAL 2.1.0

> **Vigencia (26-11-2026).** Veredicto del 17-11-2026. El veredicto vigente está en el [informe final de preparación](../17_PAQUETE_DE_ENTREGA/13_INFORME_FINAL_DE_PREPARACION.md). El requisito A-01 (respaldo programado) quedó verificado entre el 22 y el 26-11-2026. Estado vigente y qué leer según quién es usted: [`docs/17_PAQUETE_DE_ENTREGA/14_INDICE_MAESTRO.md`](../17_PAQUETE_DE_ENTREGA/14_INDICE_MAESTRO.md).

**Fecha:** 17-11-2026 · Evidencia de producción: [`evidencias/2026-11-17/produccion-solo-lectura.txt`](../11_CALIDAD/evidencias/2026-11-17/produccion-solo-lectura.txt)

## 1. Veredicto

### Listo para producción con observaciones

El aplicativo ya está en uso en la JAL y funciona: el flujo completo (entrar, crear un documento con radicado, descargar el PDF, revisar) pasa de punta a punta, la base y el servidor responden, las copias de los documentos nuevos se verifican en Drive y en el depósito temporal, y no hay fallas técnicas críticas abiertas.

**No es una aprobación definitiva** porque quedan:

1. **Un riesgo crítico institucional (C-01):** no hay responsable del tratamiento ni autorización de los ciudadanos documentados. Es una obligación legal, no técnica.
2. **Un requisito obligatorio sin verificar (A-01):** el respaldo diario automático todavía no ha corrido solo ni una vez.
3. **Un riesgo alto que espera una acción tuya:** A-03 (verificación en dos pasos). A-02 (límite de inicio de sesión compartido) quedó aplicado el 17-11.

Para la **entrega institucional formal** (acta, transferencia, réplica en otras JAL) el veredicto es **no listo** hasta resolver titularidad, licencia y datos personales ([LEGAL_AND_LICENSING.md](LEGAL_AND_LICENSING.md)).

## 2. Lista de salida

| # | Requisito | Estado | Evidencia |
|---|---|---|---|
| 1 | La app carga y la API responde con la base conectada | ✅ Verificado | `/v1/health` 200, base 3 ms |
| 2 | Flujo principal de punta a punta con PDF real | ✅ Verificado (entorno limpio) | E2E 10/10 |
| 3 | Pruebas automáticas y lint en verde | ✅ Verificado | 522 + 136, 0 avisos |
| 4 | Migraciones de producción al día | ✅ Verificado | Última: `…000030` en Supabase y en el repositorio |
| 5 | Contraseña de ejemplo del administrador cambiada | ✅ Verificado | 0 usuarios pendientes de cambio; seeder bloqueado en producción |
| 6 | Conexión cifrada y verificada a la base | ✅ Verificado | `DB_SSL_CA` cargado el 17-11 |
| 7 | Dirección vieja de Vercel bloqueada | ✅ Verificado | PR #37 |
| 8 | Copias de cada documento nuevo en 2 lugares con huella | ✅ Verificado | Drive 2/2, temporal 2/2 |
| 9 | Respaldo diario de la base, cifrado y con restauración probada | ⚠️ Código y ensayo verificados; **horario sin verificar** | 2 corridas manuales correctas; ensayo local hoy |
| 10 | Cabeceras de seguridad (CSP) en la app | ⏳ Corregido, se publica al fusionar | `frontend/public/_headers` |
| 11 | Límite de intentos por usuario real | ✅ Aplicado el 17-11 | A-02: `TRUST_PROXY_HOPS=4`; log «Diagnóstico de proxy» |
| 12 | Verificación en dos pasos del administrador | ❌ Paso de Albert | A-03 |
| 13 | Aviso de fallas en el momento | ❌ Decisión de Albert (omitido) | A-07 |
| 14 | Base legal de datos de ciudadanos | ❌ Institucional | C-01 |
| 15 | Accesibilidad WCAG 2.2 AA (automática) | ✅ Verificado | 30 pantallas sin violaciones |

## 3. Qué pasa si algo falla

| Si falla… | Qué ven los usuarios | Qué se pierde | Cómo se recupera |
|---|---|---|---|
| Render (servidor dormido o caído) | «El servidor se está despertando» y reintento automático; si sigue caído, el documento se prepara sin conexión | Nada: la cola sin conexión sincroniza sin duplicar radicados | Render reinicia solo; si una versión nueva falla, Render mantiene la anterior. Runbook: [`RUNBOOK_INCIDENTES.md`](../07_OPERACION/RUNBOOK_INCIDENTES.md) |
| Supabase (base pausada o caída) | Error claro «la base no responde» (503) | Nada mientras se recupere; si se pierde el proyecto, lo posterior al último respaldo | Reactivar en el panel; o restaurar el último respaldo cifrado con `deploy/backup/restaurar.sh` |
| Google Drive (desconectado o sin cuota) | Nada inmediato | Nada: el archivo queda en el depósito temporal y en la bandeja de la base. Si 25 documentos seguidos no llegan a ningún destino, la app deja de aceptar nuevos y avisa | Reconectar Drive en Copias de seguridad; la cola reintenta sola |
| Cloudflare Pages | No carga la app | Nada | Volver a publicar; la API sigue en Render |
| GitHub Actions | Nada visible | Respaldos y monitor de esos días | Lanzar «Respaldo diario» a mano; reactivar workflows si GitHub los desactivó |
| El desarrollador no está | Nada mientras todo funcione | Capacidad de actuar ante un incidente | Ver dependencia de cuentas personales (A-06) y [MAINTENANCE_GUIDE.md](MAINTENANCE_GUIDE.md) |

## 4. Costos y límites de los planes gratuitos

Todo funciona hoy sin costo. Límites que pueden volverse un problema:

| Servicio | Límite gratuito | Uso hoy | Cuándo preocuparse |
|---|---|---|---|
| Render (web service free) | 750 h/mes por cuenta, 512 MB de RAM, 0,1 CPU, se duerme a los 15 min sin uso | Despierto de 6 a. m. a 11 p. m. (~527 h/mes) más los otros 2 servicios de la cuenta cuando reciben visitas | Si se agotan las horas, el servicio se suspende hasta el mes siguiente. Mover los otros servicios a otra cuenta o pasar a Starter (~7 USD/mes, confirmar precio) |
| Supabase Free | 500 MB de base, 1 GB de Storage, pausa tras 7 días sin uso | 20 MB de base | Alerta configurada a 350 MB. Los documentos nuevos ya no se guardan en la base (van a Drive), así que crece despacio |
| Cloudflare Pages | 500 compilaciones/mes, 100 000 peticiones/día a funciones | Bajo | No previsible con una JAL |
| GitHub (repositorio privado, plan Free) | 2 000 min/mes de Actions | Monitor ~600 min, respaldo diario ~200 min, CI unos minutos por PR | Si se acercan al límite, bajar el monitor (keepalive.yml); el portal ya no usa GitHub Pages |
| Google Drive | 15 GB de la cuenta | ~0,5 MB por documento | Muchos años al ritmo actual |

Dependencias que podrían generar costo futuro: el plan de Render si las horas no alcanzan, Supabase Pro si se necesitan copias administradas, y GitHub si el repositorio se vuelve privado.

## 5. Vuelta atrás (rollback)

- **Aplicación:** en Render, *Deploys › Rollback* a la versión anterior; en Cloudflare Pages, *Deployments › Rollback*. Las migraciones de 2.1.0: ninguna nueva.
- **Código:** el commit `6509256` de `main` es el estado previo a esta versión (crear sobre él la etiqueta `pre-cierre-2026-11-17`); la versión candidata es el último commit de la PR de cierre (etiqueta `v2.1.0-rc.1`). Las etiquetas no se pudieron subir desde el entorno de trabajo: se crean en GitHub › Releases › *Draft a new release* o con `git tag` y `git push --tags`.
- **Datos:** restaurar un respaldo cifrado en una base nueva y apuntar `DATABASE_URL` a ella ([`RESPALDO_Y_RESTAURACION.md`](../07_OPERACION/RESPALDO_Y_RESTAURACION.md)).
