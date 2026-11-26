# Hoja de ruta de mejoras y evolución

**Corte:** 26-11-2026 · **Estado:** propuesta. Nada de esto se ha desarrollado; cada mejora requiere aprobación.

Cada propuesta sale de una limitación concreta del [documento de alcance y limitaciones](04_ALCANCE_Y_LIMITACIONES.md) (columna «Origen»). Las mejoras técnicas M-01 a M-12 del plan maestro ([`docs/15_DISTRIBUCION/09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md`](../15_DISTRIBUCION/09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md), PR #58) se reutilizan con su mismo código y no se repiten en detalle. Los esfuerzos son **estimaciones** en horas de una persona con conocimiento del proyecto.

## Lo esencial

- **Solo el nivel 1 es necesario** antes de entregar a otra institución. Son 5 acciones técnicas cortas (≈ 4 a 6 h en total) más 4 decisiones institucionales.
- El nivel 2 conviene antes de tener más de 3 JAL en una instalación. No cuesta dinero.
- Los niveles 3 y 4 **aumentan la madurez**, pero la versión actual funciona sin ellos. No son deficiencias de la versión actual.

## Nivel 1 — Correcciones indispensables antes de distribuir

| ID | Situación actual | Propuesta | Justificación | Beneficio | Complejidad | Esfuerzo | Dependencias | Riesgos | Costo | Prioridad | Compatible | Criterio de aceptación | Origen |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| N1-01 (M-07) | El servidor acepta una firma enviada al crear un documento | Quitar `upload.single('firma')` de `POST /v1/documents` y usar siempre la firma registrada | Evita poner una firma ajena en un documento radicado | Integridad de la firma | Baja | 1–2 h | Decisión de Albert (A-3 está pendiente a propósito) | Ninguno: la pantalla no lo usa | 0 | Alta | Sí | Una prueba envía una firma distinta y el PDF sale con la registrada; CI en verde | H-01 / E-02 |
| N1-02 | Sin etiquetas de versión; `CHANGELOG.md` con 5 secciones «Sin publicar» y sin las correcciones de la PR #56 | Cerrar el changelog en `v2.2.0`, crear la etiqueta y la publicación en GitHub | Saber qué versión se entrega y poder volver atrás | Trazabilidad | Baja | 1–2 h | Fusionar o descartar PR abiertas (#42, #45, #46, #47, #58) | Ninguno | 0 | Alta | Sí | `git tag` muestra `v2.2.0`; el changelog no tiene «Sin publicar» | F-01 |
| N1-03 | Clave del proxy visible en una captura | Rotar `PROXY_SHARED_SECRET` en Render y Cloudflare | Higiene de secretos | Cierra RD-19 | Baja | 15 min | Acceso a los paneles | Corte breve si se hace mal: cambiar ambos a la vez | 0 | Alta | Sí | Petición directa a Render con la clave vieja responde 403 | E-05 |
| N1-04 | 2FA opcional, sin uso por el administrador | Activarla en la cuenta de administrador | La cuenta con más poder | Reduce robo de cuenta | Baja | 15 min | — | Perder el teléfono: guardar códigos de respaldo | 0 | Alta | Sí | Perfil del administrador muestra 2FA activa | E-03 |
| N1-05 | Documentación con contradicciones (Vercel, chat, conteos de pruebas) | Aplicar las correcciones del [informe documental](01_INFORME_DE_AUDITORIA_DOCUMENTAL.md) §4 | Un técnico nuevo no debe seguir instrucciones obsoletas | Transferencia | Baja | 3–5 h | — | — | 0 | Media | Sí | Los documentos de la sección «Pendiente» del informe quedan corregidos o marcados como históricos | F-06 |
| N1-I | Licencia sin publicar; titularidad indeterminada; responsable del tratamiento sin designar; cuentas personales | Ver [lista de verificación](12_LISTA_DE_VERIFICACION_DE_ENTREGA.md) §1 | Sin esto nadie más puede instalarlo legalmente ni tratar datos | Distribución legal | — | Semanas (externo) | I.U. Pascual Bravo, Distrito | Respuesta negativa sobre titularidad | 0 | Alta | Sí | Documentos firmados | D-04, D-05 |

## Nivel 2 — Mejoras recomendadas sin costo adicional

| ID | Situación | Propuesta | Beneficio | Complejidad | Esfuerzo | Riesgos | Costo | Prioridad | Criterio de aceptación | Origen |
|---|---|---|---|---|---|---|---|---|---|---|
| M-08 | Sondeo cada 30 s aunque la pestaña esté oculta | Pausar con `visibilitychange`; notificaciones cada 2–5 min | Menos consumo de la cuota de Cloudflare; más JAL por instalación | Baja | 2–3 h | Notificaciones algo más lentas | 0 | Alta si > 3 JAL | Pestaña oculta: 0 peticiones en 5 min | A-06, F-04 |
| M-09 | 2 respaldos completos al día | 1 al día cuando la base pase de 40 MB; retención 14 días + copia mensual fuera de GitHub | Menos transferencia y artefactos | Baja | 1–2 h | Pérdida máxima de 24 h (igual al objetivo) | 0 | Media | Uso de artefactos < 300 MB | A-04, A-07 |
| M-10 | El despertador dispara una compilación | Despertar con `/health/live` y dejar el Deploy Hook como respaldo | Ahorra minutos de compilación | Baja | 1–2 h | — | 0 | Media | Render › Events sin compilaciones a las 6 a. m. | A-01 |
| M-11 | Plantillas de la Comuna 12 dentro de la imagen | Plantillas genéricas sin escudos; las reales se suben por el panel | Distribución limpia; respeta derechos de terceros | Baja | 3–5 h | Revisar que ninguna variable se pierda | 0 | Media | Imagen sin escudos; prueba de generación con plantilla genérica | F-03 |
| M-12 | Dirección del backend fija en `wrangler.toml` | Variable del proyecto de Cloudflare | Instalar un segundo nodo sin tocar código | Baja | 1 h | — | 0 | Al abrir el 2.º nodo | Dos despliegues con distinta `BACKEND_URL` | F-02 |
| N2-01 | Avisos de fallas no configurados | Canal gratuito (por ejemplo ntfy.sh) en `ALERT_WEBHOOK_URL` | Enterarse de una caída a tiempo | Baja | 30 min | Datos en el aviso: ya van sin cédulas ni correos | 0 | Media | Aviso recibido al forzar una falla de prueba | E-04 |
| N2-02 | Tutoriales sin voz ni subtítulos | Regrabar con la interfaz actual, voz y `.vtt` | Accesibilidad y capacitación | Media | 8–12 h | — | 0 | Media | 12 videos con subtítulos en el portal | §2.2 |
| N2-03 | Modo sin conexión sin probar en un navegador real; accesibilidad sin prueba manual con lector de pantalla | Pruebas manuales P-20 y P-11 | Confirmar lo que hoy solo prueban las pruebas automáticas | Baja | 3–4 h | — | 0 | Media | Acta de prueba con resultados | §2.2 |
| N2-05 | La política de datos se exige solo en la pantalla | Exigirla en el servidor (P-19) | Cumplimiento verificable | Baja | 1–2 h | Usuarios antiguos sin aceptación: se les pide al entrar | 0 | Media | La API responde 403 sin aceptación; prueba automática | E-07 |
| N2-04 | Restauración probada solo de forma automática | Ensayo manual trimestral por el responsable técnico | Confianza en la recuperación | Baja | 1–2 h cada 3 meses | — | 0 | Media | Acta del ensayo | §5 |

## Nivel 3 — Evolución avanzada, manteniendo costo monetario cero

Requieren más desarrollo o personas, no dinero.

| ID | Área | Propuesta | Beneficio | Complejidad | Esfuerzo | Dependencias | Riesgos | Prioridad | Criterio de aceptación |
|---|---|---|---|---|---|---|---|---|---|
| M-01, M-02 | Administración institucional | Alta de JAL por comando y luego pantalla de superadministrador; nombre y logo de la JAL leídos de la base | Varias JAL por instalación sin programar | Media | 10–18 h | Decisión de modelo por nodos | Errores de configuración entre JAL | Alta si hay varias JAL | Crear una JAL de prueba sin SQL |
| M-03 | Seguridad | Aislamiento por JAL impuesto por la base (RLS) o prueba obligatoria en CI | Defensa en profundidad | Media-alta | 8–16 h | M-01 | Consultas más lentas | Alta si hay varias JAL | Prueba de aislamiento en la CI |
| M-04 | Recuperación | Restaurar una sola JAL desde su zip | Recuperación selectiva | Media | 8–12 h | — | Choques de identificadores | Media | Restauración de una JAL en base vacía |
| M-05, M-06 | Configuración | Código territorial y módulos por JAL | Orden y flexibilidad | Baja | 5–8 h | — | — | Baja | Un módulo oculto para una JAL |
| N3-01 | Observabilidad | Tablero simple de uso (documentos por día, tiempos de PDF, tamaño de base) a partir del registro y del resumen del respaldo | Medir la capacidad real en lugar de estimarla | Media | 8–12 h | — | Exponer datos: solo cifras agregadas | Media | Tablero con las 5 mediciones del plan maestro |
| N3-02 | Gestión documental | Búsqueda por texto completo dentro de los documentos | Encontrar documentos por su contenido | Media | 10–20 h | Crecimiento de la base | Más espacio en la base | Baja | Búsqueda de una frase devuelve el documento |
| N3-03 | Interoperabilidad | API documentada y exportación estándar (CSV/JSON con metadatos del radicado) para otros sistemas | Base para integrar con el Distrito | Media | 10–20 h | Acuerdo con el sistema receptor | Datos personales: acuerdo de tratamiento | Baja | Exportación validada por el receptor |
| N3-04 | Memoria Institucional | Exportar al sistema de Memoria Institucional los documentos emitidos con su radicado y metadatos | Preservación histórica | Media | Según el sistema receptor | Definición de ese sistema y de la tabla de retención | — | Baja | Lote de prueba aceptado | Ver `16_INTEGRACION_FUTURA.md` (PR #58) |
| N3-05 | Accesibilidad y experiencia | Prueba de usabilidad con personas de la JAL y ajustes | Adopción por personas mayores | Baja | 8–12 h | Disponibilidad de usuarios | — | Media | Informe con tareas completadas sin ayuda |
| N3-06 | Despliegue y actualizaciones | Canal estable (rama `estable` que se mueve al etiquetar) y notas de versión en el portal | Actualizar varios nodos de forma controlada | Baja | 4–6 h | N1-02 | — | Media | Un nodo despliega solo etiquetas |
| N3-07 | Pruebas | Prueba E2E también contra el entorno real en modo solo lectura tras cada despliegue | Detectar fallos de configuración en producción | Media | 4–8 h | Usuario de prueba sin datos reales | Ensuciar producción: solo lectura | Media | Paso verde en la CI tras desplegar |
| N3-08 | Expansión territorial | Modelo de nodos para otras JAL y municipios | Replicación | Alta (institucional) | Ver plan maestro | Licencia, operador | — | Según decisión | Ver `07_PROTOCOLO_DE_INCORPORACION.md` (PR #58) |

## Nivel 4 — Infraestructura institucional de mayor capacidad (opcional)

**No es un requisito para usar la versión actual.** Solo aplica si una entidad decide pagar por más disponibilidad, rendimiento o soporte. Precios de referencia leídos el 26-11-2026 (PR #58); pueden cambiar.

| ID | Propuesta | Beneficio | Costo monetario estimado | Cuándo tiene sentido |
|---|---|---|---|---|
| N4-01 | Render de pago (instancia sin reposo) | Sin espera de un minuto; más CPU para PDF | Desde 7 USD al mes | Muchas JAL o atención al público continua |
| N4-02 | Supabase Pro | Copias administradas, más espacio, sin pausas | Desde 25 USD al mes | Base cerca de 350 MB o necesidad de recuperación a un punto en el tiempo |
| N4-03 | Servidor o nube institucional del Distrito | Datos en Colombia; control propio; acuerdo de servicio interno | Según la entidad | Si el responsable del tratamiento exige datos en el país |
| N4-04 | Firma digital certificada | Validez de firma digital ante terceros | Por certificado y proveedor | Si la normativa o el Archivo lo exige |
| N4-05 | Google Workspace o almacenamiento institucional | Más espacio y administración centralizada de cuentas | Según el plan | Varias JAL con cuentas institucionales |
| N4-06 | Monitoreo con alertas y soporte profesional | Detección y respuesta más rápida | Variable | Operación de muchos nodos |
| N4-07 | Prueba de penetración por un tercero | Evaluación independiente de seguridad | Variable | Antes de una adopción a escala de ciudad |

## Hasta dónde puede evolucionar

Sin reescribirse, el Gestor JAL puede pasar de servir a una JAL a servir a las 21 JAL de Medellín y a otros municipios (niveles 1 a 3, a costo monetario cero, con horas de personas). Con el nivel 4, podría operar con disponibilidad institucional, datos en Colombia y firma digital. Su arquitectura (PostgreSQL, Node en Docker, frontend estático) no lo ata a ningún proveedor. El techo práctico no es técnico: lo ponen las decisiones de titularidad, la entidad operadora y las horas asignadas.
