import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
const axeSrc = readFileSync('./node_modules/axe-core/axe.min.js', 'utf8');
const B = 'http://localhost:4173';
const out = '/home/claude/earth-space-platform/tools/.screens';
const pages = [
  ['home', '/'],
  ['monitor', '/earthquakes?period=week'],
  ['event', '/earthquakes/test0001'],
  ['sw', '/aurora-forecast'],
  ['sky-tonight', '/sky-tonight?place=new-york'],
  ['learn', '/learn/magnitude'],
  ['coverage', '/coverage'],
  ['method', '/methodology'],
  ['ast', '/asteroids'],
  ['sat', '/iss-tracker?place=london'],
  ['events', '/events'],
  ['climate', '/climate'], ['volcanoes', '/volcanoes'], ['meteors', '/meteor-showers'], ['eclipses', '/eclipses'], ['planets', '/planets'], ['rocket-launch-schedule', '/rocket-launch-schedule'], ['efs', '/earth-from-space'], ['magfield', '/magnetic-declination'], ['golden-hour', '/golden-hour'], ['wildlife', '/wildlife'], ['storms', '/tornado-warnings'], ['hurricane-tracker', '/hurricane-tracker'], ['drought', '/drought'], ['tsunamis', '/tsunamis'], ['floods', '/floods'], ['air', '/air-quality?place=new-york'], ['oceans', '/oceans?place=new-york'],
  ['place', '/place?place=tromso'], ['place-ny', '/place?place=new-york'],
];
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
let total = 0;
for (const [name, p] of pages) {
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
  await page.setViewport({ width: 1280, height: 1000 });
  await page.goto(B + p, { waitUntil: 'networkidle2', timeout: 30000 }).catch(() => {});
  await new Promise((r) => setTimeout(r, 2500));
  const theme = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.screenshot({ path: `${out}/light-${name}.png`, fullPage: name === 'home' || name === 'event' });
  await page.evaluate(axeSrc);
  const res = await page.evaluate(async () =>
    (
      await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] } })
    ).violations.map(
      (v) =>
        `${v.impact} ${v.id}: ${v.nodes
          .slice(0, 3)
          .map((n) => n.target.join(' '))
          .join(' | ')}`,
    ),
  );
  total += res.length;
  console.log(`${name} theme=${theme} violations=${res.length}`);
  res.forEach((r) => console.log('   ' + r));
  await page.close();
}
// toggle: click header button on a dark-preferring device and confirm persistence across reload
const page = await browser.newPage();
await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
await page.goto(B + '/coverage', { waitUntil: 'networkidle2' });
const before = await page.evaluate(() => document.documentElement.dataset.theme);
await page.click('button[aria-label="Use light theme"]');
const after = await page.evaluate(() => document.documentElement.dataset.theme);
await page.reload({ waitUntil: 'networkidle2' });
const reloaded = await page.evaluate(() => document.documentElement.dataset.theme);
await page.click('input[name="theme"][value="system"]');
const system = await page.evaluate(() => document.documentElement.dataset.theme);
console.log(`toggle: ${before} -> ${after}; after reload ${reloaded}; back to device setting ${system}`);
await browser.close();
console.log('TOTAL', total);
