# Análisis de capacidad y escalabilidad

**Corte:** 26-11-2026. Todas las cifras de consumo son **[Estimación]** hasta que se midan en el piloto: la Comuna 12 reinició su radicado el 25-11-2026 y aún no hay historia real de volumen. Los límites salen de [05_INFRAESTRUCTURA_GRATUITA.md](05_INFRAESTRUCTURA_GRATUITA.md).

## 1. Supuestos y de dónde salen

| Supuesto | Valor | Base |
|---|---|---|
| Egress de un respaldo | Entre 50 % y 100 % del tamaño de la base (el `pg_dump` recibe las filas sin comprimir; los índices no viajan) | [Estimación] a medir en el panel *Usage* de Supabase |
| Tamaño de un documento (Word + PDF) | ≈ 0,46 MB (282 KB + 180 KB) | **[Verificado]** archivos de la demo del 26-10-2026 (`demo-local-2026-10-26/`) |
| Lo que queda en la base por documento, después de vaciar la bandeja | ≈ 8 KB (metadatos, auditoría, registros de copias, índices) | [Estimación] a medir en el piloto |
| Fijo por JAL en la base (plantillas subidas, usuarios, tipos) | ≈ 1,5 MB | [Estimación]: 5 plantillas de ≈ 280 KB |
| Usuarios por JAL | 5 a 10 (7 ediles + 1 o 2 auxiliares) | [Verificado] 147 ediles en 21 JAL (PR #45); la Comuna 12 tiene 5 cuentas activas |
| Documentos al mes por JAL | Bajo 50 · Medio 150 · Alto 400 | [Estimación]; se reemplaza con el libro de radicación real |
| Peticiones del navegador mientras una pestaña está abierta | ≈ 240 por hora (salud cada 30 s + notificaciones cada 30 s), aunque la pestaña esté en segundo plano | **[Verificado]** `frontend/src/App.jsx:15`, `NotificationBell.jsx:67` |
| Peticiones por documento creado | ≈ 40 | [Estimación] |
| Horas de pestaña abierta por JAL al día | 8 (una pestaña todo el horario de atención) a 24 (varias) | [Estimación] |
| Tiempo de un PDF en Render Free (0,1 CPU) | 10 a 30 s | [Estimación]: 1,5 s de mediana en local con 4 CPU (evidencia 19) |

## 2. Consumo de una instalación (una JAL)

Modelo decidido: **cada JAL con su propia instalación y sus propias cuentas** ([modelo](04_MODELO_DE_DISTRIBUCION.md)). Por eso la capacidad se mide **por instalación**, y una instalación atiende a una sola JAL. Cálculos con 16 h de pestaña abierta al día.

| Recurso de la instalación | Límite gratuito | Volumen medio (150 docs/mes) | Volumen alto (400 docs/mes) |
|---|---|---|---|
| Base Supabase (crecimiento al año) | 500 MB (aviso 350) | ≈ 16 MB/año → décadas | ≈ 40 MB/año → ≈ 8 años hasta el aviso |
| Egress Supabase (2 `pg_dump` al día + lecturas) | 5 GB/mes | < 1,5 GB | ≈ 1,5–3 GB cuando la base pase de 40 MB; con M-09 (1 respaldo al día) vuelve a < 1,5 GB |
| Peticiones a Cloudflare Functions | 100 000/día | ≈ 4 000 | ≈ 6 000 |
| Horas de Render | 750 h/workspace | ≈ 527 h (despierto 6 a. m.–11 p. m.) | Igual |
| Salida de Render | 5 GB/mes | ≈ 0,15 GB | ≈ 0,4 GB |
| Minutos de build de Render | 500/mes | ≈ 60 compilaciones del despertador + despliegues [Pendiente medir duración]; M-10 lo elimina | Igual |
| CPU de Render (PDF en cola) | 0,1 CPU | Holgado | Holgado |
| GitHub Actions de la copia de la JAL | 2 000 min y 500 MB | ≈ 1 000–1 800 min (monitor ≈ 510, respaldo ≈ 240); el CI puede correr solo en el repositorio oficial | Artefactos de 30 días cerca de 500 MB cuando la base pase de ≈ 100 MB; con M-09, 14 días |
| Drive de la JAL | 15 GB | ≈ 0,8 GB/año → ≈ 15 años | ≈ 2,2 GB/año → ≈ 6 años |
| Storage temporal | 1 GB (presupuesto 80 %), 7 días | ≈ 17 MB | ≈ 45 MB |

**Respuesta corta:** una instalación gratuita sostiene **una JAL con mucho margen**, incluso de volumen alto. Lo más cercano a un límite son las horas de Render (≈ 70 % del mes) y los minutos de GitHub Actions; ambos se controlan con la revisión del día 20 y con M-09 y M-10. Las mejoras de capacidad M-08 a M-10 ya no son obligatorias: son recomendables.

## 3. Escenarios

| Escenario | Instalaciones | Cuentas que se necesitan | Costo monetario | Esfuerzo humano mensual [Estimación] |
|---|---|---|---|---|
| 1 JAL (hoy, Comuna 12) | 1 | 1 juego (hoy personal; debe pasar a cuentas de la JAL) | 0 | ≈ 2 h |
| 5 JAL (piloto ampliado) | 5 | 5 juegos, uno por JAL | 0 | ≈ 1 h por JAL (su AF) + ≈ 4 h de la coordinación |
| 21 JAL (Medellín) | 21 | 21 juegos, uno por JAL | 0 | ≈ 1 h por JAL + ≈ 8–12 h de la coordinación; con M-13 (lista de estado) y actualizaciones automáticas, menos |
| Otro municipio | 1 por JAL | De cada JAL del municipio | 0 | Del municipio |
| Alternativa de pago si una JAL creciera (referencia) | — | — | Render 7 + Supabase 25 = 32 USD/mes por instalación (precios del 26-11-2026) | Menor |

**Las cuentas de cada JAL deben ser distintas de las de otras JAL.** Supabase permite 2 proyectos gratuitos activos por cada persona que sea Owner o Administrador, contados en todas sus organizaciones; Render da 750 h por workspace. Si dos JAL compartieran cuentas, compartirían esos cupos. La coordinación entra en cada cuenta como miembro sin rol de administración en Supabase (Developer), para no gastar su propio cupo.

**Lo que no es gratis en ningún escenario:** el tiempo del administrador funcional de cada JAL y el de la coordinación. Ver [11_CONTINUIDAD_Y_RESPALDOS.md](11_CONTINUIDAD_Y_RESPALDOS.md) §4.

## 4. Alertas preventivas (por instalación)

| Indicador | Verde | Amarillo (revisar) | Rojo (actuar) |
|---|---|---|---|
| Tamaño de la base | < 150 MB | 150–250 MB | > 250 MB |
| Egress de Supabase del mes | < 2,5 GB | 2,5–4 GB | > 4 GB |
| Peticiones diarias de Functions (pico) | < 50 000 | 50 000–80 000 | > 80 000 |
| Horas de Render al día 20 del mes | < 400 h | 400–500 h | > 500 h |
| Minutos de build de Render al día 20 | < 300 | 300–400 | > 400 |
| Actions de GitHub al día 20 | < 1 200 min | 1 200–1 600 min | > 1 600 min |
| Artefactos de GitHub | < 300 MB | 300–450 MB | > 450 MB |
| Tiempo de creación de un documento (p95) en horas de atención | < 30 s | 30–60 s | > 60 s |

**Regla:** en amarillo se aplica la mejora que corresponda (M-08, M-09 o M-10) o se reduce la retención de respaldos; en rojo se aplica la contingencia de [continuidad](11_CONTINUIDAD_Y_RESPALDOS.md) §2. Nunca se activa un pago sin acta.

## 5. Si algún día se quisiera agrupar JAL

No está decidido ni propuesto. Como referencia: con los límites actuales, una sola instalación con varias JAL aguantaría unas 5 de volumen medio, y exigiría antes las mejoras M-01 a M-04. Con una JAL por instalación nada de eso hace falta.

## 6. Mediciones que reemplazan las estimaciones (en el piloto)

1. Tamaño de la base de la instalación piloto antes y después de 100 documentos (resumen del «Respaldo diario»).
2. Peticiones diarias de Functions (Cloudflare › Workers & Pages › métricas).
3. Duración real de cada compilación del despertador (Render › Events).
4. p95 de creación de documento en Render (registro del backend).
5. Documentos al mes por JAL (libro de radicación).
