# Responsabilidades y condiciones de entrega

**Corte:** 26-11-2026 · **Estado:** propuesta para incluir en el acta de entrega (formato F-02 del plan maestro, [`docs/15_DISTRIBUCION/formatos/ACTA_DE_ENTREGA.md`](../15_DISTRIBUCION/formatos/ACTA_DE_ENTREGA.md)). No obliga a nadie hasta que se firme.

**Principio:** el Gestor JAL se entrega para que terceros puedan comprenderlo, administrarlo y mantenerlo **sin depender del desarrollador original**. El autor no asume un compromiso indefinido de soporte personal.

## 1. Quién responde por qué

| Actor | Responde por | No responde por |
|---|---|---|
| **Desarrollador original** (Santiago Andrés Echeverri Montoya) | Entregar el código, la documentación y los accesos en el estado descrito en este paquete; una sesión de transferencia técnica (≈ 3 h) y el acompañamiento que se acuerde **por escrito y con fecha de fin**; conservar su autoría | Soporte permanente; operación diaria; cambios futuros; incidentes posteriores al fin del acompañamiento; decisiones de la institución sobre los datos |
| **Institución receptora** (JAL o entidad operadora) | Designar administrador funcional, suplente y responsable técnico; asignar horas de mantenimiento; definir el responsable del tratamiento de datos; aprobar plantillas y su contenido jurídico; mantener cuentas institucionales sin tarjeta | Garantizar la disponibilidad de los proveedores gratuitos |
| **Administrador del aplicativo** (en cada JAL) | Crear, editar y desactivar usuarios; plantillas y tipos de documento; datos de la JAL; anulaciones; revisar el panel de copias cada mes; exportación mensual | Infraestructura y código |
| **Usuarios** (ediles y auxiliares) | Usar su propia cuenta; no compartir contraseñas; revisar cada documento antes de emitirlo; tratar los datos de los ciudadanos solo para el fin del trámite | Configuración |
| **Responsable de infraestructura** (técnico) | Cuentas de los proveedores; revisión mensual de consumos; respaldos y ensayo de restauración trimestral; actualizaciones de seguridad (Dependabot); rotación de secretos; incidentes de segundo nivel | Contenido de los documentos |
| **Futuros desarrolladores** | Cambios por PR con revisión y CI en verde; documentar en el changelog; no subir secretos ni datos reales; conservar los avisos de autoría y la licencia | Lo hecho antes de su intervención |
| **Colaboradores externos** (si el código se abre) | Respetar la licencia, el `CONTRIBUTING.md` y el reporte privado de vulnerabilidades | Soporte a instalaciones de terceros |

## 2. Alcance de la entrega

| Tema | Qué incluye | Qué no incluye |
|---|---|---|
| Software | Código fuente en el estado de la versión etiquetada; aplicativo funcionando en la Comuna 12 | Garantía de ausencia de errores; adaptaciones a otras JAL |
| Capacitación | Material existente (portal, tutoriales, manuales) y las sesiones que se acuerden | Capacitación continua de personal nuevo (la asume la institución con el material entregado) |
| Soporte | Acompañamiento acordado por escrito, con fecha de inicio y fin | Mesa de ayuda; soporte fuera de ese periodo |
| Mantenimiento | Guía de mantenimiento, runbook de incidentes, lista mensual | Ejecución del mantenimiento después de la entrega |
| Actualizaciones | El procedimiento para publicar versiones | Nuevas funciones |
| Administración de usuarios | Pantallas y manual | Crear o retirar usuarios después de la entrega |
| Protección de datos | Controles técnicos (acceso por roles, cifrado, auditoría, minimización en registros) y borradores de política | La calidad de responsable o encargado del tratamiento: la define la institución |
| Copias de seguridad | Respaldo cifrado automático configurado y probado; copia de documentos en Drive | Verificación mensual y custodia de la frase de cifrado después de la entrega |
| Recuperación | Procedimiento probado (`deploy/backup/restaurar.sh`) | Ejecutarlo ante un incidente posterior |
| Modificaciones futuras | Libertad para hacerlas según la licencia que se publique | Responsabilidad del autor sobre versiones modificadas por otros |
| Continuidad | Transferencia de cuentas y secretos regenerados | Operar el servicio después de la transferencia |

## 3. Niveles de soporte después de la entrega

| Nivel | Quién | Qué atiende | Material |
|---|---|---|---|
| 1 | Administrador funcional de la JAL | Contraseñas, usuarios, plantillas, dudas de uso | Portal, manual de usuario, guía de administración |
| 2 | Responsable técnico de la instalación | Caídas, despliegues, respaldos, restauración, consumos | `MAINTENANCE_GUIDE.md`, `RUNBOOK_INCIDENTES.md`, `RESPALDO_Y_RESTAURACION.md` |
| 3 | Comunidad de mantenimiento (incidencias del repositorio) o contratista de la entidad | Errores de código y mejoras | Documentación técnica, este paquete |

El autor puede participar voluntariamente como colaborador, por PR y sin acceso a datos, si así lo decide.

## 4. Condiciones para firmar el acta

1. Versión etiquetada y probada (CI en verde).
2. Licencia publicada por el titular, o autorización escrita de uso para la institución receptora.
3. Responsable del tratamiento de datos designado.
4. Cuentas de servicio a nombre de la institución, con dos administradores y sin tarjeta; secretos regenerados.
5. Responsable técnico capacitado que haya hecho solo un despliegue y una restauración de prueba.
6. Fecha de fin del acompañamiento del autor escrita en el acta.

Detalle de cada punto: [lista de verificación de entrega](12_LISTA_DE_VERIFICACION_DE_ENTREGA.md).
