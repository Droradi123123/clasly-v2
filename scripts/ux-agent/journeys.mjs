#!/usr/bin/env node
/**
 * UX agent, step 1: walk the live site the way visitors do, on desktop, tablet and phone.
 *
 *   node scripts/ux-agent/journeys.mjs --out <dir> [--site https://realai.co.il] [--findings <seo findings.json>] [--pages /a,/b] [--max 16]
 *
 * Which pages: the home page, the offer and audience pages, the landing pages with the most sessions
 * (from the SEO agent's findings.json, when given), and the two newest articles.
 * For each page and device: load time, LCP, CLS, sideways scroll and what causes it, H1 and first contact
 * button in the first screen, a contact button still in view mid-page, small tap targets, small text,
 * images that shift layout or are oversized or broken, console errors, failed requests, the first-screen text,
 * and a first-screen screenshot.
 * Journeys: the lead form (empty, bad contact, and a full valid send answered by a stub, so no real lead
 * is created), the phone menu, and every WhatsApp link (right number, a prefilled message).
 *
 * Analytics, Clarity and our /api/event are blocked during the run, so the agent does not count as a visitor.
 * Writes ux.json, ux-report.md and shots/*.jpg to <dir>, never to the repo.
 */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require(require.resolve('playwright', { paths: ['/usr/lib/node_modules', '/usr/local/lib/node_modules', process.cwd()] })); }
const { chromium, devices } = pw;

const args = process.argv.slice(2);
const arg = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };
const OUT = arg('out', '.ux-agent-out');
const SITE = arg('site', 'https://realai.co.il').replace(/\/$/, '');
const MAX = Number(arg('max', 16));
mkdirSync(join(OUT, 'shots'), { recursive: true });

const WA = (readFileSync('src/config/site.ts', 'utf8').match(/WHATSAPP_NUMBER = '(\d+)'/) || [])[1];
const CORE = ['/', '/lectures', '/workshops', '/courses', '/executive', '/companies', '/academia', '/program', '/contact'];
const DEVICES = {
  desktop: { viewport: { width: 1440, height: 900 } },
  tablet: { viewport: { width: 768, height: 1024 }, isMobile: true, hasTouch: true },
  phone: devices['iPhone 13'],
};
const BLOCK = /googletagmanager\.com|google-analytics\.com|clarity\.ms|cloudflareinsights\.com|\/api\/event/;
const slug = (p) => (p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/[^\w-]+/g, '_'));

