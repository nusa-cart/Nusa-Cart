import { jsonResponse } from '../lib/auth';
import { CfPagesContext } from '../lib/types';

export async function onRequestGet(context: CfPagesContext): Promise<Response> {
  const { env, request } = context;

  let d1Connected = false;
  let r2Bound = false;

  try {
    if (env.DB) {
      const row = await env.DB.prepare('SELECT 1 AS ok').first<{ ok: number }>();
      d1Connected = row?.ok === 1;
    }
  } catch {
    d1Connected = false;
  }

  try {
    r2Bound = Boolean(env.MEDIA && typeof env.MEDIA.head === 'function');
  } catch {
    r2Bound = false;
  }

  const healthy = d1Connected && r2Bound;
  return jsonResponse(
    {
      ok: healthy,
      d1: {
        bound: Boolean(env.DB),
        connected: d1Connected,
        database: env.D1_DATABASE_NAME || 'nusacart-db',
      },
      r2: {
        bound: r2Bound,
        bucket: env.R2_BUCKET_NAME || 'nusacart-media',
      },
    },
    healthy ? 200 : 503,
    request
  );
}
