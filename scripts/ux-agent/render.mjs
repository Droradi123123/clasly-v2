#!/usr/bin/env node
/**
 * UX agent, last step: render the private dashboard (published as a private Artifact, never committed).
 *
 *   node scripts/ux-agent/render.mjs --out <dir> [--findings <seo findings.json>]
 *
 * Reads <dir>/ux.json (from journeys.mjs), <dir>/insights.md (the agent's own Hebrew product analysis:
 * bottom line, where visitors get stuck, what it fixed, decisions waiting for the owner, what it measures)
 * and, when given, the SEO agent's findings.json for on-site behavior per landing page.
 * Phone screenshots of the first screen are embedded, so the owner sees what a visitor sees.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { esc, pct, num, md, table, CSS } from '../agents/dash.mjs';

const args = process.argv.slice(2);
const arg = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };
const OUT = arg('out', '.ux-agent-out');
const R = JSON.parse(readFileSync(join(OUT, 'ux.json'), 'utf8'));
const insights = existsSync(join(OUT, 'insights.md')) ? readFileSync(join(OUT, 'insights.md'), 'utf8') : '';
const fpath = arg('findings');
const F = fpath && existsSync(fpath) ? JSON.parse(readFileSync(fpath, 'utf8')) : null;

const SEV_HE = { high: 'גבוה', medium: 'בינוני', low: 'נמוך' };
const AREA_HE = { broken: 'תקלה', layout: 'פריסה', conversion: 'הנעה לפנייה', clarity: 'בהירות', speed: 'מהירות', mobile: 'מובייל', journey: 'מסלול' };
const DEV_HE = { desktop: 'מחשב', tablet: 'טאבלט', phone: 'טלפון' };
const date = R.generated_at.slice(0, 10);
const phone = R.results.filter((r) => r.device === 'phone');
const steps = R.journeys.flatMap((j) => j.steps.map((s) => ({ ...s, journey: j.journey, device: j.device })));
const passed = steps.filter((s) => s.pass).length;
const ctaFirst = phone.filter((r) => r.contact_in_first_screen).length;
const slowest = Math.max(0, ...R.results.map((r) => r.lcp_ms || 0));
const img = (shot) => { try { return `data:image/jpeg;base64,${readFileSync(join(OUT, shot)).toString('base64')}`; } catch { return ''; } };
const onsite = (p) => F?.pages?.find((x) => x.page === p);

const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>סוכן חוויית משתמש</title>
<meta name="claude:search" content="Private product and user-experience dashboard for a Hebrew website. Shows the product analysis, decisions waiting for the owner, issues by severity, journey checks such as the lead form and menu, phone screenshots of each landing page, and speed and layout measures per page and device.">
<style>
${CSS}
.shots{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px;margin-top:12px}
.shots figure{margin:0;background:var(--card);border:1px solid var(--rule);padding:8px}.shots img{width:100%;height:auto;display:block;border:1px solid var(--rule)}
.shots figcaption{font-size:.82rem;margin-top:6px;overflow-wrap:anywhere}.pass{color:var(--up)}.fail{color:var(--down)}
</style></head><body><main>
<h1>סוכן חוויית משתמש · ${esc(date)}</h1>
<p class="muted">מה מבקר רואה ועושה מהרגע שהוא נוחת ועד שהוא פונה אלינו. ${R.pages.length} עמודים, 3 מכשירים.</p>
<div class="grid">
<div class="kpi">בעיות בחומרה גבוהה<b>${num(R.issues.filter((i) => i.severity === 'high').length)}</b><span class="muted">מתוך ${num(R.issues.length)}</span></div>
<div class="kpi">בדיקות מסלול<b>${passed}/${steps.length}</b><span class="muted">טופס, תפריט, וואטסאפ</span></div>
<div class="kpi">כפתור פנייה במסך הראשון<b>${ctaFirst}/${phone.length}</b><span class="muted">עמודים בטלפון, בתוך התוכן</span></div>
<div class="kpi">LCP האיטי ביותר<b>${num(slowest)}ms</b><span class="muted">טוב: מתחת ל-2500</span></div>
${F ? `<div class="kpi">לידים<b>${num(F.overview?.leads_28d)}</b><span class="muted">28 ימים</span></div>` : ''}
</div>
<h2>הניתוח</h2><div class="card insights">${md(insights) || '<p class="muted">אין ניתוח לריצה הזו.</p>'}</div>
<h2>בעיות (${R.issues.length})</h2>${R.issues.map((i) => `<div class="f ${i.severity}"><small>${esc(SEV_HE[i.severity])} · ${esc(AREA_HE[i.area] ?? i.area)} · ${esc(DEV_HE[i.device] ?? i.device)}</small><div><b>${esc(i.page)}</b></div><div>${esc(i.text)}</div></div>`).join('') || '<p class="muted">אין בעיות.</p>'}
<h2>מסלולים</h2>${table(steps, [['מסלול', (s) => esc(s.journey)], ['בדיקה', (s) => esc(s.step)], ['מכשיר', (s) => esc(DEV_HE[s.device] ?? s.device)], ['תוצאה', (s) => (s.pass ? '<b class="pass">עבר</b>' : '<b class="fail">נכשל</b>')], ['פירוט', (s) => esc(s.detail ?? '')]])}
<h2>המסך הראשון בטלפון</h2><p class="muted">מה מבקר מגוגל רואה לפני שהוא גולל.</p>
<div class="shots">${phone.map((r) => { const o = onsite(r.path); return `<figure><img loading="lazy" alt="המסך הראשון של ${esc(r.path)} בטלפון" src="${img(r.shot)}"><figcaption><b>${esc(r.path)}</b>${o ? `<br>${num(o.sessions)} כניסות · מעורבות ${pct(o.engagement)} · ${num(o.contact_clicks)} לחיצות קשר` : ''}</figcaption></figure>`; }).join('')}</div>
<h2>עמודים ומכשירים</h2><p class="muted">עמודות הפנייה סופרות כפתורים בתוך התוכן, לא את כפתור הוואטסאפ הקבוע בכותרת.</p>
${table(R.results, [['עמוד', (r) => esc(r.path)], ['מכשיר', (r) => esc(DEV_HE[r.device] ?? r.device)], ['LCP', (r) => `${num(r.lcp_ms)}ms`], ['CLS', (r) => esc(r.cls)], ['אורך במסכים', (r) => esc(r.page_screens)], ['פנייה במסך הראשון', (r) => (r.contact_in_first_screen ? 'כן' : '<b class="fail">לא</b>')], ['כפתור פנייה ראשון', (r) => (r.first_contact ? `${esc(r.first_contact.text)} (${num(Math.round(r.first_contact.y))}px)` : 'אין')], ['פנייה באמצע העמוד', (r) => (r.contact_in_view_mid_page ? 'כן' : 'לא')]])}
</main></body></html>`;
writeFileSync(join(OUT, 'dashboard.html'), html);
console.log(`dashboard: ${join(OUT, 'dashboard.html')}`);
