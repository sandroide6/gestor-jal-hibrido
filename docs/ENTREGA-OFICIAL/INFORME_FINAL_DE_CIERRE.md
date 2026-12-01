# Informe final de cierre del Gestor JAL

**Proyecto:** Gestor JAL, aplicativo de gestión documental de la Junta Administradora Local de la Comuna 12 La América (Medellín) · **Desarrollador:** Santiago Andrés Echeverri Montoya · **Corte:** 01-12-2026 · **Versión:** 2.1.0 (instalador publicado) sobre la rama de cierre `claude/project-thread-s1z0zl`.

Las afirmaciones de este informe están respaldadas por los documentos enlazados y por las evidencias de [06-Pruebas-y-Evidencias](06-Pruebas-y-Evidencias/evidencias-2026-11-30/). Lo que no se pudo comprobar se dice así.

## 1. Resumen ejecutivo

El Gestor JAL **funciona** y está **técnicamente preparado** para la Comuna 12: todas las pruebas automáticas pasan y el flujo principal se comprobó de punta a punta en un navegador real. Está en producción en `gestor-jal.pages.dev` con servicios gratuitos.

**No está listo para declararse entregado ni para replicarse.** Faltan pasos que no son técnicos y que solo pueden hacer personas: pasar las cuentas a la JAL, designar responsables, resolver la titularidad del software y su licencia, definir el responsable del tratamiento de datos y probarlo con los usuarios de la JAL.

Hay además un **hallazgo jurídico de riesgo alto**: no se encontró ninguna norma que faculte a la JAL para certificar residencia, y la plantilla vigente cita normas que no tratan de ese tema. La decisión es de la JAL y de Jurídica (H-15, H-32).

## 2. Estado real del aplicativo

Detalle por funcionalidad: [Estado funcional y técnico](01-Auditoria-Tecnica/ESTADO_FUNCIONAL_Y_TECNICO.md).

| Aspecto | Estado |
|---|---|
| Funciones principales (ingreso, documentos con radicado, Word y PDF, búsqueda, revisión, reportes, auditoría, usuarios, configuración, copias, traslado) | COMPLETADO; el flujo principal COMPLETADO CON EVIDENCIA |
| Producción | Responde (verificado el 30-11-2026); sin prueba con sesión real en este cierre |
| Instalador de Windows v2.1.0 | EN PROCESO; REQUIERE PRUEBA PRESENCIAL. No se declara compatible con Windows |
| Impresión | REQUIERE PRUEBA PRESENCIAL |
| Cuentas de servicio | Personales del desarrollador; PENDIENTE INSTITUCIONAL el traspaso |
| Titularidad y licencia | REQUIERE VALIDACIÓN JURÍDICA |
| Datos personales | Controles técnicos implementados; responsable del tratamiento sin definir |
| Competencia para expedir documentos | REQUIERE VALIDACIÓN JURÍDICA; residencia en riesgo alto |

## 3. Trabajo ejecutado en este cierre

1. Auditoría del repositorio, de las 64 PR y de la documentación (documentos de octubre, 17-11, 26-11 y paquete jurídico del 20-11).
2. Integración en una sola rama de las PR 64 (traspaso de cuentas), 59 (paquete de entrega) y 58 (plan de distribución), y de lo vigente de la PR 47.
3. Ejecución de todas las pruebas automáticas disponibles y del flujo E2E; capturas actuales de las 14 pantallas.
4. Correcciones técnicas seguras (sección 4).
5. Investigación jurídica con fuentes oficiales: propiedad intelectual, competencias por documento, protección de datos, gestión documental.
6. Verificación en la documentación oficial de los límites de los planes gratuitos y consulta de solo lectura a Render y Supabase.
7. Inventario de seguridad del repositorio, la carpeta compartida y el equipo del desarrollador (sin borrar nada).
8. Manuales, capacitación, protocolos de prueba, actas y formatos, mantenimiento, continuidad, distribución, material audiovisual.
9. Expediente `docs/ENTREGA-OFICIAL/` en 15 carpetas con este informe y los [pendientes de acción humana](PENDIENTES_ACCION_HUMANA.md).

## 4. Correcciones implementadas