// ---------- which pages ----------
async function pickPages() {
  const fixed = arg('pages');
  if (fixed) return fixed.split(',');
  const pages = [...CORE];
  const fpath = arg('findings');
  if (fpath && existsSync(fpath)) {
    const F = JSON.parse(readFileSync(fpath, 'utf8'));
    for (const p of [...(F.pages ?? [])].sort((a, b) => b.sessions - a.sessions).filter((p) => p.sessions > 0).slice(0, 6)) pages.push(p.page);
  }
  try {
    const html = await (await fetch(`${SITE}/blog`)).text();
    const posts = [...new Set([...html.matchAll(/href="(\/blog\/[^"#?]+?)\/?"/g)].map((m) => m[1]))].filter((p) => !/\/blog\/(page|tag)\//.test(p));
    pages.push(...posts.slice(0, 2));
  } catch {}
  return [...new Set(pages.map((p) => p.replace(/\/$/, '') || '/'))].slice(0, MAX);
}

// ---------- in-page audit (runs in the browser) ----------
function audit() {
  const vh = innerHeight, vw = innerWidth;
  const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05; };
  const top = (el) => el.getBoundingClientRect().top + scrollY;
  const label = (el) => (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  const sel = (el) => el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') + (el.classList.length ? `.${[...el.classList].slice(0, 3).join('.')}` : '');
  const isContact = (el) => { const h = el.getAttribute('href') || ''; const t = el.getAttribute('data-track') || ''; return /wa\.me|api\.whatsapp|^tel:|^mailto:|\/contact\/?($|#)|#lead|#contact/.test(h) || /whatsapp|cta|lead|phone|email/.test(t) || (el.matches('button[type=submit]') && el.closest('form.lead-form')); };

  const nav = performance.getEntriesByType('navigation')[0];
  const contacts = [...document.querySelectorAll('a,button')].filter((el) => isContact(el) && visible(el));
  const header_contact = contacts.some((el) => el.closest('header'));
  // In-content buttons only: the sticky header button is always there, so it says nothing about the page itself.
  const firstContact = contacts.filter((el) => !el.closest('header,footer')).map((el) => ({ y: top(el), text: label(el), fixed: !!el.closest('[class*="fixed"],[class*="sticky"]') || ['fixed', 'sticky'].includes(getComputedStyle(el).position) })).sort((a, b) => a.y - b.y)[0] ?? null;
  const h1s = [...document.querySelectorAll('h1')].filter(visible);

  // sideways scroll and what causes it
  const overflowX = document.documentElement.scrollWidth > vw + 1;
  const culprits = overflowX ? [...document.querySelectorAll('body *')].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.right > vw + 1 || r.left < -1) && !el.closest('[class*="overflow-x"],pre,.scroll'); }).slice(0, 5).map((el) => `${sel(el)} (${Math.round(el.getBoundingClientRect().width)}px)`) : [];

  // small tap targets (not inline links inside running text)
  const smallTaps = [...document.querySelectorAll('a,button,summary,input,select,textarea')].filter((el) => {
    if (!visible(el) || el.closest('p,li,td,figcaption,.prose')) return false;
    const r = el.getBoundingClientRect(); return r.height < 32 || r.width < 32;
  }).slice(0, 12).map((el) => `${sel(el)} "${label(el)}" ${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`);

  const smallText = [...document.querySelectorAll('p,li,td,label,figcaption')].filter((el) => visible(el) && el.innerText.trim().length > 20 && parseFloat(getComputedStyle(el).fontSize) < 14).length;

  const imgs = [...document.images];
  const broken = imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute('src')).map((i) => i.getAttribute('src'));
  const noDims = imgs.filter((i) => !i.getAttribute('width') && !i.getAttribute('height') && getComputedStyle(i).aspectRatio === 'auto' && visible(i)).map((i) => i.getAttribute('src')).slice(0, 6);
  const oversized = imgs.filter((i) => visible(i) && i.naturalWidth > 2.5 * i.getBoundingClientRect().width * devicePixelRatio && i.naturalWidth > 800).map((i) => `${i.getAttribute('src')} (${i.naturalWidth}px shown at ${Math.round(i.getBoundingClientRect().width)}px)`).slice(0, 6);

  // first-screen text: what a visitor reads before scrolling
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let firstScreen = ''; let n;
  while ((n = walker.nextNode()) && firstScreen.length < 600) {
    const el = n.parentElement; if (!el || !visible(el) || el.closest('script,style,nav,header [aria-label="תפריט"]')) continue;
    const r = el.getBoundingClientRect(); if (r.top + scrollY < vh && n.textContent.trim()) firstScreen += `${n.textContent.trim()} `;
  }

  return {
    title: document.title,
    load_ms: nav ? Math.round(nav.loadEventEnd || nav.domContentLoadedEventEnd) : null,
    page_screens: +(document.documentElement.scrollHeight / vh).toFixed(1),
    h1: h1s.map((h) => h.innerText.trim()).slice(0, 2), h1_in_first_screen: h1s.some((h) => top(h) < vh),
    contact_buttons: contacts.length, header_contact, first_contact: firstContact, contact_in_first_screen: !!firstContact && firstContact.y < vh,
    overflow_x: overflowX, overflow_culprits: culprits, small_taps: smallTaps, small_text_blocks: smallText,
    images_broken: broken, images_no_dims: noDims, images_oversized: oversized,
    first_screen_text: firstScreen.replace(/\s+/g, ' ').trim().slice(0, 500),
    wa_links: [...document.querySelectorAll('a[href*="wa.me"],a[href*="api.whatsapp"]')].map((a) => a.href),
  };
}

// Web vitals collected from the start of the load
const VITALS_INIT = `
  window.__v = { lcp: 0, cls: 0 };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__v.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__v.cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch {}
`;

async function newContext(browser, device) {
  const ctx = await browser.newContext({ ...DEVICES[device], locale: 'he-IL' });
  await ctx.addInitScript(VITALS_INIT);
  await ctx.route('**/*', (route) => (BLOCK.test(route.request().url()) ? route.abort() : route.continue()));
  // A valid form send is answered here, so the journey reaches the success message without creating a lead.
  await ctx.route('**/api/lead', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) }));
  return ctx;
}

