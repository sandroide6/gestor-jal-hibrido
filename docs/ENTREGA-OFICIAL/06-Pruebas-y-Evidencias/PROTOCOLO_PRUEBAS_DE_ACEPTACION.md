# Protocolo de pruebas de aceptación (UAT)

**Fecha:** 30-11-2026 · **Versión a probar:** 2.1.0 · **Estado:** REQUIERE PRUEBA PRESENCIAL (nunca se ha hecho una prueba con usuarios de la JAL; caso CP-29 de [calidad](../../11_CALIDAD/ESTRATEGIA_Y_CASOS_DE_PRUEBA.md)).

**Objetivo:** que **cada persona autorizada** de la JAL compruebe, con sus propias manos, que el Gestor hace lo que necesita. Al final, la JAL decide si acepta.

Resultados: se anotan en el [Formato de registro de resultados](FORMATO_REGISTRO_DE_RESULTADOS.md). La aceptación se firma en el [Acta de aceptación de usuarios](../12-Actas-y-Formatos/ACTA_DE_ACEPTACION_DE_USUARIOS.md).

---

## 1. Preparación

### Dónde se prueba

| Opción | Cuándo | Cuidado |
|---|---|---|
| **Entorno de prueba** (recomendado) | Siempre que exista | Los radicados de prueba no afectan el consecutivo real |
| Producción | Solo si no hay otro entorno y la JAL lo autoriza por escrito | **Cada documento consume un radicado real.** Anule cada documento de prueba con el motivo «Prueba de aceptación» y anote los radicados usados en el acta |

Entorno usado: ☐ Prueba ☐ Producción (autorización: ____) · Dirección: ____

### Quiénes

Una fila por persona autorizada. **No escriba aquí nombres reales en el repositorio**: llene esta tabla en papel o en el documento interno de la JAL.

| Código | Rol | Persona (en papel) | ¿Usa Google? |
|---|---|---|---|
| P-01 | Administrador | ____ | ☐ Sí ☐ No |
| P-02 | Administrador suplente (si hay) | ____ | ☐ Sí ☐ No |
| P-03 | Edil | ____ | ☐ Sí ☐ No |
| P-04 | Edil | ____ | ☐ Sí ☐ No |
| P-05 | Edil | ____ | ☐ Sí ☐ No |
| P-06 | Auxiliar | ____ | ☐ Sí ☐ No |
| P-0_ | ____ | ____ | ☐ Sí ☐ No |

### Datos ficticios para practicar

| Dato | Valor |
|---|---|
| Nombre | Ana Prueba Ficticia |
| Tipo y número de documento | Cédula de ciudadanía 0000000 |
| Lugar de expedición | Medellín |
| Dirección | Calle 0 # 0-00 (prueba) |
| Teléfono | 0000000000 |
| Correo | ana.prueba@example.com |
| Institución (labor social) | Institución de Prueba |
| Entidad citada | Secretaría de Prueba, Carrera 0 # 0-00 |

### Materiales

- Un computador por persona (y su celular, si lo usa para el Gestor).
- Una impresora.
- El [Manual de usuario](../07-Manuales/MANUAL_DE_USUARIO.md) y la [Guía rápida](../07-Manuales/GUIA_RAPIDA_ILUSTRADA.md) impresos.
- Copias del formato de registro.

### Cómo se conduce

1. Quien guía **lee** la tarea; la persona la hace **sola**.
2. Quien guía no toca el mouse. Si la persona pide ayuda, se anota «con ayuda».
3. Se anota: si terminó, cuánto tardó, cuántas ayudas pidió, errores.
4. Ritmo de la persona. Pausas cuando las pida. Letra grande si hace falta (Ctrl + +).

---

## 2. Casos por rol

Cada caso tiene un código. Columna **Roles**: A = administrador, E = edil, X = auxiliar.

### Bloque 1. Entrar y salir

