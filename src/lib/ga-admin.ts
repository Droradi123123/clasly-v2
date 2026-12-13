/**
 * Makes sure the contact events the site sends (src/lib/client.ts) are key events in GA4, so Google Ads
 * can import them as conversions. Idempotent: lists the property's key events and creates only the missing
 * ones from KEY_EVENTS. Needs the service account (GOOGLE_SA_KEY) to have the Editor role on the GA4 property;
 * with Viewer only, Google answers 403 and the error is returned and kept in KV.
 * The last attempt is kept in KV (AGENT_KV, key 'ga4-keyevents') so the cron knows whether to try again.
 */
import { accessToken, safeError, type AnalyticsEnv } from './analytics';

const SCOPE = 'https://www.googleapis.com/auth/analytics.edit';
const KV_KEY = 'ga4-keyevents';
type Env = AnalyticsEnv & { AGENT_KV?: KVNamespace };
export const KEY_EVENTS = [
  { eventName: 'lead_form_submit', countingMethod: 'ONCE_PER_EVENT' },
  { eventName: 'whatsapp_click', countingMethod: 'ONCE_PER_SESSION' },
  { eventName: 'email_click', countingMethod: 'ONCE_PER_SESSION' },
  { eventName: 'phone_click', countingMethod: 'ONCE_PER_SESSION' },
] as const;

type Result = { status: 'done' | 'error' | 'skipped' | 'fresh'; existing?: string[]; created?: string[]; error?: string; at?: string };

async function remember(env: Env, result: Result) {
  try { await env.AGENT_KV?.put(KV_KEY, JSON.stringify({ ...result, at: new Date().toISOString() })); } catch {}
  return result;
}

async function call(url: string, token: string, init: RequestInit = {}): Promise<any> {
  const res = await fetch(url, { ...init, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' } });
  const body: any = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`analyticsadmin: ${res.status} ${body.error?.message ?? ''}`.trim());
  return body;
}

export async function ensureKeyEvents(env: Env): Promise<Result> {
  if (!env.GOOGLE_SA_KEY || !env.GA4_PROPERTY_ID) return { status: 'skipped' };
  const property = env.GA4_PROPERTY_ID.replace(/\D/g, '');
  const base = `https://analyticsadmin.googleapis.com/v1beta/properties/${property}/keyEvents`;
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
    return remember(env, { status: 'done', existing, created });
  } catch (e) {
    return remember(env, { status: 'error', error: safeError(e) });
  }
}

/** Cron entry: stops once a run succeeded; after a failure, tries again at most every 6 hours. */
export async function maybeEnsureKeyEvents(env: Env): Promise<Result> {
  if (!env.AGENT_KV) return { status: 'skipped' };
  const last = (await env.AGENT_KV.get(KV_KEY, 'json').catch(() => null)) as Result | null;
  if (last?.status === 'done') return { status: 'fresh' };
  if (last?.at && Date.now() - Date.parse(last.at) < 6 * 3600000) return { status: 'fresh' };
  return ensureKeyEvents(env);
}
