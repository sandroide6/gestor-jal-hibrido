---
titulo: Pruebas y calidad
descripcion: Qué pruebas tiene el Gestor JAL, qué se verificó y qué falta probar.
orden: 5
roles: [administrador]
actualizado: 2026-11-16
estado: verificado
fuente: docs/11_CALIDAD/INFORME_DE_PRUEBAS.md, docs/00_LEEME/ESTADO_REAL_DEL_PROYECTO.md, .github/workflows/ci.yml
relacionados:
  - /documentacion/tecnica/versiones/
  - /documentacion/tecnica/seguridad-y-privacidad/
preguntas:
  - qué pruebas tiene
  - está probado
  - calidad del software
---

## Pruebas automáticas

- Backend: pruebas unitarias y de integración con Vitest y Supertest.
- Frontend: pruebas de componentes con Vitest y Testing Library.
- Integración continua en cada cambio: lint, migraciones, pruebas, compilación, ensayo de respaldo y restauración, y una prueba de punta a punta del flujo principal en Chromium.
- Accesibilidad: revisión automática con axe-core en las pantallas principales del rediseño.

## Lo que falta probar

- Producción real desde el entorno de revisión.
- El modo sin conexión en un navegador real sin red.
- La verificación en dos pasos con una app de autenticación real.
- Lectores de pantalla y prueba con las personas de la JAL, incluidas personas mayores.

Las cifras y evidencias de cada revisión están en `docs/11_CALIDAD/` del repositorio.