| Código | Roles | Tarea | Resultado esperado |
|---|---|---|---|
| UAT-01 | A, E, X | **Primer ingreso:** entrar con la contraseña temporal, aceptar la política y elegir una contraseña propia | Entra; aparece **He leído y acepto la política de privacidad**; luego **Elige tu propia contraseña**; queda en **Inicio** |
| UAT-02 | A, E, X | Registrar la firma en **Mi perfil y firma** › **Subir mi firma** | «Firma guardada correctamente»; desaparece el aviso amarillo de Inicio |
| UAT-03 | A, E, X | **Recuperación de contraseña:** la persona dice que la olvidó; el administrador va a **Usuarios** › **Editar** › **Nueva contraseña temporal (opcional)** › **Guardar cambios**; la persona entra con ella | La persona entra y el sistema le pide cambiarla. **No existe** recuperación por correo: el único camino es el administrador |
| UAT-04 | A, E, X (solo quien usa Google) | **Ingreso con Google:** **Continuar con Google** con el mismo correo de su cuenta | Entra. Con un correo de Google que no está en Usuarios, sale «Este correo de Google no tiene acceso al Gestor JAL…» |
| UAT-05 | A (recomendado), E, X (opcional) | Activar la verificación en dos pasos y entrar con el código | Pide el código de 6 números y entra |
| UAT-06 | A, E, X | **Cierre de sesión:** su nombre › **Cerrar sesión** | Vuelve a la pantalla de entrada; con el botón «atrás» no ve datos |

### Bloque 2. Permisos

| Código | Roles | Tarea | Resultado esperado |
|---|---|---|---|
| UAT-07 | X | Revisar el menú | Ve **Inicio, Crear documento, Ayuda**. **No** ve Buscar documentos, Reportes ni Administración |
| UAT-08 | X | Escribir en la barra la dirección `/admin/usuarios` | «Acceso restringido» |
| UAT-09 | E | Revisar el menú | Ve Buscar documentos, Reportes, Resumen y Auditoría. **No** ve Usuarios, Tipos de documento, Configuración JAL, Copias de seguridad ni Trasladar la JAL |
| UAT-10 | E | En **Resumen**, tocar **Usuarios** o **Descargar copia de seguridad** | No debe poder entrar ni descargar. **Hallazgo conocido:** el Resumen muestra esos accesos al edil; anote lo que pasa |
| UAT-11 | E | En **Buscar documentos**, buscar el botón **Anular** | No aparece (solo el administrador anula) |
| UAT-12 | A | Revisar el menú | Ve todas las opciones, incluida **Trasladar la JAL** |

### Bloque 3. Crear documentos (uno de cada tipo activo)

En producción los tipos activos son: Certificado de Residencia, Carta Labor Social, Citación a Sesión y Comunicado Oficial. Confirme la lista en **Crear documento** y agregue filas si hay más.

| Código | Roles | Tarea | Resultado esperado |
|---|---|---|---|
| UAT-13 | A, E, X | Crear un **Certificado de Residencia** con los datos ficticios | Aparece el radicado y los botones de descarga |
| UAT-14 | A, E, X | Crear una **Carta Labor Social** | Igual |
| UAT-15 | A, E, X | Crear una **Citación a Sesión** (con «Cargo del citado») | Igual; el cargo del citado sale bajo su nombre y el correo de respuesta es el institucional |
| UAT-16 | A, E, X | Crear un **Comunicado Oficial** | Igual |
| UAT-17 | A, E, X | Crear otro documento con la cédula 0000000 y usar **Usar sus datos** | Se llenan los datos de Ana Prueba Ficticia |
| UAT-18 | A, E, X | Tocar **Revisar antes de crear** dejando un campo obligatorio vacío | El campo queda en rojo y sale «Falta completar o corregir algunos datos…» |
| UAT-19 | X | Crear un documento **a nombre de un edil** (elegirlo en **¿A nombre de qué edil sale el documento?**) | Sale con la firma y el cargo del edil; el edil recibe un aviso en la campana |
| UAT-20 | X | Intentar a nombre de un edil que **no** tiene firma | «No se pudo crear el documento» y la explicación de la firma |

### Bloque 4. Confirmar radicados

