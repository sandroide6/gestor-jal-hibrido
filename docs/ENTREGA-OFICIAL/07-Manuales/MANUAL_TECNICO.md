# Manual técnico (guía de entrada)

**Para:** el responsable técnico que recibe el Gestor JAL, o un desarrollador nuevo.
**Versión:** 2.1.0 · **Fecha:** 30-11-2026 · **Estado:** COMPLETADO (guía que enlaza la documentación técnica vigente).

Este documento **no repite** la documentación técnica. Dice qué leer, en qué orden y dónde está cada cosa. El punto de entrada para operar sigue siendo la [Guía de mantenimiento](../../13_CIERRE/MAINTENANCE_GUIDE.md).

---

## 1. Qué es, en una frase

Aplicativo web (React + Node/Express + PostgreSQL) que genera documentos Word y PDF desde plantillas `.docx`, con radicado consecutivo, firma, roles, auditoría y copias. Hay dos modalidades:

| Modalidad | Cómo corre | Estado |
|---|---|---|
| **Nube** (producción) | Cloudflare Pages (frontend + proxy `/v1` + portal) → Render (backend Docker con LibreOffice) → Supabase (PostgreSQL y Storage); Google Drive de la JAL para los documentos | En producción |
| **Local Windows** | Instalador NSIS con Node portátil, PostgreSQL 17 portátil, LibreOffice opcional y un centro de control | Probado en Linux y CI. **REQUIERE PRUEBA PRESENCIAL** en Windows ([protocolo](../06-Pruebas-y-Evidencias/PROTOCOLO_PRESENCIAL_WINDOWS.md)) |

## 2. Orden de lectura

1. [README del repositorio](../../../README.md): qué hace, arquitectura, estructura, cómo correr y probar.
2. [Arquitectura general](../../03_ARQUITECTURA/ARQUITECTURA_GENERAL.md) → [Modelo de datos](../../03_ARQUITECTURA/MODELO_DE_DATOS.md) → [API](../../03_ARQUITECTURA/API.md) → [Decisiones](../../03_ARQUITECTURA/DECISIONES_ARQUITECTONICAS.md).
3. [Estado del proyecto](../../13_CIERRE/PROJECT_STATUS.md) y [Estado real](../../00_LEEME/ESTADO_REAL_DEL_PROYECTO.md).
4. [Guía de mantenimiento](../../13_CIERRE/MAINTENANCE_GUIDE.md): mapa de servicios, rutina, cambios, vuelta atrás.
5. [Runbook de incidentes](../../07_OPERACION/RUNBOOK_INCIDENTES.md).
6. [Configuración institucional](../../14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md) y [Cómo funciona el radicado](../../14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md).

## 3. Repositorios y carpetas

| Qué | Dónde |
|---|---|
| Código (privado) | GitHub `sandroide6/gestor-jal-hibrido`, rama `main` |
| Descargas del instalador de Windows (público, sin código) | GitHub `sandroide6/gestor-jal-descargas`, Releases |
| `backend/` | API: rutas (`src/routes`) → controladores → servicios → modelos; `migrations/`, `seeders/`, `plantillas/*.docx`, `scripts/configurar-jal.js`, `config-jal/ejemplo.json` |
| `frontend/` | React (Vite). Rutas en `src/App.jsx`; menú en `src/components/ui/AppLayout.jsx`; pantallas en `src/pages/`; proxy de Cloudflare en `functions/` |
| `portal/` | Portal público de ayuda (Markdown en `content/`, capturas en `static/img/capturas/`) |
| `deploy/` | `render/` (imagen), `backup/` (respaldar y restaurar), `generar-claves.js`, `windows-local/` (instalador) |
| `e2e/`, `carga/` | Prueba de punta a punta y prueba de carga (solo bases de prueba) |
| `.github/workflows/` | `ci.yml`, `respaldo-diario.yml`, `keepalive.yml`, `portal.yml`, `instalador-windows.yml` |

Las cuentas de servicio y su traspaso a la JAL: [Traspaso de cuentas a la JAL](../../12_ENTREGA/TRASPASO_DE_CUENTAS_A_LA_JAL.md) y [Guía de transferencia técnica](../../12_ENTREGA/GUIA_DE_TRANSFERENCIA_TECNICA.md).

## 4. Cómo correrlo en un equipo de desarrollo

