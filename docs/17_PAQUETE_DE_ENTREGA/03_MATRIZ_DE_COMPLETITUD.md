# Matriz de completitud del paquete de entrega

**Corte:** 26-11-2026.

## Cómo se calcula el porcentaje

No es una apreciación: cada entregable se revisa contra cinco criterios verificables y el porcentaje es la proporción cumplida (cada criterio vale 20 %).

| Criterio | Se cumple cuando |
|---|---|
| C1 Existe | Hay un documento o material identificable en una ubicación conocida |
| C2 Vigente | Coincide con el código de `main` (`f983d77`) y con producción al 26-11-2026 |
| C3 Con evidencia | Sus afirmaciones importantes citan código, prueba, fuente oficial o acta |
| C4 Adecuado al público | Su destinatario lo puede usar sin otro documento (lenguaje, nivel de detalle) |
| C5 Seguro y bien ubicado | No expone datos ni secretos y está en el nivel de acceso correcto |

**Clasificación:** Completo y validado (5/5 y aprobado por el responsable) · Completo, pendiente de validación (5/5 sin aprobación, o 4/5 cuando falta solo una validación externa) · Requiere actualización · Incompleto · No existe · No aplica.

**Prioridad:** Alta = bloquea la entrega · Media = conviene antes de distribuir · Baja = mejora.

## Matriz

