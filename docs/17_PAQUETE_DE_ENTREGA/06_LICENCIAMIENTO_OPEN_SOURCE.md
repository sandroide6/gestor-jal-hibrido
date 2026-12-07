# Informe de licenciamiento Open Source

**Corte:** 26-11-2026 · **Código revisado:** `main`, commit `f983d77` · **Alcance:** verificar si el Gestor JAL cumple hoy las condiciones para distribuirse como software de código abierto. Este informe **no** cambia la licencia ni fusiona la PR #46.

## 1. Conclusión

**Hoy el Gestor JAL no es software Open Source.** Es un proyecto con vocación abierta, preparado para serlo, pero le falta lo esencial: una licencia publicada por quien tenga la titularidad.

| Condición | Estado en `main` | Evidencia |
|---|---|---|
| Archivo `LICENSE` | **No existe** | Raíz del repositorio |
| Aviso de derechos | «Copyright © 2026 Santiago Echeverri. Todos los derechos reservados» y prohibición de reproducir, distribuir o modificar sin autorización escrita | `README.md`, sección «Licencia y derechos» |
| Campo `license` en `package.json` | Ausente; `"private": true`. Las herramientas lo reportan como `UNLICENSED` | [Evidencia](evidencias/2026-11-26-verificaciones.txt) §4 y §6 |
| Repositorio | Privado desde el 21-11-2026 | PR #49 y #50 |
| Licencia MIT preparada | PR #46 abierta, sin fusionar, a nombre de «Santiago Andrés Echeverri» | PR #46 |
| Titularidad de los derechos patrimoniales | **Indeterminada** frente a la I.U. Pascual Bravo (contrato PS 2779) y el Distrito, hasta leer el contrato | Informe jurídico del 20-11-2026, §6 (carpeta del proyecto `auditoria-juridica-2026-11-20/`) |

Un repositorio accesible no es un proyecto abierto: sin licencia, la ley de derecho de autor reserva todos los derechos y nadie puede copiar, modificar ni redistribuir el código. La documentación del proyecto debe decir «distribución bajo un modelo Open Source **previsto**, sujeto a la validación de la titularidad», no «es Open Source».

**Corrección documental detectada:** el archivo `LEEME-PRIMERO.md` del paquete jurídico (21-11-2026) dice que la licencia MIT «quedó hecha». Es inexacto: lo estará solo al fusionar la PR #46. Ya lo había señalado el plan maestro (`12_PROPUESTA_DE_LICENCIAMIENTO.md`, PR #58).

## 2. Autoría y atribución

| Tema | Situación | Recomendación |
|---|---|---|
| Autor | Santiago Andrés Echeverri Montoya | Usar el nombre completo en `LICENSE`, `NOTICE` y portal |
| Nombre en el repositorio | El README dice «Santiago Echeverri»; la PR #46, «Santiago Andrés Echeverri» | Unificar al fusionar la PR #46 (decisión del autor) |
| Derechos morales | Irrenunciables (Ley 23 de 1982; Decisión Andina 351): la paternidad se conserva con cualquier licencia | — |
| Prueba de autoría | Historial de Git con fechas; registro ante la Dirección Nacional de Derecho de Autor (gratuito) **pendiente**, después de aclarar titularidad | PR #58, `12_PROPUESTA_DE_LICENCIAMIENTO.md` §3 |

## 3. Derechos de terceros

### 3.1 Dependencias

Revisión automática de las dependencias de producción el 26-11-2026 con `license-checker` ([evidencia](evidencias/2026-11-26-verificaciones.txt) §4):

- **Backend:** 393 paquetes (sin contar el propio Gestor); predominan MIT (294), ISC (44), Apache-2.0 (14) y BSD (18). **Frontend:** 101 paquetes; MIT (76), ISC (14), OFL-1.1 (2, tipografías).
- `jszip` y `pizzip` tienen licencia doble «MIT o GPL-3.0»: se usan bajo MIT. Ninguna dependencia obliga a liberar el Gestor bajo una licencia recíproca.
- **Compatibilidad:** todas son compatibles con MIT y con Apache-2.0.
- **Revisión manual pendiente:** `buffers@0.1.1` declara una licencia «Custom» (dependencia transitiva, sin mantenimiento). Baja prioridad.
- El inventario detallado vigente está en [`docs/10_LEGAL_Y_LICENCIAS/COMPONENTES_DE_TERCEROS.md`](../10_LEGAL_Y_LICENCIAS/COMPONENTES_DE_TERCEROS.md) y su CSV. Debe regenerarse en cada versión.

### 3.2 Otros elementos

