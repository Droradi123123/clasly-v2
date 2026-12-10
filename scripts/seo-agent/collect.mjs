#!/usr/bin/env node
/**
 * SEO agent, step 1: collect everything and compute the full funnel.
 *
 *   node scripts/seo-agent/collect.mjs --out <dir> [--site https://realai.co.il] [--no-crawl] [--data-file <json>]
 *
 * Reads:
 *   - <site>/api/seo-data (GSC, GA4, events, lead counts). Needs `Authorization: Bearer <SEO_DATA_TOKEN>`:
 *     in the cloud environment the network proxy adds it; locally pass SEO_DATA_TOKEN in the environment.
 *     Also fetched for 7 and 28 days ago (?at=) for trends, and for each changelog date to judge past changes.
 *   - The live site: robots.txt, the sitemaps, and every page in them (status, title, description, canonical,
 *     robots meta, H1, JSON-LD, internal links, images without alt).
 *   - content/seo-agent/changelog.md and content/ux-agent/changelog.md (changes the agents made, to evaluate after 14+ days).
 * Writes to <dir>: data.json (raw), findings.json (computed), report.md (for the agent to read and think on).
 * Nothing here is written to the repo: the repo is public and the numbers are private.
 */
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const arg = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };
const OUT = arg('out', '.seo-agent-out');
const SITE = arg('site', 'https://realai.co.il').replace(/\/$/, '');
const CRAWL = !args.includes('--no-crawl');
mkdirSync(OUT, { recursive: true });

const MONEY = ['/lectures', '/workshops', '/courses', '/executive', '/companies', '/academia', '/program', '/contact', '/courses/n8n', '/courses/claude-code', '/courses/ai-agents'];
const CTA_EVENTS = ['whatsapp_click', 'cta_click', 'lead_form_submit', 'email_click', 'email_copy', 'phone_click'];
const day = (offset = 0) => new Date(Date.now() - offset * 86400000).toISOString().slice(0, 10);
const pathOf = (u) => { try { const p = new URL(u, SITE).pathname.replace(/\/$/, ''); return p || '/'; } catch { return u; } };
const pct = (x) => (x == null || Number.isNaN(x) ? 'n/a' : `${(x * 100).toFixed(1)}%`);
const r1 = (x) => (x == null ? 'n/a' : Number(x).toFixed(1));
const sum = (rows, k) => rows.reduce((a, r) => a + (Number(r[k]) || 0), 0);

// ---------- fetch ----------
async function getJSON(url) {
  const headers = {};
  if (process.env.SEO_DATA_TOKEN) headers.authorization = `Bearer ${process.env.SEO_DATA_TOKEN}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${url.replace(SITE, '')}`);
  return res.json();
}
async function seoData(at) {
  try { return await getJSON(`${SITE}/api/seo-data${at ? `?at=${at}` : ''}`); } catch (e) { return { error: String(e.message || e) }; }
}

