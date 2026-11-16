---
titulo: Tecnologías
descripcion: Lenguajes, bibliotecas y servicios que usa el Gestor JAL y el portal.
orden: 2
roles: [administrador]
actualizado: 2026-11-16
estado: verificado
fuente: frontend/package.json, backend/package.json, portal/package.json
relacionados:
  - /documentacion/tecnica/arquitectura/
  - /documentacion/tecnica/integraciones/
preguntas:
  - en qué está hecho
  - qué tecnologías usa
  - stack
---

## Aplicativo

| Capa | Tecnología |
|---|---|
| Interfaz | React 18, Vite, Tailwind CSS, React Router 7, Zustand, Workbox (PWA), IndexedDB |
| Generación sin conexión | docxtemplater, PizZip, docx, pdf-lib (se cargan solo cuando hacen falta) |
| API | Node.js 20 o superior, Express 4, Sequelize 6, Joi, helmet, express-rate-limit |
| Documentos en el servidor | docxtemplater con módulo de imagen; PDF con LibreOffice |
| Base de datos | PostgreSQL |
| Tipografías | Public Sans y Source Serif 4, autoalojadas |
| Pruebas | Vitest, Supertest, Testing Library y una prueba de punta a punta en Chromium |

## Portal

Un generador estático propio en Node (`portal/build.mjs`) con una sola dependencia de compilación: `marked`, para convertir Markdown. Las tipografías se copian de los paquetes de Fontsource. El buscador corre en el navegador, sin servicios externos.
