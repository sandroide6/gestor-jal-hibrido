# Inventario del material audiovisual

Proyecto: Gestor JAL, aplicativo de gestión documental de la Junta Administradora Local (JAL) de la Comuna 12 La América, Medellín.
Revisión hecha el 30 de noviembre y el 1 de diciembre de 2026.

## Cómo se revisó

- **Datos técnicos:** `ffprobe` (duración, resolución, fps, códec y peso) y `ffmpeg volumedetect` (si el audio tiene sonido o está en silencio).
- **Contenido:** se sacaron 6 fotogramas de cada video, repartidos a lo largo del video, y se miraron uno por uno. Están en `/tmp/claude-0/av/frames/` (carpeta temporal, no se entrega).
- **Voz:** se transcribió con **Whisper small en el propio computador**, sin costo, con `sherpa-onnx` y detección de voz Silero. Luego se corrigió a mano. Los subtítulos están en `subtitulos/`.
- **Vigencia:** se comparó cada pantalla con la interfaz actual (`frontend/src/pages`).
- **No se borró ni se movió ningún archivo.** Los videos siguen en la carpeta compartida del proyecto, `/mnt/project-files/`. No se copian al repositorio porque pesan mucho.

Pesos en megabytes (1 MB = 1.000.000 bytes).

## 1. Resumen

| # | Archivo | Duración | Voz | Interfaz | Recomendación |
|---|---|---|---|---|---|
| A | `Trailer Gestor JAL v4 - transiciones (45 s, 1080p60).mp4` | 44,8 s | Sí (ElevenLabs) | Actual | **Usar. Es la versión final del tráiler (máster)** |
| B | `portal/static/video/trailer-gestor-jal.mp4` (repositorio) | 44,8 s | Sí (ElevenLabs) | Actual | **Usar.** Copia liviana de A para el portal. Falta agregarle subtítulos |
| C | `material-audiovisual-2026-11-30/Trailer Gestor JAL - final con intro, cierre y subtitulos (55 s, 1080p60).mp4` | 54,8 s | Sí (ElevenLabs) | Actual | **Nuevo.** A con intro, cierre y subtítulos que se pueden activar |
| D | `Trailer Gestor JAL v4 (vista previa liviana).mp4` | 44,8 s | Sí | Actual | Archivar. Es A sin transiciones |
| E | `Trailer Gestor JAL v3 (vista previa liviana).mp4` | 44,8 s | Sí | Actual | Archivar. Versión anterior de A |
| F | `Trailer Gestor JAL v2 (vista previa liviana).mp4` | 44,8 s | Sí, con cortes | Actual | Archivar. Borrador con el audio cortado |
| G | `Trailer Gestor JAL (vista previa liviana).mp4` | 40,4 s | Sí, con cortes | Actual | Archivar. Primer borrador |
| H | `Desde el Codigo - trailer con cierre (vista previa liviana).mp4` | 159,6 s | Sí (ElevenLabs) | Actual (Gestor JAL) | Usar solo para presentar Desde el Código. Verificar la licencia de la voz |
| I | `Desde el Codigo - trailer (vista previa liviana).mp4` | 154,1 s | Sí (ElevenLabs) | Actual | Archivar. Es H sin el cierre |
| J | `Borrador sin voz (vista previa).mp4` | 86,6 s | No (pista muda) | Actual | Archivar. Borrador del video H |
| K | `entregas/evidencias-octubre-2026/V04-crear-documento-4-pasos.mp4` | 39,3 s | No (pista muda) | Actual | Usar como evidencia. Actualizar si se quiere como tutorial (falta la voz) |
| L | `tutoriales/videos/01…12-*.mp4` (12 videos) y `tutoriales/Gestor_JAL_tutoriales.zip` | 6 a 24 s cada uno, 2 min 38 s en total | No (ni pista de audio) | **Anterior** | Retirar de la capacitación. Archivar como historia |
| M | `narracion-elevenlabs-desde-el-codigo.mp3` | 153,2 s | Voz ElevenLabs | — | Archivar junto a H. Verificar la licencia |
| N | `trailer-jal/audio/voz-en-off-v2-elevenlabs.mp3` | 43,4 s | Voz ElevenLabs | — | Guardar. Es la voz del tráiler final. Verificar la licencia |
| O | `trailer-jal/audio/voz-en-off-elevenlabs.mp3` | 38,0 s | Voz ElevenLabs | — | Archivar. Voz del primer borrador |