// ---------- crawl ----------
async function crawl() {
  const out = { robots: null, sitemapUrls: [], pages: {}, errors: [] };
  try { out.robots = await (await fetch(`${SITE}/robots.txt`)).text(); } catch (e) { out.errors.push(`robots: ${e.message}`); }
  const smIndexUrl = (out.robots?.match(/^Sitemap:\s*(\S+)/im) || [])[1] || `${SITE}/sitemap.xml`;
  const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  try {
    const idx = await (await fetch(smIndexUrl)).text();
    const children = /<sitemapindex/.test(idx) ? locs(idx) : [smIndexUrl];
    for (const c of children) {
      const xml = /<sitemapindex/.test(idx) ? await (await fetch(c)).text() : idx;
      out.sitemapUrls.push(...locs(xml));
    }
  } catch (e) { out.errors.push(`sitemap: ${e.message}`); }
  out.sitemapUrls = [...new Set(out.sitemapUrls)];

  const parse = (html) => {
    const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]?.trim() ?? null;
    const meta = (name) => (html.match(new RegExp(`<meta[^>]+name=["']${name}["'][^>]*content=["']([^"']*)["']`, 'i')) || html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*name=["']${name}["']`, 'i')) || [])[1] ?? null;
    const canonical = (html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i) || [])[1] ?? null;
    const h1 = (html.match(/<h1\b/gi) || []).length;
    const ld = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
    let ldInvalid = 0; const ldTypes = [];
    for (const block of ld) { try { const j = JSON.parse(block); for (const n of [j].flat().flatMap((x) => x['@graph'] ?? [x])) if (n['@type']) ldTypes.push(n['@type']); } catch { ldInvalid++; } }
    const links = [...html.matchAll(/<a\b[^>]*href=["']([^"'#]+)[^"']*["']/gi)].map((m) => m[1]).filter((h) => h.startsWith('/') || h.startsWith(SITE)).map(pathOf);
    const imgsNoAlt = [...html.matchAll(/<img\b[^>]*>/gi)].filter((m) => !/\salt(?=[\s=>\/])/i.test(m[0])).length; // alt="" is valid for decorative images
    const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ');
    const words = (text.match(/[\p{L}\p{N}]+/gu) || []).length;
    return { title, description: meta('description'), robots: meta('robots'), canonical, h1, ldCount: ld.length, ldInvalid, ldTypes: [...new Set(ldTypes.flat())], links: [...new Set(links)], imgsNoAlt, words };
  };

  const queue = [...out.sitemapUrls];
  const work = async () => {
    while (queue.length) {
      const u = queue.shift();
      try {
        const res = await fetch(u, { redirect: 'manual' });
        const p = { status: res.status, location: res.headers.get('location'), xRobots: res.headers.get('x-robots-tag') };
        if (res.status === 200) Object.assign(p, parse(await res.text()));
        out.pages[pathOf(u)] = p;
      } catch (e) { out.pages[pathOf(u)] = { status: 0, error: e.message }; }
    }
  };
  await Promise.all(Array.from({ length: 8 }, work));

  // Internal link targets that are not in the sitemap: check they resolve.
  const linked = new Set(Object.values(out.pages).flatMap((p) => p.links ?? []));
  const extra = [...linked].filter((p) => !out.pages[p] && !/^\/(api|admin|_astro|cdn-cgi)\b/.test(p) && !/\.(png|jpe?g|svg|webp|pdf|xml|txt|css|js|ico)$/i.test(p));
  out.linkChecks = {};
  const q2 = [...extra];
  await Promise.all(Array.from({ length: 8 }, async () => { while (q2.length) { const p = q2.shift(); try { const r = await fetch(SITE + p, { redirect: 'manual' }); out.linkChecks[p] = r.status; } catch { out.linkChecks[p] = 0; } } }));
  return out;
}

// ---------- changelog ----------
// Both agents log here: SEO changes and UX changes, each judged before and after on the same page.
const CHANGELOGS = [['seo', join('content', 'seo-agent', 'changelog.md')], ['ux', join('content', 'ux-agent', 'changelog.md')]];
function readChangelog() {
  return CHANGELOGS.flatMap(([agent, f]) => (existsSync(f) ? readFileSync(f, 'utf8').split('\n') : [])
    .map((l) => l.match(/^- (\d{4}-\d{2}-\d{2}) \| (\/\S*) \| ([^|]+)\|(.*)$/)).filter(Boolean)
    .map((m) => ({ agent, date: m[1], page: m[2].replace(/\/$/, '') || '/', type: m[3].trim(), note: m[4].trim() })));
}
// On-site behavior of one landing page in one /api/seo-data response: GA4 landing sessions and our contact clicks.
function onsite(resp, page) {
  if (!resp || resp.error) return null;
  const g = (resp.ga4?.payload?.landingPages ?? []).find((r) => pathOf(r.landingPage) === page) ?? {};
  const contact = (resp.events?.by_page ?? []).filter((r) => pathOf(r.page || '/') === page && CTA_EVENTS.includes(r.event) && r.event !== 'lead_form_submit').reduce((a, r) => a + r.n, 0);
  return { sessions: g.sessions ?? 0, engagement: g.engagementRate ?? null, contact_clicks: contact };
}

// ---------- analysis ----------
const EXPECTED_CTR = [0, 0.28, 0.15, 0.1, 0.07, 0.05, 0.04, 0.03, 0.025, 0.02, 0.018]; // rough web curve by position, a heuristic only
const expectedCtr = (pos) => (pos < 1 ? 0.28 : pos <= 10 ? EXPECTED_CTR[Math.round(pos)] : pos <= 20 ? 0.008 : 0.003);
const INTENT = [
  ['buyer', /הרצא|מרצה|סדנ|הכשר|הדרכ|ליווי|ייעוץ|יועץ|לחברות|לארגונ|לעובדים|לצוות|מחיר|עלות|הצעת|workshop|lecture|speaker|training/i],
  ['academia', /אקדמ|אוניברסיט|מכלל|סגל|סטודנט|מרצים|דיקן|חוג|קורס.*(ל|ב)אקדמיה/i],
  ['learn', /מה זה|איך|מדריך|דוגמ|הסבר|לעומת|vs|השוואה|what is|how to|tutorial|guide/i],
  ['brand', /realai|ריל ?איי/i],
];
const intentOf = (q) => (INTENT.find(([, re]) => re.test(q)) || ['other'])[0];

function analyze(now, prev7, prev28, crawlData, changelog, baselines) {
  const F = { generated_at: new Date().toISOString(), access: {}, overview: {}, funnel: {}, findings: [] };
  const add = (priority, area, title, detail, data) => F.findings.push({ priority, area, title, detail, data });
  F.access.data = now.error ? `NO DATA: ${now.error}` : 'ok';
  const gsc = now.gsc?.payload, ga4 = now.ga4?.payload;
  F.access.gsc = now.gsc ? `${now.gsc.start_date}..${now.gsc.end_date} (pulled ${now.gsc.created_at})` : 'missing';
  F.access.ga4 = now.ga4 ? `${now.ga4.start_date}..${now.ga4.end_date} (pulled ${now.ga4.created_at})` : 'missing';
  for (const e of now.pull_errors ?? []) add('high', 'data', `Analytics pull error (${e.source})`, `${e.created_at}: ${e.error}`);
  if (now.gsc && Date.now() - Date.parse(now.gsc.created_at) > 2 * 86400000) add('high', 'data', 'Search Console snapshot is stale', `Newest snapshot: ${now.gsc.created_at}. Check the cron and GOOGLE_SA_KEY.`);

  // Overview and funnel
  const gt = gsc?.totals ?? {}, gt7 = prev7?.gsc?.payload?.totals ?? {}, gt28 = prev28?.gsc?.payload?.totals ?? {};
  const organic = (ga4?.channels ?? []).find((c) => c.sessionDefaultChannelGroup === 'Organic Search') ?? {};
  const ev = Object.fromEntries((now.events?.totals ?? []).map((e) => [e.event, e]));
  const ctaClicks = CTA_EVENTS.filter((e) => e !== 'lead_form_submit').reduce((a, e) => a + (ev[e]?.n ?? 0), 0);
  const leads28 = (now.leads ?? []).filter((l) => l.day >= day(28));
  F.overview = {
    gsc: { clicks: gt.clicks, impressions: gt.impressions, ctr: gt.ctr, position: gt.position, clicks_7d_ago: gt7.clicks, impressions_7d_ago: gt7.impressions, clicks_28d_ago: gt28.clicks, impressions_28d_ago: gt28.impressions },
    ga4: ga4?.totals ?? null,
    organic_sessions: organic.sessions ?? null, organic_engaged: organic.engagedSessions ?? null,
    events: Object.fromEntries(Object.entries(ev).map(([k, v]) => [k, v.n])),
    leads_28d: leads28.length,
  };
  F.funnel = [
    ['Google impressions', gt.impressions], ['Google clicks', gt.clicks], ['Organic sessions (GA4)', organic.sessions],
    ['Organic engaged sessions', organic.engagedSessions], ['Contact clicks (WhatsApp, CTA, email, phone)', ctaClicks], ['Leads (form, 28 days)', leads28.length],
  ];
  if (gt.impressions && gt7.impressions && gt.impressions < gt7.impressions * 0.85) add('high', 'search', 'Impressions dropped more than 15% week over week', `Rolling 28 days: ${gt.impressions} now vs ${gt7.impressions} a week ago. Look for pages that lost positions (pages table) and for indexing problems.`);
  if (gt.clicks && gt7.clicks && gt.clicks < gt7.clicks * 0.85) add('high', 'search', 'Clicks dropped more than 15% week over week', `${gt.clicks} now vs ${gt7.clicks} a week ago.`);

  // Pages: GSC joined with GA4 landing pages and on-site events
  const gaLand = Object.fromEntries((ga4?.landingPages ?? []).map((r) => [pathOf(r.landingPage), r]));
  const evByPage = {};
  for (const r of now.events?.by_page ?? []) { const p = pathOf(r.page || '/'); (evByPage[p] ??= {}); evByPage[p][r.event] = (evByPage[p][r.event] ?? 0) + r.n; }
  const leadsByLanding = {};
  for (const l of leads28) { const land = (l.summary?.match(/עמוד כניסה: (\S+)/) || [])[1] || l.page || '(unknown)'; leadsByLanding[pathOf(land)] = (leadsByLanding[pathOf(land)] ?? 0) + 1; }
  const prevPages = Object.fromEntries((prev28?.gsc?.payload?.pages ?? []).map((r) => [pathOf(r.keys[0]), r]));
  const pages = (gsc?.pages ?? []).map((r) => {
    const p = pathOf(r.keys[0]); const g = gaLand[p] ?? {}; const e = evByPage[p] ?? {};
    const contact = CTA_EVENTS.filter((x) => x !== 'lead_form_submit').reduce((a, x) => a + (e[x] ?? 0), 0);
    return { page: p, impressions: r.impressions, clicks: r.clicks, ctr: r.ctr, position: r.position, pos_28d_ago: prevPages[p]?.position ?? null,
      sessions: g.sessions ?? 0, engagement: g.engagementRate ?? null, avg_sec: g.averageSessionDuration ?? null, contact_clicks: contact, leads: leadsByLanding[p] ?? 0, money: MONEY.includes(p) };
  });
  F.pages = pages;

  for (const p of pages) {
    const exp = expectedCtr(p.position);
    if (p.impressions >= 40 && p.position <= 12 && p.ctr < exp * 0.6) add('high', 'ctr', `Low CTR for its position: ${p.page}`, `${p.impressions} impressions, position ${r1(p.position)}, CTR ${pct(p.ctr)} (rough expectation ${pct(exp)}). Rewrite title and description around the queries below, keep the focus phrase.`, { queries: (gsc.queryPages ?? []).filter((q) => pathOf(q.keys[1]) === p.page).sort((a, b) => b.impressions - a.impressions).slice(0, 6).map((q) => `${q.keys[0]} (${q.impressions} imp, pos ${r1(q.position)})`) });
    if (p.pos_28d_ago && p.impressions >= 20 && p.position - p.pos_28d_ago >= 4) add('medium', 'search', `Position slipped: ${p.page}`, `From ${r1(p.pos_28d_ago)} to ${r1(p.position)} over 28 days. Check freshness, competing pages of ours, and whether the intent changed.`);
    if (p.sessions >= 8 && p.engagement != null && p.engagement < 0.4) add('medium', 'landing', `Visitors leave fast: ${p.page}`, `${p.sessions} landing sessions, engagement rate ${pct(p.engagement)}, avg ${Math.round(p.avg_sec ?? 0)}s. The page probably does not answer the query in the first screen, or the query intent is not ours.`);
    if (p.sessions >= 15 && p.contact_clicks === 0 && p.leads === 0 && p.page !== '/contact') add(p.money ? 'high' : 'medium', 'conversion', `Traffic without contact clicks: ${p.page}`, `${p.sessions} landing sessions and no WhatsApp, CTA, email or phone click in the window. Check the CTA placement and the offer link.`);
  }
  if (gsc) for (const m of MONEY) {
    const p = pages.find((x) => x.page === m);
    if (!p) add('medium', 'money', `Money page has no Google impressions: ${m}`, 'Check indexing (URL inspection), internal links with the owner phrase, and whether the title targets what people search.');
  }

  // Queries: intent mix, striking distance, cannibalization
  const qs = gsc?.queries ?? [];
  const mix = {};
  for (const q of qs) { const k = intentOf(q.keys[0]); mix[k] ??= { queries: 0, impressions: 0, clicks: 0 }; mix[k].queries++; mix[k].impressions += q.impressions; mix[k].clicks += q.clicks; }
  F.intent_mix = mix;
  F.buyer_queries = qs.filter((q) => ['buyer', 'academia'].includes(intentOf(q.keys[0]))).sort((a, b) => b.impressions - a.impressions).slice(0, 25).map((q) => ({ query: q.keys[0], impressions: q.impressions, clicks: q.clicks, position: q.position }));
  const qp = gsc?.queryPages ?? [];
  const striking = qp.filter((r) => r.position >= 8 && r.position <= 20 && r.impressions >= 10).sort((a, b) => b.impressions - a.impressions).slice(0, 20);
  F.striking = striking.map((r) => ({ query: r.keys[0], page: pathOf(r.keys[1]), impressions: r.impressions, position: r.position, intent: intentOf(r.keys[0]) }));
  for (const s of F.striking.filter((x) => ['buyer', 'academia'].includes(x.intent)).slice(0, 5)) add('high', 'search', `Buyer query close to page 1: "${s.query}"`, `${s.page} at position ${r1(s.position)} with ${s.impressions} impressions. Strengthen that page for the query: a section that answers it, internal links with that anchor, title check.`);
  const byQuery = {};
  for (const r of qp) (byQuery[r.keys[0]] ??= []).push(r);
  F.cannibal = Object.entries(byQuery).map(([q, rows]) => ({ q, rows: rows.filter((r) => r.impressions >= 5) })).filter((x) => x.rows.length >= 2)
    .map((x) => ({ query: x.q, pages: x.rows.map((r) => `${pathOf(r.keys[1])} (pos ${r1(r.position)}, ${r.impressions} imp)`) })).slice(0, 15);
  for (const c of F.cannibal.slice(0, 3)) add('medium', 'search', `Two of our pages compete for "${c.query}"`, `${c.pages.join(' vs ')}. Decide which page owns the query; point the other to it with that anchor and narrow its focus.`);

  // Traffic quality
  const countries = ga4?.countries ?? []; const totalSess = sum(countries, 'sessions');
  const il = countries.find((c) => c.country === 'Israel')?.sessions ?? 0;
  F.quality = { israel_share: totalSess ? il / totalSess : null, countries: countries.slice(0, 6), devices: ga4?.devices ?? [], channels: ga4?.channels ?? [], sources: (ga4?.sources ?? []).slice(0, 12) };
  if (totalSess >= 30 && il / totalSess < 0.6) add('medium', 'quality', 'Less than 60% of sessions come from Israel', 'Our buyers are in Israel. Check which pages and sources bring the foreign traffic before counting it as growth.');
  for (const s of ga4?.sources ?? []) if (s.sessions >= 10 && s.engagedSessions / s.sessions < 0.1) add('low', 'quality', `Suspicious source: ${s.sessionSource} / ${s.sessionMedium}`, `${s.sessions} sessions, almost none engaged. Likely bots or spam; exclude it from decisions.`);

  // Leads
  const heard = {}; const lsrc = {};
  for (const l of leads28) { const h = (l.summary?.match(/שמעו עלינו: ([^|]+)/) || [])[1]?.trim() || '(not answered)'; heard[h] = (heard[h] ?? 0) + 1; lsrc[l.source] = (lsrc[l.source] ?? 0) + 1; }
  F.leads = { total_28d: leads28.length, by_source: lsrc, heard_from: heard, by_landing: leadsByLanding, weekly: Object.entries((now.leads ?? []).reduce((a, l) => { const w = l.day.slice(0, 8) + String(Math.ceil(Number(l.day.slice(8)) / 7)); a[w] = (a[w] ?? 0) + 1; return a; }, {})) };

  // Discover and GSC sitemaps
  if (gsc?.discover && !gsc.discover.error) F.discover = gsc.discover.totals;
  for (const sm of gsc?.sitemaps ?? []) if (Number(sm.errors) > 0 || Number(sm.warnings) > 0) add('high', 'technical', `Search Console reports sitemap problems: ${sm.path}`, `errors ${sm.errors}, warnings ${sm.warnings}`);

  // Technical crawl
  if (crawlData) {
    const P = crawlData.pages; const titles = {}; const descs = {}; const inlinks = {};
    for (const [p, d] of Object.entries(P)) for (const l of d.links ?? []) if (l !== p) inlinks[l] = (inlinks[l] ?? 0) + 1;
    const issues = [];
    for (const [p, d] of Object.entries(P)) {
      if (d.status !== 200) { issues.push([p, `status ${d.status}${d.location ? ` -> ${d.location}` : ''} (in sitemap)`]); continue; }
      if (/noindex/i.test(`${d.robots ?? ''} ${d.xRobots ?? ''}`)) issues.push([p, 'noindex but listed in the sitemap']);
      if (!d.title) issues.push([p, 'missing <title>']); else (titles[d.title] ??= []).push(p);
      if (!d.description) issues.push([p, 'missing meta description']); else { (descs[d.description] ??= []).push(p); if (d.description.length > 165) issues.push([p, `description is ${d.description.length} chars`]); }
      if (!d.canonical) issues.push([p, 'missing canonical']); else if (pathOf(d.canonical) !== p) issues.push([p, `canonical points to ${d.canonical}`]);
      if (d.h1 !== 1) issues.push([p, `${d.h1} H1 tags`]);
      if (d.ldInvalid) issues.push([p, `${d.ldInvalid} invalid JSON-LD block(s)`]);
      if (d.imgsNoAlt) issues.push([p, `${d.imgsNoAlt} image(s) without alt`]);
      if ((inlinks[p] ?? 0) < 2 && p !== '/') issues.push([p, `only ${inlinks[p] ?? 0} internal link(s) point here`]);
    }
    for (const [t, ps] of Object.entries(titles)) if (ps.length > 1) issues.push([ps.join(', '), `duplicate title "${t}"`]);
    for (const [, ps] of Object.entries(descs)) if (ps.length > 1) issues.push([ps.join(', '), 'duplicate description']);
    const broken = Object.entries(crawlData.linkChecks ?? {}).filter(([, s]) => s >= 400 || s === 0);
    for (const [p, s] of broken) issues.push([p, `internal link target returns ${s}`]);
    F.technical = { pages_crawled: Object.keys(P).length, sitemap_urls: crawlData.sitemapUrls.length, issues, crawl_errors: crawlData.errors };
    if (broken.length) add('high', 'technical', `${broken.length} broken internal link target(s)`, broken.map(([p, s]) => `${p} (${s})`).join(', '));
    const bad = Object.entries(P).filter(([, d]) => d.status !== 200);
    if (bad.length) add('high', 'technical', `${bad.length} sitemap URL(s) do not return 200`, bad.map(([p, d]) => `${p} (${d.status})`).join(', '));
    // Pages Google shows that the sitemap does not list
    const inSitemap = new Set(Object.keys(P));
    const missing = pages.filter((x) => !inSitemap.has(x.page) && x.impressions >= 10).map((x) => x.page);
    if (missing.length) add('medium', 'technical', 'Pages with impressions that are not in the sitemap', missing.join(', '));
  }

  // Past changes: before (snapshot at change date) vs now, for changes 14+ days old
  F.experiments = changelog.map((c) => {
    const before = (baselines[c.date]?.gsc?.payload?.pages ?? []).find((r) => pathOf(r.keys[0]) === c.page);
    const after = pages.find((x) => x.page === c.page);
    const ageDays = Math.round((Date.now() - Date.parse(c.date)) / 86400000);
    return { ...c, age_days: ageDays, ready: ageDays >= 14, before: before ? { impressions: before.impressions, clicks: before.clicks, ctr: before.ctr, position: before.position } : null, after: after ? { impressions: after.impressions, clicks: after.clicks, ctr: after.ctr, position: after.position } : null,
      onsite_before: onsite(baselines[c.date], c.page), onsite_after: onsite(now, c.page) };
  });

  const order = { high: 0, medium: 1, low: 2 };
  F.findings.sort((a, b) => order[a.priority] - order[b.priority]);
  return F;
}

// ---------- report ----------
function table(rows, cols) {
  if (!rows?.length) return '_none_\n';
  return `| ${cols.map((c) => c[0]).join(' | ')} |\n|${cols.map(() => '---').join('|')}|\n${rows.map((r) => `| ${cols.map((c) => String(c[1](r) ?? '')).join(' | ')} |`).join('\n')}\n`;
}
function report(F) {
  const o = F.overview, L = [];
  L.push(`# SEO agent data, ${day()}`, '', `Data access: ${F.access.data}. GSC ${F.access.gsc}. GA4 ${F.access.ga4}.`, '');
  L.push('## Funnel (rolling 28 days)', '', table(F.funnel, [['Step', (r) => r[0]], ['Value', (r) => r[1] ?? 'n/a']]));
  L.push(`Search: ${o.gsc.clicks ?? 'n/a'} clicks, ${o.gsc.impressions ?? 'n/a'} impressions, CTR ${pct(o.gsc.ctr)}, avg position ${r1(o.gsc.position)}. A week ago: ${o.gsc.clicks_7d_ago ?? 'n/a'} clicks, ${o.gsc.impressions_7d_ago ?? 'n/a'} impressions. 28 days ago: ${o.gsc.clicks_28d_ago ?? 'n/a'} clicks, ${o.gsc.impressions_28d_ago ?? 'n/a'} impressions.`, '');
  L.push(`On-site events: ${JSON.stringify(o.events)}. Leads in 28 days: ${o.leads_28d}.`, '');
  L.push('## Findings (computed, to verify and prioritize)', '');
  for (const f of F.findings) { L.push(`- **[${f.priority}] ${f.area}: ${f.title}.** ${f.detail}`); if (f.data?.queries) L.push(`  - queries: ${f.data.queries.join('; ')}`); }
  L.push('', '## Pages: search, landing behavior and conversion', '', table([...F.pages].sort((a, b) => b.impressions - a.impressions).slice(0, 40), [
    ['Page', (r) => r.page + (r.money ? ' 💰' : '')], ['Imp', (r) => r.impressions], ['Clicks', (r) => r.clicks], ['CTR', (r) => pct(r.ctr)], ['Pos', (r) => r1(r.position)], ['Pos 28d ago', (r) => r1(r.pos_28d_ago)],
    ['Sessions', (r) => r.sessions], ['Engaged', (r) => pct(r.engagement)], ['Avg s', (r) => Math.round(r.avg_sec ?? 0)], ['Contact clicks', (r) => r.contact_clicks], ['Leads', (r) => r.leads]]));
  L.push('## Query intent mix', '', table(Object.entries(F.intent_mix ?? {}), [['Intent', (r) => r[0]], ['Queries', (r) => r[1].queries], ['Impressions', (r) => r[1].impressions], ['Clicks', (r) => r[1].clicks]]));
  L.push('## Buyer and academia queries', '', table(F.buyer_queries, [['Query', (r) => r.query], ['Imp', (r) => r.impressions], ['Clicks', (r) => r.clicks], ['Pos', (r) => r1(r.position)]]));
  L.push('## Striking distance (positions 8 to 20)', '', table(F.striking, [['Query', (r) => r.query], ['Page', (r) => r.page], ['Imp', (r) => r.impressions], ['Pos', (r) => r1(r.position)], ['Intent', (r) => r.intent]]));
  L.push('## Our pages competing for one query', '', table(F.cannibal, [['Query', (r) => r.query], ['Pages', (r) => r.pages.join('<br>')]]));
  L.push('## Traffic quality', '', `Israel share of sessions: ${pct(F.quality.israel_share)}.`, '', table(F.quality.channels, [['Channel', (r) => r.sessionDefaultChannelGroup], ['Sessions', (r) => r.sessions], ['Engaged', (r) => r.engagedSessions], ['Key events', (r) => r.keyEvents]]));
  L.push(table(F.quality.sources, [['Source / medium', (r) => `${r.sessionSource} / ${r.sessionMedium}`], ['Sessions', (r) => r.sessions], ['Engaged', (r) => r.engagedSessions]]));
  L.push('## Leads (counts only)', '', `Total 28 days: ${F.leads.total_28d}. By source: ${JSON.stringify(F.leads.by_source)}. Heard from: ${JSON.stringify(F.leads.heard_from)}. By landing page: ${JSON.stringify(F.leads.by_landing)}.`, '');
  if (F.discover) L.push(`Discover: ${JSON.stringify(F.discover)}`, '');
  if (F.technical) L.push(`## Technical (${F.technical.pages_crawled} pages crawled, ${F.technical.sitemap_urls} in sitemaps)`, '', table(F.technical.issues.slice(0, 80), [['Page', (r) => r[0]], ['Issue', (r) => r[1]]]), F.technical.crawl_errors.length ? `Crawl errors: ${F.technical.crawl_errors.join('; ')}\n` : '');
  const os = (o) => (o ? `${o.sessions} / ${pct(o.engagement)} / ${o.contact_clicks}` : 'n/a');
  L.push('## Past changes (content/seo-agent and content/ux-agent changelogs)', '', table(F.experiments, [['Date', (r) => r.date], ['Agent', (r) => r.agent], ['Page', (r) => r.page], ['Change', (r) => r.type], ['Age', (r) => `${r.age_days}d${r.ready ? '' : ' (wait)'}`],
    ['Before imp/ctr/pos', (r) => (r.before ? `${r.before.impressions} / ${pct(r.before.ctr)} / ${r1(r.before.position)}` : 'n/a')], ['Now imp/ctr/pos', (r) => (r.after ? `${r.after.impressions} / ${pct(r.after.ctr)} / ${r1(r.after.position)}` : 'n/a')],
    ['Before sessions/engaged/contact', (r) => os(r.onsite_before)], ['Now sessions/engaged/contact', (r) => os(r.onsite_after)]]));
  return L.join('\n');
}

// ---------- main ----------
const changelog = readChangelog();
// --data-file: use a JSON file in place of the endpoint (fallback when the data was read from D1 another way).
// Shape: the endpoint's response, or { now, prev7, prev28, baselines: { 'YYYY-MM-DD': response } }.
const DATA_FILE = arg('data-file');
let now, prev7, prev28, crawlData; const baselines = {};
if (DATA_FILE) {
  const j = JSON.parse(readFileSync(DATA_FILE, 'utf8'));
  ({ now, prev7 = {}, prev28 = {} } = j.now ? j : { now: j });
  Object.assign(baselines, j.baselines ?? {});
  crawlData = CRAWL ? await crawl() : null;
} else {
  [now, prev7, prev28, crawlData] = await Promise.all([seoData(), seoData(day(7)), seoData(day(28)), CRAWL ? crawl() : null]);
  for (const d of [...new Set(changelog.map((c) => c.date))]) baselines[d] = await seoData(d);
}
const F = analyze(now, prev7, prev28, crawlData, changelog, baselines);
writeFileSync(join(OUT, 'data.json'), JSON.stringify({ now, prev7, prev28, crawl: crawlData }, null, 1));
writeFileSync(join(OUT, 'findings.json'), JSON.stringify(F, null, 1));
writeFileSync(join(OUT, 'report.md'), report(F));
console.log(`seo-agent: data ${F.access.data}; ${F.findings.length} findings; ${F.technical ? `${F.technical.pages_crawled} pages crawled, ${F.technical.issues.length} technical notes` : 'no crawl'}; report at ${join(OUT, 'report.md')}`);