| Corrección | Archivo | Prueba |
|---|---|---|
| Política de privacidad en pantalla fiel al sistema: no llama «firma digital» a la imagen escaneada, cita el Decreto 1074 de 2015, avisa del alojamiento en proveedores fuera de Colombia, incluye el compromiso de reserva y no afirma una base legal que no ha definido el responsable | `frontend/src/pages/HabeasDataPage.jsx` | `HabeasDataPage.test.jsx` (3) |
| Menos datos de ciudadanos en el navegador: al iniciar se borran las copias locales ya sincronizadas y no queda el duplicado con id local | `frontend/src/db/index.js`, `main.jsx` | `dbMinimizacion.test.js` (4) |
| Mensajes de ingreso claros con contraseña temporal vencida y con demasiados intentos | `frontend/src/pages/LoginPage.jsx` | Suite completa |
| El edil ya no ve en el Resumen accesos y botones que la API solo permite al administrador | `frontend/src/pages/DashboardPage.jsx` | `DashboardRoles.test.jsx` (2) |
| Ayuda y portal: un documento equivocado se **anula**, no se elimina | `HelpPage.jsx`, `portal/content/ayuda/preguntas-frecuentes.md` | Portal 15/15 |
| Traspaso de cuentas: Render (plan gratuito) no admite miembros ni traslado de servicios y la organización de Supabase tiene proyectos ajenos; se corrigieron esos pasos | `docs/12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md` | Documentación oficial citada |

No se corrigió, con justificación: los 5 avisos moderados de `npm audit` en `sequelize-cli` (sin versión corregida compatible; solo corre al desplegar); los cambios estéticos de la PR 42 (no necesarios); el sembrado de tipos sin respaldo normativo para instalaciones nuevas (PJ-13: depende del concepto jurídico).

## 5. Pruebas realizadas y evidencias

| Prueba | Resultado |
|---|---|
| Backend: lint, migraciones, 59 archivos de pruebas | 618/618 |
| Frontend: lint, 23 archivos de pruebas, compilación | 167/167 |
| Portal | 15/15 |
| Lanzador de Windows (en Linux) | 21/21 |
| Flujo completo en Chromium contra el frontend compilado y el backend con PostgreSQL y LibreOffice | 10/10 |
| Huella del instalador publicado | Coincide (`664fa96f…c782c`) |
| GitHub Actions (CI, respaldo diario, monitor, portal) | Últimas 15 ejecuciones en verde |

Evidencias: [evidencias-2026-11-30](06-Pruebas-y-Evidencias/evidencias-2026-11-30/) · capturas: [capturas-2026-11-30](06-Pruebas-y-Evidencias/capturas-2026-11-30/).

**No se ejecutó** (y se dice así en cada documento): Windows real, impresión, ingreso con Google real, copia a Drive en producción, sesión real en producción, lectores de pantalla, prueba con usuarios.

## 6. Documentos generados

Índice completo en el [README del expediente](README.md). Por carpeta:

| Carpeta | Contenido principal |
|---|---|
| [00-Informe-Ejecutivo](00-Informe-Ejecutivo/) | Informe ejecutivo para la JAL y el Distrito |
| [01-Auditoria-Tecnica](01-Auditoria-Tecnica/) | Estado funcional y técnico; inventario de seguridad y limpieza |
| [02-Juridico-y-Legal](02-Juridico-y-Legal/) | Informe de propiedad intelectual y matriz de escenarios; propuesta de licencia y de autorización; matriz de competencias por documento; dos consultas formales a Jurídica |
| [03-Proteccion-de-Datos](03-Proteccion-de-Datos/) | Política, aviso, autorización, inventario de datos, matriz de riesgos, consultas y reclamos, incidentes, conservación y eliminación, responsabilidades, lista de cumplimiento, análisis RNBD y transmisiones |
| [04-Gestion-Documental](04-Gestion-Documental/) | Análisis archivístico, consulta al Archivo del Distrito, propuesta técnica de adaptación |
| [05-Infraestructura](05-Infraestructura/) | Inventario de infraestructura, procedimiento de transferencia, manual para administrar sin el desarrollador |
| [06-Pruebas-y-Evidencias](06-Pruebas-y-Evidencias/) | Evidencias, capturas, protocolo presencial de Windows, pruebas de aceptación, formato de resultados |
| [07-Manuales](07-Manuales/) | Usuario, administrador, técnico, guía rápida, instalación, recuperación, preguntas frecuentes, solución de errores |
| [08-Capacitacion](08-Capacitacion/) | Plan, lista de asistencia, evaluación |
| [09-Material-Audiovisual](09-Material-Audiovisual/) | Inventario de videos, guiones de voz, subtítulos SRT y VTT |
| [10-Distribucion](10-Distribucion/) | Plan de distribución actualizado y procedimiento de réplica en 12 pasos |
| [11-Limitaciones-y-Costos](11-Limitaciones-y-Costos/) | Auditoría de costo cero (escenarios A, B y C) y documento de limitaciones |
| [12-Actas-y-Formatos](12-Actas-y-Formatos/) | Actas de entrega, transferencia tecnológica, capacitación y aceptación; formato de aceptación funcional; validación de datos institucionales |
| [13-Mantenimiento](13-Mantenimiento/) | Plan de mantenimiento y plan de continuidad operativa |
| [14-Cierre-del-Proyecto](14-Cierre-del-Proyecto/) | Delimitación de responsabilidades y relación de entregables |

