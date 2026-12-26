import express from 'express';
import multer from 'multer';
import path from 'node:path';
import { timingSafeEqual, createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { DIST, ROOT, WORKING } from './paths.js';
import { events, getState, init, replaceWorkbook, resetWorkbook, watchWorkbook } from './store.js';

const envFile = path.join(ROOT, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);
const { PORT = 5050, MONGODB_URI, ADMIN_PASSWORD, NODE_ENV } = process.env;
// Sans mot de passe, le serveur n'écoute que sur ce PC.
const HOST = process.env.HOST || (NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');

const app = express();
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': "default-src 'self'; img-src 'self' https: data:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; frame-ancestors 'self'",
  });
  next();
});

const hash = (s) => createHash('sha256').update(String(s)).digest();
const failures = [];
function admin(req, res, next) {
  // Cet en-tête bloque les requêtes envoyées par d'autres sites web.
  const key = req.get('x-admin-key');
  if (key === undefined) return res.status(403).json({ error: 'Accès refusé.' });
  if (ADMIN_PASSWORD) {
    const now = Date.now();
    while (failures.length && now - failures[0] > 60_000) failures.shift();
    if (failures.length >= 8) return res.status(429).json({ error: 'Trop d’essais. Réessayez dans une minute.' });
    if (timingSafeEqual(hash(decodeURIComponent(key)), hash(ADMIN_PASSWORD))) return next();
    if (key) failures.push(now);
    return res.status(401).json({ error: 'Mot de passe incorrect.' });
  }
  const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
  const hostOk = ['localhost', '127.0.0.1'].includes(req.hostname);
  if (NODE_ENV !== 'production' && local && hostOk && !req.get('x-forwarded-for')) return next();
  return res.status(403).json({ error: 'Définissez ADMIN_PASSWORD pour administrer le site en ligne.' });
}

app.get('/api/health', (_req, res) => res.json({ ok: Boolean(getState().content) }));

app.get('/api/content', (_req, res) => {
  const { content, updatedAt } = getState();
  res.set('Cache-Control', 'no-cache').json({ content, updatedAt });
});

app.get('/api/live', (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  res.flushHeaders();
  const send = () => res.write('data: change\n\n');
  const ping = setInterval(() => res.write(': ping\n\n'), 25_000);
  events.on('change', send);
  req.on('close', () => { clearInterval(ping); events.off('change', send); });
});

const status = () => {
  const { warnings, error, updatedAt, mongo } = getState();
  return { warnings, error, updatedAt, mongo, file: NODE_ENV === 'production' ? null : WORKING, online: NODE_ENV === 'production' };
};
app.get('/api/admin/status', admin, (_req, res) => res.json(status()));
app.get('/api/admin/excel', admin, (_req, res) => res.download(WORKING, 'portfolio.xlsx'));
app.post('/api/admin/reset', admin, async (_req, res) => { const backup = await resetWorkbook(); res.json({ ...status(), backup }); });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
app.post('/api/admin/excel', admin, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Choisissez un fichier .xlsx.' });
  const backup = await replaceWorkbook(req.file.buffer);
  res.json({ ...status(), backup });
});
app.use('/api', (_req, res) => res.status(404).json({ error: 'Introuvable.' }));

// Les réseaux sociaux demandent une adresse complète pour l'image d'aperçu.
const SITE = (process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
const page = () => readFileSync(path.join(DIST, 'index.html'), 'utf8').replace('content="/farid-errouh.jpg"', `content="${SITE}/farid-errouh.jpg"`);
app.use('/assets', express.static(path.join(DIST, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
app.use(express.static(DIST, { index: false }));
app.get('/{*any}', (_req, res) => res.set('Cache-Control', 'no-cache').type('html').send(page()));

app.use((err, _req, res, _next) => {
  console.error(err.message);
  res.status(err.status || 400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Fichier trop lourd (5 Mo maximum).' : err.message });
});

await init(MONGODB_URI);
watchWorkbook();
app.listen(PORT, HOST, (err) => {
  if (err) { console.error(`Port ${PORT} indisponible : le site est peut-être déjà ouvert.`); process.exit(1); }
  console.log(`\n  Portfolio : http://localhost:${PORT}\n  Gestion   : http://localhost:${PORT}/admin\n`);
});
