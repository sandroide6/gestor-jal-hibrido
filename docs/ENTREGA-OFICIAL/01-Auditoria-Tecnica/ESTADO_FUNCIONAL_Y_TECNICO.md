# Estado funcional y técnico del Gestor JAL

Corte: **30-11-2026**. Rama de cierre `claude/project-thread-s1z0zl` = `main` (`858d4c7`) + PR 64, 59 y 58 (solo documentos) + la corrección de privacidad de este cierre. Reemplaza, como fuente vigente de estado, a [ESTADO_REAL_DEL_PROYECTO.md](../../00_LEEME/ESTADO_REAL_DEL_PROYECTO.md) (octubre) y a [PROJECT_STATUS.md](../../13_CIERRE/PROJECT_STATUS.md) (17-11), que se conservan como historia.

## Estados que se usan

| Estado | Significa |
|---|---|
| COMPLETADO | Existe en el código y tiene pruebas automáticas, pero no se ejecutó de punta a punta en este cierre |
| COMPLETADO CON EVIDENCIA | Se ejecutó el 30-11-2026 (o tiene evidencia registrada y vigente) y el resultado está guardado en [06-Pruebas-y-Evidencias](../06-Pruebas-y-Evidencias/evidencias-2026-11-30/) |
| EN PROCESO | Hay trabajo hecho que falta terminar |
| PENDIENTE TÉCNICO | Falta trabajo de desarrollo |
| PENDIENTE INSTITUCIONAL | Lo debe hacer o decidir la JAL, el Distrito o un custodio |
| REQUIERE VALIDACIÓN JURÍDICA | Depende de un concepto jurídico |
| REQUIERE PRUEBA PRESENCIAL | Solo se cierra con una prueba en la sede o en un equipo real |
| BLOQUEADO | No se puede avanzar hasta que se resuelva otra cosa |

## 1. Pruebas ejecutadas en este cierre

Entorno: contenedor Linux, Node 22.23, PostgreSQL 16, LibreOffice, Chromium (Playwright 1.63). Base recién migrada y sembrada, datos ficticios.

| Prueba | Resultado | Evidencia |
|---|---|---|
| Lint del backend y del frontend | 0 errores | `backend-lint.txt`, `frontend-lint.txt` |
| Migraciones y datos iniciales en base vacía | OK | `migraciones.txt` |
| Pruebas del backend (unitarias e integración con base real) | **59 archivos, 618 de 618** | `backend-tests.txt` |
| Pruebas del frontend | **23 archivos, 167 de 167** (incluye 9 nuevas: privacidad y Resumen por rol; corrida del 01-12-2026 tras las correcciones) | `frontend-tests.txt` |
| Compilación de producción del frontend y del portal | OK (55 páginas del portal) | `frontend-build.txt` |
| Pruebas del portal | 15 de 15 | `portal-tests.txt` |
| Pruebas del lanzador de Windows (en Linux) | 21 de 21 | `lanzador-pruebas.txt` |
| Flujo completo en navegador real: ingreso, política, cambio obligatorio de clave, Certificado de Residencia con radicado, PDF con LibreOffice, perfil, reportes, clave vieja rechazada | **10 de 10** | `e2e-flujo-principal.txt` |
| `npm audit --omit=dev` | Frontend 0; backend 5 moderadas en `sequelize-cli` (riesgo aceptado: herramienta que solo corre migraciones al desplegar; `npm audit fix` falla y no hay versión corregida compatible) | `npm-audit*.txt` |
| Huella del instalador publicado | Coincide con el archivo de la carpeta del proyecto: `664fa96f…c782c` | `00-entorno-y-verificaciones.txt` |
| Producción | La página de ingreso responde en `gestor-jal.pages.dev` (30-11-2026). No se pudo leer el estado del backend ni entrar con una cuenta | `00-entorno-y-verificaciones.txt` |
| GitHub Actions | Últimas 15 ejecuciones en verde; respaldo diario del 28, 29 y 30-11 | `00-entorno-y-verificaciones.txt` |
| Capturas actuales de las 14 pantallas | Tomadas | [capturas-2026-11-30](../06-Pruebas-y-Evidencias/capturas-2026-11-30/) |

No se ejecutó: Windows real, impresión en papel, ingreso con Google real, copia a Drive real, restauración en las cuentas de producción, lectores de pantalla, prueba con usuarios mayores.

## 2. Funcionalidades