**Versión final del tráiler:** A (`Trailer Gestor JAL v4 - transiciones (45 s, 1080p60).mp4`). B es la misma, más liviana (720p, 30 fps), y es la que ya está publicada en el inicio del portal. C es la versión nueva con intro, cierre y subtítulos.

**Borradores duplicados que se pueden archivar:** D, E, F y G (tráiler), I y J (Desde el Código) y O (voz). Juntos pesan unos 45 MB. Se recomienda moverlos a una carpeta `archivo-borradores/` dentro de la carpeta compartida. **No se borró nada.**

## 2. Ficha de cada archivo

### A. Trailer Gestor JAL v4 - transiciones (45 s, 1080p60).mp4 — VERSIÓN FINAL

- **Ruta:** `/mnt/project-files/Trailer Gestor JAL v4 - transiciones (45 s, 1080p60).mp4`
- **Técnico:** 44,75 s · 1920 × 1080 · 60 fps · H.264 + AAC mono 44,1 kHz · 10,55 MB · volumen medio −16,5 dB, pico −1,3 dB.
- **Audio, voz y subtítulos:** tiene voz en off. No trae subtítulos dentro; ahora están en `subtitulos/trailer-gestor-jal-final.es.srt` y `.vtt`.
- **Contenido (fotogramas):**
  - Inicio de sesión «Gestor documental · JAL Comuna 12 · La América».
  - Formulario de Certificado de Residencia (paso 2 de 4), con la cuenta inventada «Laura Restrepo».
  - «Revisa que todo esté bien» (paso 3).
  - «Documento creado y guardado», con el radicado 2026-JAL-SAL-000032 y los botones PDF y Word.
  - Reportes vistos por la cuenta de edil «Andrés Salazar».
  - Cierre: tarjeta verde «Junta Administradora Local · Gestor documental».
- **Interfaz:** actual (rediseño con barra lateral verde y 4 pasos). Coincide con `GeneratorPage.jsx` y `ReportsPage.jsx`.
- **Vigencia:** vigente.
  - El nombre «JAL Comuna 12 · La América» sale en pantalla, como en producción.
  - Datos de prueba (cédulas 1000000101 a 1000000104). Según `DECISIONES_Y_RECOMENDACIONES.md`, esos registros de prueba quedaron en producción y hay que anularlos o limpiarlos.
- **Calidad:** buena. Cursor limpio, zooms suaves y transiciones de fundido. Sin música.
- **Voz externa:** **ElevenLabs** (servicio de voz en la nube).
  - **Punto a verificar:** que el plan con que se generó permita el uso fuera de la cuenta (uso comercial o institucional) y si exige atribución. Los planes gratuitos de ElevenLabs suelen exigir atribución y limitar el uso.
  - Se debe guardar la evidencia del plan y de la fecha de generación.
  - Mientras no se confirme, conviene decir en el cierre «voz generada por computador» (la versión C ya lo dice).
- **Recomendación:** **usar** como máster.

### B. portal/static/video/trailer-gestor-jal.mp4 (repositorio)