Pasos completos en el [README, «Instalación para desarrollo»](../../../README.md#instalación-para-desarrollo). Resumen: Node 20+, PostgreSQL 14+, LibreOffice para PDF; `backend/.env` desde `.env.example`; `npx sequelize-cli db:migrate && npx sequelize-cli db:seed:all`; `npm run dev` en backend (puerto 3001) y frontend (5173).

Versión local sin instalador (Linux, usuario no root): ver [`deploy/windows-local/LEEME.md`](../../../deploy/windows-local/LEEME.md#cómo-está-hecho).

## 5. Pruebas

| Qué | Comando o lugar |
|---|---|
| Backend | `cd backend && npm run lint && npm test` (necesita PostgreSQL) |
| Frontend | `cd frontend && npm run lint && npm test && npm run build` |
| Portal | `cd portal && npm ci && npm run verify` |
| Lanzador local | `cd deploy/windows-local/lanzador && npm ci && npm run prueba` |
| Punta a punta | `e2e/flujo-principal.mjs` (también en la CI) |
| Estrategia y casos | [Estrategia y casos de prueba](../../11_CALIDAD/ESTRATEGIA_Y_CASOS_DE_PRUEBA.md), [Informe de pruebas](../../11_CALIDAD/INFORME_DE_PRUEBAS.md), [TEST_REPORT](../../13_CIERRE/TEST_REPORT.md) |
| Pruebas con usuarios (UAT) | [Protocolo de aceptación](../06-Pruebas-y-Evidencias/PROTOCOLO_PRUEBAS_DE_ACEPTACION.md) |

Regla: solo datos ficticios; nunca contra la base de producción.

## 6. Despliegue y versiones

| Tema | Documento |
|---|---|
| Nube, desde cero | [Instalación y despliegue](../../06_DESPLIEGUE/INSTALACION_Y_DESPLIEGUE.md), [Cloudflare Pages](../../06_DESPLIEGUE/CLOUDFLARE_PAGES.md), [Despliegue híbrido](../../DESPLIEGUE_HIBRIDO.md), [Manual de instalación](MANUAL_DE_INSTALACION.md) |
| Ingreso con Google | [Ingreso con Google](../../06_DESPLIEGUE/INGRESO_CON_GOOGLE.md) |
| Publicar un cambio | [Guía de mantenimiento §3](../../13_CIERRE/MAINTENANCE_GUIDE.md#3-hacer-un-cambio) (fusionar en `main` publica solo) |
| Volver atrás | [Guía de mantenimiento §4](../../13_CIERRE/MAINTENANCE_GUIDE.md#4-volver-atrás) y [Runbook §6](../../07_OPERACION/RUNBOOK_INCIDENTES.md#6-volver-a-una-versión-anterior) |
| Instalador de Windows | [`deploy/windows-local/LEEME.md`](../../../deploy/windows-local/LEEME.md) («Publicar una versión») |
| Otra JAL | [Estrategia multi-JAL](../../08_REPLICACION/ESTRATEGIA_MULTIJAL.md) y [manuales de distribución](../../15_DISTRIBUCION/manuales/) |

## 7. Respaldo, recuperación y continuidad

- [Respaldo y restauración](../../07_OPERACION/RESPALDO_Y_RESTAURACION.md)
- [Trasladar o restaurar en otro entorno](../../07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md)
- [Programa de respaldo del equipo (Windows)](../../07_OPERACION/PROGRAMA_DE_RESPALDO_WINDOWS.md)
- [Manual de recuperación](MANUAL_DE_RECUPERACION.md) (versión sencilla, por escenario)
- [Plan de mantenimiento](../13-Mantenimiento/PLAN_DE_MANTENIMIENTO.md) y [Plan de continuidad](../13-Mantenimiento/PLAN_DE_CONTINUIDAD_OPERATIVA.md)

## 8. Seguridad y datos personales

[Revisión de seguridad](../../09_SEGURIDAD_Y_PRIVACIDAD/REVISION_DE_SEGURIDAD.md), [Protección de datos](../../09_SEGURIDAD_Y_PRIVACIDAD/PROTECCION_DE_DATOS.md), [SECURITY_REPORT](../../13_CIERRE/SECURITY_REPORT.md), [SECURITY.md](../../../SECURITY.md). Los secretos no están en el repositorio; sus nombres están en `render.yaml`, `deploy/render/.env.example` y `frontend/.env.example`.

## 9. Datos verificados en el código para esta entrega

| Tema | Comportamiento real | Fuente |
|---|---|---|
| Recuperar contraseña | No hay recuperación por correo. El administrador asigna una contraseña temporal en **Usuarios › Editar** (vence a las 72 h, `TEMP_PASSWORD_HOURS`) | `frontend/src/pages/UsersPage.jsx`, `backend/src/services/usersService.js` |
| Intentos de entrada | 10 por equipo en 15 min (429); bloqueo de la cuenta 15 min tras 30 fallos (423) | `backend/src/routes/auth.js`, `backend/src/services/authService.js` |
| Anulación | Solo administrador (`POST /documents/:id/anular`); `DELETE` responde 410 | `backend/src/routes/documents.js` |
| Emitir a nombre de un edil | Solo el rol auxiliar ve el selector | `frontend/src/pages/GeneratorPage.jsx` |
| Imprimir | No hay botón de imprimir: se descarga el PDF | `GeneratorPage.jsx`, `HomePage.jsx` |

Diferencias encontradas entre la interfaz y el servidor (para corregir en una versión futura): ver el [README de manuales](README.md#hallazgos-de-la-revisión-contra-el-código).
