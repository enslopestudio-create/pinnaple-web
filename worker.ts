import { onRequest as handleVerifyPin } from './functions/api/admin/verify-pin';
import { onRequest as handleVerifyRoute } from './functions/api/admin/verify-route';

interface AssetsBinding {
  fetch(request: Request | string): Promise<Response>;
}

export interface Env {
  ASSETS: AssetsBinding;
  ADMIN_ROUTE_CODE?: string;
  ADMIN_PIN?: string;
  ADMIN_SESSION_SECRET?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';

    if (pathname === '/api/admin/verify-route') {
      return handleVerifyRoute({ request, env });
    }

    if (pathname === '/api/admin/verify-pin') {
      return handleVerifyPin({ request, env });
    }

    if (pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ error: 'Not found' }), {
        status: 404,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      });
    }

    if (url.pathname.startsWith('/storage/')) {
      const assetResponse = await env.ASSETS.fetch(request);
      const contentType = assetResponse.headers.get('content-type') || '';

      // Avoid serving SPA HTML fallback for missing downloadable files
      if (!assetResponse.ok || contentType.includes('text/html')) {
        return new Response('File not found', {
          status: 404,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      }

      if (url.pathname.toLowerCase().endsWith('.exe')) {
        const headers = new Headers(assetResponse.headers);
        headers.set('Content-Disposition', 'attachment');
        headers.set('X-Content-Type-Options', 'nosniff');
        headers.set('Cache-Control', 'public, max-age=3600');
        return new Response(assetResponse.body, {
          status: assetResponse.status,
          statusText: assetResponse.statusText,
          headers,
        });
      }

      return assetResponse;
    }

    return env.ASSETS.fetch(request);
  },
};
