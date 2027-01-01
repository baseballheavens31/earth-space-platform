// Accessibility scan: axe-core (WCAG 2.x A/AA + best-practice) over every route at desktop and mobile widths.
// Setup (outside the workspace): mkdir /tmp/axe && cd /tmp/axe && npm i puppeteer-core axe-core, copy this file there, run `node run.mjs`.
// Needs `vite preview` of a build serving on :4173. Automated checks find only a subset of issues; they do not replace manual and screen-reader testing.
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'node:fs';
const axeSrc = readFileSync('./node_modules/axe-core/axe.min.js', 'utf8');
const B = 'http://localhost:4173';
const pages = [
  '/',
  '/earthquakes?period=week',
  '/earthquakes/test0001',
  '/learn/magnitude?a=7&b=5',
  '/coverage',
  '/methodology',
  '/aurora-forecast',
  '/sky-tonight?place=sydney',
  '/asteroids',
  '/exoplanets',
  '/iss-tracker?place=london',
  '/events',
  '/climate', '/volcanoes', '/meteor-showers', '/eclipses', '/planets', '/rocket-launch-schedule', '/earth-from-space', '/magnetic-declination', '/golden-hour', '/wildlife', '/tornado-warnings', '/hurricane-tracker', '/drought', '/tsunamis', '/light-pollution?place=new-york', '/floods', '/air-quality?place=new-york', '/oceans?place=new-york',
  '/place?place=tromso', '/place?place=new-york',
  '/how-long-to-get-to-mars', '/escape-velocity-calculator', '/escape-velocity-calculator?b=custom&m=7.35e22&mu=kg&r=1737&h=100',
  '/seasons?place=london', '/full-moons', '/weather?place=new-york', '/uv-index?place=new-york', '/stargazing-forecast?place=new-york', '/sky-chart?place=london', '/hurricane-history?place=new-york', '/spacecraft', '/constellations', '/constellations/orion', '/brightest-stars', '/nearest-stars', '/night-sky-on-my-birthday?place=new-york&d=1969-07-20', '/past-eclipses?place=new-york', '/moon-landing-sites', '/day-night-map?place=new-york', '/fishing-times?place=new-york', '/earth-layers', '/volcano-vei', '/cloud-types', '/water-cycle', '/carbon-cycle', '/leap-seconds', '/planet-conjunctions', '/planetary-alignment?place=new-york', '/planetary-k-index?place=tromso', '/planetary-nebula?place=new-york', '/planetary-science?place=london', '/planetary-mnemonic', '/retrograde', '/milky-way-calendar?place=new-york', '/moon-distance', '/sunrise-on-other-planets', '/telescope-calculator', '/asteroid-impact-calculator', '/earthquake-risk?place=new-york', '/disaster-declarations?place=new-york', '/barometric-pressure?place=new-york', '/dew-point?place=new-york', '/wind-forecast?place=new-york', '/fog-visibility?place=new-york', '/rocks-under-me?place=new-york', '/fossils-near-me?place=new-york', '/where-does-my-rain-go?place=new-york', '/weather-records-today?place=new-york', '/climate-normals?place=new-york', '/this-year-vs-normal?place=new-york', '/moon-phase-on-my-birthday?d=1969-07-20', '/deep-sky-tonight?place=new-york', '/bright-satellites?place=new-york', '/astrophotography-calculator', '/magnetic-declination?place=new-york', '/shadow-length?place=new-york', '/sun-path?place=new-york', '/planetary-positions', '/planet-weight-age?w=150&b=2000-01-01', '/light-travel-time', '/cosmic-timeline', '/sun-today', '/solar-cycle', '/rainfall-totals?place=new-york', '/snowfall-totals?place=new-york', '/heat-risk?place=new-york', '/drought-outlook?place=new-york', '/astronomy-calendar?place=new-york', '/seismograph?place=new-york', '/did-you-feel-it?place=new-york', '/earthquake-size-comparer', '/ocean-buoys?place=new-york', '/great-lakes-water-levels', '/coral-bleaching', '/radar?place=new-york', '/people-in-space', '/elevation?place=new-york', '/sea-level-rise-map?place=new-york', '/frost-dates?place=new-york', '/hardiness-zone?place=new-york', '/wildfires?place=new-york', '/avalanche?place=london', '/river-levels?place=new-york', '/sea-level?place=new-york', '/tectonic-plates?place=london', '/ozone-layer', '/moon-calendar?place=london', '/sunrise-sunset?place=london', '/night-sky?place=new-york', '/earthquake-history?place=new-york', '/learn', '/learn?quiz=earthquakes', '/widgets', '/embed/aurora', '/embed/moon', '/embed/earthquakes', '/es', '/es/terremotos', '/es/luna', '/es/eclipses', '/es/huracanes', '/tide-times?place=new-york', '/comets?place=london', '/ring-of-fire', '/alerts', '/cities', '/cities/london', '/cities/oslo', '/golden-hour?place=london', '/el-nino', '/starlink?place=london', '/drought', '/oceans?place=new-york', '/eclipses/2027-08-02?place=london', '/eclipses/2028-12-31', '/eclipses/2030-01-01',
  '/seasons?place=london', '/full-moons', '/weather?place=new-york', '/uv-index?place=new-york', '/stargazing-forecast?place=new-york', '/sky-chart?place=london', '/hurricane-history?place=new-york', '/spacecraft', '/constellations', '/constellations/orion', '/brightest-stars', '/nearest-stars', '/night-sky-on-my-birthday?place=new-york&d=1969-07-20', '/past-eclipses?place=new-york', '/moon-landing-sites', '/day-night-map?place=new-york', '/fishing-times?place=new-york', '/earth-layers', '/volcano-vei', '/cloud-types', '/water-cycle', '/carbon-cycle', '/leap-seconds', '/planet-conjunctions', '/planetary-alignment?place=new-york', '/planetary-k-index?place=tromso', '/planetary-nebula?place=new-york', '/planetary-science?place=london', '/planetary-mnemonic', '/retrograde', '/milky-way-calendar?place=new-york', '/moon-distance', '/sunrise-on-other-planets', '/telescope-calculator', '/asteroid-impact-calculator', '/earthquake-risk?place=new-york', '/disaster-declarations?place=new-york', '/barometric-pressure?place=new-york', '/dew-point?place=new-york', '/wind-forecast?place=new-york', '/fog-visibility?place=new-york', '/rocks-under-me?place=new-york', '/fossils-near-me?place=new-york', '/where-does-my-rain-go?place=new-york', '/weather-records-today?place=new-york', '/climate-normals?place=new-york', '/this-year-vs-normal?place=new-york', '/moon-phase-on-my-birthday?d=1969-07-20', '/deep-sky-tonight?place=new-york', '/bright-satellites?place=new-york', '/astrophotography-calculator', '/magnetic-declination?place=new-york', '/shadow-length?place=new-york', '/sun-path?place=new-york', '/planetary-positions', '/planet-weight-age?w=150&b=2000-01-01', '/light-travel-time', '/cosmic-timeline', '/sun-today', '/solar-cycle', '/rainfall-totals?place=new-york', '/snowfall-totals?place=new-york', '/heat-risk?place=new-york', '/drought-outlook?place=new-york', '/my-places', '/seismograph?place=new-york', '/did-you-feel-it?place=new-york', '/earthquake-size-comparer', '/ocean-buoys?place=new-york', '/great-lakes-water-levels', '/coral-bleaching', '/radar?place=new-york', '/people-in-space', '/elevation?place=new-york', '/sea-level-rise-map?place=new-york', '/frost-dates?place=new-york', '/hardiness-zone?place=new-york', '/wildfires?place=new-york', '/avalanche?place=london', '/river-levels?place=new-york', '/sea-level?place=new-york', '/tectonic-plates?place=london', '/ozone-layer', '/moon-calendar?place=london', '/sunrise-sunset?place=london', '/night-sky?place=new-york', '/earthquake-history?place=new-york', '/learn', '/learn?quiz=earthquakes', '/widgets', '/embed/aurora', '/embed/moon', '/embed/earthquakes', '/es', '/es/terremotos', '/es/luna', '/es/eclipses', '/es/huracanes', '/tide-times?place=new-york', '/comets?place=london', '/ring-of-fire', '/alerts', '/cities', '/cities/london', '/cities/oslo', '/golden-hour?place=london', '/el-nino', '/starlink?place=london', '/drought', '/oceans?place=new-york', '/eclipses/2027-08-02?place=london', '/eclipses/2028-12-31', '/eclipses/2030-01-01',
  '/seasons?place=london', '/full-moons', '/weather?place=new-york', '/uv-index?place=new-york', '/stargazing-forecast?place=new-york', '/sky-chart?place=london', '/hurricane-history?place=new-york', '/spacecraft', '/constellations', '/constellations/orion', '/brightest-stars', '/nearest-stars', '/night-sky-on-my-birthday?place=new-york&d=1969-07-20', '/past-eclipses?place=new-york', '/moon-landing-sites', '/day-night-map?place=new-york', '/fishing-times?place=new-york', '/earth-layers', '/volcano-vei', '/cloud-types', '/water-cycle', '/carbon-cycle', '/leap-seconds', '/planet-conjunctions', '/planetary-alignment?place=new-york', '/planetary-k-index?place=tromso', '/planetary-nebula?place=new-york', '/planetary-science?place=london', '/planetary-mnemonic', '/retrograde', '/milky-way-calendar?place=new-york', '/moon-distance', '/sunrise-on-other-planets', '/telescope-calculator', '/asteroid-impact-calculator', '/earthquake-risk?place=new-york', '/disaster-declarations?place=new-york', '/barometric-pressure?place=new-york', '/dew-point?place=new-york', '/wind-forecast?place=new-york', '/fog-visibility?place=new-york', '/rocks-under-me?place=new-york', '/fossils-near-me?place=new-york', '/where-does-my-rain-go?place=new-york', '/weather-records-today?place=new-york', '/climate-normals?place=new-york', '/this-year-vs-normal?place=new-york', '/moon-phase-on-my-birthday?d=1969-07-20', '/deep-sky-tonight?place=new-york', '/bright-satellites?place=new-york', '/astrophotography-calculator', '/magnetic-declination?place=new-york', '/shadow-length?place=new-york', '/sun-path?place=new-york', '/planetary-positions', '/planet-weight-age?w=150&b=2000-01-01', '/light-travel-time', '/cosmic-timeline', '/sun-today', '/solar-cycle', '/rainfall-totals?place=new-york', '/snowfall-totals?place=new-york', '/heat-risk?place=new-york', '/drought-outlook?place=new-york', '/seismograph?place=new-york', '/did-you-feel-it?place=new-york', '/earthquake-size-comparer', '/ocean-buoys?place=new-york', '/great-lakes-water-levels', '/coral-bleaching', '/radar?place=new-york', '/people-in-space', '/elevation?place=new-york', '/sea-level-rise-map?place=new-york', '/frost-dates?place=new-york', '/hardiness-zone?place=new-york', '/wildfires?place=new-york', '/avalanche?place=london', '/river-levels?place=new-york', '/sea-level?place=new-york', '/tectonic-plates?place=london', '/ozone-layer', '/moon-calendar?place=london', '/sunrise-sunset?place=london', '/night-sky?place=new-york', '/earthquake-history?place=new-york', '/learn', '/learn?quiz=earthquakes', '/for-teachers', '/widgets', '/embed/aurora', '/embed/moon', '/embed/earthquakes', '/es', '/es/terremotos', '/es/luna', '/es/eclipses', '/es/huracanes', '/tide-times?place=new-york', '/comets?place=london', '/ring-of-fire', '/alerts', '/cities', '/cities/london', '/cities/oslo', '/golden-hour?place=london', '/el-nino', '/starlink?place=london', '/drought', '/oceans?place=new-york', '/eclipses/2027-08-02?place=london', '/eclipses/2028-12-31', '/eclipses/2030-01-01',
  '/earth-sun-distance?d=2027-07-05', '/zodiac-constellation-dates?d=2000-12-05',
  '/wet-bulb-temperature?place=new-york', '/growing-degree-days?place=new-york',
  '/does-not-exist',
];
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
let total = 0;
for (const vp of [
  { width: 1280, height: 900 },
  { width: 390, height: 844 },
]) {
  for (const p of pages) {
    const page = await browser.newPage();
    await page.setViewport(vp);
    await page.goto(B + p, { waitUntil: 'networkidle2', timeout: 30000 }).catch(() => {});
    await new Promise((r) => setTimeout(r, 2500));
    await page.evaluate(axeSrc);
    const res = await page.evaluate(async () => {
      const r = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
      });
      return r.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
      }));
    });
    total += res.length;
    console.log(`${vp.width}px ${p}: ${res.length} violation type(s)`);
    for (const v of res) console.log(`   [${v.impact}] ${v.id}: ${v.help}\n      ${v.nodes.join(' | ')}`);
    await page.close();
  }
}
await browser.close();
console.log('TOTAL violation types:', total);
