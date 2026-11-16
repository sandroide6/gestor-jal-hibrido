---
titulo: El servidor se está despertando
descripcion: Por qué a veces la primera entrada del día tarda hasta un minuto y qué hacer mientras tanto.
categoria: Conexión
orden: 5
icono: info
roles: [todos]
actualizado: 2026-11-16
estado: verificado
fuente: frontend/src/components/ui/ServerStatusBanner.jsx, docs/06_DESPLIEGUE/CLOUDFLARE_PAGES.md
relacionados:
  - /ayuda/no-puedo-iniciar-sesion/
  - /ayuda/sin-conexion/
preguntas:
  - está muy lento
  - tarda mucho en entrar
  - dice que el servidor se está despertando
  - la base de datos no responde
---

## Qué pasa

El servidor del Gestor JAL usa un plan gratuito que se pone en reposo tras un rato sin uso. La primera petición lo despierta y eso puede tardar **hasta un minuto**. Verás: «El servidor se está despertando tras un rato sin uso. Puede tardar hasta un minuto; seguimos intentando.»

## Qué hacer

Espera sin cerrar la página. Si estabas iniciando sesión y aparece «El servidor no terminó de despertar», inténtalo otra vez.

## Si dice que la base de datos no responde

«La base de datos no responde. Puedes seguir mirando, pero guardar o buscar fallará hasta que se restablezca.» Espera unos minutos. Si se repite, avisa a quien administra.
