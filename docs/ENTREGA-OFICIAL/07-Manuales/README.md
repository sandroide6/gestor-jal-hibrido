# 07 · Manuales

**Fecha:** 30-11-2026 · **Versión del aplicativo:** 2.1.0

## Qué hay en esta carpeta

| Documento | Para quién | Tipo | Estado |
|---|---|---|---|
| [MANUAL_DE_USUARIO.md](MANUAL_DE_USUARIO.md) | Ediles, auxiliares | Versión consolidada | COMPLETADO |
| [MANUAL_DE_ADMINISTRADOR.md](MANUAL_DE_ADMINISTRADOR.md) | Administrador de la JAL | Versión consolidada | COMPLETADO |
| [GUIA_RAPIDA_ILUSTRADA.md](GUIA_RAPIDA_ILUSTRADA.md) | Todos (para imprimir) | Nueva | COMPLETADO |
| [PREGUNTAS_FRECUENTES.md](PREGUNTAS_FRECUENTES.md) | Todos | Versión consolidada | COMPLETADO |
| [GUIA_DE_SOLUCION_DE_ERRORES.md](GUIA_DE_SOLUCION_DE_ERRORES.md) | Todos | Versión consolidada | COMPLETADO (casos Windows: REQUIERE PRUEBA PRESENCIAL) |
| [MANUAL_DE_RECUPERACION.md](MANUAL_DE_RECUPERACION.md) | Administrador y técnico | Nueva, enlaza los procedimientos técnicos | COMPLETADO (recuperar al único administrador: PENDIENTE TÉCNICO) |
| [MANUAL_DE_INSTALACION.md](MANUAL_DE_INSTALACION.md) | Técnico; persona de la JAL para Windows | Guía breve (nube) + versión sencilla (Windows) | Nube: COMPLETADO · Windows: REQUIERE PRUEBA PRESENCIAL |
| [MANUAL_TECNICO.md](MANUAL_TECNICO.md) | Técnico o desarrollador | Guía de entrada que enlaza | COMPLETADO |

## Documentos anteriores reemplazados o complementados

| Documento anterior | Situación | Lo reemplaza / complementa |
|---|---|---|
| `docs/15_DISTRIBUCION/manuales/MANUAL_DE_USUARIO.md` | **Reemplazado** para la entrega (tenía «Marcar como revisado» y una búsqueda para auxiliares que no existen así) | MANUAL_DE_USUARIO.md |
| `docs/04_PRODUCTO/MANUAL_FUNCIONAL.md` §2–§8 | **Reemplazado** en lo de uso diario (decía que todos los roles emiten a nombre de un edil y que hay una pantalla de detalle). El catálogo §1 sigue como referencia histórica | MANUAL_DE_USUARIO.md, GUIA_DE_SOLUCION_DE_ERRORES.md |
| `docs/04_PRODUCTO/GUIA_DE_ADMINISTRACION.md` | **Reemplazado** (no traía «Trasladar la JAL»; decía «Borrar definitivamente» y «borrado de documentos»; el estado de Drive estaba desactualizado) | MANUAL_DE_ADMINISTRADOR.md |
| `docs/15_DISTRIBUCION/manuales/MANUAL_DE_ADMINISTRACION.md` | **Reemplazado** para la Comuna 12; sigue sirviendo como resumen del rol para otras JAL | MANUAL_DE_ADMINISTRADOR.md |
| `portal/content/ayuda/preguntas-frecuentes.md` | **Reemplazado** para la entrega (decía que un edil puede eliminar documentos) | PREGUNTAS_FRECUENTES.md |
| `portal/content/documentacion/usuarios/mensajes-del-sistema.md` | **Complementado** (tenía 11 mensajes; un dato de bloqueo inexacto) | GUIA_DE_SOLUCION_DE_ERRORES.md |
| `docs/15_DISTRIBUCION/manuales/MANUAL_DE_INSTALACION.md` | **Vigente** (nube) | Enlazado desde MANUAL_DE_INSTALACION.md |
| `deploy/windows-local/LEEME.md` | **Vigente** como fuente técnica | Resumido en lenguaje sencillo en MANUAL_DE_INSTALACION.md |
| `docs/13_CIERRE/MAINTENANCE_GUIDE.md`, `docs/07_OPERACION/*.md` | **Vigentes** | Enlazados desde MANUAL_TECNICO.md y MANUAL_DE_RECUPERACION.md |
| Página **Ayuda** del Gestor (`frontend/src/pages/HelpPage.jsx`) y portal | **Vigentes** como ayuda en línea | Se corrigen en una versión futura (ver hallazgos) |

