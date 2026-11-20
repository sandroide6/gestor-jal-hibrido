# Avisos de componentes de terceros

**Gestor Documental JAL · versión 2.1.0 · inventario del 20-11-2026**

Este documento lista los componentes de otras personas u organizaciones que usa el Gestor JAL, con su licencia y lo que exige cada una. Sirve para tres cosas: cumplir las licencias cuando se entregue o se replique el software, saber si son compatibles con la licencia que se elija para el código propio, y no confundir lo que es del proyecto con lo que no lo es.

> **Cómo se hizo.** Se leyeron los archivos `package-lock.json` de `backend/` y `frontend/` (las dependencias que se instalan en producción, sin las de desarrollo), el `Dockerfile` del servidor y las plantillas `.docx`. Las licencias son las **declaradas** por cada paquete en el registro de npm; no se leyó el archivo de licencia de cada uno de los 512 paquetes. Donde no había declaración se consultó el registro de npm el 20-11-2026. El listado completo, paquete por paquete, está en [`inventario/dependencias-produccion-2026-11-20.csv`](inventario/dependencias-produccion-2026-11-20.csv).

---

## 1. Resumen

| Licencia declarada | Paquetes | Tipo | ¿Compatible con publicar el código propio bajo MIT o Apache-2.0? |
|---|---|---|---|
| MIT | 386 | Permisiva | Sí |
| ISC | 58 | Permisiva | Sí |
| Apache-2.0 | 15 | Permisiva con aviso (NOTICE) | Sí |
| BSD-3-Clause / BSD-2-Clause / BSD / 0BSD | 23 | Permisivas | Sí |
| BlueOak-1.0.0 | 11 | Permisiva | Sí |
| (MIT AND Zlib), MIT AND ISC, MIT/X11 | 7 | Permisivas | Sí |
| (MIT OR GPL-3.0) y (MIT OR GPL-3.0-or-later): `pizzip`, `jszip` | 4 | Doble licencia: quien la usa elige | Sí, **eligiendo MIT** (ver 3.1) |
| OFL-1.1: tipografías Public Sans y Source Serif 4 | 2 | Licencia de fuentes | Sí, con condiciones propias de las fuentes (ver 3.3) |
| Python-2.0 (`argparse`), Unlicense (`big-integer`) | 2 | Permisivas | Sí |
| FSL-1.1-Apache-2.0 (`sentry`, herramienta de línea de comandos) | 1 | **No es Open Source** según la OSI; de fuente disponible | No impide licenciar el código propio; ver 3.2 |
| Sin licencia declarada (`buffers`) | 1 | **Desconocida** | Ver 3.2 |
| Sin campo `license` pero con licencia MIT en el registro (`busboy`, `streamsearch`) | 2 | Permisiva | Sí |

**Conclusión técnica:** ninguna dependencia de producción obliga a publicar el código del Gestor JAL bajo una licencia "copyleft" (GPL o AGPL). La elección de licencia para el código propio queda libre desde el punto de vista de las dependencias. **Esto no resuelve quién es el titular del código propio**, que es el bloqueo principal (ver [`INFORME_ANALISIS_JURIDICO.md`](INFORME_ANALISIS_JURIDICO.md)).

---

## 2. Dependencias directas

Son las que el proyecto pide de forma expresa. Todas se descargan desde npm al instalar; **ninguna está copiada dentro del repositorio**.

### 2.1 Servidor (`backend/`)