| # | Entregable | Ubicación | Público | Estado antes | C1 | C2 | C3 | C4 | C5 | % | Falta | Corrección | Prioridad | Evidencia | Estado final |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | README principal | `README.md` | Técnicos | Requiere actualización | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | — | Conteos, portal, índice (AD-05 a AD-07) | Media | Pruebas del 26-11 | Completo, pendiente de validación |
| 2 | Documentación técnica y arquitectura | `docs/03_ARQUITECTURA/` | Técnicos | Requiere actualización | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | — | API corregida (AD-01 a AD-03) | Media | `routes/*.js` | Completo, pendiente de validación |
| 3 | Diagramas | `ARQUITECTURA_GENERAL.md`, `MODELO_DE_DATOS.md`, `PROCESOS_HISTORIAS_Y_CASOS_DE_USO.md`, PR #58 | Técnicos | Completo | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | — | — | Baja | Mermaid y texto | Completo, pendiente de validación |
| 4 | Documentación funcional / manual de usuario | `docs/04_PRODUCTO/MANUAL_FUNCIONAL.md`, manual de PR #58, portal | Usuarios | Requiere actualización | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | — | Catálogo corregido (AD-04) | Media | Frontend | Completo, pendiente de validación |
| 5 | Manual de administración | `GUIA_DE_ADMINISTRACION.md`, manual de PR #58 | Administrador | Completo | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | — | — | Media | — | Completo, pendiente de validación |
| 6 | Instalación y configuración | `docs/06_DESPLIEGUE/`, `14_CONFIGURACION_INSTITUCIONAL/` | Técnicos | Requiere actualización | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | Instalación desde cero en cuentas nuevas sin ensayar | Variables documentadas (AD-09 a AD-11) | Alta | `render.yaml`, `.env.example` | Completo, pendiente de validación (ensayo en cuentas nuevas) |
| 7 | Infraestructura | `CLOUDFLARE_PAGES.md`, `render.yaml`, PR #58 `05_…` | Técnicos | Completo | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | — | — | Media | Fuentes oficiales 26-11 | Completo, pendiente de validación |
| 8 | Seguridad y privacidad | `09_SEGURIDAD_Y_PRIVACIDAD/`, `13_CIERRE/SECURITY_REPORT.md`, `SECURITY.md`, PR #56 | Técnicos, jurídica | Requiere actualización | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | Informe de la auditoría del 26-11 no está en el repositorio (vive en la PR #56 y su hilo) | `SECURITY.md` y limitaciones E-01 a E-07 | Media | PR #56 | Completo, pendiente de validación |
| 9 | Licencias | `10_LEGAL_Y_LICENCIAS/`, [06](06_LICENCIAMIENTO_OPEN_SOURCE.md) | Jurídica | Incompleto | ✔ | ✔ | ✔ | ✔ | ✔ | 100 el informe; **0 la licencia** | Archivo `LICENSE` | Informe creado; licencia depende de D-02 | **Alta** | `license-checker` | **Incompleto** (falta la licencia, no el informe) |
| 10 | Plan de distribución | PR #58 | Directivos | No existía en `main` | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | Fusionar | — | Alta | PR #58 | Completo, pendiente de validación (aprobación D-01) |
| 11 | Plan de implementación | PR #58 `07_…`, `08_…` | Coordinación | Ídem | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | Fusionar | — | Media | PR #58 | Completo, pendiente de validación |
| 12 | Plan de mantenimiento | `MAINTENANCE_GUIDE.md`, `07_OPERACION/`, manual de PR #58 | Responsable técnico | Requiere actualización | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | — | Runbook corregido (AD-12) | Media | — | Completo, pendiente de validación |
| 13 | Plan de capacitación | PR #58 `14_…`, `05_TUTORIALES/` | Coordinación | Completo | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | Ejecutarla con listas de asistencia | — | Media | — | Completo, pendiente de validación |
| 14 | Plan de continuidad | PR #58 `11_…`, `RESPALDO_Y_RESTAURACION.md` | Operador | Completo | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | Ensayo manual de restauración | — | Media | Respaldos del 22–26-11 | Completo, pendiente de validación |
| 15 | Documentación de APIs | `docs/03_ARQUITECTURA/API.md` | Técnicos | Requiere actualización | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | — | AD-01 a AD-03 | Media | `routes/*.js` | Completo, pendiente de validación |
| 16 | Historial de versiones | `CHANGELOG.md`, etiquetas Git | Técnicos | Requiere actualización | ✔ | ✘ | ✔ | ✔ | ✔ | 80 | Registrar PR #56; cerrar «Sin publicar»; etiqueta | N1-02 | **Alta** | `git ls-remote --tags` vacío | **Requiere actualización** |
| 17 | Evidencias de funcionamiento | `11_CALIDAD/evidencias/`, [evidencias/](evidencias/) | Supervisión | Requiere actualización | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | Prueba en producción con sesión real | Evidencias del 26-11 | Media | — | Completo, pendiente de validación |
| 18 | Tutoriales | Portal, Proyecto `tutoriales/` | Usuarios | Requiere actualización | ✔ | ✘ | ✔ | ✘ | ✔ | 60 | Voz, subtítulos, interfaz actual | N2-02 | Media | Inventario de tutoriales | **Requiere actualización** |
| 19 | Videos demostrativos | Tráiler en el portal | Público | Completo | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | Revisar condiciones de la voz sintética si se publica con licencia abierta | — | Baja | Portal | Completo, pendiente de validación |
| 20 | Presentaciones | Proyecto `MATERIAL_REUNION_EDILES.pdf`, propuesta ejecutiva (PR #58) | Ediles | Completo | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | Revisión de Albert (D-11) | — | Media | — | Completo, pendiente de validación |
| 21 | Página pública | `https://gestor-jal.pages.dev/portal/` | Público | Completo | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | — | — | Baja | 53 páginas, 0 enlaces rotos | Completo y validado (verificación del 26-11) |
| 22 | Portal de documentación | Portal, sección Documentación | Usuarios, técnicos | Completo | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | — | — | Baja | Ídem | Completo y validado |
| 23 | Actas y formatos | PR #58 `formatos/`, paquete jurídico | Coordinación | Completo en borrador | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | Firmas | — | Alta al entregar | — | Completo, pendiente de validación |
| 24 | Documentación legal e institucional | Paquete jurídico (Proyecto), `10_LEGAL_Y_LICENCIAS/` | Jurídica | Requiere actualización | ✔ | ✘ | ✔ | ✔ | ✔ | 80 | `LEEME-PRIMERO.md` dice MIT «hecha» (AD-21); decisiones de titularidad y datos | Anotado | **Alta** | — | **Requiere actualización** |
| 25 | Transferencia tecnológica | `12_ENTREGA/GUIA_…`, PR #58 `13_…` | Operador | Requiere actualización | ✔ | ✘ | ✔ | ✔ | ✔ | 80 | Paso 9 usa la versión en `/v1/health` (AD-22) | Señalado | Media | — | **Requiere actualización** (en la PR #58) |
| 26 | Alcance y limitaciones | [04](04_ALCANCE_Y_LIMITACIONES.md) | Todos | No existía | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | Revisión de Albert | Creado | Alta | — | Completo, pendiente de validación |
| 27 | Gratuidad y sostenibilidad | [05](05_GRATUIDAD_Y_SOSTENIBILIDAD.md) | Directivos | No existía | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | Consumos reales en paneles | Creado | Alta | Fuentes oficiales | Completo, pendiente de validación |
| 28 | Matriz de riesgos y restricciones | [07](07_MATRIZ_DE_RIESGOS_Y_RESTRICCIONES.md) + PR #58 `15_…` | Todos | Parcial | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | — | Creado | Media | — | Completo, pendiente de validación |
| 29 | Hoja de ruta y comparación de madurez | [08](08_HOJA_DE_RUTA_DE_MEJORAS.md), [09](09_COMPARACION_DE_MADUREZ.md) | Directivos, técnicos | Parcial (M-01 a M-13) | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | — | Creados | Baja | — | Completo, pendiente de validación |
| 30 | Responsabilidades | [10](10_RESPONSABILIDADES.md) | Directivos, jurídica | Parcial (`LEGAL_AND_LICENSING.md` §7) | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | Acuerdo con la institución | Creado | Alta | — | Completo, pendiente de validación |
| 31 | Resumen ejecutivo institucional | [11](11_RESUMEN_EJECUTIVO_INSTITUCIONAL.md) | Instituciones | Desactualizado (31-10) | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | Revisión de Albert | Creado | Alta | — | Completo, pendiente de validación |
| 32 | Índice maestro | [14](14_INDICE_MAESTRO.md) | Todos | No existía | ✔ | ✔ | ✔ | ✔ | ✔ | 100 | — | Creado | Alta | — | Completo, pendiente de validación |
| 33 | Investigación territorial | PR #45 (sin fusionar) | Directivos | — | ✔ | ✘ | ✔ | ✔ | ✔ | 80 | Actualizar con `main` | Decisión D-09 | Baja | — | Requiere actualización |
| 34 | Documentación de la modalidad Windows local, Docker Compose, staging | — | — | Retiradas | — | — | — | — | — | — | — | — | — | PR #40 y #41 | No aplica |

## Resumen

| Estado final | Cantidad |
|---|---|
| Completo y validado | 2 |
| Completo, pendiente de validación | 25 |
| Requiere actualización | 5 (historial de versiones, tutoriales, legal, transferencia, investigación territorial) |
| Incompleto | 1 (licencia) |
| No existe | 0 |
| No aplica | 1 |

«Pendiente de validación» significa que el documento está completo según los criterios, pero nadie con autoridad lo ha revisado y aprobado todavía. La aprobación es de Albert o de la institución receptora.
