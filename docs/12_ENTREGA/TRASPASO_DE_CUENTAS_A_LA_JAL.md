# Traspaso de cuentas a la JAL y plan de salida

Versión: 2026-11-30 · Responde a los puntos **B-4** y **E-4** de las preguntas de la auditoría jurídica y a la decisión **DJ-10** ([Decisiones jurídicas pendientes](../10_LEGAL_Y_LICENCIAS/DECISIONES_JURIDICAS_PENDIENTES.md)).

**Decisión tomada:** las cuentas de servicio del Gestor JAL de la Comuna 12 (GitHub, Supabase, Render, Cloudflare y Google) quedan **a nombre de la JAL**. En la réplica, **cada JAL decide a nombre de quién quedan sus propias cuentas** y lo anota en la plantilla de la sección 5.

Este documento complementa la [Guía de transferencia técnica](GUIA_DE_TRANSFERENCIA_TECNICA.md), que ya trae el inventario general, la lista de secretos y la sesión de transferencia. Aquí están la decisión, los pasos concretos por servicio, el plan de salida del desarrollador y la plantilla para otras JAL.

> **No contiene contraseñas, claves ni tokens.** Nunca se escriben en este repositorio, en correos ni en chats. Los nombres de pantallas de cada servicio pueden cambiar; si un botón no aparece donde se indica, búsquelo en la ayuda oficial del servicio.

## 1. Inventario de cuentas