| Paquete | Versión instalada | Licencia | Fuente | Atribución |
|---|---|---|---|---|
| @sentry/node | 11.11.0 | MIT | npmjs.com/package/@sentry/node | Conservar aviso de copyright |
| bcryptjs | 2.4.3 | MIT | npmjs.com/package/bcryptjs | Ídem |
| cookie-parser | 1.4.7 | MIT | npmjs.com/package/cookie-parser | Ídem |
| cors | 2.8.6 | MIT | npmjs.com/package/cors | Ídem |
| docx | 9.6.1 | MIT | npmjs.com/package/docx | Ídem |
| docxtemplater | 3.68.7 | MIT | npmjs.com/package/docxtemplater | Ídem |
| docxtemplater-image-module-free | 1.1.1 | MIT | npmjs.com/package/docxtemplater-image-module-free | Ídem |
| dotenv | 16.6.1 | BSD-2-Clause | npmjs.com/package/dotenv | Conservar aviso y renuncia de garantía |
| exceljs | 4.4.0 | MIT | npmjs.com/package/exceljs | Conservar aviso de copyright |
| express | 4.22.3 | MIT | npmjs.com/package/express | Ídem |
| express-rate-limit | 7.5.1 | MIT | npmjs.com/package/express-rate-limit | Ídem |
| googleapis | 172.0.0 | Apache-2.0 | npmjs.com/package/googleapis | Conservar licencia y avisos NOTICE si existen |
| helmet | 7.2.0 | MIT | npmjs.com/package/helmet | Conservar aviso de copyright |
| joi | 17.13.9 | BSD-3-Clause | npmjs.com/package/joi | Conservar aviso; no usar el nombre del autor para promoción |
| jsonwebtoken | 9.0.3 | MIT | npmjs.com/package/jsonwebtoken | Conservar aviso de copyright |
| mammoth | 1.12.0 | BSD-2-Clause | npmjs.com/package/mammoth | Conservar aviso y renuncia de garantía |
| morgan | 1.12.1 | MIT | npmjs.com/package/morgan | Conservar aviso de copyright |
| multer | 2.5.0 | MIT | npmjs.com/package/multer | Ídem |
| pdf-lib | 1.17.1 | MIT | npmjs.com/package/pdf-lib | Ídem |
| pg | 8.20.0 | MIT | npmjs.com/package/pg | Ídem |
| pizzip | 3.2.0 | MIT OR GPL-3.0 | npmjs.com/package/pizzip | Se usa bajo **MIT** |
| prom-client | 15.1.3 | Apache-2.0 | npmjs.com/package/prom-client | Conservar licencia y avisos |
| qrcode | 1.5.4 | MIT | npmjs.com/package/qrcode | Conservar aviso de copyright |
| sequelize | 6.37.8 | MIT | npmjs.com/package/sequelize | Ídem |
| sequelize-cli | 6.6.5 | MIT | npmjs.com/package/sequelize-cli | Ídem |
| speakeasy | 2.0.0 | MIT | npmjs.com/package/speakeasy | Ídem |
| swagger-jsdoc | 6.2.8 | MIT | npmjs.com/package/swagger-jsdoc | Ídem |
| swagger-ui-express | 5.0.1 | MIT | npmjs.com/package/swagger-ui-express | Ídem |
| uuid | 11.1.1 | MIT | npmjs.com/package/uuid | Ídem |

### 2.2 Aplicación web (`frontend/`)

| Paquete | Versión instalada | Licencia | Atribución |
|---|---|---|---|
| @fontsource-variable/public-sans | 5.3.0 | OFL-1.1 | Ver 3.3 |
| @fontsource-variable/source-serif-4 | 5.3.1 | OFL-1.1 | Ver 3.3 |
| @sentry/browser | 11.11.0 | MIT | Conservar aviso de copyright |
| docx | 9.6.1 | MIT | Ídem |
| docxtemplater | 3.68.7 | MIT | Ídem |
| idb | 8.0.3 | ISC | Conservar aviso de copyright |
| pdf-lib | 1.17.1 | MIT | Ídem |
| pizzip | 3.2.0 | MIT OR GPL-3.0 | Se usa bajo **MIT** |
| prop-types | 15.8.1 | MIT | Conservar aviso de copyright |
| react / react-dom | 18.3.1 | MIT | Ídem |
| react-hook-form | 7.75.0 | MIT | Ídem |
| react-router-dom | 7.18.4 | MIT | Ídem |
| recharts | 3.8.1 | MIT | Ídem |
| uuid | 14.0.0 | MIT | Ídem |
| workbox-window | 7.4.1 | MIT | Ídem |
| zustand | 4.5.7 | MIT | Ídem |

**Importante:** la aplicación web que se publica (carpeta `frontend/dist`) **sí incluye** copias compiladas de estas bibliotecas. Por eso, cuando se distribuya, deben acompañarla los avisos de copyright de las bibliotecas MIT, ISC y BSD. La forma más sencilla: incluir este archivo y el CSV del inventario en cada entrega.

---

## 3. Casos que requieren atención

### 3.1 Doble licencia: `pizzip` y `jszip`
Ambas se ofrecen "MIT **o** GPL-3.0". Quien las usa puede elegir. **El proyecto elige MIT** para las dos. Así se evita cualquier obligación de copyleft. `jszip` llega como dependencia de `docx`, `exceljs` y `mammoth`.