async function auditPage(browser, device, path) {
  const ctx = await newContext(browser, device);
  const page = await ctx.newPage();
  const consoleErrors = [], failed = [];
  page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR_FAILED/.test(m.text())) consoleErrors.push(m.text().slice(0, 200)); }); // ERR_FAILED = our own analytics block
  page.on('pageerror', (e) => consoleErrors.push(String(e.message).slice(0, 200)));
  page.on('requestfailed', (r) => { if (!BLOCK.test(r.url())) failed.push(`${r.url().replace(SITE, '')} (${r.failure()?.errorText})`); });
  page.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(SITE) && !BLOCK.test(r.url())) failed.push(`${r.url().replace(SITE, '')} (${r.status()})`); });
  const res = await page.goto(SITE + path, { waitUntil: 'load', timeout: 45000 }).catch((e) => ({ status: () => `error: ${e.message.slice(0, 80)}` }));
  await page.waitForTimeout(1200);
  const shot = `shots/${slug(path)}-${device}.jpg`;
  await page.screenshot({ path: join(OUT, shot), type: 'jpeg', quality: 60, scale: 'css' });
  const a = await page.evaluate(audit).catch((e) => ({ error: e.message }));
  // halfway down: can the visitor still reach us without scrolling back up?
  const mid = await page.evaluate(() => {
    scrollTo(0, document.documentElement.scrollHeight / 2 - innerHeight / 2);
    return new Promise((r) => setTimeout(() => r([...document.querySelectorAll('a,button')].some((el) => {
      const h = el.getAttribute('href') || ''; const b = el.getBoundingClientRect();
      return !el.closest('header') && /wa\.me|tel:|mailto:|\/contact|#lead/.test(h) && b.top >= 0 && b.bottom <= innerHeight && b.width > 0;
    })), 400));
  }).catch(() => null);
  const v = await page.evaluate(() => window.__v).catch(() => ({}));
  await ctx.close();
  return { path, device, status: res.status(), ...a, contact_in_view_mid_page: mid, lcp_ms: Math.round(v.lcp || 0), cls: +(v.cls || 0).toFixed(3), console_errors: consoleErrors.slice(0, 5), failed_requests: [...new Set(failed)].slice(0, 6), shot };
}

// ---------- journeys ----------
async function formJourney(browser, device) {
  const ctx = await newContext(browser, device);
  const page = await ctx.newPage();
  const steps = [];
  let leadPosts = 0;
  page.on('request', (r) => { if (r.url().includes('/api/lead') && r.method() === 'POST') leadPosts++; });
  try {
    await page.goto(`${SITE}/contact`, { waitUntil: 'load' });
    const form = page.locator('form.lead-form').first();
    await form.scrollIntoViewIfNeeded();
    const err = form.locator('.form-error'), ok = form.locator('.form-success'), submit = form.locator('button[type=submit]');
    await submit.click();
    steps.push({ step: 'empty send shows an error', pass: await err.isVisible(), detail: (await err.textContent())?.trim() });
    await form.locator('[name=name]').fill('בדיקה');
    await form.locator('[name=organization]').fill('בדיקת חוויית משתמש');
    await form.locator('[name=contact]').fill('abc');
    await form.locator('[name=message]').fill('בדיקה אוטומטית של הטופס, לא פנייה אמיתית');
    await submit.click();
    steps.push({ step: 'bad contact ("abc") is refused', pass: (await err.isVisible()) && leadPosts === 0, detail: (await err.textContent())?.trim() });
    await form.locator('[name=contact]').fill('050-0000000');
    await submit.click();
    await ok.waitFor({ state: 'visible', timeout: 6000 }).catch(() => {});
    steps.push({ step: 'valid send reaches the thank-you message (stubbed, no real lead)', pass: await ok.isVisible(), detail: (await ok.textContent())?.trim() });
    const box = await submit.boundingBox();
    steps.push({ step: 'send button is a comfortable tap target', pass: !!box && box.height >= 40, detail: box ? `${Math.round(box.width)}x${Math.round(box.height)}` : 'not found' });
  } catch (e) { steps.push({ step: 'form journey ran', pass: false, detail: e.message.slice(0, 160) }); }
  await ctx.close();
  return { journey: 'lead form on /contact', device, steps };
}

