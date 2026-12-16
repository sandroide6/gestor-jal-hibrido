# Protocolo de incorporación de una nueva JAL

**Versión:** 1.0 · 26-11-2026 · **Estado:** [Propuesta]. Modelo: **cada JAL con su propia instalación y sus propias cuentas** (decidido el 26-11-2026). Pensado para que lo aplique una persona distinta del desarrollador original. No contiene contraseñas ni datos personales.

## Roles que usa el protocolo

| Rol | Quién es | Qué hace |
|---|---|---|
| **Coordinador de implementación** (CI) | Persona de la coordinación del programa (hoy Albert; después, la entidad designada) | Lleva el proceso de principio a fin y firma las evidencias |
| **Responsable técnico** (RT) | Técnico de la coordinación, con suplente | Instala y configura la instalación de la JAL con las cuentas de la JAL, como miembro invitado; nunca ve documentos de la JAL |
| **Responsable institucional de la JAL** (RI) | Presidencia de la JAL o edil delegado | Decide por la JAL, firma la solicitud y las actas |
| **Administrador funcional** (AF) | Auxiliar o edil designado por la JAL | Administra usuarios, plantillas y copias dentro del aplicativo |
| **Responsable del tratamiento** (RD) | Entidad designada (probablemente el Distrito) | Aprueba el uso de datos reales |
| **Usuarios** | Ediles y auxiliares | Usan el aplicativo |

## Requisitos previos de todo el programa (una sola vez)

Ninguna JAL nueva entra hasta que se cumplan: (1) licencia del software publicada y titularidad aclarada; (2) responsable del tratamiento designado y política de datos adoptada; (3) versión estable etiquetada y mejora M-12 hecha (dirección del backend por instalación); (4) A-3 cerrado. Ver las decisiones D-02, D-03, D-05 y D-06 del [plan maestro](01_PLAN_MAESTRO_DE_DISTRIBUCION.md).

## Etapas

Duración en días hábiles, **[Estimación]**. Las etapas 3–5, 8–10 y 13–14 pueden ir en paralelo.

