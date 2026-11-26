# Plan de continuidad operativa, copias de seguridad y sostenibilidad

**Corte:** 26-11-2026. El procedimiento técnico detallado ya existe y no se repite: [Respaldo y restauración](../07_OPERACION/RESPALDO_Y_RESTAURACION.md), [Runbook de incidentes](../07_OPERACION/RUNBOOK_INCIDENTES.md), [Preparación para producción](../13_CIERRE/PRODUCTION_READINESS.md) §3. Aquí se fija lo que cambia al haber varias JAL y nodos.

## 1. Plan de copias de seguridad

| Qué | Copia | Dónde | Frecuencia | Retención | Quién verifica |
|---|---|---|---|---|---|
| Base del nodo (todas sus JAL) | `pg_dump` cifrado AES-256 con restauración de prueba automática | Artefactos de GitHub Actions del nodo | 2 al día (1 al día con M-09 cuando la base pase de 40 MB) | 30 días (14 con M-09) | RT, semanal |
| Base del nodo, copia mensual fuera de línea | Descarga del último artefacto | Unidad institucional del operador (no personal) | Mensual | 12 meses | RT |
| Documentos de cada JAL (Word y PDF) | Copia verificada por huella | Drive de la JAL (principal) + Storage temporal 7 días + equipo de la JAL si se instala el agente | Cada documento | Según tabla de retención | AF, mensual en «Copias de seguridad» |
| Exportación completa por JAL | Zip del panel | Drive de la JAL | Mensual y antes de cada cambio grande | 12 meses | AF |
| Libro de radicación | Excel | Drive de la JAL y archivo físico | Al cierre de cada año | Permanente (serie documental) | AF |
| Configuración y plantillas | En la base y en el zip de exportación | — | — | — | — |
| Secretos del nodo | Gestor de contraseñas institucional + sobre cerrado con la frase `BACKUP_PASSPHRASE` | Operador | Al crear o rotar | Mientras exista el nodo | Jefe del RT |

**Objetivos [Propuesta, ya documentados para la Comuna 12]:** pérdida máxima de 24 h de metadatos (RPO) y recuperación en 1 día hábil (RTO). Los documentos emitidos no se pierden con la base porque están en Drive.

**Ensayo:** restauración completa en una base vacía cada 3 meses, hecha por el RT, con acta.

## 2. Continuidad ante fallas

| Falla | Efecto en las JAL | Respuesta | Responsable |
|---|---|---|---|
| Render dormido o suspendido por horas | «El servidor se está despertando»; la PWA prepara documentos sin conexión | Esperar o despertar; si se agotaron horas, mover el nodo a otro workspace o activar pago con acta | RT |
| Supabase pausado | 503 «la base no responde» | *Restore project* en el panel | RT |
| Supabase en solo lectura por tamaño | No se pueden emitir documentos | Abrir nodo nuevo y mover JAL (M-04) o archivar | RT + operador |
| Cloudflare Functions al límite diario | La app no habla con el servidor hasta las 7:00 p. m. de Colombia | M-08; separar JAL en otro nodo | RT |
| Drive de la JAL desconectado | Nada inmediato; la bandeja retiene hasta 25 documentos y luego bloquea | Reconectar Drive | AF |
| GitHub Actions bloqueado | Sin respaldos ni monitor | Lanzar respaldo a mano el mes siguiente; reducir consumo (M-09, M-10) | RT |
| Pérdida de una cuenta institucional | Sin acceso al servicio | Recuperación del proveedor con el correo institucional y 2FA de respaldo; por eso cada cuenta tiene dos administradores | Operador |

## 3. Sostenibilidad: qué pasa si…

| Escenario | Qué pasaría hoy | Contingencia propuesta | Responsable | Costo monetario | Esfuerzo humano |
|---|---|---|---|---|---|
| **El desarrollador original deja de participar** | Todo sigue funcionando, pero las cuentas son suyas: nadie más puede actuar ante un incidente ni actualizar | Transferir el nodo 1 antes de su salida (fase 4); guía de mantenimiento y manuales; repositorio en una organización institucional; código abierto con licencia para que cualquier técnico lo mantenga | Albert + operador | 0 | 3 h de sesión de transferencia + 8–16 h de acompañamiento |
| **Un proveedor cambia su plan gratuito** | Riesgo de suspensión o de un límite menor | Revisión semestral de condiciones; salidas gratuitas: Neon para la base, otro proveedor de contenedores o servidor propio (Modelo D) para el backend | RT | 0 si hay alternativa; si no, el responsable decide pagar | 8–24 h de migración |
| **Se supera la capacidad** | El nodo pasa a amarillo o rojo | Abrir un nodo nuevo y mover JAL; nunca incorporar JAL a un nodo en amarillo | RT | 0 | 4–8 h por nodo |
| **Una JAL pierde sus accesos** | No puede entrar | El AF recupera usuarios; si se pierde el AF, el RT crea uno nuevo por solicitud escrita del RI; si se pierde la cuenta de Google de la JAL, se conecta otra y los documentos siguen en la base de copias | AF, RT | 0 | 1–2 h |
| **Hay que migrar la información** | — | Exportación por JAL (zip), Drive propio, libro de radicación; la base es PostgreSQL estándar | RT | 0 | 4–8 h |
| **Cambian los responsables administrativos** (cambio de periodo de ediles) | Cuentas de personas que se van | Desactivar cuentas salientes (sus documentos se conservan); crear las nuevas; el acta de entrega de la JAL incluye las cuentas del aplicativo | AF y RI | 0 | 1–2 h por cambio |
| **Se incorporan nuevas instituciones** | — | [Protocolo](07_PROTOCOLO_DE_INCORPORACION.md) | CI | 0 | 30–60 h por JAL (sobre todo capacitación y piloto) |
| **Se requieren actualizaciones de seguridad** | Dependabot abre PR mensuales | El RT fusiona las que pasan la CI; parche en < 30 días; versión etiquetada | RT | 0 | 2–4 h al mes |

## 4. Costos monetarios frente a recursos humanos

| Concepto | Costo monetario | Recurso humano y tiempo |
|---|---|---|
| Software | 0 (licencia libre) | — |
| Infraestructura por nodo, dentro de la capacidad | 0 | — |
| Operación técnica por nodo | 0 | ≈ 2–4 h al mes del RT (revisión, Dependabot, respaldos) |
| Administración funcional por JAL | 0 | ≈ 1–2 h al mes del AF |
| Incorporación de una JAL | 0 | ≈ 30–60 h en total (CI, RT, capacitación) |
| Soporte a usuarios | 0 | Variable; mayor en los primeros 2 meses |
| Si un nodo crece más allá de lo gratuito (opcional) | ≈ 32 USD al mes por nodo (precios del 26-11-2026) | Menor |

**La gratuidad del software y de la infraestructura no hace gratis la operación**: el Distrito o la entidad operadora debe asignar horas de personas. Ese es el verdadero costo de sostenibilidad y debe quedar en el acuerdo de mantenimiento.
