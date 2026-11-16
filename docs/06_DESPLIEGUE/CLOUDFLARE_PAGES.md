# Frontend en Cloudflare Pages (plan gratuito)

El frontend puede servirse desde Cloudflare Pages en lugar de Vercel, sin costo y sin
comprar dominio: Pages da una dirección `https://<proyecto>.pages.dev`. El backend sigue
en Render y la base en Supabase; no cambian.

## Cómo funciona

- Pages sirve el `dist/` que genera Vite (la app y la PWA).
- `frontend/functions/v1/[[path]].js` y `frontend/functions/health.js` reenvían `/v1/*` y
  `/health` al backend de Render (`frontend/cloudflare/proxy.js`). Es lo mismo que hacían
  las reescrituras de `frontend/vercel.json`: el navegador solo ve el dominio de Pages y
  las cookies de sesión quedan en ese mismo origen.
- Solo esas dos rutas ejecutan código (Pages genera `_routes.json` a partir de la carpeta
  `functions/`). Los archivos estáticos no gastan la cuota gratuita de 100 000
  peticiones diarias de Workers. Con unos 7 usuarios se usan del orden de miles al día.
- El proxy **reemplaza** `X-Forwarded-For` por la IP real del usuario (`CF-Connecting-IP`),
  así nadie puede inyectar una IP falsa. Render añade luego su propio salto, igual que con
  Vercel: `TRUST_PROXY_HOPS=2` sigue valiendo.
- Las respuestas de `/v1` salen con `Cache-Control: no-store` si el backend no puso otra.
- `frontend/public/_headers` pone cabeceras de seguridad y caché a los archivos estáticos.
- `frontend/wrangler.toml` fija la carpeta de salida y la variable `BACKEND_URL`.

## Pasos (los haces tú, con tu cuenta)

Todo es gratis. Cloudflare no pide tarjeta para Pages.

1. **Crea la cuenta** en <https://dash.cloudflare.com/sign-up> (si no la tienes) y activa la
   verificación en dos pasos en *My Profile → Authentication*.
2. **Crea el proyecto de Pages:** *Workers & Pages → Create → Pages → Connect to Git*.
   Autoriza a Cloudflare a leer `sandroide6/gestor-jal-hibrido` (solo ese repositorio).
3. **Configuración de compilación:**
   - Project name: `gestor-jal` (si ya existe en Cloudflare, te propone otro; la dirección
     final será `https://<ese-nombre>.pages.dev`).
   - Production branch: `main`.
   - Framework preset: `None`.
   - Build command: `npm run build`
   - Build output directory: `dist`
   - **Root directory (advanced): `frontend`** ← importante, si no, no encuentra
     `package.json` ni la carpeta `functions/`.
4. **Variables de compilación** (*Environment variables*, en Production): copia de Vercel
   (*Settings → Environment Variables*) las que empiecen por `VITE_`, por ejemplo
   `VITE_JAL_NOMBRE`, `VITE_JAL_SHORT`, `VITE_JAL_DESC` y `VITE_SENTRY_DSN` si la usas.
   `VITE_API_URL` no hace falta (por defecto es `/v1`). `BACKEND_URL` ya viene en
   `wrangler.toml`; cámbiala ahí solo si el backend de Render tiene otra dirección.
5. Pulsa **Save and Deploy** y espera a que termine (2 a 4 minutos). Anota la dirección,
   por ejemplo `https://gestor-jal.pages.dev`.
6. **En Render** (*gestor-jal-backend → Environment*): añade esa dirección a
   `ALLOWED_ORIGINS`, separada por coma y **sin quitar todavía la de Vercel**:
   `https://gestor-jal-frontend-navy.vercel.app,https://gestor-jal.pages.dev`.
   Guarda; Render reinicia solo.
7. **Prueba de punta a punta** en `https://<tu-proyecto>.pages.dev`:
   - [ ] `https://<tu-proyecto>.pages.dev/health` responde `"status":"ok"` (la primera vez
     puede tardar hasta un minuto si Render estaba dormido).
   - [ ] Iniciar sesión, cerrar sesión y volver a entrar.
   - [ ] Crear un documento, descargar el PDF y el DOCX.
   - [ ] Buscar el documento y abrir el panel de resumen.
   - [ ] Subir una firma desde *Mi perfil*.
   - [ ] En el celular: abrir la dirección e instalar la app.
8. **Cuando todo funcione unos días:**
   - En GitHub: *Settings → Secrets and variables → Actions → Variables → New repository
     variable*: `FRONTEND_URL` = `https://<tu-proyecto>.pages.dev`. El flujo `Keepalive`
     empieza a usar Pages en lugar de Vercel.
   - Avisa a los usuarios de la nueva dirección. La app instalada desde Vercel es otra
     app para el navegador: hay que instalar la nueva. Los documentos pendientes de
     sincronizar en el celular se quedan en la vieja, así que sincronízalos antes.
   - Quita la dirección de Vercel de `ALLOWED_ORIGINS` en Render.
   - Solo entonces pausa o borra el proyecto en Vercel.

## Volver atrás

Vercel sigue funcionando mientras no lo borres y su dirección siga en `ALLOWED_ORIGINS`.
Si algo falla en Pages, sigue usando la dirección de Vercel. En Pages, cada despliegue
anterior queda en *Deployments* y se puede restaurar con *Rollback*.

## Probarlo en tu PC

```bash
cd frontend
npm run build
npx wrangler pages dev dist --binding BACKEND_URL=http://127.0.0.1:3001
```

Con el backend corriendo en el puerto 3001 y `http://localhost:8788` en `ALLOWED_ORIGINS`,
la app queda en `http://localhost:8788`.
