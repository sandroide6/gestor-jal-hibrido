---
titulo: Si la persona ya vino antes
descripcion: Recuperar nombre, documento y lugar de expedición de alguien ya atendido escribiendo su cédula.
categoria: Documentos
orden: 5
duracion: 2 min
roles: [todos]
captura_portada: crear-datos
actualizado: 2026-11-16
estado: verificado
fuente: CHANGELOG.md (2026-10-27), frontend/src/pages/GeneratorPage.jsx
video: pendiente
relacionados:
  - /tutoriales/crear-documento/
preguntas:
  - la persona ya vino antes
  - cómo uso los datos de alguien ya atendido
  - buscar persona por cédula
  - llenar los datos automáticamente
---

## Pasos

1. Empieza el documento como siempre y escribe **primero el número de cédula**.
2. Si esa persona ya fue atendida en la JAL, aparece **«Ya atendimos a … con este número»** y la pregunta «¿Llenamos los campos vacíos con sus datos guardados?».
3. Toca **Usar sus datos**. Se llenan el nombre, el tipo de documento y el lugar de expedición.
4. **Revisa** que sigan iguales (por ejemplo, la dirección pudo cambiar) y completa lo demás.

## Bueno saber

- Solo se llenan los campos que estaban vacíos: nada de lo que ya escribiste se borra.
- La consulta solo busca dentro de tu JAL y queda registrada en la auditoría.

## Guion del video (pendiente de grabar)

Duración meta: 1 minuto. Escribir la cédula de prueba 1000000001, mostrar el aviso, usar los datos y revisarlos.

Capturas necesarias: aviso «Ya atendimos a…» y formulario rellenado, con la interfaz actual.