| Código | Roles | Tarea | Resultado esperado |
|---|---|---|---|
| UAT-21 | A, E | Comparar el radicado de pantalla con el impreso en el PDF | Son iguales; formato `AAAA-CÓDIGO-SAL-NNNNNN` |
| UAT-22 | A, E | Revisar que los radicados de UAT-13 a UAT-19 sean consecutivos (sin huecos ni repetidos) | Consecutivos |
| UAT-23 | A | Confirmar que el **código de dependencia** del radicado es el que decidió la JAL | Coincide con el valor confirmado en el [formato de datos institucionales](../12-Actas-y-Formatos/FORMATO_VALIDACION_DATOS_INSTITUCIONALES.md) |
| UAT-24 | A | **Anular** un documento de prueba con motivo | Queda «Anulado»; el número no se reutiliza; aparece en Auditoría |

### Bloque 5. Imprimir cada tipo documental

| Código | Roles | Tarea | Resultado esperado |
|---|---|---|---|
| UAT-25 | A, E, X | Descargar el PDF de cada tipo e imprimirlo (Ctrl + P) | Escudos, encabezado, pie, firma y radicado se ven bien; nada cortado |
| UAT-26 | A, E, X | Abrir el Word de cada tipo | Abre sin error; no hay `{variables}` sin llenar |

### Bloque 6. Consultar registros

| Código | Roles | Tarea | Resultado esperado |
|---|---|---|---|
| UAT-27 | A, E, X | Volver a descargar un documento desde **Inicio › Mis documentos recientes** | Descarga el mismo documento |
| UAT-28 | A, E | **Buscar documentos** por nombre, por cédula y (con **Más filtros**) por radicado y fechas | Encuentra el documento |
| UAT-29 | A, E | **Solo pendientes** › **Revisado** | El documento pasa a revisado; queda quién y cuándo |
| UAT-30 | X | Comprobar que solo ve sus propios documentos | No ve los de otras personas |
| UAT-31 | A, E | **Auditoría**: buscar la creación y la revisión de UAT-13 y UAT-29 | Aparecen con usuario y hora |

### Bloque 7. Reportes

| Código | Roles | Tarea | Resultado esperado |
|---|---|---|---|
| UAT-32 | A, E | **Reportes** › filtros › **Aplicar filtros** | Las cifras corresponden a lo creado |
| UAT-33 | A, E | **Descargar en Excel** | Se descarga el Excel con los documentos filtrados |
| UAT-34 | A, E | **Libro de radicación** › Año › **Descargar libro en Excel** | Están todos los radicados del año en orden, con los anulados marcados |

### Bloque 8. Administración (solo administrador)

| Código | Tarea | Resultado esperado |
|---|---|---|
| UAT-35 | **Usuarios** › **Nuevo usuario** de prueba (rol auxiliar, correo `prueba.uat@example.com`) | Se crea; la persona debe cambiar la clave al entrar |
| UAT-36 | **Desactivar** y luego **Activar** ese usuario | Desactivado no puede entrar; activado sí |
| UAT-37 | **Configuración JAL**: revisar datos (sin cambiarlos si es producción) | Coinciden con los confirmados por la JAL |
| UAT-38 | **Copias de seguridad**: revisar el estado de Drive y de las copias | «Conectado» y sin copias en atención (anotar lo que haya) |
| UAT-39 | **Resumen** › **Descargar copia de seguridad** | Se descarga el ZIP; se guarda en lugar seguro y se borra del equipo de prueba |

### Bloque 9. Celular (opcional)

| Código | Roles | Tarea | Resultado esperado |
|---|---|---|---|
| UAT-40 | A, E, X | Entrar desde el celular y crear un documento | Funciona; el menú está en **Menú** abajo |

---

## 3. Criterios de aceptación

1. Todos los casos obligatorios de cada rol terminan en **Pasa**, o con observaciones que la JAL acepta por escrito.
2. Al menos el **80 %** de las personas completa crear, imprimir y buscar **sin ayuda**.
3. Ningún error deja ver datos de otra persona o permite una acción que el rol no tiene.
4. Ningún error bloqueante abierto.

Resultado global: ver el [Formato de registro de resultados](FORMATO_REGISTRO_DE_RESULTADOS.md#4-resumen-y-decisión).
