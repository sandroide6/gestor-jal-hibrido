# Gestor JAL — Sistema de gestión documental

Aplicativo web con el que la Junta Administradora Local (JAL) de la Comuna 12 – La América, en Medellín, emite sus documentos oficiales (certificados, constancias, citaciones, comunicados) con número de radicado, firma registrada y copia en PDF y Word, y lleva el registro de quién hizo qué.

**Versión:** 2.1.0 · **Estado:** en producción, versión candidata de cierre (ver [`docs/13_CIERRE/PROJECT_STATUS.md`](docs/13_CIERRE/PROJECT_STATUS.md)).

| Qué | Dónde |
|---|---|
| Aplicativo (personal de la JAL) | https://gestor-jal.pages.dev |
| Portal público de ayuda, tutoriales y documentación | https://gestor-jal.pages.dev/portal/ |
| Paquete de entrega: qué leer según quién es usted | [`docs/17_PAQUETE_DE_ENTREGA/14_INDICE_MAESTRO.md`](docs/17_PAQUETE_DE_ENTREGA/14_INDICE_MAESTRO.md) |
| Estado del proyecto, auditoría y entrega | [`docs/17_PAQUETE_DE_ENTREGA/`](docs/17_PAQUETE_DE_ENTREGA/) (26-11-2026) y [`docs/13_CIERRE/`](docs/13_CIERRE/) (17-11-2026) |
| Índice de toda la documentación | [`docs/00_LEEME/INDICE_GENERAL.md`](docs/00_LEEME/INDICE_GENERAL.md) |

---

## Qué hace

| Módulo | Descripción |
|---|---|
| Crear documento | Formulario por pasos según el tipo de documento, revisión antes de emitir, radicado consecutivo, DOCX y PDF |
| Inicio por tareas | Un botón por tipo de documento y «Mis documentos recientes» con descarga |
| Buscar y revisar | Búsqueda con filtros; los ediles marcan los documentos como revisados |
| Tipos de documento | Plantillas `.docx` con campos y validaciones configurables desde el panel |
| Usuarios y roles | Administrador, edil y auxiliar; cambio de contraseña obligatorio al primer ingreso; verificación en dos pasos opcional |
| Auditoría y reportes | Registro de acciones; reportes por tipo, usuario y día con descarga en Excel |
| Copias de los documentos | Cada documento se guarda en Google Drive de la JAL, en un depósito temporal (Supabase Storage) y, si se instala el agente, en un equipo de la JAL |
| Respaldo de la base | Copia diaria cifrada con restauración de prueba automática (GitHub Actions) |
| Sin conexión | PWA: si se cae la red, el documento se prepara en el navegador y se sincroniza sin duplicar radicados |

## Arquitectura en producción

```
Navegador ──HTTPS──> Cloudflare Pages (frontend React + proxy /v1)
                         └──> Render (backend Node/Express en Docker, LibreOffice)
                                 ├──> Supabase PostgreSQL (datos) y Storage (temporal)
                                 └──> Google Drive de la JAL (documentos definitivos)
GitHub Actions: CI en cada PR, respaldo diario cifrado, monitor/keepalive y prueba del portal (publicado dentro de la app en Cloudflare Pages)
```

Detalle: [arquitectura](docs/03_ARQUITECTURA/ARQUITECTURA_GENERAL.md) · [modelo de datos](docs/03_ARQUITECTURA/MODELO_DE_DATOS.md) · [API](docs/03_ARQUITECTURA/API.md) · [decisiones](docs/03_ARQUITECTURA/DECISIONES_ARQUITECTONICAS.md).

| Capa | Tecnología |
|---|---|
| Frontend | React 18, Vite 5, Tailwind 3, React Router 7, Zustand, Workbox (PWA), IndexedDB |
| Backend | Node.js 20+ (imagen con Node 24), Express 4, Sequelize 6, Joi, helmet, JWT RS256 en cookies httpOnly con CSRF |
| Base de datos | PostgreSQL (Supabase en producción, 16/17 en pruebas) |
| Documentos | docxtemplater y LibreOffice (PDF) |
| Portal | Generador estático propio (`portal/`) |

## Estructura

```
backend/     API (src/: rutas → controladores → servicios → modelos), migraciones, seeders, plantillas .docx
frontend/    Aplicativo React; functions/ y cloudflare/ = proxy de Cloudflare Pages; public/_headers = cabeceras de seguridad
portal/      Portal público (contenido en Markdown, build.mjs)
deploy/      Imagen de Render, generador de claves y scripts de respaldo y restauración
e2e/         Prueba de punta a punta del flujo principal (Playwright)
carga/       Prueba de carga (k6), solo contra bases de prueba
scripts/     Agente de respaldo en un equipo de la JAL (scripts/windows/ lo instala)
docs/        Documentación técnica, funcional, legal y de entrega
```

