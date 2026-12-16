# Delimitación de responsabilidades

**BORRADOR — sujeto a aprobación de la JAL Comuna 12, la supervisión del contrato y el área jurídica.** Corte: 30-11-2026.

Este documento ordena **quién hace qué** para que el Gestor JAL funcione sin depender del desarrollador. No es una renuncia ni una exoneración de responsabilidad: ninguna responsabilidad legal cambia de dueño por este texto. Lo que dice «propuesto» solo queda asignado cuando lo apruebe por escrito quien tenga la competencia (acta, resolución o contrato). Consolida y reemplaza, como fuente vigente, a [10_RESPONSABILIDADES.md](../../17_PAQUETE_DE_ENTREGA/10_RESPONSABILIDADES.md) del 26-11-2026.

## 1. Tres cosas distintas que no se deben confundir

| Asunto | Qué es | Cómo se formaliza | Estado |
|---|---|---|---|
| **Entrega del aplicativo** | Poner en manos de la JAL el sistema funcionando, el código, los manuales y la capacitación | [Acta de entrega y recepción](../12-Actas-y-Formatos/ACTA_DE_ENTREGA_Y_RECEPCION.md) | PENDIENTE INSTITUCIONAL |
| **Transferencia de infraestructura** | Pasar las cuentas (GitHub, Supabase, Render, Cloudflare, Google) a nombre de la JAL y rotar los secretos | [Acta de transferencia tecnológica](../12-Actas-y-Formatos/ACTA_DE_TRANSFERENCIA_TECNOLOGICA.md) y [procedimiento](../05-Infraestructura/PROCEDIMIENTO_DE_TRANSFERENCIA.md) | Decidida por el responsable; PENDIENTE INSTITUCIONAL su ejecución |
| **Titularidad de los derechos patrimoniales de autor** | Quién puede explotar, licenciar o ceder el software | Concepto jurídico y, según el resultado, cesión, autorización o licencia escrita ([consulta](../02-Juridico-y-Legal/CONSULTA_JURIDICA_TITULARIDAD_Y_LICENCIA.md)) | REQUIERE VALIDACIÓN JURÍDICA |

Entregar el aplicativo o transferir las cuentas **no** transfiere los derechos patrimoniales. Y la titularidad, cualquiera que sea, no impide que la JAL use el sistema que recibió mientras se resuelve.

## 2. Matriz por actor

Columna «Base»: **Asignado** = existe un documento que lo asigna (se cita) · **Propuesto** = recomendación pendiente de aprobación · **Por definir** = lo decide la entidad competente.

