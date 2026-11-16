---
titulo: Crear y ajustar tipos de documento
descripcion: Definir qué documentos se pueden crear, qué datos pide cada uno y con qué plantilla de Word salen.
categoria: Administración
seccion_doc: administracion
orden: 11
duracion: 4 min
roles: [administrador]
captura_portada: tipos
actualizado: 2026-11-16
estado: implementado
fuente: frontend/src/pages/DocTypesPage.jsx
video: pendiente
relacionados:
  - /documentacion/administracion/configuracion-de-la-jal/
  - /tutoriales/crear-documento/
preguntas:
  - cómo agrego un nuevo tipo de documento
  - cómo cambio la plantilla de un certificado
  - cómo agrego un campo al formulario
  - cómo quito un tipo de documento
---

## Antes de empezar

Un **tipo de documento** es, por ejemplo, una constancia de residencia o un certificado de servicio social. Cada tipo tiene un nombre, un tipo de trámite, los campos que se llenan y, si quieres, una plantilla de Word.

## Crear un tipo

1. Entra a **Tipos de documento** y toca **Nuevo tipo**.
2. Escribe el **Nombre del tipo** y elige el **Tipo de trámite**.
3. En **Campos del formulario** agrega cada dato que se debe pedir. Para cada campo defines el **Nombre interno**, la **Etiqueta visible**, el **Texto de ayuda** y, si hace falta, un **Filtro de entrada** (solo letras, solo números) y los límites de caracteres o de valor.
4. Si tienes una plantilla, súbela en **Plantilla .docx (opcional)**. En ella, cada dato se escribe entre llaves con su nombre interno, por ejemplo `{nombre_interno}`, y la firma con `{firma_img}`.
5. Toca **Guardar**.

![Tipos de documento](captura:tipos "Tipos de documento con su trámite, sus campos y si tienen plantilla Word.")

> **Consejo:** antes de ponerlo en uso, crea un documento de prueba y revisa el PDF y el Word.

## Desactivar un tipo

**Desactivar** hace que el tipo deje de aparecer al crear documentos. Los documentos ya creados no cambian. Puedes volver a **Activar** cuando quieras.

## Errores frecuentes

- **«Agrega al menos un campo»:** todo tipo necesita al menos un dato.
- **«Los nombres internos de los campos deben ser únicos»:** dos campos no pueden llamarse igual.
- **Un dato no sale en el Word:** revisa que el nombre entre llaves en la plantilla sea idéntico al nombre interno.

## Guion del video (pendiente de grabar)

Duración meta: 4 minutos. Crear un tipo de prueba con dos campos, subir una plantilla de ejemplo y crear un documento con él. Capturas necesarias: formulario del tipo, plantilla abierta en Word mostrando las llaves, documento resultante.