| Servicio | Qué hace en el Gestor | Qué se perdería si la cuenta se cierra | Plan |
|---|---|---|---|
| **GitHub** | Guarda el código; ejecuta las pruebas (CI), el respaldo diario, el keepalive, el portal y el instalador de Windows. Guarda los secretos de Actions (`SUPABASE_DB_URL`, `BACKUP_PASSPHRASE`, `RENDER_DEPLOY_HOOK`, `ALERT_WEBHOOK_URL`) | El código, el historial, los respaldos automáticos y los despliegues | Gratis |
| **Supabase** | Base de datos PostgreSQL con **todos los datos** (usuarios, documentos emitidos, radicados, auditoría) y el almacenamiento temporal de copias (Storage) | **Los datos de la JAL** | Gratis |
| **Render** | Servidor del backend (`gestor-jal-backend`), con sus variables de entorno | El funcionamiento del sistema | Gratis |
| **Cloudflare** | Publica la aplicación y el portal en `gestor-jal.pages.dev` y reenvía `/v1` al backend | La dirección que usan las personas | Gratis |
| **Google** | Proyecto de Google Cloud con los clientes OAuth de «Continuar con Google» y de la conexión a Drive; carpeta de Drive para copias | El ingreso con Google y las copias en Drive | Gratis |
| Otros, si se usan | Tailscale, ngrok, Sentry, monitor externo de disponibilidad, webhook de avisos, PC del receptor local | Según el caso | Decidir si se mantienen (ver la [guía](GUIA_DE_TRANSFERENCIA_TECNICA.md#1-inventario-de-cuentas-y-servicios)) |

Los dominios `onrender.com` y `pages.dev` no se compran ni se renuevan: van con el servicio.

## 2. Lo que la JAL debe tener antes de empezar

1. **Un correo institucional titular**, solo para el Gestor. Si la JAL no tiene dominio propio, una cuenta de Gmail creada para la JAL sirve, siempre que se cree a nombre de la JAL y no de una persona (por ejemplo, con el nombre de la JAL y la palabra «gestor»). Ese correo es el **dueño** de todas las cuentas de la sección 1.
2. **Datos de recuperación de la JAL**, no del desarrollador: teléfono y correo de recuperación de quien preside la JAL o de la secretaría. Se revisa que no quede ningún teléfono ni correo del desarrollador como recuperación.
3. **Verificación en dos pasos** en el correo titular y en cada servicio, con aplicación autenticadora (Google Authenticator, Microsoft Authenticator o similar) instalada en un teléfono de la JAL. Se descargan los **códigos de respaldo** de cada servicio.
4. **Dos custodios designados por escrito** (por ejemplo, presidencia y secretaría o el responsable técnico). Uno guarda la clave del correo titular; el otro, los códigos de respaldo. Opciones:
   - un gestor de contraseñas compartido (Bitwarden tiene plan gratuito para dos personas), o
   - un sobre sellado y firmado, guardado en el archivo de la JAL, con constancia de quién lo abre y cuándo.
5. **Cuentas personales de trabajo** para quien opere día a día (el responsable técnico), invitadas como miembros. El correo titular se usa solo para administrar dueños y para recuperar acceso.

## 3. Pasos de traspaso por servicio

Orden recomendado: **respaldo completo primero** ([Respaldo y restauración](../07_OPERACION/RESPALDO_Y_RESTAURACION.md)), luego GitHub, Supabase, Render, Cloudflare y Google, y al final la rotación de claves (3.6). Hágalo en un horario de poco uso y avise antes a los usuarios de un posible corte corto.

### 3.1 GitHub

1. Con el correo titular, crear una cuenta de GitHub de la JAL y activar dos pasos.
2. Crear una **organización gratuita** de la JAL con esa cuenta como dueña (*Your organizations → New organization → Free*).
3. Desde la cuenta actual: repositorio → *Settings → General → Danger Zone → Transfer ownership* → elegir la organización. GitHub redirige la dirección vieja a la nueva.
4. Revisar en la organización: *Settings → Secrets and variables → Actions*. Si algún secreto no pasó, cargarlo de nuevo (de todos modos se rotan en 3.6).
5. Reconectar los servicios que leen el repositorio: en Render y en Cloudflare, autorizar su aplicación de GitHub sobre la organización y volver a elegir el repositorio.
6. Invitar al responsable técnico como miembro con el permiso mínimo que necesite. Si el desarrollador sigue con contrato, invitarlo como colaborador externo, **no como dueño**.

### 3.2 Supabase (base de datos)

1. Con el correo titular, crear la cuenta de Supabase y activar dos pasos.
2. Opción recomendada: crear una **organización de la JAL** y mover el proyecto (*Project Settings → General → Transfer project*). Opción alterna: invitar al correo titular como **Owner** de la organización actual y, después de comprobar el acceso, retirar al desarrollador. **Corrección del 30-11-2026:** la organización actual tiene otros proyectos, así que la opción alterna no sirve; use solo la transferencia del proyecto ([procedimiento](../ENTREGA-OFICIAL/05-Infraestructura/PROCEDIMIENTO_DE_TRANSFERENCIA.md)).
3. Comprobar que el proyecto sigue en el mismo plan y región y que la aplicación sigue respondiendo.
4. Cambiar la **contraseña de la base** (*Database → Settings*) y regenerar las claves del proyecto (3.6). Actualizar `DATABASE_URL`, `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` en Render y `SUPABASE_DB_URL` en GitHub.

### 3.3 Render (backend)

1. Con el correo titular, crear la cuenta de Render y activar dos pasos.
2. ~~Invitar al correo titular al espacio de trabajo actual…~~ **Corrección del 30-11-2026:** el plan gratuito (Hobby) de Render no admite miembros y Render no transfiere servicios entre espacios de trabajo; además, el espacio actual tiene servicios personales. Se usa el paso 3 ([procedimiento](../ENTREGA-OFICIAL/05-Infraestructura/PROCEDIMIENTO_DE_TRANSFERENCIA.md)).
3. Crear el servicio de nuevo desde la cuenta de la JAL con el *Blueprint* (`render.yaml`), cargar las variables (ver [Despliegue híbrido](../DESPLIEGUE_HIBRIDO.md)) y actualizar `BACKEND_URL` (está en `frontend/wrangler.toml`: se cambia con un PR), `ALLOWED_ORIGINS` y `RENDER_DEPLOY_HOOK`.
4. Comprobar `/health/live` y `/v1/health`.

### 3.4 Cloudflare (aplicación y portal)

1. Con el correo titular, crear la cuenta de Cloudflare y activar dos pasos.
2. Si la cuenta actual de Cloudflare se usa **solo** para el Gestor: invitar al correo titular como **Super Administrator** (*Manage Account → Members*), comprobar el acceso y retirar al desarrollador. Así se conserva la dirección `gestor-jal.pages.dev`.
3. Si la cuenta tiene otros proyectos personales: crear el proyecto de Pages en la cuenta de la JAL siguiendo [Cloudflare Pages](../06_DESPLIEGUE/CLOUDFLARE_PAGES.md). La dirección solo se conserva si el proyecto viejo se borra antes; si no, cambia y hay que avisar a los usuarios y actualizar `ALLOWED_ORIGINS`, `FRONTEND_URL` y los orígenes autorizados de Google.
4. Copiar las variables `BACKEND_URL`, `PROXY_SHARED_SECRET` y `VITE_*` (el secreto compartido se rota en 3.6).

### 3.5 Google (ingreso con Google y Drive)

1. En Google Cloud Console, proyecto del Gestor → *IAM* → agregar el correo titular como **Owner**. Comprobar que entra y retirar al desarrollador.
2. En la pantalla de consentimiento OAuth, cambiar el **correo de asistencia** y el **correo del desarrollador** al correo titular.
3. Regenerar el secreto del cliente OAuth de Drive (`GOOGLE_CLIENT_SECRET`) y actualizarlo en Render.
4. Carpeta de copias: el correo titular crea su propia carpeta en su Drive, se **reconecta Drive** desde la aplicación con esa cuenta y se copian allí las copias anteriores. Al rotar `ENCRYPTION_KEY` la reconexión es obligatoria de todos modos.

### 3.6 Rotación de claves y tokens al terminar el traspaso

Todo secreto que haya conocido el desarrollador se considera conocido y se **cambia**, aunque no haya sospecha. La lista completa y sus efectos están en la [Guía de transferencia técnica, sección 2](GUIA_DE_TRANSFERENCIA_TECNICA.md#2-secretos-que-se-deben-entregar-o-regenerar). En resumen:

| Qué | Dónde se cambia | Efecto |
|---|---|---|
| `JWT_SECRET`, `JWT_PRIVATE_KEY`, `JWT_PUBLIC_KEY` | `node deploy/generar-claves.js` → Render | Se cierran todas las sesiones |
| `ENCRYPTION_KEY` | Igual | Hay que reconectar Drive |
| `METRICS_TOKEN`, `PROXY_SHARED_SECRET`, `LOCAL_AGENT_TOKEN` | Render, Cloudflare y el equipo local | Ninguno si se cambian a la vez |
| Contraseña de la base y claves de Supabase | Supabase → Render y GitHub | Corte corto mientras se actualizan |
| `GOOGLE_CLIENT_SECRET` | Google Cloud → Render | Ninguno |
| `BACKUP_PASSPHRASE` | GitHub | Las copias nuevas usan la nueva; **guardar la vieja** con los custodios mientras existan copias cifradas con ella |
| `RENDER_DEPLOY_HOOK`, webhook de avisos, tokens de Tailscale y ngrok | En cada servicio | Ninguno |
| Contraseñas y dos pasos de los usuarios administradores del Gestor | Dentro de la aplicación | Cada persona entra con su nueva clave |

Al final, el **responsable receptor** hace la prueba de humo y una restauración de ensayo ([guía, sección 3](GUIA_DE_TRANSFERENCIA_TECNICA.md#3-orden-sugerido)).

## 4. Plan de salida al terminar el contrato del desarrollador

Se ejecuta al terminar el contrato o antes, si así se acuerda. Responde a E-4.

1. **Entrega de accesos.** Con la tabla de la sección 5 diligenciada, la JAL confirma uno por uno que entra a cada servicio con el correo titular y con sus dos pasos.
2. **Retiro de accesos del desarrollador.** Se le quita como dueño, administrador o miembro de cada servicio. Si la JAL quiere que siga apoyando, queda con un rol limitado y por escrito, con fecha de vencimiento.
3. **Rotación final** de todo lo de 3.6 que no se haya cambiado.
4. **Entrega de datos y del código.** La JAL recibe y prueba: el repositorio completo, un respaldo reciente de la base restaurado con éxito por el receptor, las plantillas vigentes y la configuración institucional.
5. **Borrado de copias personales con constancia.** El desarrollador borra los datos de la JAL que tenga fuera de las cuentas institucionales y firma una constancia que diga **qué** borró, **dónde** y **cuándo**. Lugares a revisar:
   - computadores personales (clones del repositorio, archivos `.env`, respaldos `.sql` o `.json`, documentos generados de prueba);
   - memorias USB y discos externos, incluidas las copias cifradas del instalador local;
   - Drive, correo y nubes personales;
   - carpetas de trabajo de herramientas de asistencia, incluidas las de IA;
   - gestores de contraseñas personales y credenciales guardadas en el equipo (DPAPI de Windows).

   El código fuente no es un dato personal: lo que el desarrollador conserve del código depende de la [licencia y la titularidad](../10_LEGAL_Y_LICENCIAS/ANALISIS_DE_LICENCIAS_Y_PI.md), no de este plan.
6. **Acta.** Se registra todo en el acta de entrega y aceptación (borrador `07_ACTA_DE_ENTREGA_Y_ACEPTACION.md` del paquete jurídico, fuera del repositorio) o en el formato institucional, con la tabla de la sección 5 y la constancia de borrado como anexos.

### Modelo de constancia de borrado

> Yo, ________________, identificado con C.C. ________________, en mi calidad de desarrollador del Gestor JAL, declaro que el día ____ de ________ de ______ borré de forma definitiva los datos de la JAL ________________ que conservaba fuera de sus cuentas institucionales, en los siguientes lugares:
>
> | Lugar (equipo, disco, servicio) | Qué contenía | Forma de borrado | Fecha |
> |---|---|---|---|
> | | | | |
>
> Declaro que no conservo copias de las bases de datos, respaldos, documentos emitidos ni credenciales de acceso de la JAL, y que entregué todos los accesos relacionados en la tabla anexa.
>
> Firma del desarrollador: ________________ · Recibe por la JAL: ________________ · Fecha: ________

## 5. Plantilla de cuentas para cada JAL

Cada JAL copia esta tabla, la diligencia y la guarda **impresa o en un documento interno**, nunca en el repositorio, porque incluye correos y nombres de personas. **No** se anotan contraseñas ni códigos: solo dónde están guardados.

**JAL:** ________________ · **Fecha:** ________ · **Correo titular:** ________________

| Servicio | Nombre del proyecto o servicio | Cuenta dueña (correo titular) | Dos pasos activos (sí/no, método) | Dónde están los códigos de respaldo | Custodio 1 | Custodio 2 | Otros miembros y rol | Última rotación de claves |
|---|---|---|---|---|---|---|---|---|
| Correo titular | — | | | | | | | |
| GitHub | | | | | | | | |
| Supabase | | | | | | | | |
| Render | | | | | | | | |
| Cloudflare | | | | | | | | |
| Google Cloud / Drive | | | | | | | | |
| Otros (Tailscale, ngrok, Sentry, monitor) | | | | | | | | |

**Datos de recuperación del correo titular:** teléfono de ________________ · correo de recuperación de ________________

**Firmas:** Presidencia de la JAL ________________ · Custodio 1 ________________ · Custodio 2 ________________

Revise esta tabla cada vez que cambie la junta directiva o un custodio: los custodios salientes entregan y se rotan las claves que conocían.
