---
titulo: Mensajes del sistema
descripcion: Qué quiere decir cada aviso o error del Gestor JAL y qué hacer.
orden: 3
roles: [todos]
actualizado: 2026-11-16
estado: verificado
fuente: frontend/src/pages/LoginPage.jsx, frontend/src/components/ui/ServerStatusBanner.jsx, backend/src/services/authService.js, backend/src/app.js
relacionados:
  - /ayuda/no-puedo-iniciar-sesion/
  - /ayuda/servidor-despertando/
preguntas:
  - qué significa este error
  - mensaje de error
  - aviso en pantalla
---

## Mensajes

| Mensaje | Qué hacer |
|---|---|
| Correo o contraseña incorrectos | Revisa los dos datos. Ver [No puedo iniciar sesión](/ayuda/no-puedo-iniciar-sesion/) |
| Cuenta bloqueada. Intente de nuevo en N minuto(s). | Espera; el bloqueo dura 15 minutos tras 10 intentos fallidos |
| Sin conexión. No es posible iniciar sesión en modo offline. | Conéctate a internet para entrar |
| El servidor se está despertando tras un rato sin uso… | Espera hasta un minuto. Ver [El servidor se está despertando](/ayuda/servidor-despertando/) |
| La base de datos no responde… | Espera unos minutos; si sigue, avisa a quien administra |
| Sesión expirada. Inicie sesión nuevamente. | Vuelve a entrar. Ver [Me sacó del sistema](/ayuda/sesion-vencida/) |
| Demasiadas solicitudes, intente de nuevo en un minuto. | Espera un minuto |
| … no tiene firma registrada… | Sube la firma en Mi perfil. Ver [Registrar tu firma](/tutoriales/registrar-firma/) |
| Documento registrado, pero aún no está guardado en Google Drive | Descárgalo; no lo vuelvas a crear. Ver [El documento no quedó guardado en Drive](/ayuda/documento-no-guardado-en-drive/) |
| Guardado en este equipo, pendiente de enviar | Se enviará cuando vuelva internet. Ver [Se cayó internet](/ayuda/sin-conexion/) |
| No se pudo descargar. Revisa la conexión e inténtalo de nuevo. | Revisa internet y vuelve a intentarlo |
