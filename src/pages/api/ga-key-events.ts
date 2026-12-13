import type { APIRoute } from 'astro';
import { json, getEnv, clientIp } from '@/lib/env';
import { rateLimit } from '@/lib/ratelimit';
import { db } from '@/lib/db';
import { ensureKeyEvents } from '@/lib/ga-admin';
import { safeError } from '@/lib/analytics';

export const prerender = false;

/**
 * Creates the missing GA4 key events (src/lib/ga-admin.ts) on demand, so a fix to the service account's
 * role takes effect without waiting for the cron. Safe to leave open: it only ever creates the fixed list in
 * KEY_EVENTS, is idempotent, rate limited, and returns event names and a status, never data or secrets.
 */
export const POST: APIRoute = async ({ request }) => {
  const env = getEnv();
  const rl = await rateLimit(env.AGENT_KV, `ga-key-events:${clientIp(request)}`, 5, 3600);
  if (!rl.ok) return json({ ok: false }, 429);
  const database = db();
  if (!database) return json({ ok: false, status: 'no database' }, 503);
  try {
    const result = await ensureKeyEvents({ ...env, DB: database });
    return json({ ok: result.status === 'done', ...result }, result.status === 'error' ? 502 : 200);
  } catch (e) {
    return json({ ok: false, error: safeError(e) }, 500);
  }
};
