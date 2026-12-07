# Alcance y limitaciones del Gestor JAL

**Versión del documento:** 1.0 · **Corte:** 26-11-2026 · **Código revisado:** `main`, commit `f983d77` · **Autor del software:** Santiago Andrés Echeverri Montoya

Este documento dice con claridad qué hace el Gestor JAL, qué no hace y en qué condiciones funciona. Está escrito para ediles, funcionarios, responsables administrativos y personal técnico. Las partes marcadas «Para el área técnica» se pueden saltar sin perder el sentido.

**Cómo se sostiene cada afirmación.** Cada limitación indica su evidencia: un archivo del código, una prueba, una página oficial del proveedor leída el 26-11-2026 o un documento del proyecto. Donde no hay medición se escribe **pendiente de validación**. Ninguna cifra de este documento es inventada; las estimaciones se marcan como tales.

---

## 1. Qué es y para qué sirve

El Gestor JAL es un aplicativo web con el que una Junta Administradora Local emite sus documentos oficiales (certificados, constancias, citaciones, comunicados) con número de radicado, firma registrada del edil y copia en PDF y Word, y deja registro de quién hizo qué. Funciona en computador y celular, y si se cae la conexión permite preparar el documento y sincronizarlo después sin repetir radicados.

Hoy está en uso en la **JAL Comuna 12 – La América, de Medellín** (`https://gestor-jal.pages.dev`), con un portal público de ayuda y tutoriales (`https://gestor-jal.pages.dev/portal/`).

## 2. Funciones: qué hay, qué es parcial y qué no está

### 2.1 Disponibles y en producción

| Función | Evidencia |
|---|---|
| Ingreso con correo y contraseña, cambio obligatorio de la contraseña inicial, bloqueo tras 10 intentos fallidos | `backend/src/routes/auth.js`; pruebas de `authService`; E2E |
| Ingreso con Google, **solo** para cuentas que ya existen (no crea usuarios) | PR #55; `docs/06_DESPLIEGUE/INGRESO_CON_GOOGLE.md` |
| Verificación en dos pasos (código de 6 dígitos), opcional por usuario | Rutas `/v1/auth/2fa/*`; secreto cifrado desde la PR #56 |
| Roles: administrador, edil y auxiliar | `authorize` en cada ruta; `docs/14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md` §2 |
| Crear documento por pasos, con revisión antes de emitir, radicado consecutivo, Word y PDF, firma registrada | E2E 10/10 (`docs/11_CALIDAD/evidencias/2026-11-17/e2e-flujo-principal.txt`) |
| Radicado por JAL, año y serie, en hora de Colombia, impreso en las plantillas | `docs/14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md`; migración 33 |
| Anular un documento con motivo (no se borra) y libro de radicación anual en Excel (Acuerdo AGN 001 de 2024) | PR #54; `POST /v1/documents/:id/anular`, `GET /v1/reports/libro-radicacion` |
| Buscar documentos, marcarlos como revisados (ediles), reportes y Excel | `backend/src/routes/documents.js`, `reports.js` |
| Tipos de documento y plantillas `.docx` configurables desde el panel | `backend/src/routes/docTypes.js` |
| Datos institucionales de la JAL (dirección, teléfono, correo, cargo bajo la firma) | PR #51 |
| Registro de actividades (auditoría) y exportación | `/v1/admin/audit-logs`, `/v1/admin/export` |
| Copia de cada documento en Google Drive de la JAL y en un depósito temporal, verificada por huella | `documentStorageService.js`; verificado en producción el 17-11-2026 (Drive 2/2) |
| Respaldo cifrado de la base de datos, programado, con restauración de prueba automática | `.github/workflows/respaldo-diario.yml`; 8 ejecuciones programadas seguidas con éxito entre el 22 y el 26-11-2026 ([evidencia](evidencias/2026-11-26-verificaciones.txt)) |
| Trabajo sin conexión (PWA) y sincronización sin duplicar radicados | `/v1/sync/*`; pruebas automáticas |
| Portal público de ayuda, tutoriales y tráiler | 53 páginas, 0 enlaces rotos el 26-11-2026 |

