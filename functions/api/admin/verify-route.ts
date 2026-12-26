interface Env {
  ADMIN_ROUTE_CODE?: string;
}

interface EventContext {
  request: Request;
  env: Env;
}

const enc = new TextEncoder();

function jsonResponse(payload: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      ...extraHeaders,
    },
  });
}

function normalizeSecret(raw: string | undefined): string {
  return (raw || '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .replace(/^\/+|\/+$/g, '')
    .trim();
}

async function constantTimeEquals(a: string, b: string): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  if (bytesA.length !== bytesB.length) return false;
  let diff = 0;
  for (let i = 0; i < bytesA.length; i += 1) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

export async function onRequest(context: EventContext): Promise<Response> {
  if (context.request.method !== 'POST') {
    return jsonResponse({ valid: false }, 405, { Allow: 'POST' });
  }

  const configuredCode = normalizeSecret(context.env.ADMIN_ROUTE_CODE);
  if (!configuredCode) {
    console.warn('ADMIN_ROUTE_CODE environment variable is not set.');
    return jsonResponse({ valid: false }, 200);
  }

  let body: unknown = null;
  try {
    const raw = await context.request.text();
    if (raw.length <= 16 * 1024 && raw) {
      body = JSON.parse(raw);
    }
  } catch {
    body = null;
  }

  const slug =
    body && typeof body === 'object' && 'slug' in body && typeof (body as { slug: unknown }).slug === 'string'
      ? (body as { slug: string }).slug.trim().replace(/^\/+|\/+$/g, '')
      : '';

  if (!slug || slug.length > 128 || !/^[a-zA-Z0-9_-]+$/.test(slug)) {
    return jsonResponse({ valid: false }, 200);
  }

  const valid = await constantTimeEquals(slug, configuredCode);
  return jsonResponse({ valid }, 200);
}