### 3.2 Licencias que no son abiertas o no están declaradas
| Paquete | Llega por | Licencia | Riesgo | Acción |
|---|---|---|---|---|
| `sentry` 0.45.0 (herramienta de línea de comandos) | `@sentry/node` → `@sentry/bundler-plugins` | FSL-1.1-Apache-2.0 (Functional Source License): permite usarlo, pero no para ofrecer un producto que compita con Sentry; cada versión pasa a Apache-2.0 a los dos años | Bajo: el Gestor JAL no compite con Sentry y no redistribuye ese paquete | Ninguna inmediata. Si se quita Sentry o se fija una versión sin esa herramienta, desaparece |
| `buffers` 0.1.1 | `exceljs` → `unzipper` → `binary` | **Ninguna declarada** (ni en el paquete ni en su README; consultado en npm el 20-11-2026) | Bajo en la práctica, pero formalmente un componente sin licencia no concede permisos | Vigilar si una versión nueva de `exceljs` lo elimina; no se copia al repositorio |

### 3.3 Tipografías (SIL Open Font License 1.1)
Public Sans y Source Serif 4 se empaquetan dentro de la aplicación. La OFL permite usarlas, empaquetarlas y redistribuirlas con software, con estas condiciones: conservar el aviso de copyright y la licencia, no venderlas solas y no usar sus "nombres de fuente reservados" en versiones modificadas. El portal ya incluye el texto de la licencia (`portal/dist/fonts/LICENCIA-*.txt` al compilar).

### 3.4 Componentes fuera de npm

| Componente | Dónde | Licencia | Observación |
|---|---|---|---|
| LibreOffice Writer | Imagen Docker del servidor (`deploy/render/Dockerfile.backend`), instalado desde Debian | MPL-2.0 (principalmente) | Se usa como programa externo para convertir Word a PDF. No se mezcla con el código del proyecto. Si se distribuye la imagen Docker, la distribución de Debian incluye sus avisos |
| Node.js (imagen `node:24-slim`) | Imagen Docker | MIT y otras | Ídem |
| Íconos de la interfaz | `frontend/src/components/ui/Icon.jsx` | Trazos SVG escritos en el código. Varios coinciden con los de las colecciones Feather/Lucide (MIT/ISC) | **Pendiente**: confirmar el origen. Si vienen de Lucide o Feather, agregar su aviso MIT/ISC |

### 3.5 Servicios en línea (no son componentes del código)
Supabase (base de datos y almacenamiento), Render (servidor), Cloudflare Pages (aplicación web), Google Drive (copias, opcional), Sentry (errores, opcional), GitHub (código y tareas programadas). Se rigen por sus **términos de servicio**, no por licencias de software libre. Sus implicaciones de datos personales están en [`DATA-PROCESSING.md`](DATA-PROCESSING.md).

---

## 4. Contenidos que NO son software de terceros pero tampoco del desarrollador

| Contenido | Dónde | Titular aparente | ¿Se puede licenciar con el código? |
|---|---|---|---|
| Escudos (Colombia, Antioquia, Medellín) y logotipos institucionales | Imágenes dentro de `backend/plantillas/*.docx` | Nación, Departamento, Distrito | **No.** Requieren autorización de quien administra la imagen institucional |
| Gráfica de los Objetivos de Desarrollo Sostenible | Plantillas | Naciones Unidas | **No**, salvo que se cumplan sus lineamientos de uso |
| Texto de las plantillas, lema "La América PosicionanDOCE hacia el Futuro", datos de contacto de la sede (teléfonos, correo, dirección) | Plantillas | JAL Comuna 12 | **No.** Son contenidos institucionales de esa JAL |

Ver [`README-LEGAL.md`](README-LEGAL.md), sección "Qué cubre y qué no cubre una licencia".

---

## 5. Cómo mantener este inventario

1. Después de actualizar dependencias, regenerar el CSV a partir de los `package-lock.json` (licencia declarada, versión, si es directa).
2. Revisar cualquier licencia nueva que no esté en la tabla del punto 1, en especial GPL, AGPL, LGPL, SSPL, FSL, BUSL o "sin licencia".
3. Actualizar la fecha de este archivo.
