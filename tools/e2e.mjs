/**
 * Click-through test in a real browser against a mock-pointed build (synthetic data only).
 *
 *   node tools/mock-providers/server.mjs 4010 &
 *   VITE_USGS_BASE=http://localhost:4010 VITE_SWPC_BASE=http://localhost:4010 VITE_SUPABASE_URL=http://localhost:4010 \
 *     VITE_BASEMAP_STYLE=http://localhost:4010/style.json npm run build -w @esi/web
 *   (cd web && npx vite preview --port 4173 &)
 *   node tools/e2e.mjs        # needs puppeteer-core and Chrome; see tools/a11y-scan.mjs for setup
 *
 * Fails on any failed step and on any console error or uncaught exception.
 */
import puppeteer from 'puppeteer-core';

const B = process.env.E2E_BASE ?? 'http://localhost:4173';
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });
const problems = [];
page.on('console', (m) => {
  if (m.type() === 'error' && !/favicon|ERR_NAME_NOT_RESOLVED|tiles\./.test(m.text())) problems.push(`console: ${m.text()}`);
});
page.on('pageerror', (e) => problems.push(`exception: ${e.message}`));

let passed = 0;
async function step(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`ok   ${name}`);
  } catch (e) {
    problems.push(`${name}: ${e.message}`);
    console.log(`FAIL ${name}: ${e.message}`);
  }
}
const text = (sel) => page.$eval(sel, (el) => el.textContent ?? '');
const expect = (cond, msg) => {
  if (!cond) throw new Error(msg);
};
const go = (path) => page.goto(B + path, { waitUntil: 'networkidle2', timeout: 30000 });

await step('home shows the headline and the live timeline', async () => {
  await go('/');
  expect((await text('h1')).includes('Earth is never still'), 'missing headline');
  await page.waitForSelector('.paper .burst', { timeout: 10000 });
});

await step('menu link opens the earthquake monitor', async () => {
  await page.click('nav[aria-label="Primary"] a[href="/earthquakes"]');
  await page.waitForSelector('#quake-list table tbody tr', { timeout: 10000 });
  expect(page.url().endsWith('/earthquakes'), `url was ${page.url()}`);
});

await step('changing the time window updates the URL and the list', async () => {
  await page.select('#period', 'week');
  await page.waitForFunction(() => location.search.includes('period=week'), { timeout: 5000 });
  await page.waitForSelector('#quake-list table tbody tr', { timeout: 10000 });
  expect((await text('#summary-heading')).includes('7 days'), 'summary did not change to 7 days');
});

await step('selecting an earthquake opens its page', async () => {
  const href = await page.$eval('#quake-list table tbody tr a[href^="/earthquakes/"]', (a) => a.getAttribute('href'));
  await page.click(`#quake-list a[href="${href}"]`);
  await page.waitForFunction((h) => location.pathname === h, { timeout: 5000 }, href);
  await page.waitForSelector('.mag-numeral', { timeout: 10000 });
  expect((await text('h1')).length > 3, 'event title missing');
});

await step('"/" focuses search; a magnitude query jumps to filtered results', async () => {
  await go('/coverage');
  await page.keyboard.press('/');
  const focused = await page.evaluate(() => document.activeElement?.hasAttribute('data-global-search'));
  expect(focused, 'search was not focused');
  await page.keyboard.type('magnitude 6');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => location.pathname === '/earthquakes', { timeout: 5000 });
});

await step('calculator: two magnitudes apart means 1,000 times the energy', async () => {
  await go('/learn/magnitude?a=8&b=6');
  const body = await text('#calculator');
  expect(/1,000 times more energy/i.test(body), 'expected "1,000 times more energy"');
});

await step('space weather shows a Kp headline and chart', async () => {
  await go('/space-weather');
  await page.waitForFunction(() => /Kp is/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 10000 });
});

await step('sky: choosing Tokyo updates the place and shows the Moon phase', async () => {
  await go('/sky');
  await page.waitForSelector('#moon-heading', { timeout: 10000 });
  await page.select('select', 'tokyo');
  await page.waitForFunction(() => location.search.includes('place=tokyo'), { timeout: 5000 });
  expect((await text('#place-heading')) === 'Tokyo', 'place heading did not change');
  expect(/% lit/.test(await text('#moon-heading')), 'moon heading missing');
});

await step('asteroids table lists approaches', async () => {
  await go('/asteroids');
  await page.waitForSelector('main table tbody tr', { timeout: 10000 });
});

await step('stations page lists both stations', async () => {
  await go('/satellites?place=london');
  await page.waitForFunction(() => document.querySelectorAll('main h2').length >= 3, { timeout: 15000 });
  const h = await page.$$eval('main h2', (els) => els.map((e) => e.textContent));
  expect(h.includes('International Space Station') && h.includes('Tiangong space station'), `headings: ${h.join(', ')}`);
});

await step('theme switch toggles and persists', async () => {
  const before = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.click('header button[aria-label^="Use "]');
  const after = await page.evaluate(() => document.documentElement.dataset.theme);
  expect(before !== after, 'theme did not change');
  await page.reload({ waitUntil: 'networkidle2' });
  expect((await page.evaluate(() => document.documentElement.dataset.theme)) === after, 'theme did not persist');
  await page.evaluate(() => localStorage.removeItem('esi.theme'));
});

await step('unknown address shows the not-found page', async () => {
  await go('/no-such-page');
  expect((await text('h1')).includes('Nothing recorded'), 'not-found heading missing');
});

await browser.close();
console.log(`\n${passed} steps passed, ${problems.length} problem(s)`);
for (const p of problems) console.log(' - ' + p);
process.exit(problems.length ? 1 : 0);