- **Ruta:** `portal/static/video/trailer-gestor-jal.mp4`, con su póster `trailer-gestor-jal.webp`.
- **Técnico:** 44,77 s · 1280 × 720 · 30 fps · H.264 + AAC mono · 2,30 MB.
- **Contenido:** idéntico a A, en tamaño reducido. Se ve en el inicio del portal, sección «Míralo funcionando» (`portal/build.mjs`, líneas 350 a 361).
- **Subtítulos:** **no tiene.** La etiqueta `<video>` del inicio no lleva `<track>`.
- **Recomendación:** **usar.** Copiar `subtitulos/trailer-gestor-jal-final.es.vtt` a `portal/static/video/` y añadir esta línea dentro del `<video>`:

  ```html
  <track kind="captions" srclang="es" label="Español" src="/video/trailer-gestor-jal.es.vtt" default>
  ```

  Ese cambio queda **pendiente**, para quien mantenga el portal.

### C. Trailer Gestor JAL - final con intro, cierre y subtitulos (55 s, 1080p60).mp4 — NUEVO

- **Ruta:** `/mnt/project-files/material-audiovisual-2026-11-30/Trailer Gestor JAL - final con intro, cierre y subtitulos (55 s, 1080p60).mp4`
- **Técnico:** 54,79 s · 1920 × 1080 · 60 fps · H.264 + AAC mono + pista de subtítulos `mov_text` (español) · 7,40 MB.
- **Cómo se hizo:** con ffmpeg, sin costo. Tiene tres partes:
  1. **Intro de 4 s:** fondo verde institucional #183935, con «Junta Administradora Local · Gestor JAL · Comuna 12 · La América · Medellín».
  2. **Tráiler A** sin cambios, con un fundido de 0,5 s al entrar y de 0,6 s al salir.
  3. **Cierre de 6 s:** «Gestor JAL · Ayuda y tutoriales: menú Ayuda del aplicativo y portal del Gestor JAL · Las personas, cédulas y documentos del video son de prueba · Voz generada por computador».
- **Subtítulos:** pista suave que se puede activar o desactivar en el reproductor. Copia aparte en `subtitulos/trailer-gestor-jal-final-con-intro.es.srt` y `.vtt` (desplazada 4 s por la intro).
- **Calidad:** limpia. Se revisaron fotogramas de la intro, el tráiler y el cierre. Las tipografías son Liberation, libres, porque las del aplicativo no estaban instaladas en el equipo de edición.
- **Recomendación:** usar para presentaciones y redes. En el portal sigue bastando B con su `.vtt`.

### D, E, F y G. Borradores del tráiler

| | Archivo | Técnico | Qué es |
|---|---|---|---|
| D | `Trailer Gestor JAL v4 (vista previa liviana).mp4` | 44,75 s · 1080p60 · AAC mono · 6,31 MB | Mismas tomas y voz que A, con cortes directos en lugar de fundidos |
| E | `Trailer Gestor JAL v3 (vista previa liviana).mp4` | 44,75 s · 1080p60 · AAC mono · 5,37 MB | Mismas tomas y voz que A. Versión anterior |
| F | `Trailer Gestor JAL v2 (vista previa liviana).mp4` | 44,75 s · 1080p60 · AAC estéreo 48 kHz · 5,04 MB | Voz v2 **con cortes de montaje**: se pierden partes de frases («…si la persona…», «…con su número… desde su propia cuenta…») y quedan **9 s finales sin voz** |
| G | `Trailer Gestor JAL (vista previa liviana).mp4` | 40,37 s · 1080p60 · AAC estéreo 48 kHz · 5,03 MB | Primera voz (v1), **con cortes**: «Escribes la cé…» y «…en su lugar». Quedan 8,9 s finales sin voz |

- Las cuatro muestran la interfaz actual y usan voz de ElevenLabs.
- **Recomendación:** archivar las cuatro. F y G no se deben publicar por los cortes de audio.
- Sus subtítulos se generaron igual, para dejar registro: `trailer-gestor-jal-v1-borrador` y `trailer-gestor-jal-v2-borrador`. D y E usan los del final.

### H. Desde el Codigo - trailer con cierre (vista previa liviana).mp4

