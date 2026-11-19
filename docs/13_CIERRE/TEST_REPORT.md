# Informe de pruebas — Gestor JAL 2.1.0

**Fecha:** 17-11-2026 · Entorno: contenedor Linux limpio, Node 22.23, PostgreSQL 16.15, LibreOffice 7, Chromium (Playwright 1.63). Datos **ficticios**. Solo se marca como pasada una prueba que se ejecutó.

## 1. Resultados

| Tipo | Qué se ejecutó | Resultado | Evidencia |
|---|---|---|---|
| Instalación desde cero | `npm ci` en backend, frontend y portal; base nueva; 30 migraciones + 2 seeders | ✅ Sin errores | — |
| Lint | `npm run lint` backend y frontend | ✅ 0 errores, 0 avisos (había 2 avisos en el backend: corregidos) | — |
| Unitarias + integración, backend | `npx vitest run` con PostgreSQL real (48 archivos, incluidas pruebas de integración con base real) | ✅ **522/522** · cobertura de líneas 77 % | — |
| Unitarias, frontend | `npx vitest run` (17 archivos) | ✅ **136/136** | — |
| Compilación | `npm run build` (frontend) | ✅ precarga 1,6 MB, 47 archivos | — |
| Portal | `npm run verify` (compila 54 páginas, revisa enlaces y datos sensibles, 14 pruebas) | ✅ 14/14 | — |
| End-to-end | `e2e/flujo-principal.mjs`: contraseña inicial → aceptar política → cambio obligatorio → crear Certificado de Residencia → radicado → PDF real → perfil y reportes → contraseña vieja rechazada | ✅ **10/10**, con la CSP de producción activa y sin errores de JavaScript | [`e2e-flujo-principal.txt`](../11_CALIDAD/evidencias/2026-11-17/e2e-flujo-principal.txt) |
| Regresión | Suites completas después de cada cambio de esta versión | ✅ | — |
| Accesibilidad | axe-core (WCAG 2.0/2.1/2.2 A y AA) en 15 pantallas × 2 tamaños (1440 px y 390 px) | ✅ 0 violaciones (había 1 en Copias de seguridad, celular: corregida); sin desborde horizontal | [`accesibilidad-axe.txt`](../11_CALIDAD/evidencias/2026-11-17/accesibilidad-axe.txt) |
| Seguridad | Búsqueda de secretos en todo el historial; `npm audit`; cabeceras en vivo; CSP con violaciones = falla de la E2E; pruebas de seguridad del backend (CSRF, CORS, roles, revocación, hosts bloqueados) dentro de las 522 | ✅ sin secretos; backend 5 moderadas de herramienta, frontend 0 en producción | [SECURITY_REPORT.md](SECURITY_REPORT.md) |
| Recuperación | `respaldar.sh` (pg_dump cifrado con GPG) y `restaurar.sh --confirmar` en una base vacía | ✅ 13 tablas, todos los conteos coinciden | [`respaldo-restauracion.txt`](../11_CALIDAD/evidencias/2026-11-17/respaldo-restauracion.txt) |
| Compatibilidad | Chromium de escritorio y emulación de celular de 390 px | ✅ | Capturas de la revisión de accesibilidad |
| Producción (solo lectura) | Salud del API, cabeceras, despliegues y logs de Render, conteos y asesores de Supabase, ejecuciones de Actions, portal | ✅ con hallazgos A-01, A-02, A-03 | [`produccion-solo-lectura.txt`](../11_CALIDAD/evidencias/2026-11-17/produccion-solo-lectura.txt) |

La CI de la PR repite backend, frontend, respaldo con PostgreSQL 17, imagen Docker de Render con PDF real, imagen de staging y E2E.

## 2. No ejecutado (y por qué)

| Prueba | Motivo |
|---|---|
| Carga contra Render | Es producción y el plan gratuito es compartido. La medición local del 06-11 (k6) está en la carpeta de entrega del proyecto (`auditoria/correcciones-2026-11/evidencias/19-carga-k6-local.txt`); sus tiempos son un mínimo, no la capacidad de Render |
| Firefox, Safari y celulares reales | Solo hay Chromium en el entorno |
| Modo sin conexión en un navegador real sin red | La cola y la idempotencia están cubiertas por pruebas unitarias y de integración, no por un navegador desconectado |
| Lectores de pantalla y usuarios reales de la JAL | Requiere personas (P-10, P-11) |
| Inicio de sesión y creación de documentos en producción | No se escriben contraseñas en sitios reales ni se crean documentos oficiales de prueba |
| Imagen Docker en local | La construye y prueba la CI en cada PR |
| Respaldo automático por horario | Primer horario después de la PR #36: hoy 13:13 (Colombia). Ver A-01 |

## 3. Cómo repetirlas

```bash
# Base de prueba
createdb gestor_jal_test && export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/gestor_jal_test
cd backend && npm ci && npx sequelize-cli db:migrate && npx sequelize-cli db:seed:all && npm run lint && npx vitest run --coverage
cd ../frontend && npm ci && npm run lint && npx vitest run && npm run build
cd ../portal && npm ci && npm run verify

# E2E: backend en :3001 (NODE_ENV=development, ALLOWED_ORIGINS=http://localhost:4173, base sembrada con
# ADMIN_INITIAL_PASSWORD), frontend con `npx vite preview --port 4173` (aplica la CSP)
cd ../e2e && npm install && E2E_ADMIN_PASSWORD=<la del seeder> node flujo-principal.mjs

# Respaldo y restauración (nunca contra producción)
DATABASE_URL=... BACKUP_PASSPHRASE=prueba deploy/backup/respaldar.sh /tmp/resp
TARGET_DATABASE_URL=<base vacía> BACKUP_PASSPHRASE=prueba deploy/backup/restaurar.sh /tmp/resp/*.gpg --confirmar
```