| Elemento | Licencia o titular | ¿Se puede distribuir con el código? |
|---|---|---|
| Tipografías Public Sans y Source Serif 4 | SIL Open Font License 1.1 | Sí; el portal ya copia sus licencias (`portal/build.mjs`) |
| Iconos | Propios del proyecto (`components/ui/Icon.jsx`) | Sí, con la licencia del proyecto |
| LibreOffice (en la imagen de Render) | MPL-2.0 | Sí; se instala como programa aparte, no se modifica |
| Escudos de Medellín y de Colombia, logos, gráfica de los ODS en las plantillas | Sus titulares | **No** sin autorización. Mejora M-11: plantillas genéricas en el repositorio y las reales subidas por cada JAL |
| Plantillas con datos de contacto de la Comuna 12 | Contenido institucional de la JAL | Mejor separarlas del código distribuido (M-11) |
| Tutoriales, tráiler y narración | Producidos en el proyecto; la narración se hizo con un servicio de voz sintética | Revisar las condiciones del servicio de voz antes de publicar con licencia abierta: **pendiente de validación** |
| Documentación | Del autor | Puede ir con la misma licencia del código (MIT) o con CC BY 4.0 |
| Servicios externos (Render, Supabase, Cloudflare, GitHub, Google) | Términos de cada proveedor | No se distribuyen; cada instalación acepta sus propios términos |

## 4. Archivos de un proyecto abierto

Regla: generar solo lo necesario. Como la licencia no está decidida, **no se crearon** archivos que darían a entender que el proyecto ya es abierto. Se deja definido qué hará falta y cuándo.

| Archivo | ¿Existe? | ¿Hace falta? | Cuándo | Contenido mínimo |
|---|---|---|---|---|
| `LICENSE` | No (preparado en PR #46) | **Sí, indispensable** | Al resolver la titularidad (decisión D-02 del plan maestro) | Texto MIT con el aviso de copyright del autor |
| `NOTICE` | No | Recomendado | Con `LICENSE` | Nombre del proyecto, autor original y año; aviso de que escudos y logos no están cubiertos |
| `AUTHORS` | No | No por separado | — | La atribución cabe en `NOTICE` |
| `CONTRIBUTING.md` | No | Sí, al abrir el repositorio | Con la publicación | Cómo proponer cambios por PR, CI en verde, idioma, sin datos reales en pruebas, conservar avisos de autoría |
| `CODE_OF_CONDUCT.md` | No | Opcional | Si se forma una comunidad de colaboradores | Contributor Covenant |
| `SECURITY.md` | **Sí** | Sí | Ya | Falta activar *Private vulnerability reporting* en GitHub para que funcione |
| `CHANGELOG.md` | **Sí** | Sí | Ya | Falta cerrar las secciones «Sin publicar» en `v2.2.0` y registrar la PR #56 |
| `THIRD_PARTY_LICENSES` | Equivalente: `docs/10_LEGAL_Y_LICENCIAS/COMPONENTES_DE_TERCEROS.md` + CSV | Sí | Regenerar por versión | — |
| `ROADMAP.md` | Equivalente: [08_HOJA_DE_RUTA_DE_MEJORAS.md](08_HOJA_DE_RUTA_DE_MEJORAS.md) | No por separado | — | — |
| `SUPPORT.md` | No | Sí, al distribuir | Con la publicación | Niveles de soporte de [10_RESPONSABILIDADES.md](10_RESPONSABILIDADES.md) §3 |
| Campo `"license"` en los `package.json` | No | Sí | Con `LICENSE` | `"MIT"` |

## 5. Ruta para que sea Open Source de verdad

| Paso | Qué | Quién | Bloquea |
|---|---|---|---|
| 1 | Pedir por escrito a la I.U. Pascual Bravo (y al Distrito si corresponde) que confirme la titularidad o autorice la licencia (preguntas A-1 a A-3 del paquete jurídico) | Autor, Albert | Todo lo demás |
| 2 | Fusionar la PR #46 (MIT) o la variante que se decida, con `NOTICE` y el campo `license` | Autor | Distribución legal |
| 3 | Separar escudos y plantillas institucionales del código (M-11) | Técnico | Publicación |
| 4 | Agregar `CONTRIBUTING.md` y `SUPPORT.md`; activar reporte privado de vulnerabilidades | Técnico | Colaboración externa |
| 5 | Etiquetar la versión y decidir si el repositorio pasa a público o se entrega por convenio | Albert | Otras entidades |
| 6 | Registrar el software en la DNDA a nombre del titular correcto | Autor/titular | No bloquea; da prueba de fecha |

## 6. Responsabilidades de futuros colaboradores (para incluir en `CONTRIBUTING.md`)

- Conservar los avisos de copyright y el `NOTICE` en toda copia o derivado.
- Proponer cambios por PR con revisión y CI en verde; no subir secretos, datos personales reales ni plantillas con datos de ciudadanos.
- Documentar en el `CHANGELOG.md` todo cambio visible.
- Respetar las licencias de terceros y no agregar dependencias con licencia incompatible con la del proyecto.
- Entender que la licencia MIT no da garantía: quien instala responde por su instalación y por los datos que trata.
