# Diagnóstico técnico previo a la distribución

**Corte:** 26-11-2026 · **Código revisado:** rama `main`, commit `f983d77` (PR #57) · **Método:** lectura del código y de la documentación del repositorio, de las auditorías del proyecto y de los hilos de trabajo anteriores. No se tocó producción ni se leyeron datos reales.

Este documento no repite las auditorías: resume su estado vigente y clasifica cada componente pensando en **llevar el aplicativo a otras JAL**. El detalle está en los documentos enlazados.

## Cómo leer la clasificación

| Clase | Significado para la distribución |
|---|---|
| **Listo** | Sirve tal cual para otra JAL |
| **Configurar** | Funciona, pero cada JAL debe configurarlo (no hay que programar) |
| **Mejorar** | Funciona para una JAL; para varias necesita un cambio de código acotado |
| **Riesgo** | Funciona, pero puede fallar o costar si crece o si cambia un proveedor |
| **Impide** | Mientras no se resuelva, no se debe entregar a otra JAL |

Marcas de evidencia: **[Verificado]** con prueba o lectura directa · **[Documentado]** según un documento del proyecto, sin comprobación propia hoy · **[Estimación]** cálculo propio · **[Pendiente]** no se pudo comprobar.

## 1. Arquitectura real

```
Navegador (PWA) ──HTTPS──> Cloudflare Pages: frontend React + portal + proxy /v1 (Pages Functions)
                               └──> Render (plan free, Oregon): backend Node/Express en Docker + LibreOffice
                                       ├──> Supabase (plan free, us-west-2): PostgreSQL + Storage temporal
                                       └──> Google Drive de la JAL (permiso drive.file): documentos definitivos
GitHub Actions: CI, respaldo cifrado 2 veces al día, monitor/keepalive, prueba del portal
cron-job.org: despertador de Render (6:00 y 6:30 a. m.)
```

Fuente: [`README.md`](../../README.md), [`render.yaml`](../../render.yaml), [`docs/13_CIERRE/MAINTENANCE_GUIDE.md`](../13_CIERRE/MAINTENANCE_GUIDE.md) [Verificado en el código].

## 2. Clasificación por componente

| # | Componente | Estado real | Evidencia | Clase |
|---|---|---|---|---|
| 1 | Frontend React/PWA | En producción en `gestor-jal.pages.dev`; rediseño accesible (axe-core sin violaciones en 14 pantallas) | `frontend/`, `docs/design/11-validacion-visual-y-funcional.md` | **Listo** |
| 2 | Nombre de la JAL en pantalla | Sale de una variable de compilación (`VITE_JAL_NOMBRE`, por defecto «JAL Comuna 12 · La América»), no de la base | `frontend/src/components/ui/AppLayout.jsx:16`, `AuthShell.jsx:5`, `HabeasDataPage.jsx:42` | **Mejorar** (impide compartir un mismo frontend entre JAL) |
| 3 | Backend Node/Express | En producción; 522 pruebas de backend en la CI | `backend/`, `README.md` | **Listo** |
| 4 | Base de datos | PostgreSQL en Supabase; 38 migraciones reversibles; cada tabla con `jal_id` | `backend/migrations/` | **Listo** para una base por JAL |
| 5 | Aislamiento entre JAL en una misma base | Filtro por `jal_id` en cada consulta, verificado con dos JAL (S27–S34). La base no lo impone (RLS sin políticas) | `docs/08_REPLICACION/ESTRATEGIA_MULTIJAL.md` (MJ-04) | **Mejorar** |
| 6 | Alta de una JAL nueva | No hay pantalla ni comando que **cree** una JAL. `configurar-jal.js` configura una JAL que ya existe | `backend/scripts/configurar-jal.js`; MJ-01 | **Mejorar** |
| 7 | Almacenamiento de documentos | Postgres como bandeja temporal; se vacía cuando hay dos copias verificadas (Drive, Storage o equipo local). Lectura con verificación de huella | `backend/src/services/documentStorageService.js` (`releaseIfSafe`) | **Configurar** (cada JAL conecta su Drive) |
| 8 | Google Drive por JAL | Tokens OAuth cifrados guardados por JAL en `jals.config`; el proyecto OAuth de Google es uno por servidor | `docs/03_ARQUITECTURA/MODELO_DE_DATOS.md`, MJ-05 | **Configurar** |
| 9 | Autenticación | Contraseña con bloqueo, JWT RS256 en cookies `HttpOnly` con CSRF, 2FA TOTP opcional, ingreso con Google solo para cuentas existentes, cambio obligatorio de la contraseña inicial | `CHANGELOG.md` (secciones de seguridad e ingreso con Google) | **Listo** |
| 10 | Roles y permisos | Administrador, edil y auxiliar, verificados con pruebas de integración | `docs/14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md` §2 | **Listo** |
| 11 | Superadministración entre JAL | No existe un rol que cree JAL ni que vea el estado de todas | MJ-01 | **No necesario** con una instalación por JAL (la coordinación vigila con M-13) |
| 12 | Generación de documentos | docxtemplater + LibreOffice; PDF y Word; firma registrada; sin conexión en el navegador | `documentGeneratorService.js`, `clientDocumentGenerator.js` | **Listo** |
| 13 | Plantillas | 5 plantillas oficiales de la Comuna 12 dentro de la imagen (`backend/plantillas/`); cada JAL puede subir las suyas desde el panel (tienen prioridad) | `CONFIGURACION_INSTITUCIONAL.md` §1 y §4 | **Configurar** |
| 14 | Contenido de las plantillas | Riesgo jurídico: competencia de la JAL para «certificar residencia» y citas normativas inexactas | Informe jurídico del 20-11-2026, §8 (carpeta del proyecto) | **Riesgo** (lo decide cada JAL con su asesor) |
| 15 | Radicación | Consecutivo por JAL, año y serie; único por JAL (migración 33); anulación en vez de borrado y libro de radicación (Acuerdo AGN 001 de 2024); año en hora de Colombia; convención `JALC<n>` | `docs/14_CONFIGURACION_INSTITUCIONAL/RADICADOS.md` | **Configurar** (código propio por JAL) |
| 16 | Firma al crear el documento (hallazgo A-3) | El servidor acepta una imagen de firma enviada al crear y la usa en lugar de la del edil. Pendiente por decisión de Albert | Auditoría de seguridad del 26-11-2026 | **Riesgo** (debe cerrarse antes de entregar a otra JAL) |
| 17 | Seguridad general | Auditoría del 26-11-2026: 21 hallazgos (3 altos, 8 medios, 10 bajos); corregidos todos menos A-3 (PR #56); acceso directo a Render bloqueado con clave compartida | PR #56; hilo «Corregir la seguridad» | **Listo**, salvo A-3 |
| 18 | Registro de actividades | Auditoría por JAL de acciones críticas; exportable | `auditService`, humo S21/S33 | **Listo** |
| 19 | Copias de la base | `pg_dump` cifrado 2 veces al día con restauración de prueba y alerta de tamaño; artefactos 30 días | `.github/workflows/respaldo-diario.yml` | **Riesgo**: respalda la base de la instalación y depende de la cuenta personal de GitHub |
| 20 | Restauración de una sola JAL | No existe | MJ-06 | **No necesario** con una base por JAL |
| 21 | Exportación por JAL | Zip descargable con plantillas, usuarios, documentos y PDF | Humo S36; `adminController.js` | **Listo** (base de la portabilidad) |
| 22 | Despliegue | Automático al fusionar en `main` (Render + Cloudflare); migraciones al arrancar | `render.yaml`, `MAINTENANCE_GUIDE.md` §3 | **Listo** para una instalación; **Mejorar** para actualizar muchas (versiones etiquetadas y rama `estable`) |
| 23 | Versiones | `CHANGELOG.md` con varias secciones «Sin publicar»; etiquetas `vX.Y.Z` no creadas (no se pudieron subir desde el entorno de trabajo) | `CHANGELOG.md`, `PRODUCTION_READINESS.md` §5 | **Mejorar** (requisito para distribuir versiones) |
| 24 | Monitoreo y avisos | Monitor de GitHub una vez por hora, webhook de avisos, `/health` | `keepalive.yml` | **Riesgo**: GitHub omite cron; depende de cron-job.org con cuenta personal |
| 25 | Automatizaciones externas | cron-job.org llama al Deploy Hook de Render para despertarlo; **cada llamada dispara una compilación** que consume minutos de build | `docs/07_OPERACION/RUNBOOK_INCIDENTES.md` §5 | **Riesgo** (ver capacidad) |
| 26 | Capacidad de procesamiento | Local (4 CPU): crear documento p95 11,7 s con ráfaga de 10; memoria pico 399 MB de 512 MB. En Render free (0,1 CPU) no se midió | Evidencia 19 (`auditoria/correcciones-2026-11/evidencias/19-carga-k6-local.txt`) | **Riesgo** [Pendiente medir en Render] |
| 27 | Dependencias de terceros | 0 vulnerabilidades de producción en la última auditoría; Dependabot mensual; módulo de imágenes sin mantenimiento | `docs/10_LEGAL_Y_LICENCIAS/COMPONENTES_DE_TERCEROS.md` | **Listo** con vigilancia |
| 28 | Documentación | Amplia (técnica, operación, legal, configuración, portal con tutoriales). Faltaba el plano de distribución (esta carpeta). La investigación territorial está en la PR #45, sin fusionar | `docs/00_LEEME/INDICE_GENERAL.md` | **Listo** al fusionar esta carpeta |
| 29 | Licencia en el repositorio | `main` dice «Todos los derechos reservados» en el README. La licencia MIT a nombre del autor está **preparada en la PR #46, sin fusionar** | `README.md` (sección Licencia), PR #46 | **Impide** (sin licencia publicada nadie más puede instalarlo legalmente) |
| 30 | Titularidad frente a la I.U. Pascual Bravo y el Distrito | Indeterminada mientras no se lea el contrato PS 2779 | Informe jurídico del 20-11-2026, §6 | **Impide** la replicación a otras JAL |
| 31 | Responsable del tratamiento de datos | No designado (probablemente el Distrito) | `PREGUNTAS_Y_AUTORIZACIONES.md` B-1 | **Impide** usar datos reales en una JAL nueva |
| 32 | Cuentas de servicio | GitHub, Cloudflare, Render, Supabase y cron-job.org a nombre personal | `GUIA_DE_TRANSFERENCIA_TECNICA.md` §1 | **Impide** la entrega institucional (no impide un piloto controlado) |
| 33 | Límites gratuitos | Toda la operación es gratis hoy, con límites que se agotan si se multiplican las instalaciones en una misma cuenta | [05_INFRAESTRUCTURA_GRATUITA.md](05_INFRAESTRUCTURA_GRATUITA.md) | **Riesgo** |
| 34 | PR abiertas | #42 (depuración visual), #45 (investigación territorial), #46 (licencia MIT), #47 (minimización de datos en el navegador) | GitHub | **Configurar**: decidir cuáles se fusionan antes de distribuir |

## 3. Resumen

| Clase | Componentes |
|---|---|
| Listo | 1, 3, 4, 9, 10, 12, 17 (salvo A-3), 18, 21, 22 (una instalación), 27, 28 |
| Configurar | 7, 8, 13, 15, 34 |
| Mejorar | 2, 5, 6, 11, 20, 22 (muchas instalaciones), 23 |
| Riesgo | 14, 16, 19, 24, 25, 26, 33 |
| Impide | 29, 30, 31, 32 |

**Conclusión técnica.** El software está maduro para la JAL Comuna 12 y sirve, sin reescribirlo, como base para otras JAL. Lo que impide distribuirlo hoy **no es técnico**: falta publicar la licencia, aclarar la titularidad, designar al responsable de los datos y pasar las cuentas a manos institucionales. Lo técnico pendiente es acotado y está descrito en [09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md](09_SISTEMA_DE_CONFIGURACION_Y_VERSIONES.md).

## 4. Datos que no se pudieron comprobar

| Dato | Por qué importa | Cómo obtenerlo (sin cambiar nada) |
|---|---|---|
| Tamaño actual de la base y bytes reales por documento | Confirma el margen de una instalación gratuita | Leer el resumen del último «Respaldo diario» en GitHub Actions (imprime el tamaño) |
| Horas de Render consumidas en el mes y otros servicios del mismo workspace | Las 750 h son por workspace | Render › Billing |
| Minutos de GitHub Actions y almacenamiento de artefactos consumidos | El repositorio es privado: 12 USD de cómputo y 500 MB de artefactos al mes | GitHub › Settings › Billing |
| Minutos de build de Render consumidos por el despertador | 500 min al mes en el workspace Hobby | Render › Billing |
| Tiempo real de creación de un documento en Render | Define cuántas JAL pueden emitir a la vez | Medir con un documento de prueba en la JAL piloto |
| Volumen mensual de documentos de la Comuna 12 | El radicado se reinició el 25-11-2026: todavía no hay historia | Leer el libro de radicación al cerrar diciembre |
