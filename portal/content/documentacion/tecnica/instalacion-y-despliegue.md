---
titulo: Instalación y despliegue
descripcion: Las formas de instalar el Gestor JAL y dónde está la guía completa de cada una.
orden: 3
roles: [administrador]
actualizado: 2026-11-19
estado: implementado
fuente: docs/06_DESPLIEGUE/INSTALACION_Y_DESPLIEGUE.md, docs/06_DESPLIEGUE/CLOUDFLARE_PAGES.md, render.yaml
relacionados:
  - /documentacion/tecnica/operacion-y-diagnostico/
  - /documentacion/tecnica/portal/
preguntas:
  - cómo instalo el gestor
  - cómo se despliega
  - instalar en otra jal
---

## Modalidades

| Modalidad | Para qué | Estado |
|---|---|---|
| Nube: interfaz en Cloudflare Pages (o Vercel), API en Render, base en Supabase | Uso diario desde cualquier lugar | Documentada; la producción no se pudo verificar desde el entorno de revisión |

> La modalidad Windows local, Docker Compose y el staging se retiraron el 19-11-2026: producción no los usaba.

## Guías completas

Las instrucciones paso a paso están en el repositorio, en `docs/06_DESPLIEGUE/`: instalación y despliegue y Cloudflare Pages. Las variables de entorno obligatorias (claves de firma de sesión, cifrado, base de datos) se explican ahí; nunca se publican.
