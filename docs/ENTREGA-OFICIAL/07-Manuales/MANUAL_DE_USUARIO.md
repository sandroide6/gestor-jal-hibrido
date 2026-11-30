# Manual de usuario del Gestor JAL

**Para:** ediles, auxiliares y administrador de la JAL Comuna 12 La América.
**Versión del aplicativo:** 2.1.0 · **Fecha de este manual:** 30-11-2026 · **Estado:** COMPLETADO (revisado contra el código actual).

Este manual reemplaza, para la entrega oficial, al [Manual de usuario de distribución](../../15_DISTRIBUCION/manuales/MANUAL_DE_USUARIO.md) y a las secciones de uso diario del [Manual funcional](../../04_PRODUCTO/MANUAL_FUNCIONAL.md). Ver el [README](README.md).

Todos los ejemplos usan datos inventados. Nunca practique con datos de personas reales.

> **Sobre las imágenes.** Las que están en `06-Pruebas-y-Evidencias/capturas-2026-11-30/` son capturas reales de la versión de cierre (30-11-2026) con datos ficticios. Donde no había captura de ese día se usa una del portal (29-10-2026 a 05-11-2026), que puede verse un poco distinta; los nombres de los botones de este manual son los de hoy. La base de prueba de las capturas trae 6 tipos de documento; en producción hay menos (ver sección 5).

---

## 1. Qué es

El Gestor JAL es una página web. Sirve para **hacer los documentos oficiales de la JAL**: certificados, citaciones y comunicados.

Cada documento sale con:

- un **número de radicado** (por ejemplo `2026-JALC12-SAL-000001`);
- la **firma** de quien lo emite;
- un archivo **PDF** para imprimir y un archivo **Word** para editar.

Todo queda guardado. Se puede buscar después.

## 2. Quién hace qué

| Tarea | Auxiliar | Edil | Administrador |
|---|---|---|---|
| Crear documentos | Sí | Sí | Sí |
| Crear documentos a nombre de un edil | Sí | No | No |
| Ver sus propios documentos («Mis documentos recientes») | Sí | Sí | Sí |
| Buscar todos los documentos de la JAL | No | Sí | Sí |
| Marcar un documento como revisado | No | Sí | Sí |
| Reportes y libro de radicación | No | Sí | Sí |
| Ver la auditoría | No | Sí | Sí |
| Anular un documento | No | No | Sí |
| Usuarios, tipos de documento, configuración, copias, traslado | No | No | Sí |

El administrador tiene su propio manual: [MANUAL_DE_ADMINISTRADOR.md](MANUAL_DE_ADMINISTRADOR.md).

---

## 3. Entrar por primera vez

Necesita: el correo y la contraseña temporal que le dio el administrador.

1. Abra la dirección del Gestor que le dio el administrador.
2. Escriba su correo en **Correo electrónico**.
3. Escriba la contraseña temporal en **Contraseña**.
4. Marque **Recordarme en este equipo** solo si el computador es suyo.
5. Toque **Iniciar sesión**.
6. Lea la política de privacidad.
7. Toque **He leído y acepto la política de privacidad**.
8. Aparece la ventana **Elige tu propia contraseña**.
9. Escriba la contraseña temporal en **Contraseña actual**.
10. Escriba una contraseña nueva en **Nueva contraseña** (mínimo 10 caracteres).
11. Escríbala otra vez en **Escríbela otra vez**.
12. Toque **Cambiar contraseña**.

![Pantalla para iniciar sesión](../06-Pruebas-y-Evidencias/capturas-2026-11-30/01-ingreso.webp)

![Política de privacidad](../../../portal/static/img/capturas/privacidad.webp)

![Ventana para elegir su propia contraseña](../../../portal/static/img/capturas/cambio-clave.webp)

> **La contraseña temporal sirve 72 horas.** Si se vence, pida otra al administrador.

> **Si la página tarda en abrir**, verá el aviso «El servidor se está despertando». Espere hasta un minuto. No cierre la página.

### Entrar con Google (opcional)

Solo funciona si el correo de su cuenta en el Gestor es el mismo de su cuenta de Google.

1. En la pantalla de entrada, toque **Continuar con Google**.
2. Elija su cuenta de Google.
3. Listo. Si es la primera vez, acepte la política de privacidad.

Si dice «Este correo de Google no tiene acceso al Gestor JAL», hable con el administrador. El Gestor nunca crea cuentas solo.

