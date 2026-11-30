'use strict';
require('dotenv').config();
require('./config/env').validateEnv();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');

const healthRouter       = require('./routes/health');
const authRouter         = require('./routes/auth');
const documentsRouter    = require('./routes/documents');
const docTypesRouter     = require('./routes/docTypes');
const syncRouter         = require('./routes/sync');
const usersRouter        = require('./routes/users');
const reportsRouter      = require('./routes/reports');
const adminRouter        = require('./routes/admin');
const notificationsRouter = require('./routes/notifications');
const backupRouter        = require('./routes/backup');
const backupAgentRouter   = require('./routes/backupAgent');
const trasladoRouter      = require('./routes/traslado');
const sanitize           = require('./middleware/sanitize');
const errorHandler       = require('./middleware/errorHandler');
const requestId          = require('./middleware/requestId');
const { register, metricsMiddleware } = require('./config/metrics');
const { rateLimitKey } = require('./middleware/rateLimitKey');
const { blockedHosts } = require('./middleware/blockedHosts');

const app = express();

// Vercel → proxy de Render son 2 saltos en producción; con 1, req.ip sería la IP de Vercel
// y todos compartirían el contador de rate limit. Ajustable sin redeploy de código.
app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS) || 1);
app.use(requestId);
// Solo lo que llega por el proxy de Cloudflare Pages (auditoría 2026-11-26, A-2)
app.use(require('./middleware/requireProxy'));
app.use(metricsMiddleware);

const isDev = process.env.NODE_ENV !== 'production';
// Versión local en un computador de la JAL (deploy/windows-local): se usa por http en la red
// de la sede, sin certificado. Ahí «upgrade-insecure-requests» manda el navegador a https y la
// página queda en blanco en los otros equipos. Solo la enciende el lanzador local.
const modoLocal = process.env.GESTOR_MODO_LOCAL === 'true';
// Botón "Continuar con Google" (Google Identity Services): solo se abre la CSP para la
// ruta /gsi/ de accounts.google.com, que es la que usa el botón. Aplica cuando el backend
// sirve el frontend (instalación local); en Cloudflare Pages la CSP está en public/_headers.
const GOOGLE_GSI = 'https://accounts.google.com/gsi/';
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc:  isDev ? ["'self'", "'unsafe-inline'", GOOGLE_GSI] : ["'self'", GOOGLE_GSI],
      styleSrc:   ["'self'", "'unsafe-inline'", GOOGLE_GSI],
      imgSrc:     ["'self'", 'data:'],
      connectSrc: ["'self'", GOOGLE_GSI],
      fontSrc:    ["'self'"],
      objectSrc:  ["'none'"],
      frameSrc:   [GOOGLE_GSI],
      upgradeInsecureRequests: isDev || modoLocal ? null : [],
    },
  },
  crossOriginEmbedderPolicy: false,
  // La ventana emergente de Google necesita comunicarse con la página que la abrió;
  // con 'same-origin' (el valor por defecto de helmet) el ingreso con Google falla.
  crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  hsts: modoLocal ? false : { maxAge: 60 * 60 * 24 * 365, includeSubDomains: true, preload: true },
}));
app.disable('x-powered-by');

const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173')
  .split(',').map((o) => o.trim());

// Patrones de túneles públicos (ngrok, Cloudflare, serveo, loca.lt). Auditoría de
// producción 2026-11-05 (P0-3): cualquiera puede crear un subdominio de estos servicios
// gratis, así que aceptarlos con `credentials: true` dejaba que una página ajena leyera
// datos con la sesión de la víctima. Ahora están APAGADOS salvo ALLOW_TUNNEL_ORIGINS=true.
// El modo túnel local no los necesita: ahí el frontend se sirve desde el mismo host
// que la API, y ese caso lo cubre isSameOrigin().
const tunnelPatterns = [
  /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/,
  /^https:\/\/[a-z0-9-]+\.serveousercontent\.com$/,
  /^https:\/\/[a-z0-9-]+\.serveo\.net$/,
  /^https:\/\/[a-z0-9-]+\.ngrok(-free)?\.(app|dev|io)$/,
  /^https:\/\/[a-z0-9-]+\.loca\.lt$/,
];

// El navegador manda Origin también en peticiones del mismo sitio (POST, fetch). Si el
// origen coincide con el host al que llegó la petición, no es cross-site. Un sitio ajeno
// no puede fijar Host ni X-Forwarded-Host sin disparar un preflight, que no las lleva.
function isSameOrigin(req, origin) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  try {
    return !!host && new URL(origin).host === host;
  } catch {
    return false;
  }
}

function isAllowedOrigin(req, origin) {
  if (allowedOrigins.includes(origin)) return true;
  if (isSameOrigin(req, origin)) return true;
  if (process.env.ALLOW_TUNNEL_ORIGINS === 'true' && tunnelPatterns.some((re) => re.test(origin))) return true;
  return false;
}

// Direcciones retiradas (Vercel vieja): 403 antes de CORS, que las tomaría por mismo origen
app.use(blockedHosts());

