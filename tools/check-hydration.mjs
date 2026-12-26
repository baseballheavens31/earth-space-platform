// Compares each page type rendered by hydration with a full client render (frozen clock). Needs the mock build
// on :4173 (scratch build-mock) and a hydrateRoot build of main.tsx honouring window.__forceClientRender.
// Compare hydrated vs client-rendered final DOM for many prerendered pages, with a frozen clock.
import puppeteer from 'puppeteer-core';
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const dist = new URL('../web/dist', import.meta.url).pathname;
const all = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f.endsWith('.html') && !['app-shell.html', '404.html'].includes(f)) all.push('/' + relative(dist, p).replace(/\.html$/, '').replace(/^index$/, '')); } })(dist);
// One page per route family (first path segment plus language), so every page type is covered quickly.
const seen = new Set();
const pick = all.filter((p) => { const k = p.split('/').slice(0, /^\/(es|pt|de|fr)(\/|$)/.test(p) ? 3 : 2).join('/') + (/\d{4}-\d{2}/.test(p) ? '#d' : ''); if (seen.has(k)) return false; seen.add(k); return true; });
console.log('pages to compare:', pick.length);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const FIX = Date.parse('2026-12-26T18:00:00Z');
async function snap(url, client = false) {
  const p = await b.newPage();
  await p.setViewport({ width: 1280, height: 900 });
  await p.evaluateOnNewDocument((t, c) => {
    const R = Date; const off = t - R.now();
    // eslint-disable-next-line no-global-assign
    Date = class extends R { constructor(...a) { super(...(a.length ? a : [R.now() + off])); } static now() { return R.now() + off; } };
    localStorage.clear();
    if (c) window.__forceClientRender = true;
  }, FIX, client);
  await p.goto(url, { waitUntil: 'networkidle0', timeout: 60000 }).catch(() => {});
  await new Promise((r) => setTimeout(r, 800));
  const out = await p.evaluate(() => {
    // Visible structure only: elements, attributes (styles normalised, React ids masked) and merged text.
    const ser = (n) => {
      let o = '';
      for (const c of n.childNodes) {
        if (c.nodeType === 3) o += c.nodeValue;
        else if (c.nodeType === 1) {
          const attrs = [...c.attributes]
            .filter((a) => a.name !== 'data-discover' && a.name !== 'selected')
            .map((a) => [a.name, a.name === 'style' ? c.style.cssText : a.value.replace(/:[Rr][A-Za-z0-9]*:/g, ':id:')])
            .sort()
            .map(([k, v]) => `${k}="${v}"`)
            .join(' ');
          o += `<${c.tagName.toLowerCase()} ${attrs}${c.tagName === 'SELECT' ? ` value="${c.value}"` : ''}${c.tagName === 'INPUT' ? ` value="${c.value}"` : ''}>${ser(c)}</>`;
        }
      }
      return o.replace(/\s+/g, ' ');
    };
    return { html: ser(document.getElementById('root')), mm: window.__hydrationMismatches ?? null };
  });
  await p.close();
  return out;
}
let same = 0; const diff = [];
for (const path of (process.argv[2] ? process.argv[2].split(',') : pick)) { try {
  const a = await snap(`http://localhost:4173${path}`);
  const c = await snap(`http://localhost:4173${path}`, true);
  if (a.html === c.html) { same++; console.log('same', path, a.mm); }
  else {
    let i = 0; while (i < a.html.length && a.html[i] === c.html[i]) i++;
    { let i = 0; while (i < a.html.length && a.html[i] === c.html[i]) i++; console.log('DIFF', path, a.mm, '\n  HYD:', a.html.slice(Math.max(0, i - 100), i + 100), '\n  CLI:', c.html.slice(Math.max(0, i - 100), i + 100)); }
  }
  } catch (e) { console.log('ERR', path, e.message); }
}
console.log(`${same} of ${pick.length} pages identical after hydration`);

await b.close();
