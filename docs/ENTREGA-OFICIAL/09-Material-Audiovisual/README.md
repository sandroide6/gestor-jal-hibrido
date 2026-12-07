# 09 · Material audiovisual

Material audiovisual del Gestor JAL, aplicativo de gestión documental de la Junta Administradora Local (JAL) de la Comuna 12 La América, Medellín. Estado al cierre del proyecto, el 1 de diciembre de 2026.

Esta carpeta guarda solo **texto**: inventario, guiones y subtítulos. Los videos y audios **no están en el repositorio** porque pesan mucho. Están en la carpeta compartida del proyecto:

- Videos existentes: `/mnt/project-files/` (ver el inventario).
- Video nuevo de este cierre: `/mnt/project-files/material-audiovisual-2026-11-30/`.
- El tráiler del portal sí está en el repositorio: `portal/static/video/trailer-gestor-jal.mp4` (2,3 MB).

## Índice

| Archivo | Qué contiene |
|---|---|
| [INVENTARIO_AUDIOVISUAL.md](INVENTARIO_AUDIOVISUAL.md) | Ficha de cada video y audio: datos técnicos, contenido, vigencia, calidad, voz externa y recomendación (usar, actualizar, retirar o archivar) |
| [GUIONES_DE_VOZ.md](GUIONES_DE_VOZ.md) | 11 guiones listos para grabar: 1 video de presentación y 10 tutoriales de la interfaz actual. Cada uno trae escenas, texto en pantalla, plano sugerido y duración |
| `subtitulos/` | 34 archivos: subtítulos `.srt` y `.vtt` en español de los videos con voz y de los guiones nuevos |

### Subtítulos

| Archivo (`.es.srt` y `.es.vtt`) | Video | Tiempos |
|---|---|---|
| `trailer-gestor-jal-final` | Tráiler final: v4 - transiciones, v4, v3, la versión del portal y la voz v2 en mp3 | Medidos en el audio |
| `trailer-gestor-jal-final-con-intro` | Tráiler nuevo con intro y cierre (desplazado 4 s) | Medidos en el audio |
| `trailer-gestor-jal-v1-borrador`, `trailer-gestor-jal-v2-borrador` | Borradores con cortes de audio, solo como registro | Medidos en el audio |
| `voz-en-off-v1-elevenlabs` | Primera voz en mp3 | Medidos en el audio |
| `desde-el-codigo-trailer` | Videos de Desde el Código (con y sin cierre) y su narración en mp3 | Medidos en el audio |
| `guion-00` … `guion-10` | Guiones nuevos | **Estimados**, sin sincronización verificada: hay que ajustarlos después de grabar |

Cómo se transcribió:

- Se usó **Whisper small en el propio computador**, sin costo (`sherpa-onnx`, en CPU), y se corrigió a mano.
- El inicio y el fin de cada bloque de voz se midieron en el audio.
- Cuando una frase larga se partió en dos subtítulos, el corte intermedio es aproximado.

## Qué está listo

- [x] Inventario de los 13 archivos de video y audio principales, más los 12 tutoriales antiguos.
- [x] Versión final del tráiler identificada: `Trailer Gestor JAL v4 - transiciones (45 s, 1080p60).mp4`.
- [x] Siete borradores o duplicados señalados para archivar. **No se borró nada.**
- [x] Subtítulos de todos los videos que tienen voz.
- [x] Tráiler final con intro y cierre institucional, fundidos suaves y subtítulos que se pueden activar: `/mnt/project-files/material-audiovisual-2026-11-30/Trailer Gestor JAL - final con intro, cierre y subtitulos (55 s, 1080p60).mp4` (54,8 s, 1080p60, 7,4 MB). Se hizo con ffmpeg, sin costo.
- [x] Guiones de voz y sus subtítulos estimados para la nueva serie de tutoriales.

## Qué falta y quién lo hace

| # | Pendiente | Responsable sugerido | Cómo |
|---|---|---|---|
| 1 | **Grabar la voz** de los 11 guiones | Una persona de la JAL o del equipo de estudiantes, con voz clara y pausada | Leer `GUIONES_DE_VOZ.md` en un lugar silencioso, con micrófono de diadema o del celular. Una toma por escena |
| 2 | **Grabar la pantalla** de cada tutorial con la interfaz actual | Equipo de estudiantes (Desde el Código) | Seguir la columna «Captura o plano sugerido», con cuentas y personas inventadas. Herramientas gratuitas: OBS Studio o la grabación de pantalla de Windows |
| 3 | Montar voz, pantalla y subtítulos | Equipo de estudiantes | Herramienta gratuita (Shotcut, DaVinci Resolve o ffmpeg). Ajustar los `.srt` estimados a la voz real con Subtitle Edit |
| 4 | **Confirmar la licencia de las voces de ElevenLabs** (plan, uso público o institucional, atribución, voz clonada o no) | Quien generó las voces, con el visto bueno de la JAL | Guardar la evidencia en `02-Juridico-y-Legal`. Si no se puede confirmar, regrabar la voz del tráiler con una persona |
| 5 | Agregar los subtítulos al tráiler del portal | Quien mantenga el portal | Copiar `subtitulos/trailer-gestor-jal-final.es.vtt` a `portal/static/video/` y añadir un `<track kind="captions">` al `<video>` de `portal/build.mjs` |
| 6 | Publicar los tutoriales en el portal | Quien mantenga el portal | En cada tutorial de `portal/content/tutoriales/`, marcar el video como disponible e indicar el archivo y sus subtítulos. `portal/build.mjs` ya está preparado para eso |
| 7 | Archivar los borradores (opcional) | Administrador de la carpeta compartida | Mover a `archivo-borradores/` los archivos que el inventario marca «Archivar» |
| 8 | Anular los registros de prueba que quedaron en producción al grabar el tráiler | Administrador del Gestor JAL | Buscar documentos › Anular. La lista está en `DECISIONES_Y_RECOMENDACIONES.md`, en la carpeta compartida |
| 9 | Retirar los 12 tutoriales antiguos de cualquier material de capacitación | Equipo de capacitación | Muestran la interfaz anterior. Ver `08-Capacitacion` |

## Lo que no se hizo, y por qué

- **No se generó narración nueva.** La única voz local gratuita disponible (espeak) suena robótica y no sirve para material institucional. Tampoco se usaron servicios de voz pagos.
- **No se borró ni se movió ningún video.** Solo se recomienda archivar.
- **No se grabaron tutoriales nuevos.** Grabarlos exige entrar al aplicativo con cuentas reales y una voz humana.
