# Sistema de configuración y distribución de versiones

**Corte:** 26-11-2026 · **Estado:** solo análisis y diseño. **Nada de esto se ha desarrollado** y nada se desarrollará sin aprobación de Albert.

## 1. Qué ya es configurable sin tocar el código

| Parámetro | ¿Configurable hoy? | Dónde | Quién |
|---|---|---|---|
| Nombre de la JAL en documentos y en la base | Sí | Tabla `jals.name`, pantalla «Configuración» | Administrador |
| Nombre de la JAL en la interfaz | **No**: variable de compilación `VITE_JAL_NOMBRE` | `frontend/.env` | Técnico (recompilar) |
| Comuna o corregimiento | Parcial: en el nombre y en el código de radicado; no hay campo de código territorial | `jals.name`, `config.codigo_dependencia` | Administrador |
| Logo | Sí | «Configuración» | Administrador |
| Datos de contacto (dirección, teléfono, correo, sitio, ciudad) | Sí, como `{jal_*}` en plantillas | `jals.config.institucion` | Administrador o `configurar-jal.js` |
| Ciudad en documentos preparados sin conexión | Variable de compilación `VITE_JAL_CIUDAD` | `frontend/.env` | Técnico |
| Usuarios, roles y cargo bajo la firma | Sí | «Usuarios» | Administrador |
| Plantillas `.docx` y formularios | Sí; las subidas en el panel tienen prioridad sobre las de la imagen | «Tipos de documento» | Administrador |
| Formato de radicado | Sí: código propio; estructura fija `AÑO-CÓDIGO-SERIE-CONSECUTIVO` | «Configuración» | Administrador |
| Módulos habilitados | Parcial: `jals.features` existe, pero pocas funciones lo consultan | Base | Técnico |
| Almacenamiento (Drive) | Sí, por JAL | «Copias de seguridad» | Administrador |
| Parámetros de operación (retención temporal, límites, avisos) | Sí, por servidor (no por JAL) | Variables de entorno en Render | Técnico |
| Configuración masiva desde un archivo | Sí: `backend/scripts/configurar-jal.js` con JSON privado, revisión previa, respaldo y transacción única | `backend/config-jal/ejemplo.json` | Técnico |

**Lectura:** casi todo se configura sin programar. Lo que obliga a tocar código o recompilar es el nombre de la JAL en la interfaz y la creación de la JAL.

## 2. Mejoras necesarias (documentadas, sin desarrollar)

| ID | Qué cambiar | Por qué | Cómo se haría después | Archivos | Esfuerzo [Estimación] | Prioridad |
|---|---|---|---|---|---|---|
| M-01 | Alta de JAL | Crear una JAL exige SQL | Comando `crear-jal.js` (crea JAL, administrador inicial con cambio obligatorio de contraseña, tipos base y código de radicado) y luego pantalla de superadministrador | `backend/scripts/`, nuevo rol | 6–10 h | Alta, si hay varias JAL por nodo |
| M-02 | Nombre, ciudad y logo de la JAL en tiempo de ejecución | Un frontend por nodo debe servir a varias JAL | Ruta autenticada `GET /v1/jal/branding` tras el ingreso; en la pantalla de ingreso se muestra el nombre del nodo; `VITE_JAL_NOMBRE` queda como valor por defecto | `AppLayout.jsx`, `AuthShell.jsx`, `HabeasDataPage.jsx`, `clientDocumentGenerator.js` | 4–8 h | Alta |
| M-03 | Aislamiento impuesto por la base | Hoy depende de que cada consulta filtre por `jal_id` | Rol de aplicación no dueño + políticas RLS por `jal_id`; o, como mínimo, prueba de aislamiento obligatoria en la CI | `backend/migrations/`, `ci.yml` | 8–16 h | Alta |
| M-04 | Restauración de una sola JAL | `pg_dump` respalda el nodo entero | Importar el zip de exportación de una JAL en una base vacía o en otra base del nodo | `backend/scripts/` | 8–12 h | Media |
| M-05 | Campo de código territorial (01–16, 50–90) | Identificar la JAL sin depender del nombre | Columna `jals.codigo_territorial` | Migración nueva | 1–2 h | Baja |
| M-06 | Uso real de `jals.features` | Habilitar o no módulos por JAL (por ejemplo labor social) | Consultar `features` en las rutas y en el menú | Backend y frontend | 4–6 h | Baja |
| M-07 | Cerrar A-3 | Firma enviada al crear documento | Quitar la opción del servidor (la app no la usa) | `documentController.js` | 1–2 h | **Alta antes de otra JAL** |
| M-08 | Sondeo del navegador más liviano | ≈ 240 peticiones por hora por pestaña consumen la cuota diaria de Cloudflare | Pausar cuando la pestaña está oculta (`visibilitychange`) y subir el intervalo de notificaciones a 2–5 min | `frontend/src/App.jsx`, `NotificationBell.jsx` | 2–3 h | Alta, antes de 5 JAL en un nodo |
| M-09 | Respaldo adaptado al tamaño | Dos `pg_dump` al día consumen egress y artefactos | Un respaldo diario cuando la base pase de 40 MB; retención de 14 días en GitHub y copia mensual fuera | `respaldo-diario.yml` | 1–2 h | Media |
| M-10 | Despertador sin compilar | El Deploy Hook dispara una compilación en cada despertar | Despertar con una petición a `/health/live` desde cron-job.org con la clave del proxy, y el Deploy Hook solo como respaldo | `keepalive.yml`, runbook | 1–2 h | Media |
| M-11 | Plantillas genéricas | Las 5 plantillas de la imagen son de la Comuna 12 | Plantillas genéricas sin escudos ni datos de contacto en la imagen; las reales se suben por el panel | `backend/plantillas/` | 3–5 h | Media |

