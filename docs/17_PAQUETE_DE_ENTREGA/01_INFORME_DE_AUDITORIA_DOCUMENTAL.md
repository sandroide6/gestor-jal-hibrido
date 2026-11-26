# Informe de auditoría documental

**Fecha:** 26-11-2026 · **Código comparado:** `main`, commit `f983d77` · **Alcance:** toda la documentación del repositorio (README, `docs/` 00 a 14, `docs/design/`, `SECURITY.md`, `CHANGELOG.md`, READMEs de backend y frontend), el plan maestro de distribución (PR #58, `docs/15_DISTRIBUCION/`), el portal público, la carpeta jurídica y las auditorías y entregas guardadas en la carpeta del proyecto.

## 1. Método

1. Lectura de los documentos y comparación con el código: rutas reales de `backend/src/routes/*.js`, migraciones (38), variables de entorno usadas en `backend/src`, flujos de `frontend/src`, workflows de `.github/workflows/`.
2. Ejecución de pruebas no destructivas en una base local vacía: lint, migraciones, 590 pruebas del backend, 154 del frontend, compilación con portal y 15 pruebas del portal. Todo en verde ([evidencia](evidencias/2026-11-26-pruebas.txt)).
3. Verificación en producción, solo lectura: aplicativo, portal y `/v1/health` responden 200; 53 páginas del portal y 86 enlaces internos sin errores ([evidencia](evidencias/2026-11-26-verificaciones.txt)).
4. Revisión de enlaces relativos de todos los Markdown del repositorio (script propio).
5. Búsqueda de información sensible: correos, números de identificación, claves y tokens en documentación y portal.
6. Lectura de los límites de Render y Supabase en su página oficial el 26-11-2026; los demás límites se toman del plan maestro, leídos el mismo día.
7. Revisión de licencias de dependencias con `license-checker` y de vulnerabilidades con `npm audit`.

No se modificó código del aplicativo, infraestructura, licencia ni producción.

## 2. Resultado general

La documentación es **amplia y en general honesta**: marca lo no verificado, separa propuestas de hechos y el portal público no afirma aprobaciones que no existen. Sus problemas son de **vigencia y dispersión**: se escribió por capas (octubre, 17-11, 24-11, 26-11) y las capas anteriores no siempre se marcaron como superadas. No había un único documento que dijera qué leer, qué está vigente y qué falta.

| Tipo de hallazgo | Hallazgos | Corregidos en este paquete | Pendientes |
|---|---|---|---|
| Información desactualizada (DES) | 12 | 10 | AD-19 (changelog y etiquetas), AD-24 (tutoriales) |
| Funciones documentadas que ya no existen (INE) | 2 | 2 | — |
| Funciones existentes sin documentar (SIN) | 2 | 2 | — |
| Contradicciones (CON) | 3 | 1 | AD-20 (nombre del autor), AD-22 (PR #58) |
| Afirmaciones sin evidencia o inexactas (EVI) | 3 | 2 | AD-21 (carpeta jurídica, fuera del repositorio) |
| Configuraciones no explicadas (CFG) | 2 (7 variables) | 2 | — |
| Enlaces rotos (ENL) | 1 | 1 | — |
| Documentos faltantes (FAL) | 2 (10 documentos) | 2 | — |
| Información sensible expuesta | 0 | — | — |

Algunos hallazgos tienen dos tipos (por ejemplo AD-04); se cuentan en ambos.

## 3. Hallazgos

Tipo: **DES** desactualizado · **INE** función documentada que no existe · **SIN** función existente sin documentar · **CON** contradicción · **EVI** afirmación sin evidencia · **CFG** configuración no explicada · **ENL** enlace roto · **FAL** documento faltante.

| ID | Documento | Tipo | Hallazgo | Acción | Estado |
|---|---|---|---|---|---|
| AD-01 | `docs/03_ARQUITECTURA/API.md` | INE | Listaba `POST /v1/chat`, retirado el 19-11-2026 | Fila eliminada | Corregido |
| AD-02 | `docs/03_ARQUITECTURA/API.md` | SIN | Faltaban `POST /documents/:id/anular`, `GET /reports/libro-radicacion`, `/auth/google/*`, `/health/live`, copias por documento, credencial y rutas del agente de respaldo, código 410 | Agregadas, con fecha de actualización | Corregido |
| AD-03 | `docs/03_ARQUITECTURA/API.md` | DES | `DELETE /documents/:id` descrito como «borrado lógico»; hoy responde 410 y pide «Anular» | Corregido | Corregido |
| AD-04 | `docs/04_PRODUCTO/MANUAL_FUNCIONAL.md` | INE / SIN | Incluía el asistente de chat; faltaban ingreso con Google, anulación y libro de radicación; Drive aparecía «bloqueado» aunque está verificado en producción | Catálogo actualizado | Corregido |
| AD-05 | `README.md` | DES | Conteo de pruebas 522 y 136 (hoy 590 y 154) | Actualizado con evidencia | Corregido |
| AD-06 | `README.md` | DES | «El portal se publica con su workflow»: desde la PR #48/#49 se compila dentro de Cloudflare Pages | Corregido | Corregido |
| AD-07 | `README.md` | FAL | No llevaba a un índice por tipo de lector | Enlace al índice maestro | Corregido |
| AD-08 | `backend/README.md` | ENL | Enlace a `../.env.example` (no existe) | Apunta a `backend/.env.example` | Corregido |
| AD-09 | `docs/06_DESPLIEGUE/INSTALACION_Y_DESPLIEGUE.md` | CFG | No explicaba `PROXY_SHARED_SECRET`, `GOOGLE_LOGIN_CLIENT_ID`, `DOCS_PER_10_MIN`, `JAL_ZONA_HORARIA` ni las variables del depósito temporal | Filas agregadas | Corregido |
| AD-10 | `backend/.env.example` | CFG | Faltaban `PROXY_SHARED_SECRET` y `DOCS_PER_10_MIN` | Agregadas comentadas, sin valores | Corregido |
| AD-11 | `docs/06_DESPLIEGUE/INSTALACION_Y_DESPLIEGUE.md` | DES | Modalidad nube «no probada (sin acceso)» y mención a Vercel en `ALLOWED_ORIGINS` | Actualizado | Corregido |
| AD-12 | `docs/07_OPERACION/RUNBOOK_INCIDENTES.md` | DES | El paso de vuelta atrás del frontend era para Vercel | Paso de Cloudflare Pages | Corregido |
| AD-13 | `docs/10_LEGAL_Y_LICENCIAS/COMPONENTES_DE_TERCEROS.md` | DES | Seguía listando Tailscale, Llama/Ollama y paquetes de Python retirados | Marcados como retirados | Corregido |
| AD-14 | `SECURITY.md` | DES / EVI | Pedía usar «staging» (retirado); el reporte privado depende de una opción de GitHub cuyo estado no consta | Corregido; anotado como pendiente de validación | Corregido |
| AD-15 | `docs/00_LEEME/INDICE_GENERAL.md` | DES | Versión del 31-10; «tres modalidades» de instalación; sin `15_` ni `17_`; sin Cloudflare ni Google | Sección vigente al inicio y entradas corregidas | Corregido |
| AD-16 | `00_LEEME/RESUMEN_EJECUTIVO.md`, `ESTADO_REAL_DEL_PROYECTO.md`, `AUDITORIA_2026-10.md`, `12_ENTREGA/INVENTARIO_ENTREGABLES.md`, `13_CIERRE/PROJECT_STATUS.md`, `PRODUCTION_READINESS.md`, `DELIVERY_CHECKLIST.md` | DES | Fotos de fechas anteriores sin aviso de que fueron superadas | Aviso de vigencia en la primera línea, sin borrar contenido | Corregido |
| AD-17 | `docs/12_ENTREGA/PENDIENTES_DE_ENTREGA.md` | DES | P-05 a P-09, P-16 y P-18 ya resueltos y no marcados | Aviso con lo resuelto; P-19 sigue abierto | Corregido |
| AD-18 | `docs/13_CIERRE/PRODUCTION_READINESS.md` | EVI | «Respaldo automático sin verificar»: hoy hay 8 ejecuciones programadas seguidas con éxito | Anotado en el aviso de vigencia | Corregido |
| AD-19 | `CHANGELOG.md` | DES | No registra las correcciones de seguridad de la PR #56; 5 secciones «Sin publicar»; ninguna etiqueta en Git | No se cambia aquí: se cierra al etiquetar `v2.2.0` (N1-02) | **Pendiente** |
| AD-20 | `README.md` / PR #46 | CON | Autor «Santiago Echeverri» en el README, «Santiago Andrés Echeverri» en la PR #46 y «Santiago Andrés Echeverri Montoya» como nombre completo | Recomendación de unificar al publicar la licencia | **Pendiente (decisión del autor)** |
| AD-21 | Carpeta jurídica, `LEEME-PRIMERO.md` (21-11) | EVI | Dice que la licencia MIT «quedó hecha»; no está en `main` | Anotado en el [informe de licenciamiento](06_LICENCIAMIENTO_OPEN_SOURCE.md); el archivo está fuera del repositorio | **Pendiente** (corregir en la carpeta del proyecto) |
| AD-22 | PR #58, `13_TRANSFERENCIA_TECNOLOGICA.md` paso 9 | CON | Usa «versión visible en `/v1/health`» como evidencia; desde la PR #56 (B-10) la salud ya no muestra la versión, a propósito | Señalado aquí; corregir en la PR #58 antes de fusionarla (usar el commit en Render o la etiqueta) | **Pendiente** (otra PR) |
| AD-23 | Material de divulgación y propuesta ejecutiva | CON | Riesgo de presentar el proyecto como «Open Source» o gratuito garantizado | Fórmulas recomendadas en el [resumen ejecutivo](11_RESUMEN_EJECUTIVO_INSTITUCIONAL.md) | Corregido en este paquete |
| AD-24 | `docs/05_TUTORIALES/` y portal | DES | Videos sin voz ni subtítulos; parte de las capturas muestra la interfaz anterior | Mejora N2-02 | **Pendiente** |
| AD-25 | Documentos pedidos que no existían | FAL | Alcance y limitaciones; gratuidad; licenciamiento abierto; matriz de completitud; responsabilidades; comparación de madurez; hoja de ruta por niveles; informe final; índice por lector | Creados en esta carpeta | Corregido |

## 4. Revisión de información sensible

- No se encontraron claves, tokens, certificados ni cadenas de conexión en documentos, portal o historial revisado.
- Los únicos correos reales son los institucionales de la JAL (en `14_CONFIGURACION_INSTITUCIONAL/`), que son públicos en sus plantillas. Los de ediles con relleno (`correo@parcialN.com`) no son reales.
- No hay números de identificación de ciudadanos en la documentación.
- Material con datos o accesos que **no** debe entregarse a funcionarios ni publicarse: `configuracion-real-2026-11-24/configuracion-comuna12.privado.json`, `respaldo-produccion/`, `auditoria-juridica-2026-11-20/ANEXO_PRIVADO_TITULARIDAD.md` (carpeta del proyecto, fuera del repositorio). El [índice maestro](14_INDICE_MAESTRO.md) los clasifica como de acceso restringido.

## 5. Lo que no se pudo revisar

- El contenido de los contratos PS 2779 e interadministrativo (no disponibles).
- Consumos reales en los paneles de Render, Supabase, Cloudflare y GitHub (requieren las cuentas).
- Inicio de sesión y emisión en producción (no se usan credenciales reales).
- Los videos se revisaron por su inventario, no cuadro a cuadro.
