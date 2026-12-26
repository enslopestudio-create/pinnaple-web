import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
  method?: string;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (payload: unknown) => void;
}

function constantTimeEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

async function readJsonBody(req: VercelRequest): Promise<unknown> {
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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ valid: false });
    return;
  }

  const configuredCode = (process.env.ADMIN_ROUTE_CODE || '').trim();
  if (!configuredCode) {
    res.status(200).json({ valid: false });
    return;
  }

  const body = await readJsonBody(req);
  const slug =
    body && typeof body === 'object' && 'slug' in body && typeof (body as { slug: unknown }).slug === 'string'
      ? (body as { slug: string }).slug.trim()
      : '';

  if (!slug || slug.length > 128 || !/^[a-zA-Z0-9_-]+$/.test(slug)) {
    res.status(200).json({ valid: false });
    return;
  }

  const valid = constantTimeEquals(slug, configuredCode);
  res.status(200).json({ valid });
}