## Instalación para desarrollo

Requisitos: Node.js 20 o superior, PostgreSQL 14 o superior y, para generar PDF, LibreOffice.

```bash
# Backend
cd backend
cp .env.example .env            # completar DATABASE_URL, JWT_SECRET, ENCRYPTION_KEY y ADMIN_INITIAL_PASSWORD
npm ci
npx sequelize-cli db:migrate && npx sequelize-cli db:seed:all
npm run dev                     # http://localhost:3001

# Frontend (otra terminal)
cd frontend
cp .env.example .env            # VITE_API_URL=/v1
npm ci
npm run dev                     # http://localhost:5173 (reenvía /v1 al backend)
```

Usuario inicial: `admin@jal.gov.co` con la contraseña de `ADMIN_INITIAL_PASSWORD`. El sistema obliga a cambiarla en el primer ingreso. En producción el seeder se niega a correr sin esa variable.

Archivos de ejemplo de configuración: [`backend/.env.example`](backend/.env.example), [`frontend/.env.example`](frontend/.env.example), [`deploy/render/.env.example`](deploy/render/.env.example), [`render.yaml`](render.yaml). Nunca subas un `.env` real (están en `.gitignore`).

## Pruebas

```bash
cd backend && npm run lint && npm test      # necesita PostgreSQL (DATABASE_URL); 590 pruebas
cd frontend && npm run lint && npm test && npm run build   # 154 pruebas
cd portal && npm ci && npm run verify                  # 15 pruebas
```

La CI (`.github/workflows/ci.yml`) corre además el ensayo de respaldo y restauración con PostgreSQL 17, la imagen Docker de Render con un PDF real y la prueba E2E en Chromium. Última corrida completa registrada: 26-11-2026, todo en verde ([evidencia](docs/17_PAQUETE_DE_ENTREGA/evidencias/2026-11-26-pruebas.txt)); informe anterior: [`docs/13_CIERRE/TEST_REPORT.md`](docs/13_CIERRE/TEST_REPORT.md).

## Despliegue

Un cambio fusionado en `main` se publica solo: Render reconstruye el backend (las migraciones corren al arrancar) y Cloudflare Pages el frontend junto con el portal (`/portal/`), que se compila dentro de la misma publicación. Guías: [Cloudflare Pages](docs/06_DESPLIEGUE/CLOUDFLARE_PAGES.md), [instalación y despliegue](docs/06_DESPLIEGUE/INSTALACION_Y_DESPLIEGUE.md). Operación, respaldo, incidentes y vuelta atrás: [`docs/13_CIERRE/MAINTENANCE_GUIDE.md`](docs/13_CIERRE/MAINTENANCE_GUIDE.md).

## Versiones

[Versionamiento semántico](https://semver.org/lang/es/). Los cambios están en [`CHANGELOG.md`](CHANGELOG.md). Cada versión publicada lleva una etiqueta `vX.Y.Z` en Git.

## Seguridad

Para reportar una vulnerabilidad, ver [`SECURITY.md`](SECURITY.md). Informe de seguridad: [`docs/13_CIERRE/SECURITY_REPORT.md`](docs/13_CIERRE/SECURITY_REPORT.md).

## Licencia y derechos

**Copyright © 2026 Santiago Echeverri. Todos los derechos reservados.**

Este software fue desarrollado por **Santiago Echeverri** para la Junta Administradora Local (JAL) de Medellín.

Queda prohibida la reproducción, distribución o modificación total o parcial de este software sin autorización expresa y por escrito del autor. El uso del sistema está restringido a los fines administrativos de la JAL para la cual fue creado.

Que el código sea visible en GitHub no concede ninguna licencia. Los escudos y símbolos incluidos en las plantillas pertenecen a sus titulares. Las bibliotecas de terceros conservan sus propias licencias ([inventario](docs/10_LEGAL_Y_LICENCIAS/COMPONENTES_DE_TERCEROS.md)). La titularidad y el modelo de licencia están en revisión: ver [`docs/13_CIERRE/LEGAL_AND_LICENSING.md`](docs/13_CIERRE/LEGAL_AND_LICENSING.md).

> **Autor:** Santiago Echeverri · **Proyecto:** Gestor JAL — Sistema de Gestión Documental · **Año:** 2026
