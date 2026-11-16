---
titulo: Se cayó internet
descripcion: Qué puedes hacer sin conexión, qué no, y cómo saber que tus documentos se enviaron.
categoria: Conexión
orden: 4
icono: sinred
roles: [todos]
actualizado: 2026-11-16
estado: implementado
fuente: frontend/src/components/ui/ConnectionStatus.jsx, frontend/src/components/ui/SyncProgressBanner.jsx, frontend/src/services/documentService.js
relacionados:
  - /tutoriales/celular-y-sin-conexion/
  - /ayuda/servidor-despertando/
preguntas:
  - funciona sin internet
  - se fue el internet
  - documentos pendientes por enviar
  - dice sin conexión
---

## Qué funciona sin internet

- **Crear documentos**, si ya habías iniciado sesión y tu firma estaba cargada en ese equipo. Se guardan en el equipo y puedes descargarlos.
- Ver las pantallas que ya habías abierto.

## Qué no funciona

- **Iniciar sesión.**
- Buscar documentos de otras personas, reportes, usuarios y configuración.

## Cómo saber que se enviaron

Mientras no hay internet, arriba verás **Sin conexión** y cuántos documentos hay por enviar. Cuando vuelve, aparece «Enviando al sistema…» con el avance. Ahí cada documento recibe su radicado.

> **Importante:** no borres los datos del navegador ni cierres sesión mientras haya documentos por enviar.

> **Pendiente:** este modo está probado con pruebas automáticas; falta la prueba en un navegador real sin red.