async function menuJourney(browser) {
  const ctx = await newContext(browser, 'phone');
  const page = await ctx.newPage();
  const steps = [];
  try {
    await page.goto(`${SITE}/`, { waitUntil: 'load' });
    const toggle = page.locator('summary[aria-label="תפריט"]').first();
    steps.push({ step: 'menu button is visible on the phone', pass: await toggle.isVisible() });
    await toggle.click();
    const contact = page.locator('nav[aria-label="ניווט נייד"] a[href*="/contact"]').first();
    steps.push({ step: 'menu has a contact link', pass: await contact.isVisible().catch(() => false) });
    const box = await toggle.boundingBox();
    steps.push({ step: 'menu button is at least 40px', pass: !!box && box.height >= 40 && box.width >= 40, detail: box ? `${Math.round(box.width)}x${Math.round(box.height)}` : '' });
  } catch (e) { steps.push({ step: 'menu journey ran', pass: false, detail: e.message.slice(0, 160) }); }
  await ctx.close();
  return { journey: 'phone menu', device: 'phone', steps };
}

function whatsappCheck(results) {
  const links = [...new Set(results.flatMap((r) => (r.wa_links ?? []).map((h) => `${r.path} ${h}`)))];
  const bad = links.filter((l) => { const h = l.split(' ')[1]; const u = new URL(h); const num = (u.pathname.match(/\d{8,}/) || [])[0] || u.searchParams.get('phone'); return num !== WA || !(u.searchParams.get('text') || '').trim(); });
  return { journey: 'WhatsApp links', device: 'all', steps: [{ step: `all ${links.length} WhatsApp links use ${WA} with a prefilled message`, pass: bad.length === 0, detail: bad.slice(0, 5).join(' ; ') }] };
}

// ---------- issues ----------
function issues(results, journeys) {
  const out = [];
  const add = (severity, area, page, device, text) => out.push({ severity, area, page, device, text });
  for (const r of results) {
    if (r.status !== 200) add('high', 'broken', r.path, r.device, `status ${r.status}`);
    if (r.overflow_x) add('high', 'layout', r.path, r.device, `sideways scroll: ${r.overflow_culprits.join(', ')}`);
    if (r.device !== 'desktop' && r.contact_buttons === 0) add('high', 'conversion', r.path, r.device, 'no contact button anywhere on the page');
    if (!r.contact_in_first_screen && r.path !== '/contact') add('medium', 'conversion', r.path, r.device, `first contact button at ${r.first_contact ? (r.first_contact.y / (DEVICES[r.device].viewport.height)).toFixed(1) : 'n/a'} screens ("${r.first_contact?.text ?? ''}")`);
    if (r.contact_in_view_mid_page === false && r.page_screens > 4 && r.device === 'phone') add('low', 'conversion', r.path, r.device, `no contact button in view halfway down a ${r.page_screens}-screen page`);
    if (!r.h1_in_first_screen) add('medium', 'clarity', r.path, r.device, 'H1 is not in the first screen');
    if (r.lcp_ms > 2500) add(r.lcp_ms > 4000 ? 'high' : 'medium', 'speed', r.path, r.device, `LCP ${r.lcp_ms}ms (good is under 2500)`);
    if (r.cls > 0.1) add(r.cls > 0.25 ? 'high' : 'medium', 'speed', r.path, r.device, `CLS ${r.cls} (good is under 0.1)`);
    if (r.device === 'phone' && r.small_taps?.length) add('low', 'mobile', r.path, r.device, `small tap targets: ${r.small_taps.slice(0, 4).join('; ')}`);
    if (r.small_text_blocks > 0 && r.device === 'phone') add('low', 'mobile', r.path, r.device, `${r.small_text_blocks} text blocks under 14px`);
    if (r.images_broken?.length) add('high', 'broken', r.path, r.device, `broken images: ${r.images_broken.join(', ')}`);
    if (r.images_oversized?.length && r.device === 'phone') add('low', 'speed', r.path, r.device, `oversized images: ${r.images_oversized.join('; ')}`);
    if (r.console_errors?.length) add('medium', 'broken', r.path, r.device, `console errors: ${r.console_errors.join(' | ')}`);
    if (r.failed_requests?.length) add('medium', 'broken', r.path, r.device, `failed requests: ${r.failed_requests.join(', ')}`);
  }
  for (const j of journeys) for (const s of j.steps) if (!s.pass) add('high', 'journey', j.journey, j.device, `${s.step} failed${s.detail ? `: ${s.detail}` : ''}`);
  const order = { high: 0, medium: 1, low: 2 };
  return out.sort((a, b) => order[a.severity] - order[b.severity]);
}

