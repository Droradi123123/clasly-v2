#!/usr/bin/env node
/**
 * Runs after `astro build` on the built HTML in dist/client.
 *
 * 1. Writes dist/client/indexnow-manifest.json: a fingerprint of each indexable page's text
 *    (title, description, visible body; no scripts, styles or build hashes). The IndexNow
 *    workflow compares the live manifest with the new one and submits only pages that changed,
 *    so the engines keep trusting the signal.
 * 2. Checks the built pages (the gate that source checks can't see): one H1, a canonical,
 *    a title and description, no "undefined"/"NaN" leaking into text, and every internal
 *    link resolves to a built page or file. With --strict (CI) a problem fails the run;
 *    without it (Workers Builds) problems are printed and the deploy goes ahead.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = join(process.cwd(), 'dist', 'client');
const BASE = 'https://realai.co.il';
const strict = process.argv.includes('--strict');

const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function visibleText(html) {
  const body = html.match(/<body\b[\s\S]*?<\/body>/i)?.[0] ?? html;
  return decode(body
    .replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<svg\b[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ').trim();
}

/** Redirect sources from public/_redirects count as valid internal targets. */
const redirects = new Set();
const redirectsFile = join(DIST, '_redirects');
if (existsSync(redirectsFile)) {
  for (const line of readFileSync(redirectsFile, 'utf8').split('\n')) {
    const src = line.trim().split(/\s+/)[0];
    if (src && src.startsWith('/')) redirects.add(src.replace(/\/$/, '') || '/');
  }
}

/** Routes served by the worker, not by a file. */
const DYNAMIC = [/^\/api\//, /^\/admin(\/|$)/];

function resolves(path) {
  const p = decodeURIComponent(path.split(/[?#]/)[0]).replace(/\/$/, '') || '/';
  if (p === '/') return existsSync(join(DIST, 'index.html'));
  if (DYNAMIC.some((r) => r.test(p)) || redirects.has(p)) return true;
  if (redirects.has(p.replace(/\.html$/, ''))) return true;
  return [p, `${p}.html`, `${p}/index.html`].some((c) => existsSync(join(DIST, c)));
}

const manifest = {};
const problems = [];
const pages = walk(DIST).filter((f) => f.endsWith('.html'));

for (const file of pages) {
  const rel = '/' + relative(DIST, file);
  const html = readFileSync(file, 'utf8');
  const noindex = /name="robots" content="[^"]*noindex/i.test(html);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() ?? '';
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  const text = visibleText(html);

  if (!noindex) {
    const h1 = (html.match(/<h1\b/gi) || []).length;
    if (h1 !== 1) problems.push(`${rel}: ${h1} H1 tags (expected 1)`);
    if (!canonical) problems.push(`${rel}: no canonical`);
    if (!title) problems.push(`${rel}: no title`);
    if (!desc) problems.push(`${rel}: no meta description`);
    const leak = text.match(/(^|\s)(undefined|NaN|\[object Object\])(\s|$)/);
    if (leak) problems.push(`${rel}: "${leak[2]}" in page text`);
    if (canonical?.startsWith(BASE)) {
      const raw = [title, decode(desc), text].join('\n');
      manifest[canonical] = createHash('sha1').update(raw).digest('hex').slice(0, 16);
    }
  }

  for (const m of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/gi)) {
    let href = decode(m[1]);
    if (href.startsWith(BASE)) href = href.slice(BASE.length) || '/';
    if (!href.startsWith('/') || href.startsWith('//')) continue;
    if (!resolves(href)) problems.push(`${rel}: broken internal link ${href}`);
  }
}

writeFileSync(join(DIST, 'indexnow-manifest.json'), JSON.stringify(manifest, Object.keys(manifest).sort()));
console.log(`[postbuild] indexnow manifest: ${Object.keys(manifest).length} pages`);

const unique = [...new Set(problems)];
if (unique.length) {
  console.log(`[postbuild] ${unique.length} problem(s) in built pages:`);
  for (const p of unique.slice(0, 60)) console.log('  - ' + p);
  if (strict) process.exit(1);
} else {
  console.log(`[postbuild] ${pages.length} built pages checked: OK`);
}