## Capturas

- Principal: `../06-Pruebas-y-Evidencias/capturas-2026-11-30/*.webp` (versión de cierre, 30-11-2026, datos ficticios). La base de prueba trae 6 tipos de documento; en producción los activos son Certificado de Residencia, Carta Labor Social, Citación a Sesión y Comunicado Oficial (Certificado de Liderazgo inactivo).
- Complementarias: `portal/static/img/capturas/*.webp` (29-10 a 05-11-2026) para privacidad, cambio de contraseña, aviso de firma, pasos de crear y notificaciones.
- `frontend/public/ayuda/*.webp` **no se usan**: al revisarlas (por ejemplo `formulario.webp` y `login.webp`) muestran la **interfaz anterior** al rediseño (pasos «Revisar datos», burbuja de chat ya retirada). Conviene reemplazarlas por las de `capturas-2026-11-30`.
- Faltan capturas de: botón «Continuar con Google», ventana de anulación, instalador y centro de control de Windows. Están marcadas «[captura pendiente]».

## Hallazgos de la revisión contra el código

Funciones descritas en manuales anteriores que **no existen** así:

1. Botón «Marcar como revisado»: el botón real dice **Revisado** (MANUAL_DE_USUARIO de distribución, MANUAL_FUNCIONAL §4).
2. Auxiliares en «Buscar documentos» («Mis documentos»): el auxiliar no ve esa pantalla; sus documentos están en **Inicio › Mis documentos recientes**.
3. Pantalla de detalle del documento: no existe; la lista tiene **PDF**, **Word**, **Revisado** y **Anular**.
4. «Emitir a nombre de un edil» para los tres roles (MANUAL_FUNCIONAL §1): solo el **auxiliar** ve el selector.
5. «Un edil puede eliminar» documentos (FAQ del portal) y «pídele al administrador que lo elimine» (FAQ de la página Ayuda): los documentos **no se eliminan**, solo el administrador los **anula**.
6. «Panel › Usuarios › restablecer» (RUNBOOK §5): no hay botón «restablecer»; es **Editar** › **Nueva contraseña temporal (opcional)**.
7. «Tras 10 intentos la cuenta se bloquea 15 minutos» (MANUAL_FUNCIONAL §8, portal): 10 intentos limitan el equipo 15 minutos; la cuenta se bloquea con 30.
8. Recuperación de contraseña por correo: no existe; la hace el administrador.
9. Botón «Imprimir»: no existe; se imprime desde el PDF descargado.

Funciones que existen y no estaban en los manuales anteriores: **Trasladar la JAL**, **Libro de radicación**, **Anular** con motivo, **Solo pendientes**, **Exportar datos (ZIP)**, cerrar sesión en todos los dispositivos, módulos activos en Configuración JAL.

Diferencias de la interfaz (para una versión futura, PENDIENTE TÉCNICO):

- La pantalla de entrada muestra «Correo o contraseña incorrectos» también cuando la contraseña temporal **venció** (el servidor sí manda «Tu contraseña temporal venció…»), y «Error al conectar con el servidor» cuando hubo **demasiados intentos** (429). Confunde al usuario.
- **Resumen** (que ve el edil) muestra accesos y botones de administrador (Usuarios, Tipos, Descargar copia, Exportar, Trasladar). Al usarlos el edil recibe «Acceso restringido» o un error de permiso.
- No hay forma, en pantalla, de recuperar el acceso si el único administrador olvida su contraseña o pierde la verificación en dos pasos.
