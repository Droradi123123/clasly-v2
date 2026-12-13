/**
 * Makes sure the contact events the site sends (src/lib/client.ts) are key events in GA4, so Google Ads
 * can import them as conversions. Idempotent: lists the property's key events and creates only the missing
 * ones from KEY_EVENTS. Needs the service account (GOOGLE_SA_KEY) to have the Editor role on the GA4 property;
 * with Viewer only, Google answers 403 and the error is stored in D1 for the owner to see.
 * Each attempt is logged in analytics_snapshots with source 'ga4-keyevents' (no schema change).
 */
import { accessToken, safeError, type AnalyticsEnv } from './analytics';

const SCOPE = 'https://www.googleapis.com/auth/analytics.edit';
const SOURCE = 'ga4-keyevents';
export const KEY_EVENTS = [
  { eventName: 'lead_form_submit', countingMethod: 'ONCE_PER_EVENT' },
  { eventName: 'whatsapp_click', countingMethod: 'ONCE_PER_SESSION' },
  { eventName: 'email_click', countingMethod: 'ONCE_PER_SESSION' },
  { eventName: 'phone_click', countingMethod: 'ONCE_PER_SESSION' },
] as const;

type Result = { status: 'done' | 'error' | 'skipped' | 'fresh'; existing?: string[]; created?: string[]; error?: string };

async function call(url: string, token: string, init: RequestInit = {}): Promise<any> {
  const res = await fetch(url, { ...init, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' } });
  const body: any = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`analyticsadmin: ${res.status} ${body.error?.message ?? ''}`.trim());
  return body;
}

export async function ensureKeyEvents(env: AnalyticsEnv): Promise<Result> {
  if (!env.DB || !env.GOOGLE_SA_KEY || !env.GA4_PROPERTY_ID) return { status: 'skipped' };
  const property = env.GA4_PROPERTY_ID.replace(/\D/g, '');
  const base = `https://analyticsadmin.googleapis.com/v1beta/properties/${property}/keyEvents`;
  const day = new Date().toISOString().slice(0, 10);
  try {
    const token = await accessToken(env.GOOGLE_SA_KEY, SCOPE);
    const list = await call(`${base}?pageSize=200`, token);
    const existing: string[] = (list.keyEvents ?? []).map((k: any) => k.eventName);
    const created: string[] = [];
    for (const k of KEY_EVENTS) {
      if (existing.includes(k.eventName)) continue;
      await call(base, token, { method: 'POST', body: JSON.stringify(k) });
      created.push(k.eventName);
    }
    const result: Result = { status: 'done', existing, created };
    await env.DB.prepare('INSERT INTO analytics_snapshots (source, start_date, end_date, payload) VALUES (?, ?, ?, ?)').bind(SOURCE, day, day, JSON.stringify(result)).run();
    return result;
  } catch (e) {
    const error = safeError(e);
    await env.DB.prepare('INSERT INTO analytics_snapshots (source, start_date, end_date, error) VALUES (?, ?, ?, ?)').bind(SOURCE, day, day, error).run();
    return { status: 'error', error };
  }
}

/** Cron entry: stops once a run succeeded; after a failure, tries again at most every 6 hours. */
export async function maybeEnsureKeyEvents(env: AnalyticsEnv): Promise<Result> {
  if (!env.DB) return { status: 'skipped' };
  const last: any = await env.DB.prepare('SELECT created_at, error FROM analytics_snapshots WHERE source = ? ORDER BY id DESC LIMIT 1').bind(SOURCE).first();
  if (last && !last.error) return { status: 'fresh' };
  if (last && Date.now() - Date.parse(last.created_at) < 6 * 3600000) return { status: 'fresh' };
  return ensureKeyEvents(env);
}
