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

const args = process.argv.slice(2);
const OUT = args[args.indexOf('--out') + 1] || '.seo-agent-out';
const F = JSON.parse(readFileSync(join(OUT, 'findings.json'), 'utf8'));
const insights = existsSync(join(OUT, 'insights.md')) ? readFileSync(join(OUT, 'insights.md'), 'utf8') : '';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pct = (x) => (x == null || Number.isNaN(x) ? '–' : `${(x * 100).toFixed(1)}%`);
const r1 = (x) => (x == null ? '–' : Number(x).toFixed(1));
const num = (x) => (x == null ? '–' : Number(x).toLocaleString('he-IL'));

/** Minimal markdown: headings, lists, tables, bold, code, links, paragraphs. Input is the agent's own text. */
function md(src) {
  const inline = (t) => esc(t).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g, '<a href="$2">$1</a>');
  const out = []; const lines = src.split('\n'); let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (/^#{1,4} /.test(l)) { const n = l.match(/^#+/)[0].length; out.push(`<h${n + 1}>${inline(l.replace(/^#+ /, ''))}</h${n + 1}>`); i++; continue; }
    if (/^\s*[-*] /.test(l)) { const items = []; while (i < lines.length && /^\s*[-*] /.test(lines[i])) items.push(`<li>${inline(lines[i++].replace(/^\s*[-*] /, ''))}</li>`); out.push(`<ul>${items.join('')}</ul>`); continue; }
    if (/^\d+\. /.test(l)) { const items = []; while (i < lines.length && /^\d+\. /.test(lines[i])) items.push(`<li>${inline(lines[i++].replace(/^\d+\. /, ''))}</li>`); out.push(`<ol>${items.join('')}</ol>`); continue; }
    if (/^\|/.test(l)) { const rows = []; while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]); const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const body = rows.filter((r) => !/^\|[\s:|-]+\|$/.test(r)); out.push(`<div class="tw"><table><thead><tr>${cells(body[0]).map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.slice(1).map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue; }
    if (!l.trim()) { i++; continue; }
    const para = []; while (i < lines.length && lines[i].trim() && !/^(#|\s*[-*] |\d+\. |\|)/.test(lines[i])) para.push(lines[i++]); out.push(`<p>${inline(para.join(' '))}</p>`);
  }
  return out.join('\n');
}
const table = (rows, cols) => (rows?.length ? `<div class="tw"><table><thead><tr>${cols.map((c) => `<th>${esc(c[0])}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${cols.map((c) => `<td>${c[1](r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="muted">אין נתונים</p>');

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
:root{--bg:#fafaf7;--card:#fff;--ink:#141414;--muted:#6b6b66;--rule:#e2e2dd;--accent:#1f3fd1;--soft:#e9edfd;--up:#0f7a3d;--down:#b42318;--hi:#b42318;--md:#a15c00;--lo:#6b6b66}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#121212;--card:#1c1c1c;--ink:#f2f2ee;--muted:#a3a39c;--rule:#33332f;--accent:#8ea2ff;--soft:#22263a;--up:#4cc27a;--down:#ff7a6b;--hi:#ff7a6b;--md:#f0b45a}}
:root[data-theme="dark"]{--bg:#121212;--card:#1c1c1c;--ink:#f2f2ee;--muted:#a3a39c;--rule:#33332f;--accent:#8ea2ff;--soft:#22263a;--up:#4cc27a;--down:#ff7a6b;--hi:#ff7a6b;--md:#f0b45a}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Arial,sans-serif}
main{max-width:1100px;margin:0 auto;padding:24px 16px 64px}h1{font-size:1.7rem;margin:0}h2{font-size:1.25rem;margin:36px 0 12px;border-top:2px solid var(--ink);padding-top:14px}h3{font-size:1.05rem;margin:20px 0 8px}
.muted{color:var(--muted)}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-top:16px}
.kpi{background:var(--card);border:1px solid var(--rule);padding:14px}.kpi b{display:block;font-size:1.6rem}.up{color:var(--up)}.down{color:var(--down)}.kpi span{font-size:.85rem}
.card{background:var(--card);border:1px solid var(--rule);padding:16px 18px;margin-top:12px}.insights p,.insights li{max-width:75ch}
.funnel div{display:flex;align-items:center;gap:10px;margin:6px 0}.funnel i{display:block;height:22px;background:var(--accent);min-width:2px}.funnel .lab{width:200px;flex:none;font-size:.9rem}
.tw{overflow-x:auto;margin-top:8px}table{border-collapse:collapse;width:100%;font-size:.88rem;background:var(--card)}th,td{border-bottom:1px solid var(--rule);padding:6px 8px;text-align:start;vertical-align:top;white-space:nowrap}td:first-child{white-space:normal;min-width:180px}th{border-bottom:2px solid var(--ink)}
.f{border-inline-start:4px solid var(--lo);padding:8px 12px;margin:8px 0;background:var(--card)}.f.high{border-color:var(--hi)}.f.medium{border-color:var(--md)}.f small{color:var(--muted)}
code{background:var(--soft);padding:0 4px}a{color:var(--accent)}
@media (max-width:600px){.funnel .lab{width:120px}}
</style></head><body><main>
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
