# 12 · Depuración visual (noviembre de 2026)

Fecha: 19-11-2026. Refinamiento del sistema «El archivo vivo de la comunidad», **no** un rediseño: la paleta, las fuentes, los tokens (`src/styles/tokens.css`), los componentes y la navegación siguen iguales. Solo se quitó lo que repetía información o se movía sin necesidad, pensando en adultos mayores y en personas con poca experiencia tecnológica. Ninguna función cambió.

Criterio para cada elemento: ¿ayuda a **entender**, a **orientarse** o a la **accesibilidad**? Si sí, se queda aunque sea decorativo (la muesca, el sello del radicado, el rótulo de la pestaña). Si solo repite lo que ya está a la vista o se mueve sin decir nada, se quita.

## Qué cambió y por qué

| # | Elemento | Antes | Ahora | Justificación |
|---|---|---|---|---|
| 1 | Fichas de documento (Inicio y Crear) · `DocTypeCard` | Rótulo «FOLIO 01 · SALIDA» en mayúsculas terracota en cada ficha | Solo muesca, nombre, número de datos y «Empezar →» | El folio era la posición en la lista, no un dato del documento, y el trámite era el mismo en todas. Diez rótulos rojos en mayúsculas compiten con el nombre, que es lo que la persona busca |
| 2 | Fichas de Tipos de documento | Barra terracota a la izquierda + «FOLIO NN · TRÁMITE» + filete sobre los botones | La misma muesca superior que en Inicio; el trámite pasa a ser un dato más («Salida · 9 datos · Con plantilla Word») | Una sola forma de ficha en toda la aplicación. El trámite sí es un dato configurado, por eso se conserva como texto normal |
| 3 | Cabecera de página · `PageHeader` | Filete inferior bajo cada título | Sin filete; la separación la da el espacio (`mb-8`) | El título serif ya separa. En Crear se apilaban tres líneas (cabecera, bloque y botones) |
| 4 | Títulos de bloque del formulario · `.fieldset-legend` | Filete bajo «Datos de la persona» / «Datos del documento» | Sin filete | El título serif agrupa por sí solo. Se conservan `fieldset` y `legend` |
| 5 | «Mis documentos recientes» (Inicio) · `DocumentRow` | Dos insignias de copia en cada renglón («Archivo: requiere atención», «Respaldo local pendiente») para todos los roles | Solo para quien administra y solo cuando algo **requiere atención** | La persona que crea documentos no puede hacer nada con el estado de las copias, y verlo en rojo en cada renglón alarma. Quien administra lo sigue viendo cuando hay un problema y tiene el detalle en Copias de seguridad. Coincide con lo que ya decía el portal (`estados-de-un-documento.md`) |
| 6 | Pantalla «Listo» al crear | Aviso amarillo que explica que no está en Drive **y** dos insignias que dicen lo mismo | Solo el aviso | El aviso lo dice en palabras y con el siguiente paso; las insignias eran la versión técnica del mismo mensaje |
| 7 | Buscar documentos · botón «Revisado» | Botón sólido verde en cada fila (tres o más botones principales por pantalla) | Botón secundario con su icono ✓ y su texto | Regla del sistema: un solo botón principal por zona (`03-componentes-ui.md`). El estado «Pendiente de revisión» ya marca qué falta |
| 8 | Buscar documentos · filas pendientes | Fondo amarillo en la fila **y** insignia «Pendiente de revisión» | Solo la insignia | El color nunca va solo, y aquí repetía lo que la insignia ya dice con texto |
| 9 | Buscar documentos · eliminar (escritorio) | Solo el icono de papelera; el texto «Eliminar» era invisible (`sr-only`) | Icono + «Eliminar» visible | Principio del sistema: iconos siempre junto a un texto. Una acción destructiva no debe adivinarse por un dibujo. Las acciones quedan en dos renglones fijos (descargas / revisar y eliminar) |
| 10 | Resumen · columna Estado | «Sincronizado» | «Revisado» / «Pendiente de revisión» / «Sin enviar» / «Conflicto» (`DocumentStatus`) | El mismo documento tenía nombres de estado distintos según la pantalla. «Sincronizado» es una palabra técnica. Se borraron `SYNC_LABEL` y `SYNC_CLASS` de `constants`, que ya no usa nadie |
| 11 | Copias de seguridad · secciones | Cabecera con icono y filete + cajas con borde dentro de la sección («Equipo de la JAL», «Archivo histórico») | Título dentro de la hoja, como en Mi perfil y Configuración; subtítulos sin caja | Caja dentro de caja dentro de hoja: costaba ver qué iba con qué. Ahora todas las páginas de formularios usan el mismo patrón de sección |
| 12 | Fichas · `.lift` | Se elevaban 2 px al pasar el puntero | Solo cambia el borde al pasar el puntero; se encogen al presionar, como los botones | Principio 6: nada se mueve en acciones de todos los días. El cambio de borde y el foco ya indican que se puede tocar |
| 13 | Sombras | Sombra en la vista previa de la firma (Mi perfil) y en las guías abiertas de Ayuda | Sin sombra | Regla de `02-sistema-de-diseno.md`: sombra solo en la hoja de revisión (`shadow-sheet`) y en lo flotante (`shadow-float`) |
| 14 | Portal público (`portal/`) | Entrada escalonada de la portada, aparición de bloques al desplazarse y fichas que se elevan al pasar el puntero | Contenido quieto desde el inicio; al pasar el puntero solo cambia el borde | El portal comparte tokens y fuentes con la aplicación y debe seguir las mismas reglas de movimiento. Se quitó el `IntersectionObserver` de `portal.js` |

