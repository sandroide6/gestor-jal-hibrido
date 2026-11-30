# Manual del administrador del Gestor JAL

**Para:** la persona con rol **Administrador** en la JAL (administrador funcional) y su suplente.
**Versión del aplicativo:** 2.1.0 · **Fecha:** 30-11-2026 · **Estado:** COMPLETADO (revisado contra el código actual).

Este manual consolida y reemplaza, para la entrega oficial, a la [Guía de administración](../../04_PRODUCTO/GUIA_DE_ADMINISTRACION.md) y al [Manual de administración de distribución](../../15_DISTRIBUCION/manuales/MANUAL_DE_ADMINISTRACION.md). Lo que hace el administrador como **usuario** (crear documentos, firma, contraseña) está en el [Manual de usuario](MANUAL_DE_USUARIO.md).

Las tareas técnicas fuera del aplicativo (servidores, cuentas de la nube, restaurar la base) **no** son del administrador. Son del responsable técnico: ver el [Manual técnico](MANUAL_TECNICO.md).

---

## 1. Antes de empezar a usarlo con el público

| # | Tarea | Dónde | Estado al 30-11-2026 |
|---|---|---|---|
| 1 | Cambiar la contraseña inicial | Su nombre › **Cambiar contraseña** | REQUIERE PRUEBA PRESENCIAL (confirmar en la JAL) |
| 2 | Activar la verificación en dos pasos | **Mi perfil y firma** | REQUIERE PRUEBA PRESENCIAL |
| 3 | Revisar nombre, código de dependencia y datos de contacto | **Configuración JAL** | PENDIENTE INSTITUCIONAL (ver [formato de validación de datos](../12-Actas-y-Formatos/FORMATO_VALIDACION_DATOS_INSTITUCIONALES.md)) |
| 4 | Revisar las plantillas de cada tipo | **Tipos de documento** | PENDIENTE INSTITUCIONAL (P-13, P-16) |
| 5 | Crear los usuarios reales; desactivar los de prueba | **Usuarios** | COMPLETADO (24-11-2026); faltan 3 ediles (P-01) |
| 6 | Confirmar que hay aviso de privacidad para ciudadanos | Fuera del sistema | REQUIERE VALIDACIÓN JURÍDICA |

---

## 2. El menú del administrador

En el computador el menú está a la izquierda. En el celular, toque **Menú** (abajo a la derecha).

| Grupo | Opción | Para qué |
|---|---|---|
| Trabajo diario | Inicio, Crear documento, Buscar documentos, Reportes, Ayuda | Igual que los demás usuarios |
| Administración | **Resumen** | Cifras, documentos recientes, accesos y copias |
| | **Usuarios** | Crear, editar, desactivar y eliminar cuentas |
| | **Tipos de documento** | Formularios y plantillas Word |
| | **Auditoría** | Quién hizo qué y cuándo |
| | **Configuración JAL** | Nombre, código del radicado, contacto, módulos |
| | **Copias de seguridad** | Google Drive y copias de los documentos |
| | **Trasladar la JAL** | Pasar todo a otro Gestor |

![Resumen](../06-Pruebas-y-Evidencias/capturas-2026-11-30/06-administracion.webp)

---

## 3. Usuarios

![Pantalla Usuarios](../06-Pruebas-y-Evidencias/capturas-2026-11-30/07-usuarios.webp)

### Crear una persona

1. Entre a **Usuarios**.
2. Toque **Nuevo usuario**.
3. Escriba **Nombre completo**.
4. Escriba **Correo electrónico** (el real de la persona).
5. Escriba una **Contraseña temporal** (mínimo 10 caracteres).
6. Elija el **Rol**: Auxiliar, Edil o Administrador.
7. Escriba el **Cargo** (sale bajo la firma). Es opcional.
8. Toque **Crear usuario**.
9. Entregue el correo y la contraseña **en persona** o por un canal privado.

La contraseña temporal sirve **72 horas**. Al entrar, la persona debe cambiarla.

### Cuando alguien olvida su contraseña

El Gestor **no** envía correos para recuperar la contraseña. Usted la recupera así:

1. Entre a **Usuarios**.
2. Toque **Editar** junto a la persona.
3. Escriba una nueva en **Nueva contraseña temporal (opcional)**.
4. Toque **Guardar cambios**.
5. Entréguela en persona. Al entrar, la persona la cambia.