Todos los documentos sujetos a aprobación están marcados como **BORRADOR** y los formatos de firma tienen los campos en blanco.

## 7. Pendientes técnicos

| # | Pendiente | Prioridad |
|---|---|---|
| T-01 | Procedimiento y herramienta para recuperar al único administrador; códigos de respaldo de la verificación en dos pasos | Alta |
| T-02 | Sembrado de tipos para instalaciones nuevas: dejar activos solo los que tengan respaldo normativo (después de H-32) | Alta antes de replicar |
| T-03 | Propuestas de datos PT-02 a PT-12 (aviso en el formulario, campos de autorización, borrado del navegador al vencer la sesión, auditoría sin cédula en claro, plazos parametrizables, entre otras) | Media |
| T-04 | Adaptaciones archivísticas PTA-01 a PTA-15 según lo que responda el Archivo | Media |
| T-05 | Las plantillas tienen la dirección, el teléfono y el correo escritos a mano en vez de las variables `{jal_*}`; el logo de Configuración JAL no se usa; el generador sin conexión tiene un encabezado fijo | Media antes de replicar |
| T-06 | Capturas de la página Ayuda (`frontend/public/ayuda/*.webp`) muestran la interfaz anterior | Baja |
| T-07 | Videos tutoriales con la interfaz actual y voz | Baja |
| T-08 | 5 avisos moderados de `npm audit` en `sequelize-cli`: revisar cada mes | Baja |

## 8. Pendientes jurídicos

Detalle: [02-Juridico-y-Legal, sección 5](02-Juridico-y-Legal/README.md) (PJ-01 a PJ-16) y [03-Proteccion-de-Datos](03-Proteccion-de-Datos/README.md) (P-01 a P-13). Los principales: titularidad y licencia (PJ-01, PJ-04), licencia de uso para la JAL (PJ-05), competencia para el Certificado de Residencia (PJ-06), citas inexactas en las plantillas (PJ-07), uso del escudo (PJ-11), responsable del tratamiento y base legal (P-01, P-02).

## 9. Pendientes institucionales