- **Ruta:** `/mnt/project-files/Desde el Codigo - trailer con cierre (vista previa liviana).mp4`
- **Técnico:** 159,6 s · 1920 × 1080 · 60 fps · H.264 + AAC mono 44,1 kHz · 13,47 MB · volumen medio −17,0 dB.
- **Contenido:** **no es un video del Gestor JAL.** Presenta «Desde el Código», la página de los estudiantes de Desarrollo de Software. Muestra:
  - las páginas Nosotros, Proyectos e Impacto del sitio, y la ficha del Gestor JAL;
  - tomas del Gestor JAL actual (inicio de «Laura Restrepo», formulario y documento creado);
  - el prototipo «Memoria Institucional» buscando en actas ficticias;
  - cierre naranja: «Detrás de cada línea de código puede haber algo útil para tu comunidad».
- **Voz:** ElevenLabs, la misma de M. Subtítulos: `subtitulos/desde-el-codigo-trailer.es.srt` y `.vtt`.
- **Vigencia:** la parte del Gestor JAL está vigente. El pie del sitio muestra «PENDIENTE — correo de contacto», un dato provisional que se ve en cámara.
- **Recomendación:** usar solo para presentar Desde el Código, no como material oficial de la JAL.
  - Verificar la licencia de la voz.
  - Antes de difundirlo, corregir o recortar el «PENDIENTE — correo de contacto».

### I. Desde el Codigo - trailer (vista previa liviana).mp4

- 154,1 s · 1080p60 · AAC mono · 13,25 MB.
- Misma voz y tiempos que H, sin los 5,5 s del cierre.
- **Recomendación:** archivar.

### J. Borrador sin voz (vista previa).mp4

- 86,6 s · 1080p60 · AAC estéreo 48 kHz en **silencio total** (−91 dB) · 8,99 MB.
- Montaje previo del video de Desde el Código: sitio, formulario, Reportes, Memoria Institucional y documento creado.
- **Recomendación:** archivar.

### K. V04-crear-documento-4-pasos.mp4 (evidencia de octubre)

- **Ruta:** `/mnt/project-files/entregas/evidencias-octubre-2026/V04-crear-documento-4-pasos.mp4`
- **Técnico:** 39,3 s · 1280 × 720 · 25 fps · H.264 + AAC mono en **silencio** (−91 dB) · 0,81 MB.
- **Contenido:** el administrador de prueba crea un Certificado de Residencia para «Persona de Prueba Uno» (radicado 2026-JAL-SAL-000001), con rótulos en pantalla de «Paso 2» a «Paso 4».
- **Interfaz:** actual (4 pasos, barra lateral verde).
- **Recomendación:** mantener como **evidencia** de pruebas. Como tutorial le falta la voz: se reemplaza con el guion 03 de `GUIONES_DE_VOZ.md`.

### L. Los 12 tutoriales antiguos

- **Rutas:** `/mnt/project-files/tutoriales/videos/01-iniciar-sesion.mp4` … `12-pagina-de-ayuda.mp4`, y el mismo juego dentro de `tutoriales/Gestor_JAL_tutoriales.zip` (9,36 MB), que se revisó descomprimido en `/tmp/claude-0/av/zip/`.
- **Duplicados:** las copias del zip y de la carpeta tienen la misma duración y la misma imagen. Solo difieren en unos 5,9 kB de metadatos. `TUTORIALES.md` es idéntico en los dos lugares.
- **Técnico:** 1280 × 800 (el 11 es de celular, 390 × 844) · 25 fps · H.264 · **sin pista de audio** · de 0,17 a 0,82 MB cada uno.

