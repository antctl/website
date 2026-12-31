// node tools/check.mjs [address] : checks the live site (or a preview): the page at three sizes, what search engines
// and AI tools read, the headers and the redirects. Needs playwright-core in the folder you run it from; CHROME names
// the browser. Ends with 1 when something is wrong.
import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire(path.join(process.cwd(), 'x.js'))('playwright-core');
const url = new URL(process.argv[2] ?? 'https://antctl.com/').href, home = 'https://antctl.com/', live = url === home;
let bad = 0; const say = (ok, what, more = '') => { if (!ok) bad++; console.log(ok ? 'ok   ' : 'WRONG', what, more); };
const get = (u, o = {}) => fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(15000), ...o });
/** Links that leave the site but don't open in a new tab. */
const stay = (html) => [...html.matchAll(/<a [^>]*href="(https?:\/\/(?!antctl\.com)[^"]+)"[^>]*>/g)].filter((m) => !/target="_blank"/.test(m[0]) || !html.includes('id="newtab"')).map((m) => m[1]);
const clean = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

async function words() {
  const r = await get(url), html = await r.text(), one = (re) => re.exec(html)?.[1] ?? '';
  say(r.status === 200, 'page answers', r.status);
  for (const h of ['content-security-policy', 'x-content-type-options', 'x-frame-options', 'referrer-policy']) say(r.headers.has(h), 'header ' + h);
  say(live ? !r.headers.has('x-robots-tag') : /noindex/.test(r.headers.get('x-robots-tag')), live ? 'may be listed in search' : 'preview is kept out of search');
  const title = one(/<title>(.*?)<\/title>/), about = one(/<meta name="description" content="(.*?)"/);
  say(title.length > 20 && title.length <= 65, 'title', `${title.length} signs: ${title}`);
  say(about.length > 70 && about.length <= 165, 'description', `${about.length} signs`);
  say(one(/rel="canonical" href="(.*?)"/) === home, 'canonical address');
  say((html.match(/<h1/g) ?? []).length === 1, 'one h1');
  say(!stay(html).length, 'outside links open in a new tab', stay(html).join(' '));
  const shown = clean(html.replace(/<script[\s\S]*?<\/script>/g, ''));
  const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => { const d = JSON.parse(m[1]); return d['@graph'] ?? [d]; });
  say(data.length > 0, 'structured data', data.map((d) => d['@type']).join(', '));
  for (const q of data.filter((d) => d['@type'] === 'FAQPage').flatMap((d) => d.mainEntity)) say(shown.includes(q.name + clean(q.acceptedAnswer.text)), 'its own answer is on the page word for word:', q.name);
  for (const f of ['robots.txt', 'sitemap.xml', 'llms.txt', 'favicon.ico', 'assets/card.png']) { const x = await get(url + f); say(x.status === 200, f, x.status); }
  say((await get(url + 'no-such-page')).status === 404, 'unknown address gives 404');
  for (const a of ['Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot']) { const x = await get(url, { headers: { 'user-agent': `Mozilla/5.0 (compatible; ${a}/1.0)` } }); if (x.status !== 200) say(false, a + ' is let in', x.status); }
  for (const l of new Set([...html.matchAll(/href="(https:\/\/github[^"]+)"/g)].map((m) => m[1]))) { const x = await fetch(l, { signal: AbortSignal.timeout(15000) }).catch(() => ({})); if (x.status !== 200) say(false, 'link', `${x.status} ${l}`); }
  if (live) {
    const w = await get('https://www.antctl.com/robots.txt'); say(w.status === 301 && w.headers.get('location') === home + 'robots.txt', 'www goes to antctl.com');
    const p = await get('http://antctl.com/'); say(p.status === 301 || p.status === 308, 'http goes to https', p.status + ' (Cloudflare: "Always Use HTTPS")');
  }
}
/** The docs: every page in the sitemap opens, has words of its own, and its links and headings lead somewhere. */
async function docs() {
  const map = [...(await (await get(url + 'sitemap.xml')).text()).matchAll(/<loc>https:\/\/antctl\.com\/((?:docs|works-with)\/.*?)<\/loc>/g)].map((m) => m[1]), titles = new Set(), text = new Map();
  const load = async (at) => { if (!text.has(at)) text.set(at, get(new URL(at, url).href).then(async (r) => [r.status, await r.text()])); return text.get(at); };
  say(map.length >= 5, 'docs in the sitemap', map.length);
  for (const at of map) {
    const wrong = [], [status, html] = await load('/' + at), one = (re) => re.exec(html)?.[1] ?? '';
    const title = one(/<title>(.*?)<\/title>/), about = one(/<meta name="description" content="(.*?)"/);
    if (status !== 200) wrong.push(status); if (titles.has(title) || !title || title.length > 65) wrong.push('title: ' + title); titles.add(title);
    if (about.length < 60 || about.length > 165) wrong.push('description ' + about.length); if (one(/rel="canonical" href="(.*?)"/) !== home + at) wrong.push('canonical');
    if ((html.match(/<h1/g) ?? []).length !== 1) wrong.push('h1'); try { JSON.parse(one(/ld\+json">([\s\S]*?)<\/script>/)); } catch { wrong.push('structured data'); }
    for (const l of stay(html)) wrong.push('same tab: ' + l);
    const ids = new Set([...html.matchAll(/ id="(.*?)"/g)].map((m) => m[1]));
    for (const [, h] of html.matchAll(/ href="([^"]+)"/g)) {
      if (h.startsWith('#')) { if (!ids.has(h.slice(1))) wrong.push(h); } else if (h.startsWith('/')) { const [p, id] = h.split('#'), [s, t] = await load(p); if (s !== 200 || (id && !t.includes(` id="${id}"`))) wrong.push(h); }
      else if (h.startsWith('https://github.com')) { const x = await fetch(h, { signal: AbortSignal.timeout(15000) }).catch(() => ({})); if (x.status !== 200) wrong.push(h); }
    }
    say(!wrong.length, at, wrong.join(', ') || title);
  }
}
async function screens() {
  const b = await chromium.launch({ executablePath: process.env.CHROME });
  await Promise.all([[1440, 900, 'no-preference'], [768, 1024, 'no-preference'], [390, 844, 'reduce']].map(async ([w, h, reducedMotion]) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion }), wrong = [], hosts = new Set();
    p.on('pageerror', (e) => wrong.push(e.message)); p.on('console', (m) => m.type() === 'error' && wrong.push(m.text().slice(0, 160))); p.on('response', (r) => hosts.add(new URL(r.url()).host));
    const at = (q) => p.evaluate((q) => [...document.querySelectorAll(q)].map((x) => { const r = x.getBoundingClientRect(); return r.x + ',' + r.y; }), q);
    const moves = async (q) => { const a = await at(q); await p.waitForTimeout(1200); const c = await at(q); return a.length > 0 && a.every((v, i) => v !== c[i]); };
    const line = (id) => p.evaluate((id) => parseFloat(document.querySelector(id + ' .line span').style.width), id);
    await p.goto(url); await p.waitForTimeout(1500); const a = await line('#flow'); await p.waitForTimeout(900);
    const flow = await line('#flow') > a; await p.locator('#tunnels').scrollIntoViewIfNeeded(); const under = await moves('#tunnels svg > g:has(animateMotion)'), plays = await p.locator('#tunnels .now, #tunnels .done').count() > 0;
    await p.locator('.trail').scrollIntoViewIfNeeded(); const over = await moves('.trail svg'); let rest = true; for (const id of ['#check', '#takeover', '#skill', '#can-use', '#setup']) { await p.locator(id + ' .windows').scrollIntoViewIfNeeded(); await p.waitForTimeout(1200); rest &&= (await line(id)) > 0; }
    const side = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    say(flow && rest && under && over && plays && side <= 0 && !wrong.length && hosts.size === 1, `${w} wide`, `recordings ${flow && rest}, ants ${under && over}, the run plays ${plays}, sideways ${side}, hosts ${[...hosts]}, errors ${wrong.join('; ') || 'none'}`);
  }));
  const all = [...(await (await get(url + 'sitemap.xml')).text()).matchAll(/antctl\.com\/((?:docs|works-with)\/.*?)<\/loc>/g)].map((m) => m[1]);
  const todo = [1440, 390].flatMap((w) => all.map((at) => [w, at]));
  await Promise.all([1, 2, 3, 4].map(async () => { for (let next; (next = todo.shift()); ) {
    const [w, at] = next;
    const p = await b.newPage({ viewport: { width: w, height: 900 } }), wrong = []; p.on('console', (m) => m.type() === 'error' && wrong.push(m.text().slice(0, 120)));
    await p.goto(url + at); const side = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (side > 0) wrong.push('sideways ' + side); if (wrong.length) say(false, `${at} at ${w}`, wrong.join('; ')); await p.close();
  } })); void b.close();
}
await Promise.all([words(), docs(), screens()]); console.log(bad ? `${bad} wrong` : 'all fine'); process.exit(bad ? 1 : 0);