Designaciones, correo titular, traspaso de cuentas y rotación de secretos, validación de datos institucionales, prueba de aceptación, impresión, capacitación, RPO/RTO y firma de actas. Lista completa: [PENDIENTES_ACCION_HUMANA.md, sección B](PENDIENTES_ACCION_HUMANA.md#b-lo-que-debe-hacer-la-jal-comuna-12).

## 10. Actividades que requieren intervención del desarrollador

[PENDIENTES_ACCION_HUMANA.md, sección A](PENDIENTES_ACCION_HUMANA.md#a-lo-que-debe-hacer-santiago-desarrollador): fusionar la PR del cierre y decidir las otras PR (H-01), etiquetar `v2.1.0` (H-02), **revisar que ninguna cuenta tenga tarjeta o plan de pago** (H-03), llevar las consultas (H-04), conseguir los contratos (H-05), retirar el instalador viejo del Escritorio (H-06), plan de salida con constancia de borrado (H-07) y revisar los proyectos viejos de Supabase (H-08).

## 11. Actividades que requieren intervención de terceros

[Sección C](PENDIENTES_ACCION_HUMANA.md#c-lo-que-deben-decidir-terceros): Jurídica de la I.U. Pascual Bravo y del Distrito, responsable del tratamiento, Archivo del Distrito y Secretaría de Comunicaciones.

## 12. Limitaciones del funcionamiento gratuito

Detalle y fuentes: [Auditoría de costo cero](11-Limitaciones-y-Costos/AUDITORIA_COSTO_CERO.md) y [Documento de limitaciones](11-Limitaciones-y-Costos/DOCUMENTO_DE_LIMITACIONES.md).

- Render gratis: el servidor se duerme a los 15 minutos sin uso y tarda cerca de un minuto en despertar; 750 horas al mes compartidas con todo el espacio de trabajo; Render advierte que el plan gratuito no es para producción.
- Supabase gratis: 500 MB de base, 1 GB de archivos, pausa por poca actividad en 7 días, sin copias automáticas (las hace el respaldo diario de GitHub).
- Cloudflare gratis: 100 000 peticiones de funciones al día.
- GitHub (repositorio privado): minutos de Actions limitados; sin protección de la rama principal.
- Google: 15 GB de Drive compartidos con el correo.
- Los proveedores pueden cambiar sus condiciones. **No se promete gratuidad ni disponibilidad permanente.** Ningún proveedor cobra sin un método de pago registrado: por eso H-03 es obligatorio.

## 13. Riesgos residuales

| Riesgo | Nivel | Mitigación |
|---|---|---|
| Expedir certificados de residencia sin competencia | Alto | H-15 y H-32 |
| Pérdida de control de las cuentas (siguen personales) | Alto hasta el traspaso | H-11 y H-12 |
| Titularidad sin resolver impide licenciar y replicar | Alto para la réplica; bajo para el uso en la Comuna 12 | H-30 y H-31 |
| Datos reales de ciudadanos fuera del sistema (respaldos y archivos del chat) | Medio | H-07 |
| Datos en servidores de EE. UU. sin acuerdo de transmisión firmado | Medio | H-35 |
| Cambio de condiciones de un plan gratuito | Medio | Escenario C y [plan de continuidad](13-Mantenimiento/PLAN_DE_CONTINUIDAD_OPERATIVA.md) |
| Un solo administrador sin recuperación desde la pantalla | Medio | H-21 y T-01 |
| Instalador de Windows sin probar en Windows | Medio para la versión local; nulo para la nube | H-19 |
| Firma escaneada: un auxiliar puede emitir con la firma de un edil | Medio | PJ-10, G-06 |
| Dependencia de conocimiento en una sola persona | Medio | Manuales, capacitación y sesión de transferencia |

## 14. Recomendaciones futuras

Solo si hay presupuesto o necesidad, sin que sean requisito para operar (escenario C): plan de pago en Render o Supabase para quitar la suspensión por inactividad; firma de código del instalador; recuperación de contraseña por correo; flujo de aprobación; firma electrónica; TRD parametrizable; pantalla para dar de alta una JAL.

## 15. Ruta definitiva para la entrega

1. **Desarrollador:** fusionar la PR del cierre, etiquetar `v2.1.0` y revisar facturación (H-01 a H-03).
2. **JAL:** designar responsables y custodios y crear el correo titular (H-10, H-11).
3. **JAL y desarrollador:** traspaso de cuentas y rotación de secretos, con prueba de humo y restauración de ensayo (H-12).
4. **JAL:** validar datos institucionales y el código del radicado (H-13, H-14); decidir sobre el Certificado de Residencia (H-15).
5. **Radicar** las consultas a Jurídica y al Archivo (H-04) y pedir la licencia de uso (H-31).
6. **Capacitación** y **prueba de aceptación** con impresión (H-20, H-17, H-18).
7. **Firma** del acta de transferencia tecnológica, del acta de capacitación, de la aceptación funcional y del acta de entrega y recepción (H-23).
8. **Plan de salida** del desarrollador con constancia de borrado (H-07).
9. Después, según las respuestas: licencia pública, adaptaciones de datos y archivo, y réplica en otras JAL.

## 16. Criterios de aceptación y cierre

El proyecto se puede declarar **cerrado y entregado** cuando se cumplan todos estos criterios:

| # | Criterio | Cómo se comprueba | Estado al 01-12-2026 |
|---|---|---|---|
| CA-01 | Rama principal con el expediente, CI en verde y etiqueta de versión | GitHub | EN PROCESO (PR abierta) |
| CA-02 | Cuentas a nombre de la JAL, dos custodios, secretos rotados, sin tarjeta ni plan de pago | Acta de transferencia y capturas de facturación | PENDIENTE INSTITUCIONAL |
| CA-03 | Responsables designados por escrito | Acta de la JAL | PENDIENTE INSTITUCIONAL |
| CA-04 | Datos institucionales confirmados y radicado con `JALC12` | Formato de validación firmado | PENDIENTE INSTITUCIONAL |
| CA-05 | Prueba de aceptación aprobada por cada rol, con impresión de cada tipo | Formatos de resultados y acta de aceptación | REQUIERE PRUEBA PRESENCIAL |
| CA-06 | Capacitación realizada y evaluada | Lista de asistencia, evaluaciones y acta | PENDIENTE INSTITUCIONAL |
| CA-07 | Licencia de uso a favor de la JAL firmada por quien tenga la titularidad (o autorización escrita equivalente) | Documento firmado | REQUIERE VALIDACIÓN JURÍDICA |
| CA-08 | Decisión escrita sobre el Certificado de Residencia | Acta de la JAL o concepto jurídico | REQUIERE VALIDACIÓN JURÍDICA |
| CA-09 | Constancia de borrado de las copias personales del desarrollador | Constancia firmada | PENDIENTE INSTITUCIONAL |
| CA-10 | Acta de entrega y recepción firmada | Acta | PENDIENTE INSTITUCIONAL |

Criterios para **replicar en otras JAL** (además de los anteriores): licencia publicada por el titular (H-30), responsable del tratamiento y política adoptados (H-33, H-34), tipos sembrados revisados (T-02), Windows probado si se ofrece la versión local (H-19).

**Conclusión:** el aplicativo está técnicamente preparado y documentado. Hay bloqueos institucionales y jurídicos abiertos, así que **no se declara listo para la entrega formal ni para la réplica** hasta cumplir los criterios CA-02 a CA-10.
