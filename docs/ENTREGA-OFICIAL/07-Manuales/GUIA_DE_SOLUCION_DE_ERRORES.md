# Guía de solución de errores

**Fecha:** 30-11-2026 · Mensajes tomados del código (`frontend/src` y `backend/src`). Consolida y amplía [Mensajes del sistema](../../../portal/content/documentacion/usuarios/mensajes-del-sistema.md) del portal y la tabla de mensajes del [Manual funcional](../../04_PRODUCTO/MANUAL_FUNCIONAL.md).

Busque el mensaje que ve en pantalla. La columna «Quién» dice quién lo resuelve: **U** = usted, **A** = administrador de la JAL, **T** = responsable técnico.

---

## 1. Al entrar

| Mensaje en pantalla | Qué quiere decir | Qué hacer | Quién |
|---|---|---|---|
| Correo o contraseña incorrectos | Los datos no coinciden. **También sale si su contraseña temporal ya venció** (72 h) | Revise mayúsculas y el correo. Si es contraseña temporal vieja, pida otra | U, A |
| Ingresa tu correo electrónico / Ingresa tu contraseña | Dejó el campo vacío | Escríbalo | U |
| El servidor se está despertando | El servidor estaba dormido | Espere hasta un minuto | U |
| El servidor no terminó de despertar. Espera un momento e intenta de nuevo. | Pasó minuto y medio y no despertó | Intente otra vez. Si sigue, avise | U, T |
| Sin conexión. No es posible iniciar sesión en modo offline. | No hay internet | Conéctese y vuelva a intentar | U |
| Error al conectar con el servidor. Intente de nuevo. | Falla del servidor. **También sale cuando hubo demasiados intentos** desde ese equipo | Espere 15 minutos e intente. Si sigue, avise | U, T |
| Cuenta bloqueada. Intente de nuevo en N minuto(s). | Hubo 30 intentos fallidos | Espere. Si no fue usted, avise al administrador para cambiar la contraseña | U, A |
| Cuenta desactivada. Contacte al administrador. | Su cuenta está desactivada | El administrador la activa en **Usuarios** | A |
| Código incorrecto. Intenta de nuevo. | El código de la verificación en dos pasos no sirve | Escriba el código nuevo de la app (cambia cada 30 s) | U |
| Este correo de Google no tiene acceso al Gestor JAL. Pide al administrador que te cree una cuenta con este correo. | Entró con Google con un correo que no está en **Usuarios** | El administrador revisa el correo de la cuenta | A |
| Tu correo de Google no está verificado. | Google no ha confirmado ese correo | Use correo y contraseña | U |
| No se pudo comprobar tu cuenta de Google. Intenta de nuevo. | Falló la comprobación con Google | Intente otra vez o use correo y contraseña | U |
| El ingreso con Google no está disponible. Entra con tu correo y contraseña. | El ingreso con Google no está activado | Use correo y contraseña | U, T |
| Sin conexión. Necesitas internet para entrar con Google. | No hay internet | Conéctese | U |
| Elige tu propia contraseña (ventana que no se cierra) | Entró con contraseña temporal | Cámbiela. Es lo esperado | U |
| La nueva contraseña debe tener al menos 10 caracteres | Contraseña corta | Use 10 o más | U |
| La nueva contraseña y su confirmación no coinciden | Las dos no son iguales | Escríbalas igual | U |
| Contraseña actual incorrecta | La actual está mal | Escríbala bien | U |
| La nueva contraseña debe ser diferente a la actual | Repitió la misma | Escoja otra | U |

## 2. Mientras trabaja