| Actor | Responsabilidades | Base |
|---|---|---|
| **Desarrollador** (Santiago Andrés Echeverri Montoya) | Entregar código, documentación, evidencias y accesos en el estado descrito en el [informe final](../INFORME_FINAL_DE_CIERRE.md). Hacer la sesión de transferencia técnica. Acompañar el traspaso de cuentas y la rotación de secretos. Borrar las copias de datos de la JAL que conserve y firmar la constancia. Responder las consultas jurídicas sobre la autoría | Obligaciones del contrato PS 2779 en lo que apliquen (ver [matriz contractual](../../01_GESTION/MATRIZ_CONTRACTUAL.md)); lo demás, Propuesto. El soporte después del contrato solo existe si se acuerda por escrito, con fecha de fin |
| **Administrador institucional** (persona de la JAL) | Crear, editar y desactivar usuarios; asignar claves temporales; cuidar los datos institucionales y las plantillas; anular radicados cuando proceda; revisar cada mes el panel de copias; ser primer nivel de ayuda | Propuesto ([manual de administrador](../07-Manuales/MANUAL_DE_ADMINISTRADOR.md)). Persona por designar |
| **Responsable técnico** (de la JAL o contratado) | Administrar las cuentas de los proveedores; revisar consumos; respaldos y ensayo de restauración trimestral; rotar secretos; actualizar dependencias; atender caídas | Propuesto ([manual sin desarrollador](../05-Infraestructura/MANUAL_ADMINISTRACION_SIN_DESARROLLADOR.md), [plan de mantenimiento](../13-Mantenimiento/PLAN_DE_MANTENIMIENTO.md)). Persona por designar |
| **JAL Comuna 12** (corporación) | Recibir el aplicativo; designar administrador, responsable técnico y dos custodios de claves; ser titular de las cuentas; validar los datos institucionales y el contenido de las plantillas; aprobar la capacitación y la aceptación funcional | Decisión del responsable sobre las cuentas (30-11-2026); lo demás, Propuesto |
| **Distrito de Medellín** (Secretaría de Participación Ciudadana / Subsecretaría a cargo de las JAL, por confirmar) | Definir si el Gestor es una herramienta institucional; dar lineamientos de seguridad, archivo y publicación; decidir la réplica en otras JAL | Por definir |
| **Área jurídica** (I.U. Pascual Bravo y/o Distrito, según competencia) | Conceptuar sobre titularidad y licencia, competencia para expedir cada documento, base legal del tratamiento de datos y textos de la política | Por definir. [Consultas preparadas](../02-Juridico-y-Legal/) |
| **Responsable del tratamiento de datos** | Aprobar y publicar la política; atender consultas y reclamos; decidir sobre el registro de bases; firmar acuerdos de transmisión con los proveedores; reportar incidentes | Por definir. [Escenarios](../03-Proteccion-de-Datos/RESPONSABILIDADES_INSTITUCIONALES_DATOS.md) |
| **Archivo del Distrito** | Indicar series, subseries y tiempos de retención (TRD) de cada tipo documental; aprobar la numeración y la eliminación; definir la transferencia documental | Por definir. [Consulta preparada](../04-Gestion-Documental/CONSULTA_ARCHIVO_DISTRITO.md) |
| **Usuarios finales** (ediles y auxiliares) | Usar su propia cuenta y no compartir la clave; revisar cada documento antes de emitirlo; usar los datos de los ciudadanos solo para el trámite; cerrar sesión en equipos compartidos; reportar errores | Aceptación de la política al primer ingreso (en el sistema) |
| **Proveedores tecnológicos** (Supabase, Render, Cloudflare, GitHub, Google) | Prestar el servicio según sus términos del plan gratuito, que pueden cambiar sin aviso | Términos de cada proveedor. Ver [limitaciones](../11-Limitaciones-y-Costos/DOCUMENTO_DE_LIMITACIONES.md) |

## 3. Qué está en cada estado

| Categoría | Contenido |
|---|---|
| **Desarrollado** | Aplicativo web (creación de documentos con radicado, Word y PDF, búsqueda, revisión, reportes, auditoría, usuarios y roles, configuración institucional, copias, traslado), portal de ayuda, instalador local para Windows, respaldo diario automático, monitor, scripts de configuración y réplica |
| **Entregado** | Hoy: código en el repositorio privado del desarrollador, aplicativo en producción para la Comuna 12, documentación en `docs/`. La entrega formal ocurre al firmar el acta |
| **Probado** | Ver [estado funcional](../01-Auditoria-Tecnica/ESTADO_FUNCIONAL_Y_TECNICO.md): pruebas automáticas y flujo completo en navegador el 30-11-2026. **No probado:** Windows real, impresión, uso por las personas de la JAL |
| **Pendiente de aprobación** | Titularidad y licencia; competencia para expedir documentos; política y aviso de datos de cada JAL (cada JAL es responsable de sus datos desde el 16-12-2026); TRD; datos institucionales; actas |
| **Pendiente de ejecución institucional** | Traspaso de cuentas y rotación de secretos; designación de personas; prueba de aceptación; prueba presencial en Windows; capacitación; limpieza autorizada de archivos con datos reales |
| **Limitaciones de terceros** | Planes gratuitos con suspensión por inactividad, cuotas y condiciones que el proveedor puede cambiar; aviso de Windows por falta de firma de código |
| **Mejoras futuras** (no requeridas para operar) | Flujo de aprobación, recuperación de clave por correo, TRD parametrizable, firma electrónica, pantalla para dar de alta JAL, firma de código. Ver escenario C en [costos](../11-Limitaciones-y-Costos/AUDITORIA_COSTO_CERO.md) |