| Área | Estado | Comentario |
|---|---|---|
| Ingreso con correo y contraseña, bloqueo por intentos, cookies seguras, CSRF | COMPLETADO CON EVIDENCIA | Flujo E2E del 30-11 y pruebas de integración de bloqueo |
| Cambio obligatorio de la contraseña inicial | COMPLETADO CON EVIDENCIA | E2E pasos 2 a 4 y 9 a 10 |
| Aceptación de la política de datos al primer ingreso | COMPLETADO CON EVIDENCIA | E2E paso 1. El texto se corrigió en este cierre; su versión definitiva **REQUIERE VALIDACIÓN JURÍDICA** |
| Recuperación de contraseña | COMPLETADO | No hay recuperación por correo: la pantalla dice «Habla con el administrador de la JAL», que asigna una clave temporal. Es una decisión de diseño, no un error |
| Ingreso con Google | COMPLETADO; REQUIERE PRUEBA PRESENCIAL | Visible en producción. Solo deja entrar cuentas que ya existen. Validar con cada usuario en la prueba de aceptación |
| Verificación en dos pasos (TOTP) | COMPLETADO | Solo pruebas unitarias; ningún usuario la tiene activa tras la configuración del 24-11 |
| Roles y permisos (administrador, edil, auxiliar) | COMPLETADO | El 01-12-2026 se dejó de mostrar al edil, en el Resumen, accesos que la API solo permite al administrador (prueba nueva). Pruebas automáticas de rutas. Validar por rol en la [prueba de aceptación](../06-Pruebas-y-Evidencias/PROTOCOLO_PRUEBAS_DE_ACEPTACION.md) |
| Crear documento en cuatro pasos (Word y PDF con firma) | COMPLETADO CON EVIDENCIA | E2E pasos 5 a 7 (PDF de 118 KB) |
| Radicado consecutivo por JAL, año en hora de Colombia, anulación sin borrado y libro de radicación (Acuerdo AGN 001 de 2024) | COMPLETADO | Pruebas automáticas. La conformidad archivística **REQUIERE VALIDACIÓN** del Archivo del Distrito ([04-Gestion-Documental](../04-Gestion-Documental/)) |
| Plantillas vigentes (Certificado de Residencia, Certificado Labor Social, Citación a Sesión, Comunicado Oficial) | COMPLETADO; REQUIERE VALIDACIÓN JURÍDICA | Las plantillas son las que entregó la JAL el 24-11. La competencia para expedir cada documento está en consulta ([matriz](../02-Juridico-y-Legal/MATRIZ_COMPETENCIAS_POR_DOCUMENTO.md)). **Alerta:** no se encontró norma que faculte a la JAL para certificar residencia, y la plantilla cita normas que no tratan de eso (riesgo alto, PJ-06 y PJ-07) |
| Impresión de cada tipo de documento | REQUIERE PRUEBA PRESENCIAL | V-02: imprimir uno de cada tipo en la JAL |
| Buscar documentos y personas por cédula | COMPLETADO | Límite de 60 consultas por cédula cada 10 minutos (probado) |
| Revisión por edil | COMPLETADO | Solo «marcar como revisado»; no hay flujo de aprobación (P-11) |
| Reportes y exportación a Excel | COMPLETADO CON EVIDENCIA | E2E paso 8 |
| Auditoría de acciones | COMPLETADO | Pruebas automáticas |
| Configuración institucional (nombre, contacto, código `JALC12`) | COMPLETADO; PENDIENTE INSTITUCIONAL | Datos sin confirmar por la JAL (P-07, P-09, P-10). [Formato de validación](../12-Actas-y-Formatos/FORMATO_VALIDACION_DATOS_INSTITUCIONALES.md) |
| Copias de seguridad: respaldo diario cifrado por GitHub Actions | COMPLETADO CON EVIDENCIA | Ejecuciones exitosas del 28 al 30-11 |
| Copias en Google Drive y Storage temporal | COMPLETADO; REQUIERE PRUEBA PRESENCIAL | V-01: no se ha comprobado en producción con un documento real |
| Restauración de un respaldo | COMPLETADO | Ensayo automático en cada PR (job `respaldo`). Falta un ensayo hecho por la persona receptora en el traspaso |
| Trasladar la JAL (paquete cifrado, origen en solo lectura) | COMPLETADO | Pruebas automáticas y E2E del 27-11 con dos Gestores |
| Modo sin conexión (PWA) | COMPLETADO | Solo pruebas unitarias. No probado sin red en la sede |
| Portal público de ayuda y descarga | COMPLETADO CON EVIDENCIA | Compilado y probado (15/15) |
| Instalador de Windows v2.1.0 | EN PROCESO; REQUIERE PRUEBA PRESENCIAL | Probado solo en Linux. **No se declara compatible con Windows.** [Protocolo presencial](../06-Pruebas-y-Evidencias/PROTOCOLO_PRESENCIAL_WINDOWS.md) |
| Firma de código del instalador | PENDIENTE INSTITUCIONAL | Sin firma: Windows muestra aviso. Un certificado tiene costo; decisión de la entidad |
| Alta de una JAL nueva | COMPLETADO (por script) | `backend/scripts/configurar-jal.js`; no hay pantalla. Ver [procedimiento de réplica](../10-Distribucion/PROCEDIMIENTO_DE_REPLICACION.md) |
| Accesibilidad | EN PROCESO | Sin violaciones de axe en las pantallas (17-11); falta prueba con lectores de pantalla y con personas mayores |
| Tutoriales en video | PENDIENTE TÉCNICO | Los 12 videos muestran la interfaz anterior y no tienen voz. Guiones y subtítulos en [09-Material-Audiovisual](../09-Material-Audiovisual/) |

