import * as articlesRoute from '../functions/api/articles/index';
import * as categoriesRoute from '../functions/api/categories/index';
import * as healthRoute from '../functions/api/health';
import * as mediaImportRoute from '../functions/api/media/import-external';
import * as mediaKeyRoute from '../functions/api/media/[[key]]';
import * as mediaListRoute from '../functions/api/media/list';
import * as mediaUploadRoute from '../functions/api/media/upload';
import * as orderByIdRoute from '../functions/api/orders/[id]';
import * as ordersRoute from '../functions/api/orders/index';
import * as productByIdRoute from '../functions/api/products/[id]';
import * as productsRoute from '../functions/api/products/index';
import * as settingsRoute from '../functions/api/settings/index';
import { jsonResponse } from '../functions/lib/auth';
import { CfPagesContext, Env } from '../functions/lib/types';

interface WorkerExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

function makeContext<
  Params extends Record<string, string | string[]> = Record<string, string | string[]>,
>(
  request: Request,
  env: Env,
  ctx: WorkerExecutionContext,
  params: Params
): CfPagesContext<Params> {
  return {
    request,
    env,
    params,
    waitUntil: (promise) => ctx.waitUntil(promise),
  };
}

function safeDecodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: WorkerExecutionContext
  ): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';
    const method = request.method.toUpperCase();

    if (pathname.startsWith('/api/')) {
      if (pathname === '/api/health' && method === 'GET') {
        return healthRoute.onRequestGet(makeContext(request, env, ctx, {}));
      }

      if (pathname === '/api/products') {
        if (method === 'GET') {
          return productsRoute.onRequestGet(makeContext(request, env, ctx, {}));
        }
        if (method === 'POST') {
          return productsRoute.onRequestPost(makeContext(request, env, ctx, {}));
        }
        return jsonResponse({ error: 'Method not allowed.' }, 405, request);
      }

      if (pathname.startsWith('/api/products/')) {
        const id = safeDecodeSegment(pathname.slice('/api/products/'.length));
        if (!id || id.includes('/')) {
          return jsonResponse({ error: 'Not found.' }, 404, request);
        }
        if (method === 'GET') {
          return productByIdRoute.onRequestGet(
            makeContext(request, env, ctx, { id })
          );
        }
        if (method === 'DELETE') {
          return productByIdRoute.onRequestDelete(
            makeContext(request, env, ctx, { id })
          );
        }
        return jsonResponse({ error: 'Method not allowed.' }, 405, request);
      }

      if (pathname === '/api/categories') {
        if (method === 'GET') {
          return categoriesRoute.onRequestGet(makeContext(request, env, ctx, {}));
        }
        if (method === 'POST') {
          return categoriesRoute.onRequestPost(makeContext(request, env, ctx, {}));
        }
        return jsonResponse({ error: 'Method not allowed.' }, 405, request);
      }

      if (pathname === '/api/articles') {
        if (method === 'GET') {
          return articlesRoute.onRequestGet(makeContext(request, env, ctx, {}));
        }
        if (method === 'POST') {
          return articlesRoute.onRequestPost(makeContext(request, env, ctx, {}));
        }
        return jsonResponse({ error: 'Method not allowed.' }, 405, request);
      }

      if (pathname === '/api/settings') {
        if (method === 'GET') {
          return settingsRoute.onRequestGet(makeContext(request, env, ctx, {}));
        }
        if (method === 'PUT') {
          return settingsRoute.onRequestPut(makeContext(request, env, ctx, {}));
        }
        return jsonResponse({ error: 'Method not allowed.' }, 405, request);
      }

      if (pathname === '/api/orders') {
        if (method === 'GET') {
          return ordersRoute.onRequestGet(makeContext(request, env, ctx, {}));
        }
        if (method === 'POST') {
          return ordersRoute.onRequestPost(makeContext(request, env, ctx, {}));
        }
        return jsonResponse({ error: 'Method not allowed.' }, 405, request);
      }

      if (pathname.startsWith('/api/orders/')) {
        const id = safeDecodeSegment(pathname.slice('/api/orders/'.length));
        if (!id || id.includes('/')) {
          return jsonResponse({ error: 'Not found.' }, 404, request);
        }
        if (method === 'GET') {
          return orderByIdRoute.onRequestGet(
            makeContext(request, env, ctx, { id })
          );
        }
        if (method === 'PATCH') {
          return orderByIdRoute.onRequestPatch(
            makeContext(request, env, ctx, { id })
          );
        }
        return jsonResponse({ error: 'Method not allowed.' }, 405, request);
      }

      if (pathname === '/api/media/list') {
        if (method === 'GET') {
          return mediaListRoute.onRequestGet(makeContext(request, env, ctx, {}));
        }
        return jsonResponse({ error: 'Method not allowed.' }, 405, request);
      }

      if (pathname === '/api/media/upload') {
        if (method === 'POST') {
          return mediaUploadRoute.onRequestPost(
            makeContext(request, env, ctx, {})
          );
        }
        return jsonResponse({ error: 'Method not allowed.' }, 405, request);
      }

      if (pathname === '/api/media/import-external') {
        if (method === 'POST') {
          return mediaImportRoute.onRequestPost(
            makeContext(request, env, ctx, {})
          );
        }
        return jsonResponse({ error: 'Method not allowed.' }, 405, request);
      }

      if (pathname.startsWith('/api/media/')) {
        const rawKey = pathname.slice('/api/media/'.length);
        const keyParts = rawKey.split('/').map(safeDecodeSegment).filter(Boolean);
        if (keyParts.length === 0) {
          return jsonResponse({ error: 'Media key missing.' }, 400, request);
        }
        if (method === 'GET') {
          return mediaKeyRoute.onRequestGet(
            makeContext(request, env, ctx, { key: keyParts })
          );
        }
        if (method === 'DELETE') {
          return mediaKeyRoute.onRequestDelete(
            makeContext(request, env, ctx, { key: keyParts })
          );
        }
        return jsonResponse({ error: 'Method not allowed.' }, 405, request);
      }

      return jsonResponse({ error: 'Endpoint API tidak ditemukan.' }, 404, request);
    }

    if (env.ASSETS) {
      const response = await env.ASSETS.fetch(request);
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('text/html')) {
        const headers = new Headers(response.headers);
        headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        headers.set('Pragma', 'no-cache');
        headers.set('Expires', '0');
        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers,
        });
      }
      return response;
    }
    return new Response('Not Found', { status: 404 });
  },
};