### 2.2 Disponibles con un límite conocido (parciales)

| Función | Qué falta | Evidencia |
|---|---|---|
| Modo sin conexión | Probado con pruebas automáticas; **pendiente de validación** en un navegador real sin red | P-20 de `docs/12_ENTREGA/PENDIENTES_DE_ENTREGA.md` |
| Copia en un equipo de la JAL (agente de respaldo) | El programa existe; falta instalarlo con su credencial en un equipo de la sede | `scripts/windows/`; M-07 de `PROJECT_STATUS.md` |
| Zip de «Hacer una copia ahora» | Sirve para exportar; **no** hay función para restaurar desde ese zip | P-17 |
| Tutoriales en video | 12 videos sin voz ni subtítulos; parte de las imágenes muestra la interfaz anterior | `docs/05_TUTORIALES/INVENTARIO_Y_CAPACITACION.md` |
| Varias JAL en una misma instalación | No aplica al modelo elegido: cada JAL tiene su propia instalación. El código separa los datos por JAL, pero no hay pantalla para crear otra JAL dentro de la misma base | M-01 a M-04, marcadas como no necesarias en `docs/15_DISTRIBUCION/09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md` (PR #58) |

### 2.3 Fuera del alcance de esta versión

No son errores: nunca formaron parte del encargo. Están en la [hoja de ruta](08_HOJA_DE_RUTA_DE_MEJORAS.md) como posibles mejoras.

- Firma digital certificada (con validez de firma digital ante terceros). El documento lleva la **imagen** de la firma registrada del edil.
- Ventanilla para ciudadanos: el ciudadano no hace solicitudes en línea; las atiende el personal de la JAL.
- Envío de documentos por correo o SMS desde el aplicativo, y notificaciones push.
- Gestión de correspondencia recibida, expedientes y tablas de retención documental.
- Interoperabilidad con sistemas del Distrito (gestión documental, Memoria Institucional) u otras entidades.
- Inteligencia artificial: ninguna función usa modelos de IA (el asistente de chat se retiró el 19-11-2026).

### 2.4 Lo que todavía hacen personas

| Proceso | Quién |
|---|---|
| Revisar el contenido de cada documento antes de emitirlo y firmar físicamente cuando la norma lo exija | Quien emite y el edil |
| Decidir si la JAL es competente para expedir cada tipo de documento | La JAL con su asesor jurídico |
| Actualizar las plantillas cuando cambie el formato institucional | Administrador de la JAL |
| Crear, desactivar y revisar usuarios (por ejemplo, al cambiar el periodo de ediles) | Administrador de la JAL |
| Revisar cada mes los consumos de los planes gratuitos | Responsable técnico |
| Probar la restauración de un respaldo (sugerido cada 3 meses) | Responsable técnico |
| Actualizar dependencias de software (Dependabot propone, una persona aprueba) | Responsable técnico |

---

## 3. Limitaciones por categoría

**Escala de gravedad:** Alta (puede detener el servicio o exponer datos) · Media (degrada el servicio o exige trabajo extra) · Baja (incomodidad o riesgo lejano).
**Costo estimado de resolución:** se expresa en horas de trabajo de una persona y en dinero. «0 COP» significa sin pago a proveedores; las horas sí tienen un costo humano.
**Responsable:** AF = administrador funcional de la JAL · RT = responsable técnico · OP = entidad operadora · AU = autor · JAL = la corporación.

### A. Limitaciones de infraestructura (derivadas de los recursos gratuitos)

| ID | Descripción | Causa | Impacto | Cuándo se manifiesta | Gravedad | Prevención | Solución temporal | Solución definitiva | Costo | Resp. | Evidencia |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A-01 | El servidor se «duerme» tras 15 minutos sin uso y tarda cerca de un minuto en despertar | Plan Free de Render | La primera persona del día espera hasta un minuto | Primer uso tras un rato sin actividad | Baja | Despertador programado a las 6:00 y 6:30 a. m. | La app reintenta sola y muestra «el servidor se está despertando» | Plan pagado de Render (opcional, nivel 4) | 0 COP; 7 USD/mes si se paga | RT | render.com/docs/free (26-11-2026) |
| A-02 | 750 horas de servidor al mes **por espacio de trabajo** de Render; si se agotan, se suspenden todos los servicios gratuitos del espacio hasta el mes siguiente | Plan Free de Render | Aplicativo fuera de servicio el resto del mes | Si el espacio de trabajo tiene otros servicios encendidos o se dejan despiertos 24 h | Alta | Un espacio de trabajo solo para el Gestor; revisar *Billing* el día 20 | Mover el servicio a otro espacio de trabajo | Cuenta institucional exclusiva | 0 COP | RT | render.com/docs/free; uso estimado ≈ 527 h/mes (`PRODUCTION_READINESS.md` §4) |
| A-03 | 512 MB de memoria y una fracción de CPU; un PDF se genera uno a la vez | Plan Free de Render | En ráfagas, los documentos esperan en cola | Varias personas emitiendo a la vez | Media | Una instalación por JAL, sin compartir servidor | Esperar; la app avisa | Instancia con más CPU (nivel 4) | 7 USD/mes o más | RT | Prueba de carga local: p95 de 11,7 s con ráfaga de 10, pico de 399 MB (evidencia 19 de noviembre). En Render: **pendiente de validación** |
| A-04 | Base de datos de 500 MB, 5 GB de transferencia al mes, 1 GB de almacenamiento de archivos | Plan Free de Supabase | Si se superan, la base puede quedar en solo lectura o pausada | Muchas JAL en una misma base, o años de uso sin depurar | Media | Aviso automático del respaldo a 350 MB (`DB_SIZE_ALERT_MB`); documentos definitivos en Drive, no en la base | Archivar o repartir JAL | Supabase Pro (nivel 4) | 0 COP; 25 USD/mes si se paga | RT | supabase.com/pricing (26-11-2026) |
| A-05 | El proyecto de Supabase se pausa tras una semana sin actividad | Plan Free de Supabase | «La base no responde» | Vacaciones largas sin uso ni monitor | Media | Monitor horario de GitHub mantiene actividad | Reactivar desde el panel (gratis) | — | 0 COP | RT | supabase.com/pricing |
| A-06 | 100 000 peticiones diarias al proxy de Cloudflare | Cuota de Workers Free | La app no habla con el servidor hasta las 7:00 p. m. de Colombia | Muchas pestañas abiertas todo el día en muchas JAL | Baja con 1 JAL | Mejora M-08 (sondeo más liviano) | Cerrar pestañas sin uso | M-08 | 0 COP | RT | `docs/15_DISTRIBUCION/05_INFRAESTRUCTURA_GRATUITA.md` (PR #58) |
| A-07 | Repositorio privado con plan Free: 2 000 minutos de Actions y 500 MB de artefactos al mes | Plan Free de GitHub | Si se agotan, se detienen respaldo y monitor | Base grande (respaldos más pesados) | Media | Revisar *Billing* el día 20 | Lanzar el respaldo a mano el mes siguiente | M-09 (respaldo adaptado al tamaño) | 0 COP | RT | docs.github.com (PR #58) |
| A-08 | Las tareas programadas de GitHub se ejecutan con retraso | Comportamiento de GitHub Actions | Respaldos con horas de diferencia frente a lo programado | Siempre | Baja | Dos horarios diarios | — | — | 0 COP | RT | Retrasos de 1 a 5 h observados del 22 al 26-11-2026 |
| A-09 | Ningún proveedor gratuito ofrece acuerdo de disponibilidad (SLA) | Planes gratuitos | No hay compensación ni soporte garantizado ante caídas | Caída del proveedor | Media | Respaldos fuera del proveedor; documentos en Drive | Modo sin conexión | Planes pagados o infraestructura institucional (nivel 4) | Variable | OP | render.com/docs/free: «Do not use them for production applications» |
| A-10 | 15 GB por cuenta gratuita de Google Drive | Cuenta gratuita | Al llenarse, no se guardan copias nuevas en Drive | ≈ 0,46 MB por documento: con 150 documentos al mes, unos 15 años (estimación) | Baja | Revisar el espacio una vez al año | Archivar años cerrados | Google Workspace o almacenamiento institucional | 0 COP | AF | Tamaño medido en la demo del 26-10-2026; cálculo en PR #58 |

### B. Limitaciones funcionales (no forman parte de la versión actual)

| ID | Descripción | Causa | Impacto | Gravedad | Solución temporal | Posible solución | Costo | Resp. | Evidencia |
|---|---|---|---|---|---|---|---|---|---|
| B-01 | No hay firma digital certificada | Fuera del encargo | El documento no tiene validez de firma digital ante terceros | Media | Firma manuscrita en el impreso cuando se requiera | Integrar un proveedor certificado (nivel 4, con costo) | Variable | JAL/OP | `PROJECT_STATUS.md` §2 |
| B-02 | No se puede crear una JAL nueva desde el aplicativo | Diseñado para una JAL | Incorporar otra JAL exige una instrucción en la base de datos | Media | Cada JAL nueva es una instalación nueva, con el manual de instalación | No necesaria (M-01) | 0 COP | RT | MJ-01 |
| B-03 | El nombre de la JAL en pantalla se fija al compilar (`VITE_JAL_NOMBRE`) | Diseño inicial | Una instalación muestra un solo nombre | Baja con 1 JAL | Cada instalación compila con su nombre | No necesaria (M-02) | 0 COP | RT | `frontend/src/components/ui/AppLayout.jsx` |
| B-04 | No se restaura una sola JAL ni el zip del panel | Fuera del alcance | Restaurar implica la base completa | Baja con 1 JAL | Restauración completa, que es de una sola JAL | No necesaria (M-04) | 0 COP | RT | P-17, MJ-06 |
| B-05 | Sin ventanilla ciudadana, correo saliente, notificaciones push ni interoperabilidad | Fuera del alcance | Procesos fuera del aplicativo | Baja | — | Nivel 3 de la hoja de ruta | 0 COP a variable | OP | `PROJECT_STATUS.md` §2 |

### C. Limitaciones operativas (dependen de la institución)

| ID | Descripción | Impacto | Gravedad | Medida preventiva | Resp. | Evidencia |
|---|---|---|---|---|---|---|
| C-01 | Se necesita un administrador funcional y un suplente en cada JAL | Sin ellos nadie crea usuarios ni actualiza plantillas | Alta | Designarlos por escrito en el acta | JAL | `docs/15_DISTRIBUCION/04_MODELO_DE_DISTRIBUCION.md` (PR #58) |
| C-02 | Se necesita un responsable técnico (2 a 4 h al mes) | Sin él nadie atiende incidentes, respaldos ni actualizaciones | Alta | Acuerdo de mantenimiento con horas asignadas | OP | `11_CONTINUIDAD_Y_RESPALDOS.md` §4 (PR #58) |
| C-03 | La calidad del documento depende de los datos que se escriben y de la plantilla cargada | Documentos con errores si la información es incorrecta | Media | Paso de revisión antes de emitir; capacitación | Usuarios, AF | Flujo de creación por pasos |
| C-04 | Cada JAL debe adaptar sus plantillas, su código de radicado (`JALC<n>`) y sus datos de contacto | Documentos con datos de otra JAL si no se configura | Media | `configurar-jal.js` y lista de verificación F-01 | AF, RT | `docs/14_CONFIGURACION_INSTITUCIONAL/` |
| C-05 | Se requiere capacitación de 6 a 8 horas por JAL | Baja adopción sin ella | Media | Plan de capacitación | OP | `14_PLAN_DE_CAPACITACION.md` (PR #58) |
| C-06 | Conocimientos mínimos: usar un navegador, descargar e imprimir un PDF | Personas sin esa base necesitan acompañamiento | Baja | Manual impreso, tutoriales, sesiones cortas | OP | Portal, tutoriales |
| C-07 | Al cambiar el periodo de ediles deben desactivarse y crearse cuentas | Cuentas de personas que ya no están | Media | Incluir el aplicativo en el acta de empalme | AF | — |

### D. Limitaciones externas (proveedores, conectividad, terceros)

| ID | Descripción | Impacto | Gravedad | Medida | Resp. | Evidencia |
|---|---|---|---|---|---|---|
| D-01 | Los proveedores pueden cambiar o eliminar sus planes gratuitos en cualquier momento | Suspensión o límite menor | Media | Revisión semestral; salida gratuita documentada por componente | RT | `05_INFRAESTRUCTURA_GRATUITA.md` §4 y §6 (PR #58) |
| D-02 | Render advierte que su plan gratuito no está pensado para producción | Riesgo de condiciones, no técnico | Media | Ver [gratuidad y sostenibilidad](05_GRATUIDAD_Y_SOSTENIBILIDAD.md) §5 | OP | render.com/docs/free |
| D-03 | Requiere conexión a internet para emitir con radicado definitivo | Sin red solo se preparan documentos | Media | Modo sin conexión; uso desde celular | Usuarios | PWA |
| D-04 | Los servidores están en Estados Unidos (Render en Oregón, Supabase en us-west-2) | Transferencia internacional de datos personales que debe autorizar el responsable del tratamiento | Alta (jurídica) | Decisión del responsable del tratamiento | JAL/Distrito | `docs/15_DISTRIBUCION/02_DIAGNOSTICO_TECNICO.md` §1 (PR #58) |
| D-05 | Las cuentas de servicio (GitHub, Cloudflare, Render, Supabase, cron-job.org) son personales del autor | Nadie más puede actuar ante un incidente | Alta | Transferencia a cuentas institucionales | OP, AU | `13_TRANSFERENCIA_TECNOLOGICA.md` §1 (PR #58) |

### E. Limitaciones de seguridad (lo que hay y lo que se podría agregar)

| ID | Situación actual | Control adicional posible | Gravedad | Costo | Evidencia |
|---|---|---|---|---|---|
| E-01 | Contraseñas cifradas (bcrypt), sesión en cookies `HttpOnly` con protección CSRF, roles en cada ruta, datos separados por JAL, registro de actividades | Aislamiento impuesto por la base (RLS por JAL, M-03) si hay varias JAL en una base | Media con varias JAL | 8–16 h | `docs/13_CIERRE/SECURITY_REPORT.md`; PR #56 |
| E-02 | **Hallazgo A-3 pendiente:** el servidor acepta una imagen de firma enviada al crear un documento y la usa en lugar de la firma registrada del edil. La pantalla no lo usa, pero alguien con una cuenta válida podría hacerlo a propósito | Quitar esa opción del servidor (M-07) | Media (requiere cuenta válida; queda en la auditoría) | 1–2 h | `backend/src/routes/documents.js:156`, `documentController.js:25`; auditoría del 26-11-2026 |
| E-03 | Verificación en dos pasos disponible pero opcional; nadie la usaba al 17-11-2026 | Exigirla al administrador | Media | 15 min por persona | `SECURITY_REPORT.md` A-03 |
| E-04 | Avisos de fallas por webhook opcionales y no configurados por decisión | Configurar un canal de avisos gratuito | Media | 30 min | `SECURITY_REPORT.md` A-07 |
| E-05 | La clave del proxy quedó visible en una captura del 26-11-2026 | Rotarla | Baja | 15 min | RD-19 (PR #58) |
| E-07 | La aceptación de la política de datos la exige la pantalla, no el servidor (P-19) | Exigirla también en el backend (403 sin aceptación) | Baja | 1–2 h | `backend/src/middleware/authenticate.js` (no la verifica) |
| E-06 | No hay pruebas de penetración externas ni certificación | Prueba por un tercero (nivel 4) | — | Variable | — |

### F. Deuda técnica

| ID | Descripción | Impacto | Esfuerzo | Evidencia |
|---|---|---|---|---|
| F-01 | Sin etiquetas de versión en Git; varias secciones «Sin publicar» en el `CHANGELOG.md` y sin registro de las correcciones de seguridad de la PR #56 | No se sabe con precisión qué versión corre | 1–2 h | `git ls-remote --tags` vacío; `CHANGELOG.md` |
| F-02 | La dirección del backend está escrita en `frontend/wrangler.toml` | Cada instalación nueva debe editarla | 1 h (M-12) | PR #58 |
| F-03 | Las 5 plantillas de la imagen son las de la Comuna 12 (con escudos) | Otra JAL debe reemplazarlas; uso de escudos sin autorización | 3–5 h (M-11) | `backend/plantillas/` |
| F-04 | El navegador consulta el servidor cada 30 s aunque la pestaña esté oculta | Consumo innecesario de cuota | 2–3 h (M-08) | `frontend/src/App.jsx`, `NotificationBell.jsx` |
| F-05 | 5 vulnerabilidades moderadas en la cadena de `sequelize-cli` (herramienta de migraciones, sin entradas externas) | Bajo | Seguir Dependabot | `npm audit --omit=dev` del 26-11-2026 |
| F-06 | Parte de la documentación de octubre menciona componentes ya retirados (Vercel, chat, Windows local) | Confusión para un técnico nuevo | Ver [informe documental](01_INFORME_DE_AUDITORIA_DOCUMENTAL.md) | Este paquete |

### G. Decisiones conscientes de diseño

Se tomaron a propósito para mantener el aplicativo simple, gratuito y fácil de sostener. No son defectos.

| ID | Decisión | Por qué | Lo que se cede | Evidencia |
|---|---|---|---|---|
| G-01 | Infraestructura en planes gratuitos, sin tarjeta registrada | Propósito social y costo monetario cero; sin tarjeta, lo peor es una suspensión y nunca un cobro | Disponibilidad garantizada y soporte | `05_INFRAESTRUCTURA_GRATUITA.md` §5 (PR #58) |
| G-02 | Documentos definitivos en el Drive de cada JAL, no en la base | La JAL es dueña de sus documentos; la base crece despacio | Depende de que la JAL conserve su cuenta de Google | `documentStorageService.js` |
| G-03 | Tres roles fijos (administrador, edil, auxiliar) | Fácil de entender y administrar | No hay permisos finos por persona | `CONFIGURACION_INSTITUCIONAL.md` §2 |
| G-04 | Anular en lugar de borrar | Exigencia del Acuerdo AGN 001 de 2024 y trazabilidad | Un error no desaparece: queda anulado | PR #54 |
| G-05 | Se retiraron el asistente de chat, la modalidad Windows local, Docker Compose y el staging | Dependían de equipos personales o nunca se usaron | Menos opciones de instalación | PR #40 y #41 |
| G-06 | Ingreso con Google solo para cuentas existentes | Nadie se crea una cuenta solo | El administrador debe crear cada usuario | PR #55 |
| G-07 | Imagen de la firma en lugar de firma digital certificada | Costo cero y facilidad de uso | Validez jurídica reforzada | B-01 |

### H. Defectos reales comprobados

| ID | Defecto | Impacto | Gravedad | Estado |
|---|---|---|---|---|
| H-01 | A-3: el servidor acepta una firma distinta a la registrada al crear un documento (ver E-02) | Permitiría poner una firma ajena en un documento radicado | Media | **Abierto** por decisión de Albert (26-11-2026). Debe cerrarse antes de entregar a otra JAL |

No se encontraron otros defectos abiertos: las 590 pruebas del backend, las 154 del frontend y las 15 del portal pasan el 26-11-2026 ([evidencia](evidencias/2026-11-26-pruebas.txt)), y el portal y la salud del servicio responden en producción. Esto **no** significa que el software no tenga errores: significa que no hay errores conocidos sin registrar.

---

## 4. Escalabilidad

| Pregunta | Respuesta | Base |
|---|---|---|
| ¿Cómo se lleva a otra JAL? | **Cada JAL tiene su propia instalación**: el mismo código, con sus propias cuentas gratuitas (Render, Supabase, Cloudflare, Google Drive), su base de datos, sus usuarios y su radicado. Las JAL no comparten servidor ni cuotas | Modelo acordado para la distribución; `MATERIAL_REUNION_EDILES.md` |
| ¿Una instalación gratuita alcanza para una JAL? | Sí para el volumen de la Comuna 12, que hoy opera así con $0. Para una JAL de volumen mucho mayor, **pendiente de validación** | Producción de la Comuna 12; límites leídos el 26-11-2026 |
| ¿Cuántos usuarios? | El plan de Supabase admite 50 000 usuarios activos al mes, pero el aplicativo no usa ese servicio de usuarios: el límite real lo pone la CPU del servidor, no el número de cuentas. Una JAL tiene entre 5 y 10 usuarios | supabase.com/pricing; 5 cuentas activas en la Comuna 12 |
| ¿Usuarios a la vez? | Medido solo en local: ráfaga de 10 creaciones simultáneas con p95 de 11,7 s. En Render gratuito, **pendiente de validación** | Evidencia 19 (k6, noviembre) |
| ¿Volumen documental? | Cada documento ocupa ≈ 0,46 MB en Drive y ≈ 8 KB en la base (estimación). Una JAL de volumen medio crece ≈ 16 MB al año en la base | PR #58 |
| ¿Rendimiento con mucha demanda? | Los PDF se generan en cola, uno a la vez: si varios usuarios de la misma JAL emiten a la vez habrá esperas. Las demás JAL no se afectan, porque cada una tiene su servidor | A-03 |
| ¿Expansión territorial? | Posible sin reescribir: se repite la instalación para cada JAL que la adopte, de Medellín o de otro municipio. El costo es de personas (instalar, capacitar, mantener), no de dinero. Condición: las cuentas de cada JAL deben ser de esa JAL o de cuentas distintas del operador, porque Supabase permite solo 2 proyectos gratuitos activos por cuenta | supabase.com/pricing, 26-11-2026 |

## 5. Seguridad y continuidad

| Tema | Situación |
|---|---|
| Alcance de la seguridad | Protege el acceso, las sesiones, los datos por JAL, las entradas y las cabeceras web. Auditoría del 26-11-2026: 21 hallazgos, todos corregidos menos A-3 (PR #56). No incluye pruebas de penetración externas |
| Respaldos | Base de datos: copia cifrada programada dos veces al día, con restauración de prueba automática, conservada 30 días. Documentos: Drive de la JAL más depósito temporal de 7 días |
| Recuperación | Objetivo propuesto: perder como máximo 24 h de registros y recuperar en 1 día hábil. Procedimiento en `docs/07_OPERACION/RESPALDO_Y_RESTAURACION.md`. Ensayo automático en cada respaldo; ensayo manual por el responsable técnico: **pendiente** |
| Internet | Necesario para emitir con radicado; sin red se preparan documentos |
| Soporte | No hay mesa de ayuda ni soporte permanente del autor. Soporte de primer nivel: administrador de la JAL; segundo nivel: responsable técnico |
| Credenciales | Contraseñas y claves en los paneles de los proveedores, nunca en el repositorio. Deben regenerarse al transferir las cuentas |
| Mantenimiento | Periódico y obligatorio: 2 a 4 h al mes del responsable técnico |

## 6. Responsabilidades de la institución

Resumen; el detalle está en [Responsabilidades y condiciones de entrega](10_RESPONSABILIDADES.md): designar administrador, suplente y responsable técnico; definir el responsable del tratamiento de datos; conservar la cuenta de Google de la JAL; mantener las plantillas; cambiar cuentas al cambiar el periodo; asignar horas de mantenimiento; no registrar tarjetas en las cuentas.