// ---------- report ----------
function report(R) {
  const L = [`# UX agent walk-through, ${R.generated_at.slice(0, 10)}`, '', `${R.results.length} page views (${R.pages.length} pages x ${Object.keys(DEVICES).length} devices), ${R.issues.length} issues.`, ''];
  L.push('## Issues (computed; confirm on the screenshot before acting)', '');
  for (const i of R.issues) L.push(`- **[${i.severity}] ${i.area}** ${i.page} (${i.device}): ${i.text}`);
  L.push('', '## Journeys', '');
  for (const j of R.journeys) for (const s of j.steps) L.push(`- ${s.pass ? 'PASS' : 'FAIL'} ${j.journey} (${j.device}): ${s.step}${s.detail ? `. ${s.detail}` : ''}`);
  L.push('', '## Pages', '', 'Contact columns count in-content buttons only (not the sticky header WhatsApp button, which is on every page).', '', '| Page | Device | LCP ms | CLS | Screens | Contact in 1st screen | First contact | Mid-page contact | Shot |', '|---|---|---|---|---|---|---|---|---|');
  for (const r of R.results) L.push(`| ${r.path} | ${r.device} | ${r.lcp_ms} | ${r.cls} | ${r.page_screens} | ${r.contact_in_first_screen ? 'yes' : 'no'} | ${r.first_contact ? `${Math.round(r.first_contact.y)}px "${r.first_contact.text}"` : 'none'} | ${r.contact_in_view_mid_page ? 'yes' : 'no'} | ${r.shot} |`);
  L.push('', '## First screen text (phone)', '');
  for (const r of R.results.filter((x) => x.device === 'phone')) L.push(`- **${r.path}**: ${r.first_screen_text}`);
  return L.join('\n');
}

// ---------- main ----------
const pages = await pickPages();
const browser = await chromium.launch();
const results = [];
for (const path of pages) for (const device of Object.keys(DEVICES)) {
  try { results.push(await auditPage(browser, device, path)); } catch (e) { results.push({ path, device, status: `error: ${e.message.slice(0, 120)}` }); }
}
const journeys = [await formJourney(browser, 'phone'), await formJourney(browser, 'desktop'), await menuJourney(browser), whatsappCheck(results)];
await browser.close();
const R = { generated_at: new Date().toISOString(), site: SITE, pages, results, journeys };
R.issues = issues(results, journeys);
writeFileSync(join(OUT, 'ux.json'), JSON.stringify(R, null, 1));
writeFileSync(join(OUT, 'ux-report.md'), report(R));
console.log(`ux-agent: ${pages.length} pages x ${Object.keys(DEVICES).length} devices, ${R.issues.length} issues (${R.issues.filter((i) => i.severity === 'high').length} high); report at ${join(OUT, 'ux-report.md')}`);