Si el olvido es suyo (el administrador), otro administrador hace lo mismo. Si no hay otro administrador activo, el responsable técnico debe intervenir: ver [Manual de recuperación](MANUAL_DE_RECUPERACION.md#3-olvidé-mi-contraseña). Por eso se recomienda **tener siempre dos administradores**.

### Cuando alguien deja la JAL

1. Toque **Desactivar** junto a la persona.
2. Confirme.

Sus documentos se conservan. Sus sesiones se cierran. Para volver a habilitarla: **Activar**.

**Eliminar** borra la cuenta para siempre. Solo funciona si la persona no tiene documentos. Úselo solo con una razón escrita.

### Reglas

- Una cuenta por persona. Nunca compartidas.
- El sistema no deja la JAL sin al menos **un** administrador activo. Se recomienda tener **dos** (titular y suplente).
- No puede desactivarse ni eliminarse a sí mismo.
- El correo no se puede repetir.
- **Ingreso con Google:** la persona solo entra con Google si su correo en **Usuarios** es exactamente su correo de Google. Para impedirle entrar con Google, desactívela.

---

## 4. Tipos de documento y plantillas

![Tipos de documento](../06-Pruebas-y-Evidencias/capturas-2026-11-30/08-tipos-de-documento.webp)

### Revisar o cambiar una plantilla

1. Prepare el Word. Donde va un dato, escriba la variable entre llaves: `{nombre}`, `{fecha}`.
2. Para la firma use `{firma_img}`. Para el radicado, `{numero_radicado}`.
3. Entre a **Tipos de documento**.
4. Abra el tipo o toque **Nuevo tipo**.
5. Escriba **Nombre del tipo** y elija **Tipo de trámite** (entrada, salida o interno; define ENT, SAL o INT en el radicado).
6. En **Campos del formulario**, cree un campo por cada variable que no sea automática.
7. Suba la **Plantilla .docx (opcional)**.
8. Toque **Guardar**. Si sale «El tipo quedó guardado, pero revisa la plantilla», corrija las variables.
9. Cree un documento de prueba con **datos ficticios** y revise el PDF.

> Cada documento de prueba **consume un radicado real** en producción. Hágalo en un entorno de prueba, o anule el documento de prueba con el motivo «prueba».

Variables automáticas (no se crean como campos): `{numero_radicado}`, `{fecha_expedicion}`, `{nombre_encargado}`, `{cargo}`, `{firma_img}`, `{jal_name}`, `{jal_nombre_corto}`, `{jal_ciudad}`, `{jal_direccion}`, `{jal_telefono}`, `{jal_correo}`, `{jal_sitio_web}`. Lista completa: [Configuración institucional §4](../../14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md#4-plantillas-documentales).

### Tipos activos en producción

Certificado de Residencia, Carta Labor Social (renombrada «Certificado Labor Social» en el archivo de configuración: confirmar el nombre visible), Citación a Sesión y Comunicado Oficial. Certificado de Liderazgo y Constancia de Residencia están **inactivos**. La captura de arriba es de la base de prueba, que trae 6 tipos sembrados (incluye Certificado de Servicio Social y Certificado de Liderazgo).

### Retirar un tipo

Toque **Desactivar**. Los documentos ya emitidos se conservan.

---

## 5. Anular un documento con error

Un documento con radicado **no se borra**: se anula. El número no se vuelve a usar.

1. Entre a **Buscar documentos**.
2. Busque el documento.
3. Toque **Anular** (ícono de papelera).
4. Escriba el **Motivo de la anulación** (mínimo 10 caracteres).
5. Toque **Sí, anular**.

Queda registrado con su nombre, la fecha y la hora. Aparece como «Anulado» en el libro de radicación.

[captura pendiente: ventana «¿Anular este documento?»]

---

## 6. Configuración de la JAL

![Configuración de la JAL](../06-Pruebas-y-Evidencias/capturas-2026-11-30/10-configuracion-jal.webp)

1. Entre a **Configuración JAL**.
2. En **Datos generales**: **Nombre de la JAL**, **Código de dependencia** y **Dirección (URL) del logo institucional**.
3. En **Datos de contacto**: nombre corto, ciudad, dirección, teléfono, correo y sitio web. Salen en las plantillas que usan `{jal_*}`.
4. En **Módulos activos**: apague lo que la JAL no use.
5. Toque **Guardar configuración**.

Cambiar el código de dependencia solo afecta los radicados **futuros**. No reinicia el consecutivo.

> Hoy las plantillas oficiales traen la dirección, el teléfono, el correo y el sitio web **escritos dentro del Word**, no como variables (salvo `{jal_correo}` en la citación). Si cambia un dato de contacto, hay que cambiar también los Word. Ver el [formato de validación de datos institucionales](../12-Actas-y-Formatos/FORMATO_VALIDACION_DATOS_INSTITUCIONALES.md).

---

## 7. Auditoría

![Auditoría](../06-Pruebas-y-Evidencias/capturas-2026-11-30/09-auditoria.webp)

1. Entre a **Auditoría**.
2. Filtre por usuario, acción y fecha.

Se registran, entre otras: inicios y cierres de sesión (también con Google), cambios de contraseña, aceptación de la política, documentos creados, revisados y anulados, cambios en usuarios, tipos y configuración, descargas de reportes, del libro y de copias.

Revísela **cada mes** y ante cualquier sospecha.

---

## 8. Copias y exportación

| Qué | Dónde | Qué trae | Cuidado |
|---|---|---|---|
| **Descargar copia de seguridad** | **Resumen › Copias y exportación** | ZIP con usuarios (sin contraseñas), plantillas, tipos y documentos | Tiene datos personales **sin cifrar**. Guárdelo en un medio seguro de la JAL. No sirve para restaurar el Gestor |
| **Exportar datos (ZIP)** | **Resumen › Copias y exportación** | Listado en Excel y PDF de cada documento | Igual |
| **Conectar con Google Drive** | **Copias de seguridad** | Cada documento nuevo se guarda también en el Drive de la JAL | Conecte con la cuenta de la JAL, no con una personal |
| **Hacer una copia ahora** | **Copias de seguridad** (solo si Drive está conectado) | ZIP completo en Drive | — |
| **Copias de los documentos** | **Copias de seguridad** | Estado de cada copia (Drive, depósito temporal, equipo de la JAL) | Si algo está «en atención», reconecte Drive o avise al técnico |

![Copias de seguridad](../06-Pruebas-y-Evidencias/capturas-2026-11-30/11-copias-de-seguridad.webp)

La **copia diaria cifrada de la base** la hace el sistema solo (GitHub). No la maneja el administrador.

> Restaurar el Gestor desde un ZIP del panel **no es posible**. Para eso está el [Manual de recuperación](MANUAL_DE_RECUPERACION.md).

---

## 9. Trasladar la JAL

Sirve para pasar todo el Gestor a otro lugar: de la nube a un computador, o al revés. Hágalo **solo** con el responsable técnico y siguiendo el [procedimiento de traslado](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md).

Resumen:

1. En el Gestor viejo: **Trasladar la JAL** › escriba una clave › escriba **CERRAR** › **Cerrar la emisión y descargar el paquete**. Desde ese momento el Gestor viejo queda en solo lectura.
2. En el Gestor nuevo: **Trasladar la JAL** › **Traer la JAL a este Gestor** › elija el paquete › escriba la clave › **1. Revisar el paquete (no cambia nada)**.
3. Si sale «El paquete está completo y se puede cargar», escriba **CARGAR** › **2. Cargar en este Gestor**.

La verificación en dos pasos **no se traslada**: cada persona la activa de nuevo.

![Trasladar la JAL](../06-Pruebas-y-Evidencias/capturas-2026-11-30/12-trasladar-la-jal.webp)

---

## 10. Primera respuesta a los usuarios

| Le dicen | Usted hace |
|---|---|
| «Olvidé la contraseña» | Sección 3 |
| «No me deja crear, falta la firma» | Que la persona suba su firma. Si es a nombre de un edil, el edil |
| «El documento salió mal» | Anúlelo (sección 5) y que cree uno nuevo |
| «La base de datos no responde» o «El servidor se está despertando» por más de 2 minutos | Avise al responsable técnico ([Manual de recuperación](MANUAL_DE_RECUPERACION.md)) |
| Cualquier otro mensaje | [Guía de solución de errores](GUIA_DE_SOLUCION_DE_ERRORES.md) |

---

## 11. Revisión periódica

La tabla completa (diaria, semanal, mensual, anual), con responsables, está en el [Plan de mantenimiento](../13-Mantenimiento/PLAN_DE_MANTENIMIENTO.md). Lo mínimo del administrador:

| Cada | Tarea |
|---|---|
| Semana | Revisar con los ediles los documentos pendientes de revisión |
| Mes | Revisar la auditoría y los usuarios activos; descargar la copia y guardarla de forma segura |
| Al salir una persona | Desactivarla el mismo día |
| Año (cierre) | Descargar y archivar el libro de radicación |
| Semestre | Revisar plantillas y textos legales con la JAL |