| M-12 | Dirección del backend por nodo | `BACKEND_URL` está escrita en `frontend/wrangler.toml`; cada nodo necesita la suya | Tomarla de una variable del proyecto de Cloudflare del nodo, con la actual como valor por defecto | `frontend/wrangler.toml`, `frontend/cloudflare/proxy.js` | 1 h | Alta, al abrir el segundo nodo |

Total de M-01 a M-12: **≈ 40–70 h** [Estimación], coherente con la estimación T-01 a T-07 de la PR #45.

## 3. Asistente de configuración inicial

**¿Conviene?** Sí, pero **después** del piloto. Hoy `configurar-jal.js` ya hace el trabajo con revisión previa; un asistente en pantalla vale la pena cuando haya más de 3 JAL por configurar.

**Diseño propuesto** (pantalla del superadministrador, cinco pasos, cada uno reversible hasta confirmar):

1. Datos de la JAL: nombre, tipo (comuna/corregimiento), código territorial, ciudad.
2. Identidad: logo y datos de contacto.
3. Radicado: código propio sugerido (`JALC<n>`) con verificación de que no se repite.
4. Administrador inicial: nombre y correo; contraseña temporal entregada fuera del aplicativo.
5. Plantillas: elegir entre las genéricas y subir las propias.

Al confirmar: respaldo previo, una sola transacción, registro en la auditoría y resumen imprimible para el acta.

## 4. Versiones, publicación y distribución

| Pieza | Propuesta |
|---|---|
| Esquema | Versionado semántico `MAJOR.MINOR.PATCH` (ya adoptado en el README) |
| Fuente única | Rama `main` protegida; toda versión sale de una etiqueta `vX.Y.Z` con sus notas en `CHANGELOG.md` |
| Canal estable | Los nodos de producción despliegan **la última etiqueta**, no cada commit de `main` |
| Canal de prueba | El nodo piloto puede seguir `main` para validar antes de etiquetar |
| Publicación en cada nodo | Cada nodo conecta su Render y su Cloudflare al repositorio público o a una réplica del operador, en la rama `estable` que se mueve solo al etiquetar. Sin forks por JAL |
| Migraciones | Siempre reversibles; corren solas al arrancar; una versión con migraciones se anuncia a las JAL con una semana de antelación |
| Seguridad | Parches de seguridad como `PATCH`, publicados en < 30 días; Dependabot mensual (existente) |
| Vuelta atrás | Rollback en Render y Cloudflare (documentado en `MAINTENANCE_GUIDE.md` §4) |
| Comunicación | Nota de versión en lenguaje sencillo en el portal (`/portal/`) |

**Primer paso concreto (no hecho):** cerrar las secciones «Sin publicar» del `CHANGELOG.md` en `v2.2.0`, crear la etiqueta y la rama `estable`.
