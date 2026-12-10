import type { APIRoute } from 'astro';
import { getEnv, json } from '@/lib/env';
import { db } from '@/lib/db';

export const prerender = false;

/**
 * Read-only data feed for the daily SEO agent (.claude/skills/seo-agent/SKILL.md).
 * Auth: `Authorization: Bearer <SEO_DATA_TOKEN>` (Cloudflare secret). The token opens this endpoint only:
 * it is not the admin password, so a leaked token cannot read personal lead fields.
 *
 * Returns aggregates only:
 *  - gsc / ga4: the newest successful snapshot (or the newest one on or before ?at=YYYY-MM-DD), plus recent pull errors
 *  - events: counts by event, by event and page, by event and label, and per day, for the last ?days (default 28)
 *  - leads: counts by day, source, page, audience, status and attribution text. Never name, organization, contact or message.
 */
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

export const GET: APIRoute = async ({ url, request }) => {
  const env = getEnv() as ReturnType<typeof getEnv> & { SEO_DATA_TOKEN?: string };
  const expected = env.SEO_DATA_TOKEN ? `Bearer ${env.SEO_DATA_TOKEN}` : null;
  const headers = { 'x-robots-tag': 'noindex, nofollow' };
  if (!expected || (request.headers.get('authorization') ?? '') !== expected) return json({ error: 'unauthorized' }, 401, headers);
  const database = db();
  if (!database) return json({ error: 'no database' }, 503, headers);

  const at = url.searchParams.get('at');
  const atBound = at && DAY_RE.test(at) ? `${at}T23:59:59Z` : '9999-12-31';
  const days = Math.min(Math.max(Number(url.searchParams.get('days')) || 28, 1), 120);
  // With ?at=, the event window ends on that day, so a past change can be compared before and after.
  const until = at && DAY_RE.test(at) ? atBound : '9999-12-31';
  const end = until === '9999-12-31' ? Date.now() : Date.parse(until);
  const since = new Date(end - days * 86400000).toISOString();

  const snapshot = async (source: 'gsc' | 'ga4') => {
    const row: any = await database
      .prepare('SELECT created_at, start_date, end_date, payload FROM analytics_snapshots WHERE source = ? AND payload IS NOT NULL AND created_at <= ? ORDER BY id DESC LIMIT 1')
      .bind(source, atBound)
      .first();
    return row ? { created_at: row.created_at, start_date: row.start_date, end_date: row.end_date, payload: JSON.parse(row.payload) } : null;
  };
  const all = async (sql: string, ...binds: unknown[]) => (await database.prepare(sql).bind(...binds).all()).results;

  const [gsc, ga4, errors, eventTotals, eventPages, eventLabels, eventDaily, leadRows] = await Promise.all([
    snapshot('gsc'),
    snapshot('ga4'),
    all('SELECT created_at, source, error FROM analytics_snapshots WHERE error IS NOT NULL AND created_at >= ? ORDER BY id DESC LIMIT 10', since),
    all('SELECT event, COUNT(*) AS n, COUNT(DISTINCT session_id) AS sessions FROM events WHERE created_at >= ? AND created_at <= ? GROUP BY event ORDER BY n DESC', since, until),
    all('SELECT event, page, COUNT(*) AS n FROM events WHERE created_at >= ? AND created_at <= ? GROUP BY event, page ORDER BY n DESC LIMIT 300', since, until),
    all('SELECT event, label, COUNT(*) AS n FROM events WHERE created_at >= ? AND created_at <= ? GROUP BY event, label ORDER BY n DESC LIMIT 300', since, until),
    all('SELECT substr(created_at, 1, 10) AS day, event, COUNT(*) AS n FROM events WHERE created_at >= ? AND created_at <= ? GROUP BY day, event ORDER BY day', since, until),
    all(
      `SELECT substr(created_at, 1, 10) AS day, source, page, audience_type, status, summary, utm_source, utm_medium, utm_campaign,
              CASE WHEN referrer LIKE 'http%' THEN substr(referrer, instr(referrer, '//') + 2) ELSE referrer END AS referrer
       FROM leads WHERE created_at >= ? ORDER BY created_at`,
      new Date(Date.now() - Math.max(days, 90) * 86400000).toISOString(),
    ),
  ]);

  // Referrer is reduced to its host; summary holds only the visitor's "heard from" answer and the landing path.
  // Only the two attribution parts of summary are passed on, in case an older row holds anything else.
  const attribution = (s: unknown) =>
    String(s ?? '')
      .split(' | ')
      .filter((p) => p.startsWith('שמעו עלינו: ') || p.startsWith('עמוד כניסה: '))
      .join(' | ') || null;
  const leads = (leadRows as any[]).map((l) => ({ ...l, summary: attribution(l.summary), referrer: l.referrer ? String(l.referrer).split('/')[0] : null }));

  return json(
    {
      generated_at: new Date().toISOString(),
      window_days: days,
      gsc,
      ga4,
      pull_errors: errors,
      events: { totals: eventTotals, by_page: eventPages, by_label: eventLabels, daily: eventDaily },
      leads,
    },
    200,
    headers,
  );
};