app.use(cors((req, cb) => {
  const origin = req.headers.origin;
  if (!origin) return cb(null, { origin: false });
  if (isAllowedOrigin(req, origin)) return cb(null, { origin, credentials: true });
  // 403 (antes 500 con traza completa en el log): es una petición rechazada, no un fallo
  cb(Object.assign(new Error(`Origen no permitido por CORS: ${origin}`), { status: 403, code: 'FORBIDDEN' }));
}));

// cookieParser antes del límite: la clave por usuario sale de la cookie de sesión
app.use(cookieParser());

let proxyDiagnosticLogged = false;
// Una sola vez por proceso: deja en el log lo necesario para comprobar TRUST_PROXY_HOPS
// en producción (req.ip debe ser la IP del cliente, no la de Vercel ni la de Render).
app.use((req, _res, next) => {
  if (!proxyDiagnosticLogged && process.env.NODE_ENV === 'production' && req.headers['x-forwarded-for']) {
    proxyDiagnosticLogged = true;
    const hops = req.headers['x-forwarded-for'].split(',').length;
    require('./config/logger').info('Diagnóstico de proxy', {
      trust_proxy_hops: app.get('trust proxy'), saltos_x_forwarded_for: hops, req_ip: req.ip,
    });
  }
  next();
});

app.use(rateLimit({
  windowMs: 60 * 1000,
  // Por usuario (o por IP sin sesión). Ajustable sin tocar código.
  max: Number(process.env.RATE_LIMIT_PER_MIN) || 300,
  keyGenerator: rateLimitKey,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: true, message: 'Demasiadas solicitudes, intente de nuevo en un minuto.' },
}));

// 1 MB basta para un lote de sincronización de 100 documentos; los archivos (firma,
// plantillas) llegan por multipart, no por aquí (auditoría 2026-11-26, M-8).
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(sanitize);

if (process.env.NODE_ENV !== 'test') {
  morgan.token('req-id', (req) => req.id);
  // Sin la consulta (?cedula=…, ?beneficiary=…): son datos personales y no deben quedar
  // en los registros de Render (auditoría 2026-11-26, M-2).
  morgan.token('path', (req) => (req.originalUrl || req.url || '').split('?')[0]);
  const morganFmt = process.env.NODE_ENV === 'production'
    ? ':req-id :remote-addr :method :path :status :res[content-length] - :response-time ms'
    : ':req-id :method :path :status :response-time ms';
  app.use(morgan(morganFmt));
}

const storagePath = process.env.STORAGE_PATH || path.join(__dirname, '..', 'data', 'output');
fs.mkdirSync(storagePath, { recursive: true });

// ── Métricas Prometheus (solo acceso interno) ──────────────
// En Render el backend es público y nginx no está delante: sin METRICS_TOKEN las
// métricas solo se sirven fuera de producción.
app.get('/metrics', async (req, res) => {
  const token = process.env.METRICS_TOKEN;
  // Comparación de tiempo constante (auditoría 2026-11-26, B-10)
  const given = Buffer.from(String(req.headers.authorization || ''));
  const wanted = Buffer.from(`Bearer ${token || ''}`);
  const allowed = token
    ? given.length === wanted.length && require('crypto').timingSafeEqual(given, wanted)
    : process.env.NODE_ENV !== 'production';
  if (!allowed) return res.status(404).json({ error: true, message: 'Ruta no encontrada' });
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

// ── Rutas ─────────────────────────────────────────────────
app.use('/health',           healthRouter);
app.use('/v1/health',        healthRouter);
app.use('/v1/auth',          authRouter);
app.use('/v1/documents',     documentsRouter);
app.use('/v1/doc-types',     docTypesRouter);
app.use('/v1/sync',          syncRouter);
app.use('/v1/users',         usersRouter);
app.use('/v1/reports',       reportsRouter);
app.use('/v1/admin',         adminRouter);
app.use('/v1/notifications', notificationsRouter);
app.use('/v1/backup/agent', backupAgentRouter);
app.use('/v1/backup/drive', backupRouter);
app.use('/v1/traslado',     trasladoRouter);

if (process.env.NODE_ENV !== 'production') {
  // require() adentro del if, no arriba del archivo: en producción (Render) esto nunca
  // se usa, así que no tiene sentido pagar el costo de cargar swagger-ui-express (trae
  // sus propios assets estáticos embebidos) en cada arranque del proceso.
  const swaggerUi   = require('swagger-ui-express');
  const swaggerSpec = require('./swagger');
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: 'JAL API Docs' }));
  app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));
}

// Servir frontend estático cuando exista el build (modo túnel / producción)
const frontendDist = path.join(__dirname, '..', '..', 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/v1/') || req.path === '/health' || req.path.startsWith('/metrics')) {
      return res.status(404).json({ error: true, message: 'Ruta no encontrada' });
    }
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
} else {
  app.use((_req, res) => res.status(404).json({ error: true, message: 'Ruta no encontrada' }));
}

app.use(errorHandler);

module.exports = app;
