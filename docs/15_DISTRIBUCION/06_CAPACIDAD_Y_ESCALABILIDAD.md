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

## 2. Qué se agota primero en un nodo

Cálculos con volumen **medio** (150 documentos al mes por JAL) y 16 h de pestaña abierta al día por JAL.

| Recurso del nodo | Límite | 1 JAL | 5 JAL | 10 JAL | 21 JAL (todas Medellín) |
|---|---|---|---|---|---|
| Base Supabase (crecimiento al año) | 500 MB (aviso 350) | ≈ 16 MB/año | ≈ 80 MB/año | ≈ 160 MB/año | ≈ 335 MB/año → **aviso en ≈ 1 año** |
| Egress Supabase (2 `pg_dump` al día + lecturas) | 5 GB/mes | < 1,5 GB | 1–3 GB el primer año; **en riesgo** desde el segundo | **En riesgo** desde el primer año | **Se excede**: cada respaldo transfiere entre la mitad y el total del tamaño de la base, y con 2 al día el límite llega cuando la base pasa de ≈ 40–80 MB |
| Peticiones a Cloudflare Functions | 100 000/día | ≈ 4 000 | ≈ 20 000 | ≈ 40 000 | ≈ 85 000 → **al límite** |
| Horas de Render | 750 h/workspace | ≈ 527 h (despierto 6 a. m.–11 p. m.) | Igual (una instancia) | Igual | Igual |
| Salida de Render (descargas que pasan por el servidor) | 5 GB/mes | ≈ 0,15 GB | ≈ 0,7 GB | ≈ 1,4 GB | ≈ 2,9 GB |
| Minutos de build de Render | 500/mes | ≈ 60 compilaciones del despertador + despliegues [Pendiente medir duración] | Igual | Igual | Igual |
| CPU de Render (PDF en cola, uno a la vez) | 0,1 CPU | Holgado | Holgado | Colas en horas pico | ≈ 20 documentos/hora pico: colas de minutos en ráfagas |
| GitHub Actions del nodo | 2 000 min y 500 MB | ≈ 1 000–1 800 min (monitor ≈ 510, respaldo ≈ 240, CI según PR) | Igual | Igual | Artefactos de 30 días **> 500 MB** cuando la base pase de ≈ 100 MB |
| Drive de cada JAL | 15 GB por JAL | ≈ 0,8 GB/año → ≈ 15 años | Igual por JAL | Igual | Igual |
| Storage temporal | 1 GB (presupuesto 80 %), 7 días | ≈ 17 MB | ≈ 85 MB | ≈ 170 MB | ≈ 360 MB |

Con volumen **alto** (400 documentos/mes) la base de un nodo de 10 JAL llega al aviso en menos de un año, y la de 5 JAL en unos dos años.

## 3. Capacidad recomendada de un nodo gratuito

| Volumen por JAL | JAL por nodo (recomendado) | Por qué |
|---|---|---|
| Bajo (≤ 50 docs/mes) | Hasta 10 | Manda el sondeo de Cloudflare y la cola de PDF |
| Medio (≈ 150 docs/mes) | **5 a 7** | Manda el egress de los respaldos y el crecimiento de la base |
| Alto (≥ 400 docs/mes) | 2 a 3 | Manda la base |

**Respuesta corta:** con los límites actuales, **un nodo gratuito sostiene con margen unas 5 JAL de volumen medio**. Las 21 JAL de Medellín caben en **3 a 5 nodos**, cada uno con sus propias cuentas institucionales. Con las mejoras M-08 (sondeo) y M-09 (respaldo) de [09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md](09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md), un nodo podría llegar a unas 10 JAL de volumen medio [Estimación].

## 4. Escenarios

| Escenario | Nodos | Cuentas que se necesitan | Costo monetario | Esfuerzo humano mensual |
|---|---|---|---|---|
| 1 JAL (hoy, Comuna 12) | 1 | 1 juego (hoy personal; debe pasar a institucional) | 0 | ≈ 2 h de revisión |
| 5 JAL (piloto ampliado) | 1 | 1 juego institucional + 1 Drive por JAL | 0 | ≈ 4 h |
| 10 JAL | 2 | 2 juegos (2 workspaces de Render; los proyectos Supabase pueden quedar en una persona Owner) | 0 | ≈ 6 h |
| 21 JAL (Medellín) | 3 a 5 | 3 a 5 juegos; Supabase exige un Owner distinto por cada 2 nodos | 0 | ≈ 10–12 h + soporte |
| Otro municipio | 1 por cada 5–7 JAL | Del municipio, no de Medellín | 0 | Del municipio |
| Alternativa de pago si un nodo crece (referencia) | — | — | Render 7 + Supabase 25 = 32 USD/mes por nodo (precios del 26-11-2026) | Menor (sin pausas ni despertador) |

**Lo que no es gratis en ningún escenario:** el tiempo de un responsable técnico y de un administrador funcional por nodo. Ver [11_CONTINUIDAD_Y_RESPALDOS.md](11_CONTINUIDAD_Y_RESPALDOS.md) §5.

## 5. Alertas preventivas

| Indicador | Verde | Amarillo (preparar nodo nuevo) | Rojo (no incorporar más JAL) |
|---|---|---|---|
| Tamaño de la base | < 150 MB | 150–250 MB | > 250 MB |
| Egress de Supabase del mes | < 2,5 GB | 2,5–4 GB | > 4 GB |
| Peticiones diarias de Functions (pico) | < 50 000 | 50 000–80 000 | > 80 000 |
| Horas de Render al día 20 del mes | < 400 h | 400–500 h | > 500 h |
| Minutos de build de Render al día 20 | < 300 | 300–400 | > 400 |
| Actions de GitHub al día 20 | < 1 200 min | 1 200–1 600 min | > 1 600 min |
| Artefactos de GitHub | < 300 MB | 300–450 MB | > 450 MB |
| Tiempo de creación de un documento (p95) en horas de atención | < 30 s | 30–60 s | > 60 s |

**Regla:** una JAL nueva solo se incorpora a un nodo que esté en verde en todos los indicadores. Ver [07_PROTOCOLO_DE_INCORPORACION.md](07_PROTOCOLO_DE_INCORPORACION.md), etapa 11.

## 6. Mediciones que reemplazan las estimaciones (en el piloto)

1. Tamaño de la base antes y después de 100 documentos (resumen del «Respaldo diario»).
2. Peticiones diarias de Functions (Cloudflare › Workers & Pages › métricas).
3. Duración real de cada compilación del despertador (Render › Events).
4. p95 de creación de documento en Render (registro del backend).
5. Documentos al mes por JAL (libro de radicación).
