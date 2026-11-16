---
titulo: Usar el Gestor JAL en el celular y sin internet
descripcion: Instalarlo como app, crear documentos cuando se cae la conexión y saber cuándo quedan enviados al sistema.
categoria: Documentos
orden: 12
duracion: 3 min
roles: [todos]
captura_portada: inicio-movil
actualizado: 2026-11-16
estado: implementado
fuente: frontend/src/services/documentService.js, frontend/src/pages/GeneratorPage.jsx, frontend/src/components/ui/InstallPrompt.jsx, frontend/src/components/ui/OfflineBanner.jsx
video: pendiente
relacionados:
  - /ayuda/sin-conexion/
  - /tutoriales/crear-documento/
preguntas:
  - funciona sin internet
  - cómo instalo el gestor en el celular
  - se cayó el internet y estaba haciendo un documento
  - qué pasa con los documentos hechos sin conexión
---

## Instalarlo como app

Cuando el navegador lo permite, aparece el aviso **Instalar el Gestor JAL**: «Queda como una app en este equipo y abre más rápido». Toca **Instalar**, o **Ahora no** si prefieres seguir en el navegador.

![Inicio en el celular](captura:inicio-movil "Inicio del Gestor JAL en un celular.")

## Crear documentos sin internet

Si ya iniciaste sesión con internet, puedes crear documentos aunque se caiga la conexión:

1. Crea el documento como siempre.
2. Al terminar verás **Guardado en este equipo, pendiente de enviar**: «Se enviará al sistema cuando vuelva internet. Mientras tanto, descárgalo aquí.»
3. Arriba se muestra **Sin conexión** y cuántos documentos hay por enviar.
4. Cuando vuelve internet, el aviso **Enviando al sistema…** muestra el avance. Ahí se asigna el radicado definitivo.

> **Importante:** para iniciar sesión sí necesitas internet. Sin conexión verás «Sin conexión: para iniciar sesión necesitas internet».

> **Nota:** para crear sin conexión, la firma debe haberse cargado antes en este equipo con internet. Si no, aparece un aviso de firma no registrada.

## Guion del video (pendiente de grabar)

Duración meta: 3 minutos. Instalar la app en un celular, activar modo avión, crear un documento de prueba, volver a conectar y ver el envío. Capturas necesarias: aviso de instalación, documento guardado en el equipo, aviso de envío.
