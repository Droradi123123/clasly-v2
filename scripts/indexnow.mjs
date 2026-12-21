#!/usr/bin/env node
/**
 * IndexNow (Bing, Yandex, Seznam, Naver; Bing feeds ChatGPT search and Copilot).
 * Sends only the pages whose text changed, so the engines keep trusting our pings.
 *
 * Every build writes dist/client/indexnow-manifest.json (scripts/postbuild.mjs): a fingerprint
 * of each indexable page's text. The workflow saves the live manifest before the deploy,
 * builds the new one, waits until the live site serves it, then submits the difference.
 *
 *   node scripts/indexnow.mjs diff old.json new.json changed.txt   # pages new or changed
 *   node scripts/indexnow.mjs wait new.json                        # wait for the deploy (max 15 min)
 *   node scripts/indexnow.mjs submit changed.txt                   # ping IndexNow
 *   node scripts/indexnow.mjs all                                  # every URL in the live sitemaps
 *
 * The key file is public/4ef9fbb594cfbcbfcdebc3a32bd23749.txt and is served at the site root.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const KEY = '4ef9fbb594cfbcbfcdebc3a32bd23749';
const SITE = 'https://realai.co.il';
const [cmd, ...args] = process.argv.slice(2);
const load = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8') || '{}') : {});

async function submit(urls) {
  if (!urls.length) return console.log('IndexNow: nothing changed, nothing sent');
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls }),
  });
  console.log(`IndexNow: submitted ${urls.length} URL(s), status ${res.status}`);
  for (const u of urls.slice(0, 50)) console.log('  ' + u);
}

if (cmd === 'diff') {
  const [oldF, newF, out] = args;
  const before = load(oldF);
  const after = load(newF);
  const first = !Object.keys(before).length;
  const changed = Object.keys(after).filter((u) => first || before[u] !== after[u]);
  writeFileSync(out, changed.join('\n'));
  console.log(`${first ? 'No live manifest yet: all pages' : 'Changed or new'}: ${changed.length} of ${Object.keys(after).length}`);
} else if (cmd === 'wait') {
  const want = JSON.stringify(load(args[0]));
  for (let i = 0; i < 30; i++) {
    const res = await fetch(`${SITE}/indexnow-manifest.json`, { cache: 'no-store' }).catch(() => null);
    if (res?.ok && JSON.stringify(await res.json().catch(() => ({}))) === want) {
      console.log('Live site serves the new build');
      process.exit(0);
    }
    await new Promise((r) => setTimeout(r, 30_000));
  }
  console.log('Deploy not seen after 15 minutes; submitting anyway');
} else if (cmd === 'submit') {
  const urls = existsSync(args[0]) ? readFileSync(args[0], 'utf8').split('\n').filter(Boolean) : [];
  await submit(urls);
} else if (cmd === 'all') {
  const urls = [];
  for (const p of ['/sitemaps/pages.xml', '/sitemaps/topics.xml', '/sitemaps/blog.xml']) {
    const res = await fetch(SITE + p);
    if (!res.ok) { console.error('sitemap fetch failed', p, res.status); process.exit(0); }
    for (const m of (await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)) urls.push(m[1]);
  }
  await submit(urls);
} else {
  console.log('usage: indexnow.mjs diff|wait|submit|all (see header)');
}