[captura pendiente: botón «Continuar con Google»]

---

## 4. Registrar su firma (una sola vez)

Sin firma no puede crear documentos a su nombre.

1. Firme en una hoja blanca.
2. Tómele una foto derecha y con buena luz.
3. En el computador, toque **su nombre** (abajo a la izquierda).
4. Toque **Mi perfil y firma**.
5. Toque **Subir mi firma**.
6. Elija la foto (PNG o JPG).
7. Espere el aviso «Firma guardada correctamente».

En el celular: toque **Menú** (abajo a la derecha) y luego **Mi perfil y firma**.

![Aviso para registrar la firma](../../../portal/static/img/capturas/inicio-sin-firma.webp)

![Pantalla Mi perfil](../06-Pruebas-y-Evidencias/capturas-2026-11-30/13-mi-perfil.webp)

---

## 5. Crear un documento

1. Toque **Crear documento** (o una ficha en **Inicio**).
2. Toque el tipo de documento. Por ejemplo, **Certificado de Residencia**.
3. Si usted es auxiliar y el documento va a nombre de un edil: elíjalo en **¿A nombre de qué edil sale el documento?** Si va a su nombre, deje **Ninguno**.
4. Escriba primero el número de documento de la persona.
5. Si la persona ya vino antes, aparece «Ya atendimos a … con este número». Toque **Usar sus datos**. Revise que sigan iguales.
6. Llene los demás campos. Los que tienen * son obligatorios.
7. Toque **Revisar antes de crear**.
8. Lea el resumen con calma.
9. Si todo está bien, toque **Sí, crear el documento**. Si algo está mal, toque **Corregir datos**.
10. Aparece el **número de radicado**.
11. Toque **Descargar PDF (para imprimir)** o **Descargar Word (para editar)**.

![Elegir el tipo de documento](../06-Pruebas-y-Evidencias/capturas-2026-11-30/03-crear-documento.webp)

![Escribir los datos](../../../portal/static/img/capturas/crear-datos.webp)

![Revisar antes de crear](../../../portal/static/img/capturas/crear-revision.webp)

![Documento creado y guardado](../../../portal/static/img/capturas/crear-listo.webp)

**Importante:**

- Un documento creado **no se puede cambiar**. Si tiene un error, no lo entregue. Pida al administrador que lo **anule** y cree uno nuevo.
- Si un campo queda en rojo, léalo: dice qué falta.

### Tipos de documento activos en producción

| Documento | Para qué |
|---|---|
| Certificado de Residencia | Certificar dónde vive una persona de la comuna (la antigua «Constancia de Residencia» está desactivada) |
| Carta Labor Social | Certificar horas de labor social de un estudiante. En el archivo de configuración figura renombrada «Certificado Labor Social»: confirme el nombre que ve en pantalla |
| Citación a Sesión | Citar a un funcionario a una sesión de la JAL |
| Comunicado Oficial | Comunicados de la JAL |

El **Certificado de Liderazgo** está inactivo. En las capturas aparecen también «Certificado de Liderazgo» y «Certificado de Servicio Social» porque la base de prueba los trae; en producción no se usan. Lo que usted ve en **Crear documento** es lo vigente; lo define el administrador en **Tipos de documento**.

---

## 6. Imprimir un documento

El Gestor no tiene un botón «Imprimir». Se imprime desde el PDF.

1. Toque **Descargar PDF (para imprimir)**.
2. Abra el archivo descargado.
3. Presione **Ctrl + P** (o el ícono de impresora del visor).
4. Elija la impresora.
5. Toque **Imprimir**.
6. Firme a mano si su JAL lo exige.

> La impresión en papel de cada tipo de documento **todavía no se ha verificado** en la JAL (pendiente V-02). Al imprimir por primera vez, revise que el escudo, los márgenes y el radicado salgan bien.

---

## 7. Volver a descargar un documento

1. Entre a **Inicio**.
2. Baje hasta **Mis documentos recientes**.
3. Busque el documento por fecha o por nombre.
4. Toque **PDF** o **Word**.

Si no está en la lista, toque **Ver más**.

![Inicio con Mis documentos recientes](../06-Pruebas-y-Evidencias/capturas-2026-11-30/02-inicio.webp)

---

## 8. Buscar y revisar (ediles y administrador)