| # | Archivo | Duración | Qué muestra |
|---|---|---|---|
| 01 | iniciar-sesion | 10,7 s | Tarjeta «JAL · Gestor JAL» sobre fondo verde y aceptación de la política |
| 02 | subir-firma | 9,3 s | Aviso «Registrar mi firma» y Mi Perfil con firma |
| 03 | crear-usuario | 15,2 s | «Gestión de Usuarios» con ventana «Nuevo usuario» |
| 04 | crear-documento | 20,8 s | Certificado de Liderazgo con pasos «1. Elegir · 2. Escribir datos · 3. Listo» |
| 05 | cedula-ya-atendida | 11,7 s | Cédula con datos rellenados |
| 06 | buscar-documentos | 8,2 s | Tabla «Documentos» con filtros |
| 07 | panel-admin | 24,4 s | Panel de Administración, Reportes, Tipos de documento, Auditoría, Configuración y «Backup - Google Drive» con aviso de credenciales sin configurar |
| 08 | edil-primer-ingreso | 12,4 s | Primer ingreso de la edil de prueba |
| 09 | auxiliar-a-nombre-de-edil | 23,6 s | Constancia de Residencia a nombre de «María Edil de Prueba» |
| 10 | edil-revisar | 7,8 s | Marcar como revisado |
| 11 | celular | 6,4 s | Inicio y menú en celular |
| 12 | pagina-de-ayuda | 7,5 s | Página Ayuda |

- **Interfaz:** **anterior** al rediseño de octubre de 2026: tema verde claro, flujo de 3 pasos y menú distinto. Lo confirman `docs/05_TUTORIALES/INVENTARIO_Y_CAPACITACION.md` y el aviso del portal (`portal/build.mjs`, línea 522).
- **Calidad:** grabaciones automáticas muy rápidas, sin voz ni subtítulos. No sirven para personas mayores.
- **Recomendación:** **retirar** de la capacitación y archivar como historia del proyecto. Se reemplazan con los guiones nuevos.

### M, N y O. Audios de voz (ElevenLabs)

| | Archivo | Técnico | Texto | Uso |
|---|---|---|---|---|
| M | `narracion-elevenlabs-desde-el-codigo.mp3` | 153,2 s · MP3 128 kb/s mono · 2,47 MB | Narración de Desde el Código | Voz de H e I |
| N | `trailer-jal/audio/voz-en-off-v2-elevenlabs.mp3` | 43,4 s · MP3 mono · 0,71 MB | «Cada día llegan vecinos…» | Voz del tráiler final (A a E) |
| O | `trailer-jal/audio/voz-en-off-elevenlabs.mp3` | 38,0 s · MP3 mono · 0,63 MB | «Cada día se atiende a personas…» | Voz del primer borrador (G) |

- Las etiquetas de los archivos no indican plan ni licencia.
- **Punto a verificar** con quien generó las voces:
  - el plan de ElevenLabs que se usó (gratuito o de pago);
  - si permite uso institucional o público y si exige atribución;
  - si la voz es de la biblioteca de ElevenLabs o una voz clonada (en ese caso, se necesita la autorización de la persona).
- Guardar esa evidencia en `02-Juridico-y-Legal`.

## 3. Hallazgos

1. **La versión final del tráiler está clara:** A, publicada en el portal como B. Hay **siete borradores o duplicados** (D, E, F, G, I, J y O) que se pueden archivar.
2. **Ningún video tenía subtítulos.** Ahora hay `.srt` y `.vtt` para todos los videos con voz, y el tráiler C los lleva dentro como pista opcional.
3. **No existe ningún tutorial con voz de la interfaz actual.** Los 12 tutoriales son de la interfaz anterior. Los guiones de reemplazo están en `GUIONES_DE_VOZ.md` y faltan por grabar.
4. **Todas las voces existentes son de ElevenLabs.** Falta confirmar la licencia antes de difundirlas como material institucional.
5. En el video de Desde el Código se ve un dato provisional («PENDIENTE — correo de contacto»).
6. Los registros de prueba que se crearon para grabar el tráiler siguen en producción, según `DECISIONES_Y_RECOMENDACIONES.md`. Hay que anularlos (función «Anular», solo para el administrador).
