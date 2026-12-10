/**
 * Shared pieces of the agents' private dashboards (SEO and UX): escaping, number formats,
 * a minimal markdown renderer for the agent's own Hebrew analysis, tables, and one stylesheet.
 */
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const pct = (x) => (x == null || Number.isNaN(x) ? '–' : `${(x * 100).toFixed(1)}%`);
export const r1 = (x) => (x == null ? '–' : Number(x).toFixed(1));
export const num = (x) => (x == null ? '–' : Number(x).toLocaleString('he-IL'));

/** Minimal markdown: headings, lists, tables, bold, code, links, paragraphs. Input is the agent's own text. */
export function md(src) {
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
export const table = (rows, cols) => (rows?.length ? `<div class="tw"><table><thead><tr>${cols.map((c) => `<th>${esc(c[0])}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${cols.map((c) => `<td>${c[1](r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="muted">אין נתונים</p>');

export const CSS = `:root{--bg:#fafaf7;--card:#fff;--ink:#141414;--muted:#6b6b66;--rule:#e2e2dd;--accent:#1f3fd1;--soft:#e9edfd;--up:#0f7a3d;--down:#b42318;--hi:#b42318;--md:#a15c00;--lo:#6b6b66}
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
`;
