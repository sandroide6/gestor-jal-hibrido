---
titulo: Buscar documentos y marcarlos como revisados
descripcion: Encontrar cualquier documento de la JAL por persona, cédula o radicado, descargarlo y dejar constancia de que lo revisaste.
categoria: Consulta y control
orden: 8
duracion: 3 min
roles: [edil, administrador]
captura_portada: buscar
actualizado: 2026-11-16
estado: verificado
fuente: frontend/src/pages/EdilPage.jsx, frontend/src/App.jsx
video: pendiente
relacionados:
  - /tutoriales/descargar-de-nuevo/
  - /tutoriales/reportes/
  - /ayuda/no-encuentro-un-documento/
preguntas:
  - cómo busco un documento antiguo
  - cómo encuentro un documento por cédula
  - cómo busco por número de radicado
  - cómo marco un documento como revisado
  - quién hizo un documento
---

## Antes de empezar

**Buscar documentos** está disponible para ediles y para quien administra. Los auxiliares ven solo sus propios documentos en Inicio, en **Mis documentos recientes**.

## Buscar

1. En el menú entra a **Buscar documentos**.
2. En **Nombre o cédula de la persona** escribe una parte del nombre o de la cédula. Por ejemplo, solo el apellido.
3. Si necesitas afinar, abre **Más filtros**. Ahí puedes elegir el **Tipo de documento**, escribir el **Número de radicado**, ver solo los **Pendientes de revisión** o solo los de una persona del equipo en **Hecho por**.
4. Toca **Aplicar filtros**. Para empezar de cero, **Quitar filtros**.

![Buscar documentos](captura:buscar "Buscar documentos con la lista de resultados y sus acciones.")

## Descargar y revisar

- Cada resultado tiene sus botones para descargar en **PDF** o **Word**.
- **Revisado** deja constancia de que un edil o quien administra ya miró el documento. Sirve para llevar el control de lo que falta por revisar; el atajo **Solo pendientes (N)** muestra cuántos quedan.

> **Importante:** eliminar un documento desde esta pantalla pide confirmación con **Sí, eliminar**. Hazlo solo si fue un error, porque el radicado no se reutiliza.

![Buscar en el celular](captura:buscar-movil "En el celular los resultados se muestran como fichas.")

## Errores frecuentes

- **No sale nada:** prueba con menos letras, sin tildes o quitando filtros. Revisa también que el radicado esté completo.
- **«No se pudo descargar. Revisa la conexión e inténtalo de nuevo.»:** el archivo se pide al servidor; necesitas internet.

## Guion del video (pendiente de grabar)

Duración meta: 3 minutos. Buscar por apellido, abrir Más filtros y filtrar por tipo, descargar un PDF y marcar un documento como Revisado. Capturas necesarias: búsqueda con resultados, panel de Más filtros abierto, botón Revisado antes y después.
