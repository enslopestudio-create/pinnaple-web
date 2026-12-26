import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';
const TOKEN_TTL_MS = 2 * 60 * 60 * 1000;
const EPHEMERAL_SIGNING_SECRET = crypto.randomBytes(32).toString('hex');

function normalizeSecret(raw: string | undefined): string {
  return (raw || '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/^\/+|\/+$/g, '')
    .trim();
}

function constantTimeEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function getSigningSecret(): string {
  const envSecret = normalizeSecret(process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PIN);
  if (envSecret) {
    return crypto.createHash('sha256').update(envSecret, 'utf8').digest('hex');
  }
  return EPHEMERAL_SIGNING_SECRET;
}

function issueSessionToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp: expiresAt, nonce })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${signature}`, expiresAt };
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/admin/verify-route', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');

    const configuredCode = normalizeSecret(process.env.ADMIN_ROUTE_CODE);
    if (!configuredCode) {
      res.status(200).json({ valid: false });
      return;
    }

    const slug =
      req.body && typeof req.body === 'object' && typeof req.body.slug === 'string'
        ? req.body.slug.trim().replace(/^\/+|\/+$/g, '')
        : '';

    if (!slug || slug.length > 128 || !/^[a-zA-Z0-9_-]+$/.test(slug)) {
      res.status(200).json({ valid: false });
      return;
    }

    const valid = constantTimeEquals(slug, configuredCode);
    res.status(200).json({ valid });
  });

  app.post('/api/admin/verify-pin', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');

    const configuredPin = normalizeSecret(process.env.ADMIN_PIN);
    if (!configuredPin) {
      res.status(503).json({
        valid: false,
        error: 'ADMIN_PIN is not configured on the server.',
      });
      return;
    }

    const pin =
      req.body && typeof req.body === 'object' && typeof req.body.pin === 'string'
        ? req.body.pin.trim()
        : '';

    if (!pin || pin.length > 32 || !/^[0-9]+$/.test(pin)) {
      res.status(401).json({ valid: false, error: 'Invalid administrator PIN.' });
      return;
    }

    if (!constantTimeEquals(pin, configuredPin)) {
      res.status(401).json({ valid: false, error: 'Invalid administrator PIN.' });
      return;
    }

    const { token, expiresAt } = issueSessionToken();
    res.status(200).json({ valid: true, token, expiresAt });
  });

  // Always serve downloadable installers from public/storage with attachment headers
  app.use(
    '/storage',
    express.static(path.resolve(__dirname, 'public/storage'), {
      fallthrough: true,
      setHeaders: (res, filePath) => {
        if (filePath.toLowerCase().endsWith('.exe')) {
          res.setHeader('Content-Disposition', 'attachment');
          res.setHeader('X-Content-Type-Options', 'nosniff');
        }
      },
    })
  );

  // Return genuine 404 for missing storage files instead of SPA HTML fallback
  app.use('/storage', (_req, res) => {
    res.status(404).type('text/plain').send('File not found');
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  return app;
}

createApp()
  .then((app) => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
