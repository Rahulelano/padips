import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { loadUser } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import postRoutes from './routes/posts.js';
import { categories, products, publicCatalog } from './routes/catalog.js';
import agentRoutes from './routes/agent.js';
import { enquiries, media, settings, sitemap, stats, UPLOAD_DIR, users } from './routes/misc.js';

for (const key of ['MONGO_URI', 'JWT_SECRET']) {
  if (!process.env[key]) {
    console.error(`Missing ${key} in server/.env`);
    process.exit(1);
  }
}

const app = express();
app.set('trust proxy', 1); // behind Nginx on the VPS
app.disable('x-powered-by');
// CSP is off because the site loads Google Fonts, external product images, the Google Maps embed and WhatsApp links.
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(compression());
const origins = (process.env.CLIENT_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);
app.use(cors({ origin: origins.length ? origins : false, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));
app.use(loadUser);

app.get('/api/health', (_req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 }));
app.use('/api/auth', authRoutes);
app.use('/api/catalog', publicCatalog);
app.use('/api/products', products);
app.use('/api/categories', categories);
app.use('/api/posts', postRoutes);
app.use('/api/media', media);
app.use('/api/settings', settings);
app.use('/api/enquiries', enquiries);
app.use('/api/users', users);
app.use('/api/stats', stats);
app.use('/api/agent', agentRoutes);
app.use('/sitemap.xml', sitemap);

// Uploaded images (Nginx can serve this folder directly in production)
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '30d', immutable: true, fallthrough: false }));

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }));

/* ---------- Website (React build) — the whole site runs on this one port ----------
 * Serves ../dist when it exists (after `npm run build`), so Nginx only needs to forward the domain here. */
const CLIENT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dist');
if (fs.existsSync(path.join(CLIENT_DIR, 'index.html'))) {
  app.use('/assets', express.static(path.join(CLIENT_DIR, 'assets'), { maxAge: '1y', immutable: true }));
  app.use(express.static(CLIENT_DIR, { index: false, maxAge: '1h' }));
  // Any other GET is a React route (/shop, /blog/x, /admin …) → index.html
  app.get(/^\/(?!api\/|uploads\/).*/, (_req, res) => {
    res.set('Cache-Control', 'no-cache');
    res.sendFile(path.join(CLIENT_DIR, 'index.html'));
  });
  console.log(`Serving website from ${CLIENT_DIR}`);
}

// Errors → JSON (no stack traces leak to visitors)
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err?.code === 11000) return res.status(409).json({ error: 'That slug or email is already in use.' });
  if (err?.name === 'MulterError' || /images are allowed/.test(err?.message)) return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Each image must be under 8 MB.' : err.message });
  if (err?.name === 'ValidationError' || err?.name === 'CastError') return res.status(400).json({ error: err.message });
  if (err?.status === 404) return res.status(404).end();
  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
});

const port = Number(process.env.PORT) || 7493;
mongoose
  .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 })
  .then(() => {
    app.listen(port, '127.0.0.1', () => console.log(`PADIPS listening on http://127.0.0.1:${port}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
