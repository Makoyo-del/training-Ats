// server.js — production static file server for Render Web Service
// Serves the Vite build output (dist/) with SPA fallback routing.
// All page navigation routes resolve to index.html; React handles client routing.

import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;
const DIST = join(__dirname, 'dist');

// ── Security headers ──────────────────────────────────────────────────────
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// ── Static assets (Vite fingerprinted bundles — cache 1 year) ────────────
app.use(
  '/assets',
  express.static(join(DIST, 'assets'), {
    maxAge: '1y',
    immutable: true,
  })
);

// ── Everything else from dist/ (favicon, manifest, etc.) ─────────────────
app.use(express.static(DIST));

// ── SPA fallback — any unmatched path returns index.html ─────────────────
app.get('*', (_req, res) => {
  res.sendFile(join(DIST, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`ResumeATS server listening on port ${PORT}`);
});