1. Entre a **Buscar documentos**.
2. Escriba el nombre o la cédula en **Nombre o cédula de la persona**.
3. Toque **Buscar**.
4. Para buscar por radicado, tipo, fecha o quién lo hizo, toque **Más filtros** y luego **Aplicar filtros**.
5. Para ver solo lo que falta revisar, toque **Solo pendientes**.
6. Toque **PDF** para leer el documento.
7. Si está bien, toque **Revisado**. Queda anotado quién y cuándo.

![Buscar documentos](../06-Pruebas-y-Evidencias/capturas-2026-11-30/04-revision-edil.webp)

La **campana** de arriba avisa cuando hay documentos nuevos a su nombre.

![Notificaciones](../../../portal/static/img/capturas/notificaciones.webp)

---

## 9. Reportes (ediles y administrador)

1. Entre a **Reportes**.
2. Elija los filtros: **Tipo de documento**, **Auxiliar**, **Desde**, **Hasta**, **Revisión**.
3. Toque **Aplicar filtros**.
4. Para bajar la lista, toque **Descargar en Excel**.
5. Para el libro del año, en **Libro de radicación** elija el **Año** y toque **Descargar libro en Excel**.

![Reportes](../06-Pruebas-y-Evidencias/capturas-2026-11-30/05-reportes.webp)

> **Cuidado:** el Excel tiene datos personales. Guárdelo solo en equipos de la JAL. No lo mande por WhatsApp ni por correo abierto.

---

## 10. Su cuenta

| Quiero | Haga esto |
|---|---|
| Cambiar mi contraseña | Su nombre › **Cambiar contraseña** |
| Cambiar mi firma | Su nombre › **Mi perfil y firma** › **Cambiar firma** |
| Cambiar mi nombre o el cargo bajo la firma | **Mi perfil y firma** › **Guardar cambios** |
| Activar la verificación en dos pasos | **Mi perfil y firma** › **Activar verificación en dos pasos** |
| Cerrar sesión en todos lados (perdí el celular) | **Mi perfil y firma** › **Cerrar sesión en todos los dispositivos** |
| Salir | Su nombre › **Cerrar sesión** |

---

## 11. Si se va el internet

1. Siga trabajando. Arriba verá **Sin conexión · N por enviar**.
2. Cree el documento como siempre. Puede descargarlo.
3. Cuando vuelva internet, el documento se envía solo y recibe su radicado.
4. No cierre la página hasta que desaparezca el aviso.

> El trabajo sin internet **no se ha verificado en un navegador real** (pendiente CP-26). Úselo con precaución. Pregunte al administrador si se puede entregar un documento antes de que tenga radicado.

---

## 12. Cuidar los datos de las personas

- No preste su contraseña. Cada persona tiene su propia cuenta.
- Cierre la sesión si usa un computador ajeno.
- Use solo datos reales en el trabajo real; para practicar, use datos ficticios.

## 13. Ayuda dentro del Gestor

En el menú, toque **Ayuda**. Hay guías cortas según su rol y preguntas frecuentes.

![Página de Ayuda](../06-Pruebas-y-Evidencias/capturas-2026-11-30/14-ayuda.webp)

En el celular el Gestor se ve así:

![Ingreso en el celular](../06-Pruebas-y-Evidencias/capturas-2026-11-30/15-ingreso-celular.webp)

## 14. Si algo sale mal

| Le pasa esto | Haga esto |
|---|---|
| Olvidé mi contraseña | Hable con el administrador. Él le pone una contraseña temporal nueva. El Gestor no envía correos para recuperarla |
| «Correo o contraseña incorrectos» | Revise los dos datos. Si su contraseña temporal tiene más de 72 horas, pida otra |
| «El servidor se está despertando» | Espere hasta un minuto |
| No me deja crear: falta la firma | Suba su firma (sección 4). Si es a nombre de un edil, el edil debe subirla |
| El documento salió con un error | No lo entregue. Pida al administrador que lo anule |
| Cualquier otro aviso | Vea la [Guía de solución de errores](GUIA_DE_SOLUCION_DE_ERRORES.md) |

Más ayuda: la página **Ayuda** dentro del Gestor, el [portal de ayuda](https://gestor-jal.pages.dev/portal/), la [Guía rápida](GUIA_RAPIDA_ILUSTRADA.md) y las [Preguntas frecuentes](PREGUNTAS_FRECUENTES.md).