## 3. Infraestructura y operación

| Tema | Estado | Comentario |
|---|---|---|
| Cuentas a nombre de la JAL | PENDIENTE INSTITUCIONAL | Decidido; no ejecutado. [Procedimiento](../05-Infraestructura/PROCEDIMIENTO_DE_TRANSFERENCIA.md) |
| Rotación de secretos tras el traspaso | PENDIENTE INSTITUCIONAL | Depende del traspaso |
| Costo cero | COMPLETADO CON EVIDENCIA (documental) | Límites verificados en fuentes oficiales el 30-11: [auditoría de costo cero](../11-Limitaciones-y-Costos/AUDITORIA_COSTO_CERO.md). Falta que el titular confirme en cada panel que no hay tarjeta ni plan de pago |
| Render se duerme sin uso | COMPLETADO (mitigado) | Keepalive de 6 a. m. a 11 p. m. y pantalla de espera. Limitación del plan gratuito |
| Supabase pausa proyectos inactivos | COMPLETADO (mitigado) | El keepalive y el respaldo diario generan actividad |
| Rama `main` sin protección | PENDIENTE INSTITUCIONAL | No disponible en repositorios privados gratuitos |
| Etiqueta de versión en Git | PENDIENTE INSTITUCIONAL | No hay etiquetas; el instalador se publicó como v2.1.0. Crear `v2.1.0` al fusionar este cierre |

## 4. PR abiertas: qué hacer con cada una

| PR | Contenido | Recomendación |
|---|---|---|
| 64 Traspaso de cuentas | Documento base del traspaso | **Incluida** en este cierre. Cerrarla al fusionar el cierre, o fusionarla antes (no hay conflicto) |
| 59 Auditoría documental y paquete de entrega | `docs/17_PAQUETE_DE_ENTREGA/` | **Incluida** en este cierre. Sus documentos quedan como antecedentes; donde contradigan a `ENTREGA-OFICIAL/`, vale `ENTREGA-OFICIAL/` |
| 58 Plan maestro de distribución | `docs/15_DISTRIBUCION/` | **Incluida** en este cierre y actualizada en [10-Distribucion](../10-Distribucion/) |
| 47 Privacidad y radicado | Minimización en el navegador, texto de la política, año del radicado | **Retomada** en este cierre lo que seguía vigente (el año y el borrado al salir ya estaban en `main`). Cerrar sin fusionar (tiene conflictos) |
| 46 Licencia MIT | Adopta MIT a nombre del autor | **No fusionar** hasta el concepto jurídico de titularidad ([consulta](../02-Juridico-y-Legal/CONSULTA_JURIDICA_TITULARIDAD_Y_LICENCIA.md)) |
| 45 Investigación territorial | Caracterización de las 21 JAL (4 677 líneas) | Mantener abierta como insumo; no es necesaria para la entrega de la Comuna 12. Decisión del responsable |
| 42 Depuración visual | Cambios estéticos | Cerrar: tiene conflictos, el diseño actual ya cambió y no es necesaria para la entrega |