| # | Etapa | Responsable | Requisitos | Actividades | Duración | Entregables | Criterio de aceptación | Riesgos | Evidencia |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Presentación institucional | CI | Material de presentación vigente | Presentar a la plenaria o a la mesa directiva qué es, qué cuesta (nada), qué exige y sus límites; demostración con datos ficticios | 1 sesión (2 h) | [Propuesta ejecutiva](PROPUESTA_EJECUTIVA_DE_IMPLEMENTACION.md) entregada | La JAL entiende condiciones y límites | Expectativas exageradas | Lista de asistencia (sin datos sensibles) |
| 2 | Solicitud o aceptación | RI | Decisión de la JAL | Firmar la solicitud de implementación (sección A del [formulario](formatos/FORMULARIO_DE_DIAGNOSTICO_INSTITUCIONAL.md)) | 1–10 | Solicitud firmada | Firma del RI y fecha | La JAL no decide | Solicitud escaneada |
| 3 | Diagnóstico de necesidades | CI con RI | Solicitud | Aplicar el formulario (secciones B–E) y, si hay autorización, los instrumentos I-01 a I-08 de la PR #45 | 2–5 | Formulario diligenciado | Tipos de documento y volumen identificados | Diagnóstico incompleto | Formulario firmado |
| 4 | Responsable institucional | RI | — | Designar AF y suplente, y un canal oficial de contacto (correo de la JAL) | 1–3 | Designación escrita | Dos personas designadas | Una sola persona (riesgo de abandono) | Acta interna de la JAL |
| 5 | Recolección autorizada de información | AF | Designación; aviso de privacidad listo | Recibir nombres, correos y cargos de usuarios; plantillas `.docx` vigentes; datos de contacto de la sede | 2–5 | Archivo privado de configuración (`backend/config-jal/ejemplo.json` como modelo), fuera de Git | Datos completos, mínimos y entregados por canal privado | Datos por WhatsApp o correo abierto | Registro de entrega (sin copiar los datos) |
| 6 | Instalación propia y configuración institucional | RI y AF abren las cuentas; RT instala | Correo propio de la JAL | (a) La JAL abre sus cuentas (GitHub, Render, Supabase, Cloudflare, Google, cron-job.org) con **el correo de la JAL**, 2FA y **sin tarjeta**, con dos administradores de la JAL. Cuentas distintas de las de cualquier otra JAL. (b) Invita a la coordinación como miembro; en Supabase, como **Developer**. (c) El RT instala con el [manual de instalación](manuales/MANUAL_DE_INSTALACION.md); el seeder inicial crea la JAL. (d) `configurar-jal.js` con revisión previa | 2–3 | Instalación en `ok` y JAL creada | Respaldo previo, registro `jal.config.script` en la auditoría y la JAL dueña de todas sus cuentas | Cuentas con el correo personal de un edil; reutilizar cuentas de otra JAL | Lista de cuentas (sin contraseñas) en el acta y registro de auditoría |
| 7 | Identidad visual | RT con AF | Logo autorizado | Logo y nombre de la JAL; colores comunes del aplicativo (no se personalizan) | 1 | Logo cargado | La JAL ve su nombre y logo | Uso de escudos sin autorización (C-4) | Captura de pantalla |
| 8 | Usuarios y roles | AF | Etapa 5 | Crear cuentas (administrador, ediles, auxiliares); contraseña temporal por canal privado; cambio obligatorio al primer ingreso | 1–2 | Cuentas activas | Ninguna cuenta compartida ni de prueba activa | Cuentas genéricas compartidas | Reporte de usuarios del panel |
| 9 | Plantillas | AF con RT | Plantillas vigentes de la JAL | Convertir cada documento vigente en plantilla sin datos personales; revisión jurídica del contenido por la JAL (C-1, C-2) | 2–5 | Tipos de documento activos | Un documento de prueba por tipo, revisado por el RI | Plantillas con fundamentos normativos inexactos | PDF de prueba con datos ficticios |
| 10 | Radicados | RT con RI | Concepto del Archivo del Distrito (D-2) si existe | Código propio `JALC<n>` o del corregimiento; series SAL/ENT/INT; año en hora de Colombia | 1 | Código configurado | Primer radicado de prueba correcto y sin choque | Código repetido de otra JAL (cada instalación es independiente: revisarlo en el registro de instalaciones) | Libro de radicación de prueba |
| 11 | Almacenamiento | AF con RT | Cuenta de Google de la JAL (no personal) | Conectar Drive de la JAL; revisar Storage y, si la JAL quiere, el agente de copia en un equipo propio | 1 | Drive conectado | Un documento de prueba con dos copias verificadas | Drive personal de un edil | Panel «Copias de seguridad» |
| 12 | Importación autorizada | AF | Autorización del RD | Solo si la JAL lo pide: cargar el consecutivo vigente o documentos anteriores. Por defecto **no se importan datos personales** | 0–5 | Acta de importación | Conteos de origen y destino coinciden | Importar datos sin base legal | Conteos antes/después |
| 13 | Pruebas funcionales | RT y AF | Etapas 6–11 | Lista de [verificación previa a producción](formatos/LISTA_DE_VERIFICACION_PREVIA_A_PRODUCCION.md) con datos ficticios | 1–2 | Lista diligenciada | 100 % de los puntos obligatorios | Probar con datos reales | Lista firmada |
| 14 | Capacitación | CI | Cuentas activas | Sesiones del [plan de capacitación](14_PLAN_DE_CAPACITACION.md) | 2–5 | Asistencia y práctica | Cada usuario emite un documento de prueba solo | Personas mayores sin acompañamiento | Registro de práctica |
| 15 | Piloto | AF y usuarios | Etapa 13 aprobada; RD aprobó datos reales | Uso real durante 4–8 semanas con acompañamiento semanal | 20–40 | Informe del piloto | Indicadores del [plan de implementación](08_PLAN_DE_IMPLEMENTACION_Y_CRONOGRAMA.md) en meta | Abandono, fallas por límites | Libro de radicación, métricas de la instalación |
| 16 | Validación institucional | RI | Informe del piloto | La JAL evalúa y decide continuar, ajustar o retirarse | 5 | Decisión escrita | Decisión firmada | Validación sin datos | Acta de la sesión |
| 17 | Entrega formal | CI y RI | Validación positiva | [Acta de entrega](formatos/ACTA_DE_ENTREGA.md) y [acta de aceptación](formatos/ACTA_DE_ACEPTACION.md) | 1 | Actas firmadas | Firmas de las partes | Firmar sin haber probado | Actas escaneadas |
| 18 | Seguimiento y mantenimiento | RT y AF | Entrega | Revisión mensual de consumos por el AF (con la lista de estado de la coordinación, M-13), actualizaciones de versión por el RT, soporte por el canal oficial, encuesta trimestral | Permanente | Informe trimestral | Respaldos verdes, incidentes atendidos | Soporte sin responsable | Registro de soporte |

**Duración total estimada (actualizada el 16-12-2026):** 21 horas de trabajo continuo por JAL en la versión en línea y 19 horas en la instalada, unos 2,5 días hábiles, si la JAL entrega a tiempo su correo, plantillas y datos. El piloto de varias semanas descrito arriba es opcional. Detalle en el [resumen para administrativos](../ENTREGA-OFICIAL/RESUMEN_PARA_ADMINISTRATIVOS.md#6-tiempo-de-implementación-por-jal).

## Retiro de una JAL

Si la JAL decide retirarse en cualquier etapa: exportación completa desde el panel (zip con plantillas, usuarios, documentos y PDF); sus documentos ya están en su propio Drive y sus cuentas ya son suyas; la coordinación sale como miembro de esas cuentas, y la JAL decide si las conserva o las cierra; acta de retiro. Procedimiento en [13_TRANSFERENCIA_TECNOLOGICA.md](13_TRANSFERENCIA_TECNOLOGICA.md) §5.
