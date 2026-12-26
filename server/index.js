// Serveur local : il ne répond que sur ce PC. La version en ligne est fabriquée par online.js.
import express from 'express';
import multer from 'multer';
import path from 'node:path';
import { DIST, WORKING } from './paths.js';
import { events, getState, init, replaceWorkbook, resetWorkbook, watchWorkbook } from './store.js';

const { PORT = 5050 } = process.env;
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

// L'en-tête et le nom d'hôte bloquent les requêtes envoyées par d'autres sites web.
function admin(req, res, next) {
  if (req.get('x-admin-key') !== undefined && ['localhost', '127.0.0.1'].includes(req.hostname)) return next();
  return res.status(403).json({ error: 'Accès refusé.' });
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
  const { warnings, error, updatedAt } = getState();
  return { warnings, error, updatedAt, file: WORKING };
};
app.get('/api/admin/status', admin, (_req, res) => res.json(status()));
app.get('/api/admin/excel', admin, (_req, res) => res.download(WORKING, 'portfolio.xlsx'));
app.post('/api/admin/reset', admin, async (_req, res) => { await resetWorkbook(); res.json(status()); });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
app.post('/api/admin/excel', admin, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Choisissez un fichier .xlsx.' });
  await replaceWorkbook(req.file.buffer);
  res.json(status());
});
app.use('/api', (_req, res) => res.status(404).json({ error: 'Introuvable.' }));

app.use(express.static(DIST));
app.get('/{*any}', (_req, res) => res.sendFile(path.join(DIST, 'index.html')));

app.use((err, _req, res, _next) => {
  console.error(err.message);
  res.status(err.status || 400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Fichier trop lourd (5 Mo maximum).' : err.message });
});

await init();
watchWorkbook();
app.listen(PORT, '127.0.0.1', (err) => {
  if (err) { console.error(`Port ${PORT} indisponible : le site est peut-être déjà ouvert.`); process.exit(1); }
  console.log(`\n  Portfolio : http://localhost:${PORT}\n  Gestion   : http://localhost:${PORT}/admin\n`);
});