## Qué se revisó y se conserva

| Elemento | Por qué se queda |
|---|---|
| Rótulo de pestaña (`.eyebrow`) sobre cada título («Administración», «Crear documento · Paso 2 de 4», la fecha en Inicio) | Orienta: dice en qué grupo y en qué paso está la persona. Es parte de la identidad («la pestaña del lomo») |
| Muesca terracota de las fichas | Identidad de «ficha de archivo»; es pequeña y ahora es la misma en todas las pantallas |
| Sello del radicado (borde punteado, monoespaciada) | Es el dato que identifica el documento; el sello lo hace fácil de encontrar en un renglón |
| Fecha grande del libro de registro en Inicio | Ayuda a ubicar el documento por día |
| Indicador de pasos 1–4 | Orientación en el trámite |
| Insignias de estado con punto y texto | El estado no depende solo del color |
| Aviso «N documentos esperando tu revisión» | Dice qué hacer y tiene el botón al lado |
| Insignia «Activo» en Tipos de documento | Dato real de configuración, con texto |
| Animaciones de diálogos, menús, toasts, cajón móvil y sello al expedir | Ocasionales, menos de 300 ms, con `prefers-reduced-motion` (ver [06](06-motion-y-animaciones.md)) |
| Tamaños: botones 46 px (40 en `sm`), campos 48 px, texto base 17 px, mínimo ~15 px | Accesibilidad para adultos mayores; no se redujo nada |

Lo único que se agregó fue la propiedad `onlyProblems` de `CopyStatus` y `showCopyProblems` de `DocumentRow`. No hay componentes, colores, tokens ni clases nuevas.

## Verificación

Contra el stack local real (PostgreSQL 16, backend, frontend compilado con `vite preview`, base de prueba recién migrada y sembrada; datos «Persona de Prueba…», cédulas 100000000N). Capturas antes/después en `/mnt/project-files/depuracion-2026-11/` (`antes/`, `despues/`, `ayuda/`, `portal/`).

| Verificación | Resultado |
|---|---|
| `npx vitest run` (frontend) | 17 archivos, 136/136 pruebas |
| `npx eslint src --ext js,jsx` | 0 errores, 0 avisos |
| `npm run build` | Correcto (PWA `generateSW`) |
| `npm run verify` (portal) | 14/14 pruebas |
| axe-core 4.10.2 (WCAG 2.0/2.1/2.2 A y AA), 14 pantallas × 1440, 1024 y 390 px | 0 violaciones antes y después |
| Desplazamiento horizontal, mismas 42 vistas | 0 px |
| Portal (inicio, funcionalidades, tutorial de crear) × 1440 y 390 | 0 violaciones axe, 0 px de desborde |
| Flujo crear documento (Datos → Revisión → Listo) en los tres anchos | Completo, PDF generado con LibreOffice |

## Capturas y tutoriales actualizados

- `frontend/public/ayuda/*.webp` (las 8 imágenes de la página Ayuda): regeneradas. Antes mostraban la interfaz de octubre con chat y paleta vieja. Originales en `/mnt/project-files/depuracion-2026-11/ayuda/`.
- `portal/static/img/capturas/*.webp`: 22 de 26 regeneradas desde `depuracion-2026-11/despues/` con `portal/scripts/preparar_capturas.py`. Siguen con la captura del 05-11 (prueba E2E) `privacidad`, `cambio-clave`, `login-error` e `inicio-sin-firma`, porque muestran estados de primer ingreso; solo cambia en ellas el filete bajo el título.

## Pendiente de sincronizar (sin hacer)

| Recurso | Estado | Qué falta |
|---|---|---|
| **Figma** — [Gestor JAL — Sistema de Diseño y Experiencia de Usuario](https://www.figma.com/design/Inxuw9tkcuxo50UiuqNOdi) | **No actualizado.** La cuenta de Figma conectada a esta sesión tiene asiento de solo lectura y el archivo respondió «no tienes acceso de edición»; tampoco se pudo leer | En «01 · Sistema de diseño»: quitar el rótulo «Folio · Trámite» del componente *Ficha de documento*; quitar el filete inferior de *Encabezado de página*; en *Botón* no cambia nada. En «02 · Pantallas»: Inicio 1440 y 390 (fichas sin folio, renglones sin insignias de copia), Buscar 1440 («Revisado» secundario, «Eliminar» con texto, filas sin fondo amarillo), Crear (sin filetes en cabecera y bloques; Listo sin insignias). Referencia exacta: `/mnt/project-files/depuracion-2026-11/despues/` |
| Videos de tutoriales (`/mnt/project-files/tutoriales/videos/`) | Ya estaban desactualizados desde el rediseño v2 | Regrabar con la interfaz actual; el portal sigue mostrando «Video en preparación» |
| Capturas de `/mnt/project-files/tutoriales/capturas/` 01–35 | Ya estaban desactualizadas | Las del portal y de Ayuda las reemplazan; regenerarlas solo si se vuelve a armar el ZIP de tutoriales |
| Lectores de pantalla reales (NVDA, TalkBack) y Safari/iOS | No verificado | Igual que en [11](11-validacion-visual-y-funcional.md) |
