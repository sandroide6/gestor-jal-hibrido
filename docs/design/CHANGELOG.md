# Changelog del diseño

## 2026-11-19 — Depuración visual

Refinamiento sin cambiar identidad, tokens ni funciones. Detalle y justificación de cada punto en [12](12-depuracion-visual.md).

### Quitado
- Rótulo «Folio NN · Trámite» de las fichas de Inicio y Crear; en Tipos, el folio (el trámite queda como dato).
- Filete bajo la cabecera de página y bajo los títulos de bloque del formulario.
- Insignias de copia en «Mis documentos recientes» para quien no administra, y en la pantalla Listo (el aviso ya lo dice).
- Fondo amarillo de las filas pendientes en Buscar; sombras de la vista previa de firma y de las guías abiertas de Ayuda.
- Elevación de las fichas al pasar el puntero; en el portal, la entrada escalonada y la aparición al desplazarse.
- `SYNC_LABEL` y `SYNC_CLASS` («Sincronizado»).

### Cambiado
- Una sola forma de ficha (muesca superior) en Inicio, Crear y Tipos.
- «Revisado» en Buscar es botón secundario; «Eliminar» siempre con texto visible.
- Resumen usa los mismos estados que el resto (`DocumentStatus`).
- Copias de seguridad usa el patrón de sección de Mi perfil (título en la hoja, sin icono, filete ni cajas internas).
- Imágenes de la página Ayuda y capturas del portal regeneradas con la interfaz actual.

### Pendiente
- Figma sin sincronizar (sin acceso de edición); lista exacta en [12](12-depuracion-visual.md).

## 2026-10-29 — «El archivo vivo de la comunidad»

### Agregado
- Tokens de color, forma y movimiento (`src/styles/tokens.css`) enlazados con variables de Figma.
- Fuentes Public Sans y Source Serif 4 autoalojadas (funcionan sin conexión).
- Componentes: `Icon`, `Notice`, `StatusBadge`/`DocumentStatus`, `Radicado`, `Spinner`, `Dialog`/`ConfirmDialog`, `PageHeader`, `Steps`, `ConnectionStatus`, `AuthShell`, `DocTypeCard`, `DocumentRow`.
- Barra inferior y cajón de menú en celular; enlace «Saltar al contenido»; título de pestaña por pantalla.
- Crear documento por pasos con sello de radicado; formulario en bloques con ayuda persistente.
- Buscar documentos con «Más filtros» y «Solo pendientes»; enlace directo desde Inicio y Resumen.
- Documentación `docs/design/00`–`11` y archivo de Figma.

### Cambiado
- Las 14 pantallas, los banners de estado, los toasts, las notificaciones, el asistente, la verificación en dos pasos y el cambio de contraseña.
- Paleta institucional #193B35 / #F6F3EC / #9B4133; `theme_color` del manifiesto.
- Reportes con colores de la marca y sin animación; Resumen como franja de cifras.
- Textos de la página Ayuda alineados con la nueva interfaz.

### Corregido
- Campos sin estilo en Configuración JAL (clase `input-field` inexistente).
- Etiquetas sin asociar en varios formularios; notificaciones no operables con teclado.
- Error de copias de seguridad visible solo como `title`.
- Animaciones de propiedades de diseño, `transition-all`, rebote infinito y hover en táctil.

### Quitado
- `window.confirm()` del navegador (reemplazado por diálogos).
- Icono de Google Drive dibujado a mano y la etiqueta fija «IA local · llama3.2» del asistente (el modelo es configurable en el servidor).
