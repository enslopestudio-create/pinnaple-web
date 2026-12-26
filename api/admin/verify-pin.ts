import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

interface RequestWithBody extends IncomingMessage {
  body?: unknown;
  method?: string;
}

const TOKEN_TTL_MS = 2 * 60 * 60 * 1000;

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.end(JSON.stringify(payload));
}

function normalizeSecret(raw: string | undefined): string {
  return (raw || '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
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
  return crypto.randomBytes(32).toString('hex');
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

async function readJsonBody(req: RequestWithBody): Promise<unknown> {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }

  return new Promise((resolve) => {
    let raw = '';
    const MAX_BYTES = 16 * 1024;
    req.on('data', (chunk: Buffer | string) => {
      raw += chunk.toString();
      if (raw.length > MAX_BYTES) {
        req.destroy();
        resolve(null);
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : null);
      } catch {
        resolve(null);
      }
    });
    req.on('error', () => resolve(null));
  });
}

export default async function handler(req: RequestWithBody, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { valid: false });
    return;
  }

  const configuredPin = normalizeSecret(process.env.ADMIN_PIN);
  if (!configuredPin) {
    sendJson(res, 503, {
      valid: false,
      error: 'ADMIN_PIN is not configured on the server.',
    });
    return;
  }

  const body = await readJsonBody(req);
  const pin =
    body && typeof body === 'object' && 'pin' in body && typeof (body as { pin: unknown }).pin === 'string'
      ? (body as { pin: string }).pin.trim()
      : '';

  if (!pin || pin.length > 32 || !/^[0-9]+$/.test(pin)) {
    sendJson(res, 401, { valid: false, error: 'Invalid administrator PIN.' });
    return;
  }

  if (!constantTimeEquals(pin, configuredPin)) {
    sendJson(res, 401, { valid: false, error: 'Invalid administrator PIN.' });
    return;
  }

  const { token, expiresAt } = issueSessionToken();
  sendJson(res, 200, { valid: true, token, expiresAt });
}
