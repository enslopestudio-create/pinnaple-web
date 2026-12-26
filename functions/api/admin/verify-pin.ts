interface Env {
  ADMIN_PIN?: string;
  ADMIN_SESSION_SECRET?: string;
}

interface EventContext {
  request: Request;
  env: Env;
}

const TOKEN_TTL_MS = 2 * 60 * 60 * 1000;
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
    .trim();
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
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

async function issueSessionToken(secretSeed: string): Promise<{ token: string; expiresAt: number }> {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const nonceBytes = new Uint8Array(16);
  crypto.getRandomValues(nonceBytes);
  const nonce = Array.from(nonceBytes, (b) => b.toString(16).padStart(2, '0')).join('');

  const payload = toBase64Url(enc.encode(JSON.stringify({ role: 'admin', exp: expiresAt, nonce })));
  const keyHash = await crypto.subtle.digest('SHA-256', enc.encode(secretSeed));
  const hmacKey = await crypto.subtle.importKey(
    'raw',
    keyHash,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuffer = await crypto.subtle.sign('HMAC', hmacKey, enc.encode(payload));
  const signature = toBase64Url(new Uint8Array(sigBuffer));

  return { token: `${payload}.${signature}`, expiresAt };
}

export async function onRequest(context: EventContext): Promise<Response> {
  if (context.request.method !== 'POST') {
    return jsonResponse({ valid: false }, 405, { Allow: 'POST' });
  }

  const configuredPin = normalizeSecret(context.env.ADMIN_PIN);
  if (!configuredPin) {
    return jsonResponse(
      { valid: false, error: 'ADMIN_PIN is not configured on Cloudflare Pages.' },
      503
    );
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

  const pin =
    body && typeof body === 'object' && 'pin' in body && typeof (body as { pin: unknown }).pin === 'string'
      ? (body as { pin: string }).pin.trim()
      : '';

  if (!pin || pin.length > 32 || !/^[0-9]+$/.test(pin)) {
    return jsonResponse({ valid: false, error: 'Invalid administrator PIN.' }, 401);
  }

  const valid = await constantTimeEquals(pin, configuredPin);
  if (!valid) {
    return jsonResponse({ valid: false, error: 'Invalid administrator PIN.' }, 401);
  }

  const secretSeed = normalizeSecret(context.env.ADMIN_SESSION_SECRET || context.env.ADMIN_PIN);
  const { token, expiresAt } = await issueSessionToken(secretSeed);
  return jsonResponse({ valid: true, token, expiresAt }, 200);
}
