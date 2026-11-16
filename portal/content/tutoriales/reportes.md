---
titulo: Ver reportes y descargarlos en Excel
descripcion: Consultar cuántos documentos se hicieron en un periodo, por tipo y por auxiliar, y bajar el reporte en Excel.
categoria: Consulta y control
orden: 9
duracion: 2 min
roles: [edil, administrador]
captura_portada: reportes
actualizado: 2026-11-16
estado: verificado
fuente: frontend/src/pages/ReportsPage.jsx, frontend/src/App.jsx
video: pendiente
relacionados:
  - /tutoriales/buscar-y-revisar/
  - /documentacion/administracion/reportes-y-auditoria/
preguntas:
  - cuántos documentos se hicieron este mes
  - cómo saco un informe
  - cómo descargo un reporte en excel
  - estadísticas de documentos
---

## Pasos

1. En el menú entra a **Reportes**.
2. Elige el periodo con **Desde** y **Hasta**.
3. Si quieres, filtra por **Tipo de documento**, por **Auxiliar** o por **Revisión** (revisados o sin revisar).
4. Toca **Aplicar filtros** para ver las cifras en pantalla.
5. Toca **Descargar en Excel** para guardar el reporte. Al terminar aparece el aviso «Reporte en Excel descargado.»

![Reportes](captura:reportes "Reportes con las cifras del periodo y el botón para descargar en Excel.")

## Errores frecuentes

- **«Sin datos para el período seleccionado»:** no hay documentos en esas fechas con esos filtros. Amplía el periodo o quita filtros.
- **«Error al generar el reporte»:** suele ser la conexión o el servidor despertando. Espera un momento e inténtalo otra vez.

## Guion del video (pendiente de grabar)

Duración meta: 2 minutos. Elegir el mes, filtrar por tipo y descargar el Excel. Capturas necesarias: filtros, cifras y el archivo abierto con datos de prueba.
