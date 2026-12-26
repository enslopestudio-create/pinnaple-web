import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

interface RequestWithBody extends IncomingMessage {
  body?: unknown;
  method?: string;
}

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
    .replace(/^\/+|\/+$/g, '')
    .trim();
}

function constantTimeEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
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

  const configuredCode = normalizeSecret(process.env.ADMIN_ROUTE_CODE);
  if (!configuredCode) {
    console.warn('ADMIN_ROUTE_CODE environment variable is not set.');
    sendJson(res, 200, { valid: false });
    return;
  }

  const body = await readJsonBody(req);
  const slug =
    body && typeof body === 'object' && 'slug' in body && typeof (body as { slug: unknown }).slug === 'string'
      ? (body as { slug: string }).slug.trim().replace(/^\/+|\/+$/g, '')
      : '';

  if (!slug || slug.length > 128 || !/^[a-zA-Z0-9_-]+$/.test(slug)) {
    sendJson(res, 200, { valid: false });
    return;
  }

  const valid = constantTimeEquals(slug, configuredCode);
  sendJson(res, 200, { valid });
}
