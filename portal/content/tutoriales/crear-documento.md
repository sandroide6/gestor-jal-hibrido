---
titulo: Crear un documento
descripcion: Elegir el documento, escribir los datos, revisarlos y descargarlo en PDF o Word con su radicado.
categoria: Documentos
orden: 4
duracion: 5 min
roles: [todos]
captura_portada: crear-datos
actualizado: 2026-11-16
estado: verificado
fuente: frontend/src/pages/GeneratorPage.jsx, docs/design/05-flujos-de-usuario.md, e2e/flujo-principal.mjs
video: pendiente
relacionados:
  - /tutoriales/persona-ya-atendida/
  - /tutoriales/descargar-de-nuevo/
  - /ayuda/no-puedo-crear-un-documento/
  - /documentacion/usuarios/estados-de-un-documento/
preguntas:
  - cómo hago un certificado
  - cómo creo un documento
  - cómo hago una constancia
  - cómo genero una carta
  - cómo hago un certificado de residencia
  - cómo hago un certificado de servicio social
  - qué es el radicado
---

Crear un documento tiene siempre cuatro pasos: **Documento**, **Datos**, **Revisión** y **Listo**. Arriba de la pantalla ves en cuál vas.

## Antes de empezar

- Debes tener tu [firma registrada](/tutoriales/registrar-firma/), o la del edil a cuyo nombre sale el documento.
- Ten a mano los datos de la persona: nombre completo, tipo y número de documento, dirección y lo que pida cada documento.

## Pasos

1. **Documento.** En **Inicio** o en **Crear documento**, toca la ficha del documento que necesitas, por ejemplo **Certificado de Residencia**. Cada ficha dice cuántos datos pide.
2. **Datos.** Escribe los datos. Están en dos bloques: «Datos de la persona» y «Datos del documento». Debajo de cada campo hay una ayuda que explica qué escribir. Los campos obligatorios están marcados.
3. Escribe primero el **número de documento**: si la persona ya vino antes, el sistema te ofrece [usar sus datos](/tutoriales/persona-ya-atendida/).
4. Toca **Revisar antes de crear**. Si falta algo o está mal escrito, el campo se marca en rojo con el motivo y arriba del botón aparece un resumen.
5. **Revisión.** Lee la hoja de borrador con calma. Dice «Borrador · sin radicar». Si todo está bien, toca **Sí, crear el documento**. Si no, **Corregir datos**.
6. **Listo.** Aparece «Documento creado y guardado» con el **sello del radicado**. Toca **Descargar PDF (para imprimir)** o **Descargar Word (para editar)**.
7. Para seguir, toca **Crear otro documento** o **Volver al inicio**.

![Elegir el documento](captura:crear-elegir "Paso 1: cada ficha es un tipo de documento.")

![Escribir los datos](captura:crear-datos "Paso 2: la ayuda queda visible bajo cada campo.")

![Revisión](captura:crear-revision "Paso 3: la hoja de borrador, todavía sin radicar.")

![Documento creado](captura:crear-listo "Paso 4: el radicado y las dos descargas.")

> **Importante:** Un documento creado no se puede editar en el aplicativo. Si hay un error, crea uno nuevo con los datos correctos y, si el equivocado no debe quedar, pide a un administrador que lo elimine.

## Qué es el radicado

Es el número único del documento. Tiene la forma `AÑO-CÓDIGO-SAL-000001`: el año, el código de dependencia de la JAL, el tipo de trámite (ENT entrada, SAL salida, INT interno) y un consecutivo. Lo asigna el sistema cuando el servidor confirma el documento; nunca se repite.

## Si sales sin terminar

Si escribiste datos y tocas otra parte del menú, el aplicativo pregunta **«¿Salir sin crear el documento?»**. El navegador también avisa si cierras la pestaña.

## Errores frecuentes

- **Dice que falta la firma.** Ve a [Registrar tu firma](/tutoriales/registrar-firma/).
- **Aviso amarillo «Documento registrado, pero aún no está guardado en Google Drive».** El documento existe y tiene radicado; puedes descargarlo. El sistema seguirá intentando guardarlo en Drive. Si se repite, avisa al administrador.
- **Estás sin conexión.** El documento se crea en tu equipo y se envía al volver internet. Lee [No tengo conexión](/ayuda/sin-conexion/).

Más casos en [No puedo crear un documento](/ayuda/no-puedo-crear-un-documento/).

## Guion del video (pendiente de grabar)

Duración meta: 3 minutos. Público: todos.

1. Elegir Certificado de Residencia en Inicio.
2. Llenar los datos de «Persona de Prueba» despacio, leyendo la ayuda de cada campo.
3. Provocar un error a propósito (campo vacío) y mostrar cómo se corrige.
4. Revisión: leer la hoja y crear.
5. Mostrar el sello del radicado y descargar PDF y Word.
6. Cierre: «Si te equivocaste, haz uno nuevo; el creado no se edita».

Capturas necesarias: las cuatro de esta página (ya existen con la interfaz actual) y una del error junto al campo.