| Mensaje | Qué quiere decir | Qué hacer | Quién |
|---|---|---|---|
| La base de datos no responde. Puedes seguir mirando, pero guardar o buscar fallará hasta que se restablezca. | La base está pausada o caída | Avise. Ver [Manual de recuperación §5](MANUAL_DE_RECUPERACION.md#5-la-base-de-datos-no-responde-supabase-pausado) | T |
| Sesión expirada. Inicie sesión nuevamente. | Pasó el tiempo de la sesión | Vuelva a entrar | U |
| Acceso restringido | Su rol no permite esa pantalla | Vuelva al inicio. Si la necesita, pida al administrador | U, A |
| No tiene permisos para esta acción | Su rol no permite esa acción | Igual | U, A |
| Demasiadas solicitudes, intente de nuevo en un minuto. | Muchas acciones seguidas | Espere un minuto | U |
| Token CSRF inválido o ausente | Problema de la sesión o de la dirección usada | Cierre sesión y entre de nuevo por la dirección oficial. Si sigue, avise | U, T |
| Use la dirección oficial del Gestor JAL. / Esta dirección ya no se usa… | Entró por una dirección vieja | Use la dirección que indica el mensaje | U |
| Algo salió mal | Error inesperado de la pantalla | Recargue la página. Si se repite, avise con la hora | U, T |
| Hay una versión nueva | Se publicó una actualización | Actualice cuando termine lo que está haciendo | U |
| Este Gestor está en solo lectura | La JAL se trasladó a otro Gestor | Use el Gestor nuevo. Aquí solo puede consultar | U, A |

## 3. Al crear un documento

| Mensaje | Qué quiere decir | Qué hacer | Quién |
|---|---|---|---|
| Falta completar o corregir algunos datos. Están marcados en rojo, junto a cada campo. | Hay campos vacíos o mal escritos | Corrija los campos en rojo | U |
| No se pudo crear el documento … no tiene firma registrada | Usted o el edil elegido no tiene firma | Suba la firma en **Mi perfil y firma** | U |
| Todavía no hay documentos configurados | No hay tipos activos | El administrador los crea en **Tipos de documento** | A |
| Se alcanzó el máximo de documentos por 10 minutos. Espere unos minutos e intente de nuevo. | Límite de seguridad | Espere unos minutos | U |
| Demasiadas consultas por cédula. Escribe los datos a mano o espera unos minutos. | Muchas búsquedas de personas seguidas | Escriba los datos a mano | U |
| Documento registrado, pero aún no está guardado en Google Drive | Se creó, pero la copia en Drive está pendiente | Descárguelo. No lo cree otra vez. Avise si sigue así | U, A |
| Guardado en este equipo, pendiente de enviar | Lo creó sin internet | Se enviará al volver internet. No cierre la página | U |
| Error al sincronizar. Se reintentará automáticamente. | No se pudo enviar lo hecho sin internet | Espere. Si sigue, avise | U, T |
| No se pudo descargar. Revisa la conexión e inténtalo de nuevo. | Falló la descarga | Revise internet y repita | U |
| El archivo PDF no está disponible en este momento. El administrador fue avisado; intente más tarde. | El archivo no está a mano en ese momento | Intente más tarde | U, T |
| El edil seleccionado no existe o no pertenece a esta JAL | El edil ya no está activo | Elija otro o avise | U, A |
| Tipo de documento no encontrado o inactivo | Lo desactivaron | Elija otro tipo | U, A |

## 4. Al subir la firma

| Mensaje | Qué hacer |
|---|---|
| La firma debe ser PNG o JPG | Use una foto en formato PNG o JPG |
| La firma no puede superar N MB | Use una foto más liviana |

## 5. Mensajes del administrador

| Mensaje | Qué quiere decir | Qué hacer |
|---|---|---|
| Ya existe un usuario con ese correo electrónico / Ese correo ya está en uso | El correo está repetido | Use otro correo o edite la cuenta existente |
| La JAL debe conservar al menos un administrador activo | Intentó quitar al último administrador | Cree otro administrador antes |
| No puedes desactivar tu propia cuenta / No puedes eliminarte a ti mismo | Acción sobre su propia cuenta | Pida a otro administrador |
| No se puede eliminar: el usuario tiene documentos registrados. | La persona emitió documentos | Use **Desactivar** |
| Los documentos radicados no se eliminan. Use «Anular» y escriba el motivo. | Intentó borrar un documento | Use **Anular** |
| Escriba el motivo de la anulación (mínimo 10 caracteres). | Motivo muy corto | Escriba más |
| El radicado … ya estaba anulado. | Ya se anuló antes | Nada |
| El tipo quedó guardado, pero revisa la plantilla / La plantilla usa datos que este tipo de documento no pide | El Word tiene variables sin campo | Cree los campos que faltan o corrija el Word |
| Solo se permiten archivos .docx como plantilla | Subió otro formato | Guarde el Word como .docx |
| El código … ya lo usa otra JAL. | Código de dependencia repetido | Use otro, por ejemplo JALC más el número de la comuna |
| Google Drive no está conectado | Falta conectar Drive | **Copias de seguridad** › **Conectar con Google Drive** |
| Falta configurar las credenciales de Google en el servidor | El servidor no tiene las claves de Google | Avise al técnico |

## 6. Al trasladar la JAL

| Mensaje | Qué hacer |
|---|---|
| Escriba CERRAR / CARGAR / REABRIR para confirmar | Escriba la palabra en mayúsculas |
| La clave del paquete debe tener al menos N caracteres. / Las dos claves no son iguales. | Escriba una clave más larga e igual dos veces |
| El paquete es de una versión más nueva del Gestor. Actualice este Gestor primero. | El técnico actualiza el Gestor de destino |
| El paquete está incompleto (se cortó la descarga o la subida). / El paquete está dañado. | Descárguelo otra vez del Gestor de origen |
| Este archivo no es un paquete de traslado del Gestor JAL. | Elija el archivo `.gjal` correcto |
| Este Gestor ya está en uso | El destino ya tiene documentos propios. Hable con el técnico |

## 7. En el computador (versión Windows)

| Situación | Qué hacer |
|---|---|
| El PDF sale sin escudo ni diseño | Falta LibreOffice. Menú Inicio › Gestor JAL › **Instalar LibreOffice (PDF con diseño)** |
| El acceso del Escritorio no abre nada | Use `Iniciar Gestor JAL.cmd` en la carpeta del programa y avise al técnico |
| Otro equipo de la oficina no entra | En el primer uso, Windows pregunta por el firewall: responda **Permitir** |
| No abre después de actualizar | Puede faltar espacio para la copia obligatoria. Libere espacio y avise al técnico. Registros en `%LOCALAPPDATA%\GestorJAL\registros` |

> Estos casos de Windows REQUIEREN PRUEBA PRESENCIAL.

---

Si el mensaje no está aquí: anote el texto exacto, la hora y qué estaba haciendo, y avise al administrador. El técnico usa el [Runbook](../../07_OPERACION/RUNBOOK_INCIDENTES.md).
