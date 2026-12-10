#!/usr/bin/env node
/**
 * SEO agent, last step: render the private daily dashboard (published as a private Artifact, never committed).
 *
 *   node scripts/seo-agent/render.mjs --out <dir>
 *
 * Reads <dir>/findings.json (from collect.mjs) and <dir>/insights.md (the agent's own Hebrew analysis:
 * bottom line, what it did today, what it recommends, what it is waiting to measure). Writes <dir>/dashboard.html.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { esc, pct, r1, num, md, table, CSS } from '../agents/dash.mjs';

const args = process.argv.slice(2);
const OUT = args[args.indexOf('--out') + 1] || '.seo-agent-out';
const F = JSON.parse(readFileSync(join(OUT, 'findings.json'), 'utf8'));
const insights = existsSync(join(OUT, 'insights.md')) ? readFileSync(join(OUT, 'insights.md'), 'utf8') : '';

const o = F.overview ?? {}; const g = o.gsc ?? {};
const delta = (now, before) => (now == null || !before ? '' : `<span class="${now >= before ? 'up' : 'down'}">${now >= before ? '▲' : '▼'} ${Math.abs(((now - before) / before) * 100).toFixed(0)}% משבוע שעבר</span>`);
const funnelMax = Math.max(1, ...(F.funnel ?? []).map((f) => Number(f[1]) || 0));
const FUNNEL_HE = { 'Google impressions': 'חשיפות בגוגל', 'Google clicks': 'קליקים מגוגל', 'Organic sessions (GA4)': 'כניסות אורגניות', 'Organic engaged sessions': 'כניסות אורגניות מעורבות', 'Contact clicks (WhatsApp, CTA, email, phone)': 'לחיצות ליצירת קשר', 'Leads (form, 28 days)': 'לידים מהטופס' };
const AREA_HE = { data: 'נתונים', search: 'חיפוש', ctr: 'CTR', landing: 'עמוד נחיתה', conversion: 'המרה', money: 'עמוד כסף', quality: 'איכות תנועה', technical: 'טכני' };
const PRI_HE = { high: 'גבוה', medium: 'בינוני', low: 'נמוך' };
const date = F.generated_at?.slice(0, 10);

const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>סוכן SEO יומי</title>
<meta name="claude:search" content="Private daily SEO dashboard for a Hebrew website. Shows the search-to-lead funnel, key figures with week-over-week change, the agent's analysis, findings, pages, queries and past experiments. A right-to-left analytics report with tables.">
<style>
${CSS}</style></head><body><main>
<h1>סוכן SEO יומי · ${esc(date)}</h1>
<p class="muted">מהחשיפה בגוגל ועד הליד. נתוני 28 ימים מתגלגלים. גישה לנתונים: ${esc(F.access?.data)}</p>
<div class="grid">
<div class="kpi">חשיפות<b>${num(g.impressions)}</b>${delta(g.impressions, g.impressions_7d_ago)}</div>
<div class="kpi">קליקים<b>${num(g.clicks)}</b>${delta(g.clicks, g.clicks_7d_ago)}</div>
<div class="kpi">CTR<b>${pct(g.ctr)}</b><span class="muted">מיקום ממוצע ${r1(g.position)}</span></div>
<div class="kpi">כניסות אורגניות<b>${num(o.organic_sessions)}</b><span class="muted">מעורבות: ${num(o.organic_engaged)}</span></div>
<div class="kpi">לידים<b>${num(o.leads_28d)}</b><span class="muted">28 ימים</span></div>
</div>
<h2>הניתוח של היום</h2><div class="card insights">${md(insights) || '<p class="muted">אין ניתוח להיום.</p>'}</div>
<h2>המשפך</h2><div class="card funnel">${(F.funnel ?? []).map((f, i, arr) => { const prev = i ? Number(arr[i - 1][1]) : 0; const rate = i && prev ? ` <span class="muted">(${((Number(f[1]) || 0) / prev * 100).toFixed(1)}% מהשלב הקודם)</span>` : ''; return `<div><span class="lab">${esc(FUNNEL_HE[f[0]] ?? f[0])}</span><i style="width:${Math.max(0.4, ((Number(f[1]) || 0) / funnelMax) * 100) * 0.6}%"></i><b>${num(f[1])}</b>${rate}</div>`; }).join('')}</div>
<h2>ממצאים (${(F.findings ?? []).length})</h2>${(F.findings ?? []).map((f) => `<div class="f ${f.priority}"><small>${esc(PRI_HE[f.priority])} · ${esc(AREA_HE[f.area] ?? f.area)}</small><div><b>${esc(f.title)}</b></div><div>${esc(f.detail)}</div>${f.data?.queries ? `<small>${esc(f.data.queries.join(' · '))}</small>` : ''}</div>`).join('') || '<p class="muted">אין ממצאים.</p>'}
<h2>עמודים: חיפוש, התנהגות והמרה</h2>${table([...(F.pages ?? [])].sort((a, b) => b.impressions - a.impressions).slice(0, 40), [['עמוד', (r) => esc(r.page) + (r.money ? ' 💰' : '')], ['חשיפות', (r) => num(r.impressions)], ['קליקים', (r) => num(r.clicks)], ['CTR', (r) => pct(r.ctr)], ['מיקום', (r) => r1(r.position)], ['לפני 28 יום', (r) => r1(r.pos_28d_ago)], ['כניסות', (r) => num(r.sessions)], ['מעורבות', (r) => pct(r.engagement)], ['לחיצות קשר', (r) => num(r.contact_clicks)], ['לידים', (r) => num(r.leads)]])}
<h2>שאילתות של קונים</h2>${table(F.buyer_queries, [['שאילתה', (r) => esc(r.query)], ['חשיפות', (r) => num(r.impressions)], ['קליקים', (r) => num(r.clicks)], ['מיקום', (r) => r1(r.position)]])}
<h2>קרוב לעמוד הראשון (מיקומים 8 עד 20)</h2>${table(F.striking, [['שאילתה', (r) => esc(r.query)], ['עמוד', (r) => esc(r.page)], ['חשיפות', (r) => num(r.impressions)], ['מיקום', (r) => r1(r.position)], ['כוונה', (r) => esc(r.intent)]])}
<h2>איכות התנועה</h2><p>חלק הכניסות מישראל: <b>${pct(F.quality?.israel_share)}</b></p>${table(F.quality?.channels, [['ערוץ', (r) => esc(r.sessionDefaultChannelGroup)], ['כניסות', (r) => num(r.sessions)], ['מעורבות', (r) => num(r.engagedSessions)], ['אירועי מפתח', (r) => num(r.keyEvents)]])}
<h2>לידים (ספירה בלבד)</h2>${table(Object.entries(F.leads?.heard_from ?? {}), [['איך שמעו עלינו', (r) => esc(r[0])], ['לידים', (r) => num(r[1])]])}${table(Object.entries(F.leads?.by_landing ?? {}), [['עמוד כניסה', (r) => esc(r[0])], ['לידים', (r) => num(r[1])]])}
<h2>שינויים שעשינו ומה קרה להם</h2>${table(F.experiments, [['תאריך', (r) => esc(r.date)], ['עמוד', (r) => esc(r.page)], ['שינוי', (r) => esc(r.type)], ['לפני: חשיפות / CTR / מיקום', (r) => (r.before ? `${num(r.before.impressions)} / ${pct(r.before.ctr)} / ${r1(r.before.position)}` : '–')], ['עכשיו', (r) => (r.after ? `${num(r.after.impressions)} / ${pct(r.after.ctr)} / ${r1(r.after.position)}` : '–')], ['גיל', (r) => `${r.age_days} ימים${r.ready ? '' : ' (מוקדם)'}`]])}
<h2>טכני</h2><p>${num(F.technical?.pages_crawled)} עמודים נסרקו, ${num(F.technical?.issues?.length)} הערות.</p>${table((F.technical?.issues ?? []).slice(0, 60), [['עמוד', (r) => esc(r[0])], ['בעיה', (r) => esc(r[1])]])}
</main></body></html>`;
writeFileSync(join(OUT, 'dashboard.html'), html);
console.log(`dashboard: ${join(OUT, 'dashboard.html')}`);
