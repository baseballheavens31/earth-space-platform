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
// E2E_ONLY=<regex> runs only the steps whose names match, e.g. to rerun failures.
const ONLY = process.env.E2E_ONLY ? new RegExp(process.env.E2E_ONLY) : null;
async function step(name, fn) {
  if (ONLY && !ONLY.test(name)) return;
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
  expect((await text('h1')).includes('The planet, right now'), 'missing headline');
  await page.waitForSelector('#live-pulse');
  expect(/Live: \d+ earthquakes? of magnitude 4\.5 or above in the past 24 hours, the largest M\d\.\d/.test(await text('#live-pulse')), 'live line: ' + (await text('#live-pulse')));
  expect((await page.$$('nav[aria-label="Popular right now"] a')).length === 5, 'top tasks');
  await page.waitForSelector('svg[aria-label^="Globe showing"]', { timeout: 15000 });
  expect(/Globe showing \d+ earthquakes? of magnitude 4\.5/.test(await page.$eval('svg[aria-label^="Globe showing"]', (e) => e.getAttribute('aria-label'))), 'live globe label');
  await page.waitForFunction(() => /tropical storms? active; aurora zone for Kp \d[-o+]/.test(document.querySelector('svg[aria-label^="Globe showing"]')?.getAttribute('aria-label') ?? ''), { timeout: 15000 });
  await page.$$eval('button[aria-pressed]', (bs) => bs.find((b) => b.textContent?.includes('Aurora zone'))?.click());
  expect((await page.$$eval('button[aria-pressed="false"]', (bs) => bs.map((b) => b.textContent))).some((t) => t?.includes('Aurora zone')), 'aurora layer toggles off');
  await page.$$eval('button', (bs) => bs.find((b) => b.textContent?.trim() === 'Photo from space')?.click());
  await page.waitForFunction(() => !document.querySelector('svg[aria-label^="Globe showing"]'));
  await page.waitForSelector('.paper .burst', { timeout: 10000 });
  await page.waitForFunction(() => /Next meteor shower/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 10000 });
  // Live NASA Earth photo, facing the viewer's side of the planet, with a caption and a real description.
  await page.waitForSelector('figure img[alt^="Photograph of the whole sunlit Earth"]', { timeout: 15000 });
  const cap = await text('figure figcaption');
  expect(/from 1\.5 million km away\. Photo: NASA EPIC/.test(cap), 'earth photo caption: ' + cap);
  // Every topic is in the Explore grid, built from the menus.
  const topics = await page.$$eval('#explore-heading ~ div a', (as) => as.map((a) => a.getAttribute('href')));
  expect(topics.length === 164 && topics.includes('/drought') && topics.includes('/asteroids'), 'explore grid: ' + topics.length);
  // Live satellite thumbnails for the image topics.
  expect((await page.$$('#explore-heading ~ div img')).length === 3, 'satellite thumbnails');
  // Use my location goes to Your place (geolocation granted for the test).
  const ctx = page.browserContext();
  await ctx.overridePermissions(B, ['geolocation']);
  await page.setGeolocation({ latitude: 40.7128, longitude: -74.006 });
  await page.$$eval('button', (bs) => bs.find((b) => b.textContent?.includes('Use my location'))?.click());
  await page.waitForFunction(() => location.pathname === '/place' && location.search.includes('lat=40.7128'), { timeout: 10000 });
  await go('/');
  await page.waitForSelector('.paper .burst', { timeout: 10000 });
});

await step('Earth menu link opens the earthquake monitor', async () => {
  const buttons = await page.$$('nav[aria-label="Primary"] button[aria-expanded]');
  for (const b of buttons) if ((await b.evaluate((e) => e.textContent?.trim())) === 'Earth') await b.click();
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
  expect(/^\/earthquakes\/(m\d+-\d-|earthquake-)[a-z0-9-]+-[A-Za-z0-9_]+$/.test(href), `address has magnitude and place: ${href}`);
  const id = href.split('-').pop();
  await go(`/earthquakes/${id}`);
  await page.waitForFunction((h) => location.pathname === h, { timeout: 10000 }, href);
  expect(true, 'old ID-only address moves to the new one');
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
  await go('/aurora-forecast');
  await page.waitForFunction(() => /Kp is/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 10000 });
  expect((await text('h1')) === 'Aurora forecast tonight', 'aurora heading first');
  const order = await page.evaluate(() => {
    const a = document.getElementById('aurora-heading');
    const k = document.getElementById('kp-heading');
    return !!a && !!k && !!(a.compareDocumentPosition(k) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(order, 'the aurora answer comes before the Kp charts');
});

await step('sky: choosing Tokyo updates the place and shows the Moon phase', async () => {
  await go('/sky-tonight');
  await page.waitForSelector('#moon-heading', { timeout: 10000 });
  await page.select('select', 'tokyo');
  await page.waitForFunction(() => location.search.includes('place=tokyo'), { timeout: 5000 });
  expect((await text('#place-heading')) === 'Tokyo', 'place heading did not change');
  expect(/% lit/.test(await text('#moon-heading')), 'moon heading missing');
  expect(
    /Meteor showers/.test(await text('main')) && /Eclipses/.test(await text('main')),
    'sky page lost its links to showers and eclipses',
  );
});

await step('meteor showers and eclipses pages: per-place sections and evergreen tables', async () => {
  await go('/meteor-showers?place=tokyo');
  await page.waitForFunction(() => /Next up: the/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 15000 });
  const met = await text('main');
  expect(/Geminids/.test(met) && /meteors an hour/.test(met) && /The yearly meteor shower calendar/.test(met), 'meteor page incomplete');
  await go('/eclipses?place=tokyo');
  await page.waitForFunction(() => /Solar eclipses you can see from Tokyo/.test(document.querySelector('main')?.textContent ?? ''), {
    timeout: 15000,
  });
  const ecl = await text('main');
  expect(
    /ISO 12312-2/.test(ecl) && /2 August 2027/.test(ecl) && /All eclipses in the next five years/.test(ecl),
    'eclipse page incomplete',
  );
});

await step('planets page: distances now and next best viewing dates', async () => {
  await go('/planets');
  await page.waitForFunction(() => /Next best view:/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 15000 });
  const t = await text('main');
  expect(/Jupiter/.test(t) && /million km/.test(t) && /Opposition: up all night/.test(t) && /Neptune/.test(t), 'planets page incomplete');
});

await step('earth from space: map loads imagery tiles and the day buttons switch day', async () => {
  await go('/earth-from-space?place=tokyo');
  await page.waitForSelector('[aria-label^="Satellite image around Tokyo"] canvas', { timeout: 15000 });
  const before = await text('#view-heading');
  const buttons = await page.$$('button[aria-pressed]');
  expect(buttons.length === 7, `day buttons: ${buttons.length}`);
  await buttons[2].click();
  await page.waitForFunction((b) => document.querySelector('#view-heading')?.textContent !== b, { timeout: 5000 }, before);
  expect((await buttons[2].evaluate((b) => b.getAttribute('aria-pressed'))) === 'true', 'day button not pressed');
});

await step('earth from space: any date from the address', async () => {
  await go('/earth-from-space?place=tokyo&d=2024-03-15');
  await page.waitForFunction(() => /Tokyo on Fri, Mar 15, 2024/.test(document.querySelector('#view-heading')?.textContent ?? ''), { timeout: 15000 });
  expect((await page.$eval('main input[type="date"]', (i) => i.value)) === '2024-03-15', 'date input shows the day');
  expect((await page.$$('main fieldset button[aria-pressed="true"]')).length === 0, 'no week button pressed');
});

await step('magnetic field: declination for the place and the world table', async () => {
  await go('/magnetic-declination?place=new-york');
  const h = await text('#here-heading');
  expect(/In New York, a compass points 1\d\.\d° west of true north/.test(h), 'declination heading: ' + h);
  expect(/Sydney/.test(await text('main')) && /add|subtract/.test(await text('main')), 'world table or bearing advice missing');
});

await step('light page: four light windows, rainbow times and the shadow line', async () => {
  await go('/golden-hour?place=new-york');
  await page.waitForSelector('#now-heading', { timeout: 10000 });
  const t = await text('main');
  expect(
    /Morning blue hour/.test(t) &&
      /Evening golden hour/.test(t) &&
      /When a rainbow is possible/.test(t) &&
      /(shadow|below the horizon)/.test(await text('#now-heading')),
    'light page incomplete',
  );
});

await step('wildlife page: headline share, groups with top species, GBIF link', async () => {
  await go('/wildlife?place=new-york');
  await page.waitForFunction(() => /records within about 20 km/.test(document.querySelector('main')?.textContent ?? ''), {
    timeout: 15000,
  });
  const t = await text('main');
  expect(
    /1,200 records within about 20 km of New York/.test(t) &&
      /83% of them birds/.test(t) &&
      /Synthetic sparrow/.test(t) &&
      /Nullus nomen/.test(t) &&
      /See every record/.test(t),
    'wildlife page: ' + t.slice(600, 900),
  );
});

await step('severe storms: alerts in force, tornado warning listed, reports switch days', async () => {
  await go('/tornado-warnings');
  await page.waitForFunction(() => /1 tornado warning, 1 tornado watch in force/.test(document.querySelector('main')?.textContent ?? ''), {
    timeout: 15000,
  });
  await page.waitForFunction(
    () => /1 tornado report, 1 damaging wind report and 1 large hail report/.test(document.querySelector('main')?.textContent ?? ''),
    { timeout: 15000 },
  );
  const t = await text('main');
  expect(/Synthetic County, OK/.test(t) && /1.75 in hail/.test(t) && /70 mph gust/.test(t), 'severe storms page: ' + t.slice(0, 200));
  const btns = await page.$$('[aria-label="Report day"] button');
  await btns[1].click();
  await page.waitForFunction(() => /0 tornado reports/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 15000 });
});

await step('hurricanes: active storms with category, warnings and advisory link', async () => {
  await go('/hurricane-tracker');
  await page.waitForFunction(() => /Hurricane Synthetica, category 3/.test(document.querySelector('main')?.textContent ?? ''), {
    timeout: 15000,
  });
  const t = await text('main');
  expect(
    /120 mph \(105 kt\)/.test(t) && /Storm surge and wind watches or warnings are in effect/.test(t) && /Tropical storm Mockito/.test(t),
    'hurricanes: ' + t.slice(0, 300),
  );
  expect(/Public advisory 14/.test(t), 'advisory number');
  await page.waitForFunction(() => /TEST Tropical Cyclone/.test(document.querySelector('#world-storms')?.textContent ?? ''), { timeout: 15000 });
  const w = await text('#world-storms');
  expect(/South Pacific: last reported at/.test(w) && /65 kt \(120 km\/h, 75 mph\), category 1 strength/.test(w), 'world storm line: ' + w.slice(0, 300));
  expect(/Fiji Meteorological Service/.test(w), 'agency for the basin');
});

await step('oceans: nearest buoys to New York and biggest waves', async () => {
  await go('/oceans?place=new-york');
  await page.waitForFunction(() => /Station 44065/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 15000 });
  const t = await text('main');
  expect(/Waves 5\.9 ft \(1\.8 m\), moderate, every 7 s/.test(t), 'wave line: ' + t.slice(0, 400));
  expect(/Wind 20 mph \(17 kt\) from the north-west, gusts 27 mph/.test(t), 'wind line');
  const big = t.split('Biggest waves')[1] ?? '';
  expect(big.indexOf('46059') >= 0 && big.indexOf('46059') < big.indexOf('44025'), 'biggest first');
});

await step('drought: headline, change, chart and state filter', async () => {
  await go('/drought');
  await page.waitForFunction(
    () => /29% of the US is in drought as of December 8, 2026/.test(document.querySelector('main')?.textContent ?? ''),
    { timeout: 15000 },
  );
  const t = await text('main');
  expect(
    /down from 35% four weeks earlier/.test(t) &&
      /5\.7% is in extreme or exceptional drought/.test(t) &&
      /A year earlier, 30% was in drought/.test(t),
    'drought headline: ' + t.slice(0, 400),
  );
  expect((await page.$$('svg[role="img"][aria-label*="Share of the US in drought"]')).length === 1, 'trend chart');
  const rows = await page.$$eval('table tbody tr th', (ths) => ths.map((th) => th.textContent));
  expect(rows[0] === 'Texas' && rows.length === 5, 'state order: ' + rows.join(','));
  await page.type('#state-filter', 'calif');
  await page.waitForFunction(() => document.querySelectorAll('table tbody tr').length === 1, { timeout: 5000 });
  const one = await page.$$eval('table tbody tr th', (ths) => ths.map((th) => th.textContent));
  expect(one.length === 1 && one[0] === 'California', 'filter: ' + one.join(','));
});

await step('oceans: sea surface temperature map and legend', async () => {
  await go('/oceans?place=new-york');
  await page.waitForSelector('[aria-label^="Map of sea surface temperature"]', { timeout: 15000 });
});

await step('tsunamis: US advisory in force and latest bulletins', async () => {
  await go('/tsunamis');
  await page.waitForFunction(
    () =>
      /Synthetic Coast, AK/.test(document.querySelector('main')?.textContent ?? '') &&
      /Tsunami advisory: Synthetic 80 Miles S of Testport, Alaska/i.test(document.querySelector('main')?.textContent ?? ''),
    { timeout: 15000 },
  );
  const t = await text('main');
  expect(
    /Preliminary earthquake magnitude 7\.4/.test(t) &&
      /Information statement: Synthetic Mock Islands Region/.test(t) &&
      /There is NO tsunami threat/.test(t),
    'tsunami page: ' + t.slice(0, 400),
  );
  await page.waitForSelector('#quake-check-list li, #quake-check-none', { timeout: 10000 });
  await page.waitForSelector('#deadliest-table tbody tr', { timeout: 10000 });
  const recent = await text('#recent-summary');
  expect(/NOAA has recorded 3 tsunamis since the start of 2024\. None caused deaths\./.test(recent) && /4\.5 m \(15 ft\), at Kamchatka on July 29, 2025/.test(recent), 'recent: ' + recent);
  const dead = await text('#deadliest-table tbody tr');
  expect(/December 26, 2004/.test(dead) && /Off W\. Coast of Northern Sumatra/.test(dead) && /227,899/.test(dead) && /51 m \(167 ft\)/.test(dead), 'deadliest: ' + dead);
  expect((await page.$$('#centres li')).length === 8, 'eight warning centres');
});

await step('river floods: counts, lists by severity, odd thresholds hidden, state filter', async () => {
  await go('/floods');
  await page.waitForFunction(
    () =>
      /6 gauges are in flood across the US: 3 major, 2 moderate and 1 minor\. 2 more are near flood stage\./.test(
        document.querySelector('main')?.textContent ?? '',
      ),
    { timeout: 15000 },
  );
  const t = await text('main');
  expect(
    /St\. Johns River at Sanford, FL/.test(t) && /Level 8\.65 ft, 3\.15 ft above flood stage \(flood stage 5\.5 ft, major 8 ft\)/.test(t),
    'Sanford line: ' + t.slice(0, 600),
  );
  expect(
    /Devils Lake, ND \(NOAA gauge page with forecast, opens in a new tab\)Level 49\.76 ft\. Read/.test(t),
    'Devils Lake without thresholds',
  );
  await page.evaluate(() => {
    const sel = [...document.querySelectorAll('main select')].find((x) => [...x.options].some((o) => o.value === 'NY'));
    sel.value = 'NY';
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForFunction(
    () => /1 gauge is in flood in New York: 0 major, 0 moderate and 1 minor\./.test(document.querySelector('main')?.textContent ?? ''),
    { timeout: 5000 },
  );
});

await step('air quality: AirNow reading, alert in force, smoke map; nothing shown when not configured', async () => {
  await go('/air-quality?place=new-york');
  await page.waitForFunction(() => /AQI 112: unhealthy for sensitive groups/.test(document.querySelector('main')?.textContent ?? ''), {
    timeout: 15000,
  });
  await page.waitForFunction(() => /Synthetic County, NY/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 15000 });
  const t = await text('main');
  expect(
    /Fine particles \(PM2\.5\): AQI 112/.test(t) && /Forecast: December 18, fine particles \(pm2\.5\) moderate \(AQI 85\)/.test(t),
    'air page: ' + t.slice(0, 500),
  );
  await page.waitForSelector('[aria-label^="Map of aerosol optical depth"]', { timeout: 15000 });
  await page.waitForSelector('#model-days li', { timeout: 15000 });
  expect(/Forecast for the next days/.test(await text('#model-heading')) && !(await page.$('#model-now')), 'model forecast below the monitor reading');
  await go('/air-quality?lat=0&lon=0&name=Gulf%20of%20Guinea');
  await page.waitForFunction(() => /Alerts in force/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 15000 });
  await page.waitForSelector('#model-now', { timeout: 15000 });
  const t2 = await text('main');
  expect(/Air quality near Gulf of Guinea/.test(t2) && /AQI about \d+/.test(t2) && !/could not be loaded/.test(t2), 'model reading where AirNow has none');
  expect((await page.$$('#model-days li')).length >= 3, 'days');
});

await step('home: right-now tiles from one cache request, NWS and SWPC', async () => {
  await go('/');
  await page.waitForFunction(
    () => /Right now/.test(document.body.textContent ?? '') && /6 gauges in flood/.test(document.body.textContent ?? ''),
    { timeout: 15000 },
  );
  const t = await text('main');
  expect(
    /1 tornado warning/.test(t) &&
      /Synthetica, category 3/.test(t) &&
      /29% of the US/.test(t) &&
      /3 major, 2 moderate, 1 minor/.test(t) &&
      /Kp \d/.test(t),
    'hazard tiles: ' + t.slice(t.indexOf('Right now'), t.indexOf('Right now') + 600),
  );
  expect(/Tsunami advisory: SYNTHETIC 80 miles S of Testport, Alaska/.test(t), 'tsunami banner');
});

await step('your place: state drought line under the forecast', async () => {
  await go('/place?place=new-york');
  await page.waitForFunction(
    () => /25% of New York is in drought, worst D1 \(moderate drought\)\./.test(document.querySelector('main')?.textContent ?? ''),
    { timeout: 15000 },
  );
});

await step('volcanoes: erupting around the world from the weekly report', async () => {
  await go('/volcanoes');
  await page.waitForFunction(
    () =>
      /6 volcanoes in the Smithsonian and USGS weekly report for 26 November–2 December 2026, 1 of them with new activity/.test(
        document.querySelector('main')?.textContent ?? '',
      ),
    { timeout: 15000 },
  );
  const t = await text('main');
  expect(/Pelorus Reef, TongaNew eruptive activity/.test(t) && /Kilauea, United StatesContinuing eruption/.test(t), 'world list');
  await page.waitForSelector('[aria-label^="World map of 6 volcanoes"]', { timeout: 15000 });
});

await step('pictures: live Sun on space weather, storm map key, tsunami diagram, credited wildlife photo', async () => {
  await go('/aurora-forecast');
  await page.waitForSelector('img[alt^="The Sun in extreme ultraviolet light"]', { timeout: 15000 });
  expect((await page.$$('svg[aria-label^="Kp "]')).length >= 1, 'Kp gauge on space weather');
  await go('/hurricane-tracker');
  await page.waitForSelector('[aria-label^="Map of 2 tropical cyclones"]', { timeout: 15000 });
  await go('/tsunamis');
  await page.waitForSelector('svg[aria-labelledby="tsu-title tsu-desc"]', { timeout: 15000 });
  await go('/wildlife?place=new-york');
  await page.waitForSelector('figure img[alt^="Photo of"]', { timeout: 15000 });
  const cap = await text('figure figcaption');
  expect(/Photo: Test Photographer \(CC BY 4\.0\)/.test(cap), 'photo credit: ' + cap);
  expect((await page.$$('figure img[alt^="Photo of"]')).length === 1, 'only licensed photos shown');
});

await step('wildlife: this time of year', async () => {
  await go('/wildlife?place=new-york&when=month');
  await page.waitForFunction(() => /records within about 20 km of New York in \w+ of the last five years/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 15000 });
  expect(/This time of year/.test(await page.$eval('main fieldset button[aria-pressed="true"]', (b) => b.textContent)), 'month view pressed');
});

await step('asteroids table lists approaches', async () => {
  await go('/asteroids');
  await page.waitForSelector('main table tbody tr', { timeout: 10000 });
  await page.waitForSelector('#sentry-highest tbody tr', { timeout: 10000 });
  expect(/No known asteroid is a real threat in the next 100 years/.test(await text('#defense-summary')), 'defense headline');
  expect(/1,500 objects/.test(await text('#defense-summary')) && /12 are 140 metres/.test(await text('#defense-summary')), 'defense counts');
  const row = await text('#sentry-highest tbody tr');
  expect(/Test Rock/.test(row) && /1 in 4,000/.test(row) && /2850/.test(row) && /not rated/.test(row), 'risk row: ' + row);
});

await step('exoplanets: planetary systems drawn beside the Solar System', async () => {
  await go('/exoplanets');
  await page.waitForSelector('#systems-list svg', { timeout: 10000 });
  const labels = await page.$$eval('#systems-list svg', (s) => s.map((x) => x.getAttribute('aria-label')));
  expect(labels.length === 2 && /^The Solar System: Mercury/.test(labels[0]) && /^Test Many: Test Many b, a year of 36 hours/.test(labels[1]), 'systems: ' + labels.join(' | '));
  expect(/2 stars are known to have more than one planet, holding 7 of the 9/.test(await text('main')), 'multi count');
});

await step('sky page: planets tonight with times, and a slider through the night', async () => {
  await go('/sky-tonight?place=london');
  await page.waitForSelector('#planets-tonight tbody tr', { timeout: 15000 });
  expect((await page.$$('#planets-tonight tbody tr')).length === 5, 'five planets');
  await page.waitForFunction(() => /\d{1,2}:\d\d\s?[AP]M to \d{1,2}:\d\d\s?[AP]M|Not tonight/.test(document.querySelector('main')?.textContent ?? ''));
  const before = await page.$eval('#planets-heading', (h) => h.textContent);
  await page.focus('#planet-time');
  for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowRight');
  await page.waitForFunction((b) => document.querySelector('#planets-heading')?.textContent !== b, {}, before);
});

await step('stations page lists both stations', async () => {
  await go('/iss-tracker?place=london');
  await page.waitForFunction(() => document.querySelectorAll('main h2').length >= 3, { timeout: 15000 });
  const h = await page.$$eval('main h2', (els) => els.map((e) => e.textContent));
  expect(h.includes('International Space Station') && h.includes('Tiangong space station'), `headings: ${h.join(', ')}`);
  await page.waitForFunction(() => /Visible for about \d+ min\.|No visible passes in London in the next ten days/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 15000 });
  const visible = await page.$$('main button');
  const cal = await page.$$eval('main button', (bs) => bs.filter((b) => b.textContent === 'Add to calendar').length);
  const plots = await page.$$('main svg[aria-label^="Sky chart"]');
  expect(cal === plots.length, `one calendar button per sky chart (${cal} vs ${plots.length}, ${visible.length} buttons)`);
});

await step('natural events: filter by kind', async () => {
  await go('/events');
  await page.waitForSelector('button[aria-pressed]', { timeout: 10000 });
  const fire = await page.$$eval('button[aria-pressed]', (bs) => bs.findIndex((b) => b.textContent?.startsWith('Wildfires')));
  expect(fire >= 0, 'no wildfire filter');
  await (await page.$$('button[aria-pressed]'))[fire].click();
  const headings = await page.$$eval('main section:not(#faq):not([aria-labelledby="kinds-heading"]) h2', (els) => els.map((e) => e.textContent));
  expect(headings.length === 1 && headings[0] === 'Wildfires', `headings after filter: ${headings.join(', ')}`);
});

await step('your place: shows aurora, sky, station pass, quakes and events for Tromsø', async () => {
  await go('/place?place=tromso');
  await page.waitForFunction(() => /Tromsø: /.test(document.querySelector('main')?.textContent ?? ''), { timeout: 15000 });
  const labels = await page.$$eval('main section[aria-label]', (els) => els.map((e) => e.getAttribute('aria-label')));
  expect(labels.length === 4, `sections: ${labels.join(', ')}`);
});

await step('your place: New York shows tides from the nearest station; Tromsø shows no tide card', async () => {
  await go('/place?place=new-york');
  await page.waitForFunction(
    () => /The tide is (rising|falling)/.test(document.querySelector('section[aria-label="Tides"]')?.textContent ?? ''),
    { timeout: 15000 },
  );
  const t = await text('section[aria-label="Tides"]');
  expect(
    /Test Harbor \(synthetic\), NY/.test(t) && /mean lower low water/.test(t) && /ft \(/.test(t),
    'tide card incomplete: ' + t.slice(0, 200),
  );
  await go('/place?place=tromso');
  await page.waitForFunction(() => /Tromsø: /.test(document.querySelector('main')?.textContent ?? ''), { timeout: 15000 });
  await new Promise((r) => setTimeout(r, 1500));
  expect(!(await page.$('section[aria-label="Tides"]')), 'Tromsø should have no tide card');
  expect(!(await page.$('section[aria-label="Weather"]')), 'Tromsø should have no NWS weather card');
  expect(!(await page.$('section[aria-label="Rivers"]')), 'Tromsø should have no rivers card');
  expect(!(await page.$('section[aria-label="Wildfires"]')), 'Tromsø should have no wildfire card');
});

await step('your place: New York rivers card leads with the flooding gauge', async () => {
  await go('/place?place=new-york');
  await page.waitForFunction(() => /in flood/.test(document.querySelector('section[aria-label="Rivers"]')?.textContent ?? ''), {
    timeout: 15000,
  });
  const r = await text('section[aria-label="Rivers"]');
  expect(
    /1 of 3 gauges within 30 km is in flood/.test(r) && /Synthetic Creek at Testville/.test(r) && /Minor flooding: 9\.4 ft/.test(r),
    'rivers card: ' + r.slice(0, 200),
  );
});

await step('your place: New York lists the nearby wildfire only', async () => {
  await go('/place?place=new-york');
  await page.waitForFunction(() => /active wildfire/.test(document.querySelector('section[aria-label="Wildfires"]')?.textContent ?? ''), {
    timeout: 15000,
  });
  const w = await text('section[aria-label="Wildfires"]');
  expect(
    /1 active wildfire reported within 100 km/.test(w) &&
      /Synthetic Ridge Fire/.test(w) &&
      /1\.3k acres, 40% contained/.test(w) &&
      !/Faraway/.test(w),
    'wildfire card: ' + w.slice(0, 200),
  );
});

await step('launches page: hides flown launches, counts down, and spots nearby launches', async () => {
  await go('/rocket-launch-schedule?place=new-york');
  await page.waitForFunction(() => /Next: SYNTHETIC Testbird/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 15000 });
  const t = await text('main');
  expect(
    !/Already/.test(t) &&
      /in 2 h|in 3 h/.test(t) &&
      /1 of the next 4 launches is from a site within 500 km/.test(t) &&
      /No earlier than/.test(t),
    'launches page: ' + t.slice(0, 300),
  );
  const near = await text('#nearby-launches');
  expect(/about \d+ km \(\d+ mi\) to the south/.test(near), 'distance and direction to Wallops: ' + near);
  expect(/Webcast live now/.test(t) && /Window \d/.test(t) && /Test Rockets’ 3rd launch attempt/.test(t), 'badges, window and count');
  expect(/Twilight launch/.test(t) && /80% chance of acceptable conditions \(concerns: Cumulus clouds\)/.test(t) && /Instantaneous window/.test(t), 'Florida twilight launch');
  await page.click('[aria-label="Filter by launch region"] button:nth-child(1)');
  const before = (await page.$$('#launch-list > li')).length;
  const fl = await page.$$eval('[aria-label="Filter by launch region"] button', (bs) => bs.findIndex((b) => /^Florida/.test(b.textContent)));
  expect(fl > 0, 'a Florida filter');
  await page.click(`[aria-label="Filter by launch region"] button:nth-child(${fl + 1})`);
  const after = await page.$$('#launch-list > li');
  expect(after.length === 1 && before === 4, `Florida filter: ${before} -> ${after.length}`);
  expect((await page.$$('#launch-list button')).some(Boolean), 'calendar buttons');
});

await step('your place: New York shows the NWS alert first, then a three-period forecast', async () => {
  await go('/place?place=new-york');
  await page.waitForFunction(() => /Wind Advisory/.test(document.querySelector('section[aria-label="Weather"]')?.textContent ?? ''), {
    timeout: 15000,
  });
  const w = await text('section[aria-label="Weather"]');
  expect(
    /Moderate severity/.test(w) && /SYNTHETIC Clear/.test(w) && /31°F/.test(w) && /weather\.gov/.test(w),
    'weather card incomplete: ' + w.slice(0, 240),
  );
});

await step('Earth and Space menus open, list four sections each and close with Escape', async () => {
  await go('/coverage');
  for (const label of ['Earth', 'Space']) {
    const buttons = await page.$$('nav[aria-label="Primary"] button[aria-expanded]');
    let btn = null;
    for (const b of buttons) if ((await b.evaluate((e) => e.textContent?.trim())) === label) btn = b;
    expect(btn, `${label} button missing`);
    await btn.click();
    const n = await page.$$eval('nav[aria-label="Primary"] ul a', (a) => a.length);
    expect(n === (label === 'Earth' ? 92 : 72), `${label} menu links: ${n}`);
    const groups = await page.$$eval('nav[aria-label="Primary"] ul[aria-label]', (u) => u.map((x) => x.getAttribute('aria-label')));
    const want = label === 'Earth' ? 5 : 4;
    expect(groups.length === want && new Set(groups).size === want, `${label} menu groups: ${groups.join(', ')}`);
    await page.keyboard.press('Escape');
    expect((await btn.evaluate((b) => b.getAttribute('aria-expanded'))) === 'false', `${label} menu did not close`);
  }
});

await step('climate: CO2 and temperature charts with summaries', async () => {
  await go('/climate');
  await page.waitForFunction(
    () =>
      /ppm of carbon dioxide/.test(document.querySelector('main')?.textContent ?? '') &&
      /warmest year/.test(document.querySelector('main')?.textContent ?? '') &&
      /sea ice covered/.test(document.querySelector('main')?.textContent ?? ''),
    { timeout: 15000 },
  );
});

await step('space weather: X-ray level, flare label and R1 summary', async () => {
  await go('/aurora-forecast');
  await page.waitForFunction(
    () =>
      /X-ray level is/.test(document.querySelector('main')?.textContent ?? '') &&
      /largest was M1\.8/.test(document.querySelector('main')?.textContent ?? '') &&
      /R1 minor radio blackout/.test(document.querySelector('main')?.textContent ?? ''),
    { timeout: 15000 },
  );
});

await step('volcanoes: elevated volcano with level, synopsis and every monitored volcano', async () => {
  await go('/volcanoes');
  await page.waitForFunction(
    () => {
      const t = document.querySelector('main')?.textContent ?? '';
      return (
        /2 of 5 monitored US volcanoes are above normal/.test(t) &&
        /slow lava extrusion/.test(t) &&
        /Sleepy Dome/.test(t) &&
        !/group/.test(t)
      );
    },
    { timeout: 15000 },
  );
});

const mainText = () => page.evaluate(() => document.querySelector('main')?.textContent ?? '');
const waitBody = (re, timeout = 15000) => page.waitForFunction((src) => new RegExp(src).test(document.body?.textContent ?? ''), { timeout }, re.source);
// Keeps the pattern's flags (a /u pattern needs them) and names the missing text when it times out.
const waitMain = (re, timeout = 15000) =>
  page
    .waitForFunction((src, flags) => new RegExp(src, flags).test(document.querySelector('main')?.textContent ?? ''), { timeout }, re.source, re.flags)
    .catch((e) => {
      throw new Error(`${page.url().replace(B, '')}: no ${re} (${e.message})`);
    });

await step('volcanoes: nearest to New York, threat ranking and earthquakes near an elevated volcano', async () => {
  await go('/volcanoes?place=new-york');
  await page.waitForSelector('#near-volcanoes li', { timeout: 15000 });
  const near = await page.$$eval('#near-volcanoes li', (l) => l.map((x) => x.textContent));
  expect(/^Quiet Cone · \d+ km \(\d+ mi\) northwest/.test(near[0]) && /Low Threat in the USGS national ranking/.test(near[0]) && /Alert level Normal/.test(near[0]), 'nearest: ' + near[0]);
  expect(!near.some((x) => /No Position/.test(x)) && near.length === 4, 'four volcanoes with positions');
  await page.waitForFunction(() => /earthquakes? within 20 km in the past 7 days/.test(document.querySelector('.quake-count')?.textContent ?? ''), { timeout: 15000 });
  expect(/Very High Threat \(national ranking\)/.test(await mainText()), 'threat on the elevated card');
  expect(!!(await page.$('a[href="https://example.org/volcanoes/900001"]')), 'observatory link');
});

await step('weather: now, hourly chart and 7 days for New York', async () => {
  await go('/weather?place=new-york');
  await page.waitForSelector('#hourly-heading', { timeout: 15000 });
  await waitMain(/Next 7 days/);
  const t = await mainText();
  expect(/°F/.test(t) && /weather\.gov|National Weather Service/.test(t), 'weather page incomplete: ' + t.slice(0, 200));
  await page.waitForSelector('#alerts-heading', { timeout: 15000 });
  expect(/Wind Advisory/.test(await mainText()), 'the Wind Advisory is shown on the forecast page');
  expect((await page.$$('#hour-table tbody tr')).length === 12, '12 hours in the table');
  await page.click('[aria-controls="hour-table"]');
  expect((await page.$$('#hour-table tbody tr')).length >= 40, 'all hours after expanding');
  expect(/\d+ mph/.test(await page.$eval('#hour-table tbody tr td:nth-child(7)', (e) => e.textContent)), 'gusts in mph');
  expect(/Rain or melted snow over the whole day: about/.test(await mainText()), 'daily rain totals');
});

await step('UV index: peak and hours for today', async () => {
  await go('/uv-index?place=new-york');
  await waitMain(/Today’s peak/);
  expect((await page.$$('#hours-heading')).length === 1, 'hourly section missing');
  await page.waitForSelector('#uv-week li');
  expect((await page.$$('#uv-week li')).length === 7, 'week of daily UV maxima');
  expect(/Today’s peak in New York\s*9 · Very high/.test(await mainText()), 'model peak of 9');
  const before = await page.$eval('#burn-time', (e) => e.textContent);
  expect(/about 19 minutes/.test(before), 'fair skin at UV 9: ' + before);
  await page.click('#burn-heading ~ fieldset button:nth-child(6)');
  const after = await page.$eval('#burn-time', (e) => e.textContent);
  expect(/about 74 minutes/.test(after), 'dark skin at UV 9: ' + after);
});

await step('stargazing: a score for upcoming nights', async () => {
  await go('/stargazing-forecast?place=new-york');
  await waitMain(/night/i);
  const t = await mainText();
  expect(/\d+\s*(\/|out of)\s*100|score/i.test(t), 'no stargazing score: ' + t.slice(0, 200));
  await page.waitForSelector('#best-hours', { timeout: 15000 });
  expect(/Best hours: \d/.test(await page.$eval('#best-hours', (e) => e.textContent)), 'best hours');
  expect(/Dew is likely/.test(await mainText()), 'dew warning');
  await page.click('#week-heading ~ ul details summary');
  const rows = await page.$$eval('.hour-sky tbody tr', (r) => r.map((x) => x.textContent));
  expect(rows.length >= 8 && rows.some((r) => /80%80 \/ 0 \/ 0/.test(r)) && rows.some((r) => /Likely/.test(r)), 'hourly sky: ' + rows.slice(0, 3).join(' | '));
});

await step('sky chart: draws stars and identifies one on click', async () => {
  await go('/sky-chart?place=london');
  await page.waitForSelector('main svg circle', { timeout: 15000 });
  const n = await page.$$eval('main svg circle', (c) => c.length);
  expect(n > 300, 'too few stars drawn: ' + n);
});

await step('ISS live map appears on the satellites page', async () => {
  await go('/iss-tracker?place=london');
  await waitMain(/ISS|International Space Station/);
});

await step('hurricane history: counts, strongest storm and the full list', async () => {
  await go('/hurricane-history?place=new-york');
  await waitMain(/TESTSTORM A/);
  const t = await mainText();
  expect(/At hurricane strength when closest/.test(t) && /Category 4/.test(t), 'summary missing');
  expect(!/TESTSTORM F/.test(t), 'post-tropical storm should not be counted');
  const radius = await page.$$('fieldset button[aria-pressed]');
  await radius[2].click();
  await page.waitForFunction(() => document.querySelector('fieldset button[aria-pressed="true"]')?.textContent?.includes('200'));
});

await step('spacecraft: Voyager 1 counter ticks and all craft listed', async () => {
  await go('/spacecraft');
  await waitMain(/Voyager 1 is now/);
  const a = await text('#v1-heading + p');
  await new Promise((r) => setTimeout(r, 2200));
  const b = await text('#v1-heading + p');
  expect(a !== b, 'Voyager distance did not change: ' + a);
  expect((await page.$$('#list-heading + ul > li')).length === 16, 'spacecraft list not 16');
  await page.click('button[aria-pressed="false"]');
  expect(/miles/.test(await text('#v1-heading + p')), 'miles toggle failed');
});

await step('learn: a quiz runs to a score', async () => {
  await go('/learn');
  await page.click('main ul li button');
  await page.waitForFunction(() => location.search.includes('quiz='));
  await page.waitForSelector('xpath/.//main//button[not(ancestor::*[@id="faq"])]');
  for (let i = 0; i < 12; i++) {
    const opts = await page.$$('main ul li button');
    if (!opts.length) break;
    await opts[0].click();
    const next = await page.waitForSelector('xpath/.//button[contains(., "Next question") or contains(., "See your score")]');
    await next.click();
  }
  await waitMain(/You got \d+ of \d+/);
  expect(page.url().includes('quiz=earthquakes'), 'quiz not in URL');
});

await step('learn: twelve quizzes of ten or more questions', async () => {
  await go('/learn');
  await waitMain(/Earth and space quizzes/);
  const counts = await page.$$eval('#quiz-heading + ul > li', (li) => li.map((l) => Number((l.textContent.match(/(\d+) questions/) || [])[1] || 0)));
  expect(counts.length >= 12, `only ${counts.length} quizzes`);
  expect(counts.every((n) => n >= 10), `a quiz has under 10 questions: ${counts}`);
});

await step('radar: colour key table with dBZ and rain rates', async () => {
  await go('/radar?place=new-york');
  await waitMain(/Radar colours: what they mean/);
  const rows = await page.$$eval('#radar-key ~ div table tbody tr', (r) => r.map((x) => x.textContent));
  expect(rows.length === 6, `${rows.length} key rows`);
  expect(/Orange/.test(rows[3]) && /45 dBZ/.test(rows[3]) && /24 mm/.test(rows[3]), 'orange row: 45 dBZ, about 24 mm an hour');
});

await step('methodology: every data source in one table', async () => {
  await go('/methodology');
  await waitMain(/Every data source/);
  const n = (await page.$$('#all-sources ~ div table tbody tr')).length;
  expect(n >= 40, `only ${n} sources`);
  expect(!!(await page.$('#all-sources ~ div table a[href="/radar"]')), 'links the radar page');
  await go('/es/fuentes-y-metodologia');
  await waitMain(/Todas las fuentes de datos/);
});

await step('for teachers: lessons, grade filter and lesson anchors', async () => {
  await go('/for-teachers');
  await waitMain(/Why did this week’s biggest earthquakes happen/);
  const all = await page.$$eval('main article.lesson', (a) => a.length);
  expect(all >= 12, `only ${all} lessons`);
  expect((await page.$$eval('main article.lesson a[href^="#"]', (a) => a.length)) === all, 'each lesson has its own link');
  await page.click('xpath/.//main//label[contains(., "Grades 9–12")]');
  await page.waitForFunction((n) => document.querySelectorAll('main article.lesson').length < n, {}, all);
  expect((await page.$('#predicting-orbits')) !== null && (await page.$('#weather-by-season')) === null, 'grade filter keeps 9–12 lessons only');
});

await step('widgets page and embeds render on their own', async () => {
  await go('/widgets');
  await waitMain(/iframe/);
  for (const w of ['aurora', 'moon', 'earthquakes']) {
    await go(`/embed/${w}`);
    expect(!(await page.$('nav[aria-label="Primary"]')), `${w} embed shows site chrome`);
  }
});

await step('Spanish pages: lang="es", live content and a link to English', async () => {
  await go('/es/terremotos');
  await waitMain(/Terremotos de magnitud 4,5/);
  expect((await page.evaluate(() => document.documentElement.lang)) === 'es', 'html lang not es');
  expect(/a \d+ km al [NSEO]+ de|Lugar|de /.test(await mainText()), 'place not translated');
  await go('/es/luna');
  await waitMain(/Próxima luna llena/);
  await go('/es/eclipses');
  await waitMain(/Eclipse total de Sol/);
  await go('/es/huracanes');
  await waitMain(/Huracanes|tormentas/);
  await go('/es');
  expect((await page.$$('main ul li a')).length === 116, 'Spanish hub links (31 before the 31 Dec batches, 116 after t13 and t14)');
  await page.click('a[hreflang="en"]');
  await page.waitForFunction(() => location.pathname === '/');
  await page.waitForFunction(() => document.documentElement.lang === 'en', { timeout: 8000 }).catch(() => {});
  expect((await page.evaluate(() => document.documentElement.lang)) === 'en', 'lang not restored to en');
});

await step('weather: snow expected shows daily totals', async () => {
  await go('/weather?place=new-york');
  await page.waitForSelector('#snow-heading', { timeout: 15000 });
  expect(/Snow expected: about \d/.test(await text('#snow-heading')), 'snow heading: ' + (await text('#snow-heading')));
});

await step('moon calendar: a full month grid and month navigation', async () => {
  await go('/moon-calendar?place=london&month=2027-01');
  await page.waitForFunction(() => document.querySelectorAll('main table td svg').length >= 28);
  const q = await mainText();
  expect(/Full Moon/.test(q) && /New Moon/.test(q), 'quarters missing');
  await page.waitForSelector('.moon-rs');
  expect((await page.$$('.moon-rs')).length >= 28, 'moonrise and moonset in the cells');
  const ap = await page.$eval('#apsis-list', (e) => e.textContent);
  expect(/Closest \(perigee\): Thu, Jan 21, 9:46\s?PM, 357,273 km away/.test(ap) && /Farthest \(apogee\): Thu, Jan 7/.test(ap), 'apsides: ' + ap);
  expect(/full Moon of Fri, Jan 22.* is a supermoon/.test(await page.$eval('#supermoon', (e) => e.textContent)), 'supermoon');
  expect(!!(await page.$('a[href="/full-moons/january"]')), 'link to the January full Moon page');
  await page.click('xpath/.//button[contains(., "Next month")]');
  await page.waitForFunction(() => location.search.includes('month=2027-02'));
  await page.waitForFunction(() => document.querySelectorAll('main table td svg').length === 28, { timeout: 10000 }).catch(() => {});
  expect((await page.$$eval('main table td svg', (s) => s.length)) === 28, 'February should have 28 days');
});

await step('sunrise and sunset: one row per day with day length', async () => {
  await go('/sunrise-sunset?place=london&month=2027-06');
  await page.waitForFunction(() => document.querySelectorAll('main table tbody tr').length === 30);
  expect(/16h \d\dm/.test(await mainText()), 'London June day length should be about 16 hours');
});

await step('night sky this month: planets and dated events', async () => {
  await go('/night-sky?place=new-york&month=2027-02');
  await waitMain(/Mars at opposition/);
  expect(/In the evening/.test(await mainText()), 'planet section missing');
});

await step('earthquake history: summary and list from the catalogue', async () => {
  await go('/earthquake-history?place=new-york');
  await page.waitForFunction(() => /Magnitude 5\+ within|No magnitude 5\+/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 15000 });
  const btns = await page.$$('fieldset button');
  await btns[2].click();
  await page.waitForFunction(() => document.querySelectorAll('fieldset button[aria-pressed="true"]')[0]?.textContent?.includes('310'));
});

await step('home: coming up lists the next eclipses with links', async () => {
  await go('/');
  await page.waitForSelector('a[href^="/eclipses/2027-08-02"]', { timeout: 15000 });
  expect((await page.$$('#coming-heading + ul li')).length >= 4, 'coming up should list at least 4 dates');
});

await step('earthquakes: is today normal compares with the past year', async () => {
  await go('/earthquakes');
  await page.waitForSelector('#normal-heading', { timeout: 15000 });
  expect(/Is today normal\? (About normal|Busier than usual|Quieter than usual)/.test(await text('#normal-heading')), 'verdict missing');
  expect(/over the past year there were about 22 a day/.test(await mainText()), 'baseline wording');
});

await step('city page: aurora section for a northern city', async () => {
  await go('/cities/norway/oslo');
  await page.waitForSelector('#aurora-heading', { timeout: 15000 });
  await waitMain(/Good chance|Some chance|Possible low|Unlikely/);
  expect(/aurora/.test(await page.title()), 'Oslo title should mention aurora: ' + (await page.title()));
});

await step('weather: feels like shows wind chill', async () => {
  await go('/weather?place=new-york');
  await waitMain(/Feels like \d+°/);
});

await step('wildfires: nearest, totals, map and list', async () => {
  await go('/wildfires?place=new-york');
  await waitMain(/Active wildfires in the US/);
  expect((await page.$$('#fire-list > li')).length === 2, 'fire list');
  const t = await mainText();
  expect(/Synthetic Ridge Fire.*\d+ miles northwest/.test(t), 'direction to the nearest fire');
  expect(/Report updated 1 h ago/.test(t), 'report age');
  await page.waitForSelector('#firewx-count', { timeout: 15000 });
  const fw = await page.$eval('#firewx-count', (e) => e.textContent);
  expect(/1 Red Flag Warning and 1 Fire Weather Watch, for CA, CO/.test(fw), 'fire weather count: ' + fw);
  expect(/No Red Flag Warning or Fire Weather Watch for New York/.test(await mainText()), 'none here');
  await page.select('#fire-state', 'OR');
  expect((await page.$$('#fire-list > li')).length === 1, 'state filter');
});

await step('wildfires: NASA satellite hotspots near the place, worldwide', async () => {
  await go('/wildfires?place=new-york');
  await waitMain(/Satellite hotspots near New York/);
  const t = await text('#hotspots');
  expect(/4 hotspots in the last 24 hours within 93 miles \(150 km\), in 2 places\. The nearest is 12 miles north\./.test(t), 'hotspot summary: ' + t.slice(0, 160));
  expect(/3 pixels · high confidence/.test(t) && /up to 43 MW/.test(t) && /We acknowledge the use of data and\/or imagery from NASA/.test(t), 'cluster row and acknowledgement');
  await go('/wildfires?place=sydney');
  await waitMain(/Satellite hotspots near Sydney/);
  expect(/No fire hotspots were detected within 93 miles/.test(await text('#hotspots')), 'none near Sydney');
});

await step('avalanche: zones, danger scale and centers', async () => {
  await go('/avalanche?place=london');
  await waitMain(/Avalanche centers, highest danger first/);
  expect((await page.$$('#centers-heading + ul > li')).length > 0, 'center list empty');
  await go('/avalanche?place=denver');
  await waitMain(/Nearest forecast zones to Denver/);
  const near = await page.$$eval('#near-heading ~ ul > li', (els) => els.map((e) => e.textContent ?? ''));
  expect(near.length === 3 && /about \d+ miles (north|south|east|west)/.test(near[0]), `nearest zones: ${near.join(' | ')}`);
});

await step('rivers: nearby gauges with flow and a week chart', async () => {
  await go('/river-levels?place=new-york');
  await waitMain(/Test River near Sampletown/);
  await page.waitForSelector('main figure svg path', { timeout: 15000 });
});

await step('sea level: nearest gauge trend and ranked table', async () => {
  await go('/sea-level?place=new-york');
  await page.waitForSelector('#here-heading', { timeout: 15000 });
  expect(/inches per decade/.test(await mainText()), 'trend missing');
  expect((await page.$$('#rank-heading ~ div table tbody tr')).length === 20, 'table rows');
});

await step('tectonic plates: plate under London and nearest boundary', async () => {
  await go('/tectonic-plates?place=london');
  await page.waitForSelector('#here-heading', { timeout: 20000 });
  expect(/The Eurasia plate/.test(await mainText()), 'London should be on Eurasia');
  expect((await page.$$('#fast-heading + ol > li')).length === 10, 'fastest list');
});

await step('ozone layer: yearly chart and records', async () => {
  await go('/ozone-layer');
  await waitMain(/Biggest on record/);
  expect((await page.$$('#chart-heading ~ svg rect')).length >= 40, 'bars missing');
});

await step('radar: frames load, loop pauses and steps', async () => {
  await go('/radar?place=new-york');
  await page.waitForSelector('input[type=range]', { timeout: 15000 });
  await page.click('button[aria-pressed="true"]');
  expect(/\(latest\)|AM|PM/.test(await mainText()), 'frame time label');
});

await step('people in space: count without Starman or Laika', async () => {
  await go('/people-in-space');
  await page.waitForSelector('#count-heading', { timeout: 15000 });
  const t = await mainText();
  expect(!/Starman|Laika/.test(t), 'non-humans listed');
  expect((await page.$$('main section[aria-labelledby^="station-"] li')).length === 10, 'should list 10 people');
  expect(/7 on the International Space Station, 2 on the Tiangong, 1 elsewhere in orbit/.test(await page.$eval('#station-summary', (e) => e.textContent)), 'station summary');
  const iss = await page.$eval('#station-0', (e) => e.closest('section').textContent);
  expect(/Expedition 75/.test(iss) && /Pyotr Dubrov.*Commander/.test(iss) && iss.indexOf('Pyotr Dubrov') < iss.indexOf('Anil Menon'), 'commander first on the ISS');
});

await step('elevation: height and comparisons', async () => {
  await go('/elevation?place=new-york');
  await waitMain(/413 ft/);
  expect(/For comparison/.test(await mainText()), 'comparison list');
});

await step('sea level rise map: slider changes the level', async () => {
  await go('/sea-level-rise-map?place=new-york');
  await page.waitForSelector('input[type=range]');
  await page.$eval('input[type=range]', (el) => {
    const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    s.call(el, '6');
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await waitMain(/6 ft/);
});

await step('frost dates: nearest station and safe planting date', async () => {
  await go('/frost-dates?place=new-york');
  await waitMain(/Average last spring frost/);
  expect(/Testville Airport, TS/.test(await mainText()), 'tidied station name');
  expect(/Safe to plant after about April/.test(await mainText()), 'safe date');
  expect(/About a 50% chance of another frost/.test(await page.$eval('#frost-chance', (e) => e.textContent)), 'odds on the average date');
  await page.$eval('#frost-date-pick', (el) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '2027-03-29');
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.waitForFunction(() => /About a 30% chance/.test(document.querySelector('#frost-chance')?.textContent ?? ''));
  const cal = await page.$eval('#planting-table', (e) => e.textContent);
  expect(/TomatoesJan 25 – Feb 8/.test(cal.replace(/ · frost-tender/g, '')) && /Sep 17/.test(cal), 'planting calendar: ' + cal.slice(0, 200));
  await page.waitForSelector('#frost-forecast', { timeout: 15000 });
  expect(/Tonight \(low 31°\)/.test(await page.$eval('#frost-forecast', (e) => e.textContent)), 'frost in the forecast');
});

await step('constellations: up tonight from your place', async () => {
  await go('/constellations?place=sydney');
  await waitMain(/Up tonight from Sydney/);
  const items = await page.$$eval('#up-tonight li', (l) => l.map((x) => x.innerText));
  expect(items.length > 5, 'several constellations listed');
  expect(items.every((t) => /up in the|almost overhead/.test(t) && /sets |never sets/.test(t)), 'height, direction and setting time on each');
  await go('/es/constelaciones?place=london');
  await waitMain(/Visibles esta noche desde Londres/);
});

await step('fishing times: peaks at sunrise or sunset, and the weather', async () => {
  await go('/fishing-times?place=new-york');
  await waitMain(/Today: (best|good|average|poor) day/);
  await waitMain(/Weather: .*°F \/ .*°F, wind up to \d+ mph/);
  expect(/Sunrise \d/.test(await page.$eval('main', (m) => m.innerText)), 'sunrise and sunset shown');
});

await step('dew point: calculator and comfort chart', async () => {
  await go('/dew-point?place=new-york');
  await page.waitForSelector('#dew-result');
  expect(/Dew point: 52°F/.test(await page.$eval('#dew-result', (e) => e.innerText)), '72°F at 50% gives 52°F');
  await page.$eval('#dew-rh', (e) => { e.focus(); e.select(); });
  await page.type('#dew-rh', '90');
  await page.waitForFunction(() => /Dew point: 69°F/.test(document.querySelector('#dew-result').innerText), { timeout: 5000 });
  await (await page.waitForSelector('xpath/.//button[normalize-space()="°C"]')).click();
  await page.waitForFunction(() => /Dew point: 20°C/.test(document.querySelector('#dew-result').innerText), { timeout: 5000 });
  expect((await page.$$('#comfort-chart-h + table tbody tr')).length === 7, 'seven comfort bands');
});

await step('golden hour: plan another day', async () => {
  await go('/golden-hour?place=london&d=2027-06-21');
  await waitMain(/Light on Monday, June 21, 2027/);
  await (await page.waitForSelector('xpath/.//button[normalize-space()="Back to today"]')).click();
  await waitMain(/Today's light/);
});

await step('ring-of-fire: arc by arc table', async () => {
  await go('/ring-of-fire');
  await waitMain(/The ring, arc by arc/);
  const rows = await page.$$eval('table tbody tr', (r) => r.length);
  expect(rows === 12, 'twelve arcs listed');
  const t = await mainText();
  expect(/Andes \(South America\)/.test(t) && /New Zealand/.test(t) && /Krakatau/.test(t), 'arcs and volcanoes named');
});

await step('earthquake-history: sort buttons and yearly chance', async () => {
  await go('/earthquake-history?place=new-york');
  await waitMain(/Earthquake history near you/);
  const btn = await page.$('button[aria-pressed]::-p-text(Biggest first)');
  if (btn) {
    await btn.click();
    await waitMain(/Every earthquake, biggest first/);
  } else {
    await waitMain(/No magnitude 5\+ earthquakes on record|Every earthquake/);
  }
});

await step('seismograph: 24-hour helicorder', async () => {
  await go('/seismograph?place=new-york');
  await waitMain(/Station \w+\.\w+/);
  const day = await page.$('button::-p-text(Last 24 hours)');
  expect(!!day, '24-hour button present');
  await day.click();
  await waitMain(/Each line is one hour|has not sent the last 24 hours/);
  expect(await page.$eval('button::-p-text(Last 24 hours)', (b) => b.getAttribute('aria-pressed') === 'true'), '24-hour view selected');
});

await step('did-you-feel-it: answer and newest recorded quake', async () => {
  await go('/did-you-feel-it?place=new-york');
  await waitMain(/Yes, probably: the latest felt near|No felt earthquakes within 300 miles/);
  const fresh = await page.$('#fresh-heading');
  if (fresh) expect(/Newest quake recorded nearby: M/.test(await fresh.evaluate((h) => h.textContent)), 'newest recorded quake shown');
});

await step('earthquake-size-comparer: typed magnitude', async () => {
  await go('/earthquake-size-comparer?a=m6&b=m8');
  await waitMain(/is the bigger one/);
  await page.$eval('input[type="number"]', (e) => { e.focus(); e.select(); });
  await page.keyboard.type('6.4');
  await waitMain(/Magnitude 6\.4/);
  expect(page.url().includes('a=m6.4'), 'typed magnitude kept in the URL');
  const t = await mainText();
  expect(/1,000 Hiroshima bombs/.test(t), 'M8 shown as about 1,000 Hiroshima bombs');
  expect(/about once a year/.test(t), 'M8 frequency from USGS yearly averages');
});

await step('VEI: calculator, comparer and famous list', async () => {
  await go('/volcano-vei');
  await waitMain(/VEI from an eruption’s volume/);
  expect(/VEI 5/.test(await page.$eval('#vei-result', (e) => e.textContent)), '1 km³ is VEI 5');
  await page.$eval('#calc-heading ~ form input[type=number]', (e) => { e.focus(); e.select(); });
  await page.keyboard.type('150');
  await page.waitForFunction(() => /VEI 7/.test(document.querySelector('#vei-result')?.textContent ?? ''), { timeout: 5000 });
  expect(/Tambora.*roughly 100 times as much rock and ash as Mount St. Helens/.test(await page.$eval('#cmp-result', (e) => e.textContent)), 'default comparison');
  expect((await page.$$('#famous-list li')).length === 17, '17 famous eruptions');
  expect((await page.$$('main tbody tr')).length === 9, 'still nine table rows');
});

await step('Earth’s layers: depth explorer and layer table', async () => {
  await go('/earth-layers');
  await waitMain(/Go down: what it is like at any depth/);
  expect(/At 2,891 km.*outer core.*liquid/.test(await page.$eval('#depth-result', (e) => e.textContent)), 'default depth at the core');
  await (await page.waitForSelector('xpath/.//button[normalize-space()="The centre"]')).click();
  await page.waitForFunction(() => /364\.1 GPa/.test(document.querySelector('#depth-result')?.textContent ?? ''), { timeout: 5000 });
  expect(/inner core/.test(await page.$eval('#depth-result', (e) => e.textContent)), 'centre is inner core');
  expect(/Share of mass/.test(await mainText()), 'layer table');
});

await step('rocks under me: rock kind and age in Earth’s story', async () => {
  await go('/rocks-under-me?place=new-york');
  await waitMain(/Metamorphic rock/);
  await waitMain(/Formed after the first plants reached land and before the first dinosaurs/);
  expect(/How old, in Earth’s story/.test(await mainText()), 'timeline heading');
});

await step('fossils near me: through time and collecting rules', async () => {
  await go('/fossils-near-me?place=new-york');
  await waitMain(/Through time: what the world was like/);
  const p = await page.$eval('#periods', (e) => e.textContent);
  expect(/Paleogene/.test(p) && /Cretaceous20 records/.test(p) && /Ordovician/.test(p), 'periods counted');
  expect(p.indexOf('Paleogene') < p.indexOf('Ordovician'), 'youngest first');
  expect(/Can I collect fossils\?/.test(await mainText()), 'collecting rules');
});

await step('elevation: the land around you', async () => {
  await go('/elevation?place=new-york');
  await waitMain(/The land around you/);
  const a = await page.$eval('#around', (e) => e.textContent);
  expect(/587 ft \(179 m\)/.test(a) && /north/.test(a), 'highest point and direction from the mock grid');
  expect(/right here/.test(a) && /0% of the land around/.test(a), 'lowest is here');
});

await step('tornado history: full table with rating filter', async () => {
  await go('/tornado-history?place=denver');
  await waitMain(/Every tornado within 25 miles/);
  expect((await page.$('#tor-min')) !== null && (await page.$('#tor-sort')) !== null, 'rating and order pickers exist');
  expect((await page.$$eval('[aria-label="Tornado table, scrolls sideways"] tbody tr', (r) => r.length)) > 0, 'table has rows');
  expect(/years on record/.test(await mainText()), 'yearly odds line shown');
  await page.select('#tor-min', '5');
  await waitMain(/tornado(es)? *\.|None at this rating\./);
});

await step('hail history: hail days table filters by year', async () => {
  await go('/hail-history?place=denver');
  await waitMain(/Every hail day within 10 miles/);
  const years = await page.$$eval('#hail-year option', (o) => o.map((x) => x.value).filter(Boolean));
  expect(years.length > 0, 'year picker lists years');
  await page.select('#hail-year', years[0]);
  await waitMain(/hail days?(, showing the newest 25)?\.|No hail days match\./);
  expect(/In the last 20 years/.test(await mainText()), 'last-20-years line shown');
});

await step('disaster declarations: can I still apply box, decade chart, type filter', async () => {
  await go('/disaster-declarations?place=new-york');
  await waitMain(/Can people in Test County still apply for FEMA help\?/);
  await waitMain(/By decade/);
  expect((await page.$('#decl-kind')) !== null, 'event type filter exists');
  await page.select('#decl-kind', 'Hurricane');
  await waitMain(/Remnants of hurricane ida/i);
});

await step('hurricane history: yearly odds, months, strength filter', async () => {
  await go('/hurricane-history?place=new-york');
  await waitMain(/How often in a given year/);
  await waitMain(/When in the year/);
  const btn = (await page.$$('main button[aria-pressed]')).at(-1);
  await btn.click();
  await waitMain(/\d+ storms?(, showing the 25 most recent)?\./);
  expect((await page.$('a[href^="/hurricane-seasons?"]')) !== null, 'storm years link to their season');
});

await step('hurricane seasons: compare with another season and ranked table', async () => {
  await go('/hurricane-seasons?year=2024&vs=2005');
  await waitMain(/Against 2005: 2024 had/);
  await waitMain(/Every Atlantic season, ranked/);
  const first = await page.$eval('[aria-label="Season table, scrolls sideways"] tbody tr td:nth-child(2)', (t) => t.textContent.trim());
  expect(first === '1933' || first === '2005', 'top season by energy is 1933 or 2005');
  expect(/is not here yet|has not yet added|under way|ended on/.test(await mainText()), 'pending-season note');
});

await step('floods: near your place', async () => {
  await go('/floods?place=new-york');
  await waitMain(/Near New York/);
  const t = await page.$eval('#near-heading', (h) => h.closest('section').textContent);
  expect(/within 155 miles/.test(t), 'nearby flood answer names the 155-mile range');
  expect(/flash floods/i.test(t), 'nearby section warns about ungauged flash floods');
});

await step('oceans: wetsuit guide', async () => {
  await go('/oceans?place=new-york');
  await waitMain(/What to wear in the water/);
  const rows = await page.$$eval('table tbody tr', (r) => r.map((x) => x.textContent));
  expect(rows.some((r) => /24°C \(75°F\) and up/.test(r)) && rows.some((r) => /Below 10°C \(50°F\)/.test(r)), 'wetsuit table has warm and cold ends');
  expect(rows.some((r) => /3\/2 mm full suit/.test(r)), 'wetsuit table uses the sea-temperature wording');
});

await step('sea level rise map: when NOAA scenarios reach the slider height', async () => {
  await go('/sea-level-rise-map?place=new-york');
  await waitMain(/When could the sea be 3 feet higher\?/);
  const t = await page.$eval('#when-heading', (h) => h.closest('section').textContent);
  expect(/by 2100 under the Intermediate, Intermediate-High and High scenarios; by 2150 under the Intermediate-Low too; not by 2150 under Low\./.test(t), 'NOAA scenario summary for 3 ft');
  expect((await page.$$eval('table td.font-semibold', (c) => c.length)) === 7, 'seven table cells reach 3 ft (NOAA 2022 contiguous US)');
});

await step('sea level: ranked against US gauges and the world', async () => {
  await go('/sea-level?place=new-york');
  await waitMain(/Sea level rise near me/);
  const t = await mainText();
  expect(!/Nearest tide gauge/.test(t) || /worldwide average was about 0.6 inches per decade/.test(t), 'nearest-gauge box compares with the global average');
});

await step('great lakes: at-a-glance table, monthly change and rank', async () => {
  await go('/great-lakes-water-levels');
  await waitMain(/lakes are above their usual level|lakes are below their usual level/);
  const rows = await page.$$('#glance-h ~ div table tbody tr');
  expect(rows.length === 4, `four lakes in the table: ${rows.length}`);
  const t = await mainText();
  expect(/ m\b/.test(t) && /since last month/i.test(t), 'metres and since-last-month column');
  expect(/of the \d+ since 1991/.test(t), 'rank among the same month');
  expect(/(rose|fell) \d+ inch|held steady/.test(t), 'change since last month');
});

await step('coral bleaching: nearest reefs, search and global events', async () => {
  await go('/coral-bleaching?place=new-york');
  await waitMain(/Reefs nearest/);
  const near = await page.$$eval('#near-heading ~ ul > li', (els) => els.map((e) => e.textContent));
  expect(near.length === 3 && /Mock Keys/.test(near[0]) && /km \(\d[\d,]* mi\) away/.test(near[0]), `nearest first: ${near[0]}`);
  await page.type('#reef-search', 'atoll');
  await waitMain(/1 reef region matches/);
  const items = await page.$$eval('#list-heading ~ ul > li', (els) => els.map((e) => e.textContent));
  expect(items.length === 1 && /Fixture Atoll/.test(items[0]), `search result: ${items.length}`);
  expect(/Global bleaching events/.test(await mainText()) && /about 84%/.test(await mainText()), 'global events table');
});

await step('where your rain goes: miles along the way', async () => {
  await go('/where-does-my-rain-go?place=new-york');
  await waitMain(/Along the way/);
  const legs = await page.$$eval('#legs-heading ~ ol > li', (els) => els.map((e) => e.textContent));
  expect(legs.length === 5, `start, three rivers, outlet: ${legs.length}`);
  expect(/Mile 0/.test(legs[0]) && /Mile 32/.test(legs[1]) && /Yahara River/.test(legs[1]), `first leg: ${legs[1]}`);
  expect(/Mile 127/.test(legs[2]) && /Rock River/.test(legs[2]) && /Mile 636/.test(legs[3]) && /Mississippi River/.test(legs[3]), 'rivers with miles');
  expect(/Mile 938/.test(legs[4]) && /Reaches the Gulf of Mexico/.test(legs[4]), `outlet: ${legs[4]}`);
});

await step('water cycle: diagram, yearly flows and residence times', async () => {
  await go('/water-cycle');
  await waitMain(/How much water moves each year/);
  expect(!!(await page.$('main svg[role="img"][aria-label^="Diagram of the yearly water cycle"]')), 'labelled diagram');
  const t = await mainText();
  expect(/486,000 km³/.test(t) && /95 cm/.test(t) && /every 9 to 10 days/.test(t), 'flows worked out');
  expect((await page.$$('#stay-heading ~ table tbody tr')).length === 10 && /20,000 years/.test(t), 'residence table');
});

await step('carbon cycle: carbon in the air now and natural flows', async () => {
  await go('/carbon-cycle');
  await waitMain(/billion tonnes of carbon/);
  const t = await mainText();
  expect(/Carbon in the air now/.test(t) && /more than at 280 ppm before industry/.test(t), 'live air carbon box');
  expect((await page.$$('#moves-heading ~ ul > li')).length === 7, 'seven natural processes');
  expect(/37,000 GtC/.test(t) && /15 to 40%/.test(t), 'stores kept, lifetime added');
});

await step('methane: growth chart, decades and full table', async () => {
  await go('/methane');
  await waitMain(/How fast it is rising/);
  expect(await page.$('svg[aria-label^="Yearly rise in methane"]') !== null, 'yearly rise chart is drawn');
  expect(await page.$eval('main', (m) => /Average rise per year, by decade/.test(m.textContent)), 'decade list shown');
  expect(await page.$eval('main', (m) => /Show every year since \d{4}/.test(m.textContent)), 'every-year table toggle present');
});

await step('greenland-melt: seasons compared table', async () => {
  await go('/greenland-melt');
  await waitMain(/Seasons compared/);
  const rows = await page.$$eval('[aria-label="Melt seasons compared, scrollable"] tbody tr', (r) => r.map((x) => x.querySelector('th').textContent));
  expect(rows.includes('2012 (record)') && rows.includes('1981–2010 median'), 'table has 2012 and median rows');
  expect(rows.length >= 3, 'at least three seasons compared');
});

await step('global-temperature: month by month and warming rate', async () => {
  await go('/global-temperature');
  await waitMain(/month by month/);
  const n = await page.$$eval('[aria-label$="month by month, scrollable"] tbody tr', (r) => r.length);
  expect(n >= 1 && n <= 12, 'one row per month of the latest year');
  expect(await page.$eval('main', (m) => /How fast the world is warming/.test(m.textContent) && /per decade/.test(m.textContent)), 'warming rate section shown');
});

await step('climate: CO2 growth figures and links to climate pages', async () => {
  await go('/climate');
  await waitMain(/Against before the industrial age/);
  expect(await page.$eval('main', (m) => /How fast carbon dioxide is rising, by decade/.test(m.textContent)), 'CO2 decade list shown');
  for (const href of ['/methane', '/global-temperature', '/ozone-layer', '/greenland-melt']) {
    expect(await page.$(`main a[href="${href}"]`) !== null, `links to ${href}`);
  }
});

await step('ozone-layer: latest year rank and every-year table', async () => {
  await go('/ozone-layer');
  await waitMain(/largest ozone hole in \d+ years of records/);
  const n = await page.$$eval('[aria-label="Ozone hole every year, scrollable"] tbody tr', (r) => r.length);
  expect(n > 40, 'table lists every year since 1979');
});

await step('sky-chart: date and time picker fixes the moment', async () => {
  await go('/sky-chart?place=new-york&at=2027-01-15T02:30:00.000Z');
  await waitMain(/Back to now/);
  const v = await page.$eval('main input[type="date"]', (e) => e.value);
  expect(v === '2027-01-14', 'date input shows the local date of ?at= (New York)');
  const t = await page.$eval('main input[type="time"]', (e) => e.value);
  expect(t === '21:30', 'time input shows the local clock time');
});
await step('sky-chart: planets below the horizon with rise times', async () => {
  await go('/sky-chart?place=new-york&at=2027-01-15T17:00:00.000Z');
  await waitMain(/Below the horizon at/);
  const txt = await page.$eval('main', (e) => e.textContent);
  expect(/rises \d/.test(txt), 'at least one body lists a rise time');
});
await step('sun-today: flare activity section', async () => {
  await go('/sun-today');
  await waitMain(/How active is the Sun today\?/);
  await waitMain(/X-ray level is/);
  expect(!!(await page.$('#flares-heading')), 'flares section heading present');
});
await step('deep-sky-tonight: night picker, moon-down time and size column', async () => {
  await go('/deep-sky-tonight?place=new-york&date=2027-01-07');
  await waitMain(/on the night of Thursday, January 7, 2027/);
  await waitMain(/Moon stays below the horizon all through the dark hours/);
  const ths = await page.$$eval('main table th[scope="col"]', (a) => a.map((e) => e.textContent));
  expect(ths.includes('Size'), 'Size column present');
});
await step('deep-sky-tonight: full-Moon night offers next new Moon', async () => {
  await go('/deep-sky-tonight?place=new-york&date=2027-01-22');
  await waitMain(/The Moon is up for all of the dark hours/);
  await waitMain(/The next new Moon is on/);
  expect(!!(await page.$('main button.underline')), 'Show that night button present');
});
await step('bright-satellites: 3-day switch', async () => {
  await go('/bright-satellites?place=new-york&days=3');
  await waitMain(/Next 3 days/);
  const pressed = await page.$eval('main [aria-label="How far ahead"] button[aria-pressed="true"]', (e) => e.textContent);
  expect(pressed === 'Next 3 days', '3-day button is pressed');
  await waitMain(/in the next 3 days/);
});
await step('iss-transits: Tiangong included and 100-mile option', async () => {
  await go('/iss-transits?place=new-york&r=100');
  await waitMain(/International Space Station or China’s Tiangong station/);
  const pressed = await page.$eval('main [aria-label="How far you would travel"] button[aria-pressed="true"]', (e) => e.textContent);
  expect(pressed === '100 miles', '100-mile button pressed from ?r=100');
  await waitMain(/within 100 miles of New York in the next 7 days/);
});

await step('planet-conjunctions: where to look from your place', async () => {
  await go('/planet-conjunctions?place=new-york');
  await waitMain(/you can see from New York in the next two years/);
  const t = await mainText();
  expect(/From New York: (best around|too low in the twilight)/.test(t), 'per-place viewing line on each pairing');
  expect(/in the (evening|morning) sky, in [A-Z]/.test(t), 'morning/evening sky and constellation shown');
  expect(/The Moon passing the planets, next 12 months/.test(t), 'Moon passes section present');
  expect(!!(await page.$('input[type="checkbox"]')), 'Uranus and Neptune checkbox present');
});

await step('retrograde: check a date', async () => {
  await go('/retrograde?d=2027-02-20');
  await waitMain(/On Saturday, February 20, 2027: .*retrograde/);
  const t = await mainText();
  expect(/Mercury: Feb 9, 2027 to Mar 3, 2027/.test(t), 'Mercury loop for that date');
  expect(/Mars: Jan 10, 2027 to Apr 1, 2027/.test(t), 'Mars loop for that date');
});

await step('milky-way-calendar: season and monthly table', async () => {
  await go('/milky-way-calendar?place=new-york');
  await waitMain(/Milky Way core season from New York/);
  expect((await page.$$eval('main table tbody tr', (r) => r.length)) >= 12, 'a row for each month');
});

await step('moon-distance: distance on another date', async () => {
  await go('/moon-distance?t=2016-11-14T06:23');
  await waitMain(/On Monday, November 14, 2016 at 6:23/);
  const t = await mainText();
  expect(/Previous perigee: Nov 14, 2016/.test(t), 'apsides either side of the chosen moment');
  expect(/(Moving away|Coming closer) at about [\d,]+ mph/.test(t), 'rate of change shown');
  expect(/Closest of the next 12 months/.test(t), 'year extremes shown');
});

await step('moon-map-tonight: another night and southern view', async () => {
  await go('/moon-map-tonight?d=2027-01-15&view=south');
  await waitMain(/Friday, January 15, 2027: First quarter/);
  const t = await mainText();
  expect(/The week ahead on the terminator/.test(t), 'week-ahead list present');
  expect(/Ptolemaeus \(sunrise\)/.test(t), 'central craters on the sunrise line at first quarter');
  expect(/South up/.test(await page.$eval('main svg[role="img"]', (s) => s.getAttribute('aria-label'))), 'map turned for the southern hemisphere');
});

await step('brightest-stars: up tonight from your place', async () => {
  await go('/brightest-stars?place=new-york');
  await waitMain(/From New York: \d+ of the 25 (is|are) up/);
  const t = await mainText();
  expect(/never rise this far north: .*Canopus/.test(t), 'Canopus listed as never rising from New York');
  expect(t.includes('Alpha Centauri') && !/\d+\s*Toliman/.test(t), 'Alpha Centauri counted once, Toliman not ranked on its own');
  expect(t.includes('arc to Arcturus'), 'how-to-find notes shown');
});

await step('nearest-stars: table of all systems within 13 light years', async () => {
  await go('/nearest-stars?place=new-york');
  await waitMain(/All 27, nearest first/);
  expect((await page.$$eval('main table tbody tr', (r) => r.length)) === 27, 'table has 27 systems');
  const t = await mainText();
  expect(t.includes('DX Cancri') && t.includes('GJ 1061'), 'missing systems added');
  expect(/Alpha Centauri \(incl\. Proxima\).*Never rises here/s.test(await page.$eval('main table', (x) => x.textContent)), 'Alpha Centauri never rises from New York');
});

await step('dark-sky-places: forecast link for each place', async () => {
  await go('/dark-sky-places?place=new-york');
  await waitMain(/Closest to New York/);
  expect((await page.$$eval('main a[href^="/stargazing-forecast?lat="]', (a) => a.length)) >= 13, 'a stargazing forecast link per listed place');
});

await step('night-sky-on-my-birthday: Sun constellation and later planets', async () => {
  await go('/night-sky-on-my-birthday?place=new-york&d=2000-12-05&t=21:00');
  await waitMain(/The Sun was in front of Ophiuchus/);
  expect(/The Sun set at .* and rose again at /.test(await mainText()), 'sunset and sunrise shown');
});

await step('past-eclipses: local times and last eclipse answer', async () => {
  await go('/past-eclipses?place=new-york');
  await page.waitForFunction(() => /Last solar eclipse: /.test(document.querySelector('main')?.textContent ?? ''), { timeout: 60000 });
  const t = await mainText();
  expect(/April 8, 2024.*Partial solar eclipse, [89]\d% of the Sun covered/s.test(t), '2024 eclipse listed with coverage');
  expect(/greatest at \d{1,2}:\d{2}\s?[AP]M with the Sun \d+° up/.test(t), 'local time and Sun height shown');
  expect(/No total or annular solar eclipse has passed over New York since 1950/.test(t), 'no central eclipse over New York');
});

await step('planet-weight-age: answer, jump column and more worlds', async () => {
  await go('/planet-weight-age?w=150&u=lb&more=1');
  await waitMain(/150 lb on Earth is 24 lb on the Moon, 57 lb on Mars and 354 lb on Jupiter/);
  const t = await mainText();
  expect(t.includes('4,194 lb') && t.includes('Titan (moon of Saturn)'), 'Sun and big moons added with the switch');
  expect(/jump reaches/.test(t) && t.includes('10 ft'), 'jump column');
});

await step('light-travel-time: date picker and closest/farthest table', async () => {
  await go('/light-travel-time?date=2035-09-11&u=km');
  await waitMain(/On September 11, 2035, sunlight took/);
  await page.waitForFunction(() => !document.querySelector('main').textContent.includes('Working out'), { timeout: 20000 });
  const t = await mainText();
  expect(t.includes('Radio there and back') && t.includes('Sunlight reaches it in'), 'round-trip and sunlight columns');
  expect(/Closest and farthest, \d{4} to \d{4}/.test(t) && t.includes(' km'), 'range table rendered in km');
});

await step('cosmic-timeline: converter and lifetime', async () => {
  await go('/cosmic-timeline');
  await waitMain(/66 million years ago falls on December 30/);
  const t = await mainText();
  expect(t.includes('Your 30 years take up the last 0.07 seconds'), 'lifetime on the calendar');
  expect(t.includes('The first flowering plants'), 'new milestones listed');
});

await step('sunrise-on-other-planets: comparison table', async () => {
  await go('/sunrise-on-other-planets');
  await waitMain(/Sunrise on each world at a glance/);
  expect((await page.$$eval('#compare-heading ~ div table tbody tr', (r) => r.length)) === 10, 'ten worlds in the comparison table');
  const t = await mainText();
  expect(t.includes('2.1 minutes') && t.includes('west'), 'Earth sunrise length and west-rising worlds');
});

await step('leap-seconds: clocks and full table', async () => {
  await go('/leap-seconds');
  await waitMain(/Atomic time, GPS time and UTC right now/);
  const t = await mainText();
  expect(t.includes('18 s ahead of UTC') && t.includes('37 s ahead of UTC'), 'GPS and TAI offsets');
  expect((await page.$$eval('details table tbody tr', (r) => r.length)) === 27, 'all 27 leap seconds in the table');
});

await step('astrophotography: lens table and target picker', async () => {
  await go('/astrophotography-calculator?s=ff&f=24&n=2.8&mp=24&d=0');
  await waitMain(/Every lens on this camera/);
  const t = await mainText();
  expect(/NPF rule \(sharp at full size\)12 s/.test(t) && /500 rule \(fine for small prints and phones\)21 s/.test(t), 'NPF 12 s and 500 rule 21 s');
  expect(/6\.1 px/.test(t), '500-rule drift of about 6 pixels shown');
  expect((await page.$$eval('main table tbody tr', (r) => r.length)) === 9, 'nine lenses in the table');
  expect((await page.$$('main select')).length === 2, 'sensor and target pickers present');
});
await step('shadow-length: chosen date, hourly table, height finder', async () => {
  await go('/shadow-length?place=new-york&d=2026-06-21');
  await waitMain(/Hour by hour, Sunday, June 21, 2026/);
  const t = await mainText();
  expect(/solar noon/.test(t), 'solar noon line shown');
  expect((await page.$$eval('main table tbody tr', (r) => r.length)) >= 12, 'daylight hours listed');
  expect(/How tall is it\?/.test(t), 'height-from-shadow tool present');
  await go('/shadow-length?place=new-york&u=m');
  await waitMain(/Height of the object \(meters\)/);
});
await step('telescope-calculator: Barlow and eyepiece table', async () => {
  await go('/telescope-calculator?a=130&f=650&e=6&v=52&b=2');
  await waitMain(/Every eyepiece on this telescope/);
  const t = await mainText();
  expect(/217×/.test(t), '2x Barlow with 6 mm gives 217x');
  expect(/What fits in the view/.test(t) && /Full Moon/.test(t), 'field-fit list shown');
  expect((await page.$$eval('main table tbody tr', (r) => r.length)) === 9, 'nine eyepieces listed');
});
await step('asteroid-impact-calculator: ground impact and air burst preset', async () => {
  await go('/asteroid-impact-calculator?d=1000&v=17&t=stony&a=45');
  await waitMain(/How far the air blast does damage/);
  const t = await mainText();
  expect(/magnitude 7\.8/.test(t), 'seismic magnitude 7.8 for 1 km at 17 km/s');
  expect(/once every 537,000 years/.test(t), 'recurrence shown');
  expect(/Windows shatter/.test(t), 'blast table shown');
  await go('/asteroid-impact-calculator');
  await waitMain(/Try:/);
  await page.evaluate(() => [...document.querySelectorAll('main button')].find((b) => /Chelyabinsk/.test(b.textContent ?? ''))?.click());
  await waitMain(/Tunguska blast of\s+1908 flattened/);
  expect(page.url().includes('d=19'), 'preset sets diameter in URL');
});
await step('moon-phase-on-my-birthday: nearest phases and next birthdays', async () => {
  await go('/moon-phase-on-my-birthday?d=1969-07-20');
  await waitMain(/The Moon on your next birthdays/);
  const t = await mainText();
  expect(/new Moon of July 14, 1969/.test(t), 'nearest new Moon named');
  expect(/full Moons have passed since then/.test(t), 'full-Moon count shown');
  expect((await page.$$eval('main table tbody tr', (r) => r.length)) === 10, 'ten birthdays listed');
});

await step('spacecraft: Voyager 2 card, at-a-glance table, instrument status', async () => {
  await go('/spacecraft');
  await waitMain(/Voyager 2 is now/);
  expect((await page.$$('#table-heading + div tbody tr')).length === 16, 'at-a-glance table has 16 rows');
  expect((await page.$$('#instr-heading ~ div tbody tr')).length === 10, '10 Voyager instruments');
  await waitMain(/of its 10 science instruments still on/);
});

await step('moon landing sites: sunlight at the site, full table', async () => {
  await go('/moon-landing-sites');
  await waitMain(/Apollo 11, 1969/);
  expect(/^(The Sun is up at the site now; it sets there|It is night at the site now; the Sun rises there) /.test(await text('[data-testid="site-sun"]')), 'site sunlight line');
  expect((await page.$$('#all-heading ~ div tbody tr')).length === 25, '25 near-side landings in the table');
  await waitMain(/Chang’e 6 \(China, 2024\)/);
  await page.evaluate(() => [...document.querySelectorAll('main tbody th button')].find((b) => /Apollo 17/.test(b.textContent ?? ''))?.click());
  await waitMain(/Apollo 17, 1972/);
});

await step('satellite catalog: examples, years in orbit and inclination', async () => {
  await go('/satellite-catalog');
  await waitMain(/Every piece of the ISS’s first launch/);
  await go('/satellite-catalog?q=hubble');
  await waitMain(/1 result for “hubble”/);
  await waitMain(/\d+ years in orbit/);
  await waitMain(/tilted 28\.5° to the equator/);
});

await step('mars rover photos: sol today and sol/date converter', async () => {
  await go('/mars-rover-photos');
  await waitMain(/Perseverance in Jezero Crater today/);
  expect(/Sol \d/.test(await text('[data-testid="sol-now-Curiosity"]')), 'Curiosity sol today');
  expect(/sol 1000 ran from .*2023/.test(await text('[data-testid="sol-to-date"]')), 'Perseverance sol 1000 is in 2023');
});

await step('webb images: where Webb is now, instrument filter', async () => {
  await go('/webb-images');
  await waitMain(/Test Galaxy Field \(NIRCam Image\)/);
  await page.waitForFunction(() => /\d[\d,]+ km/.test(document.querySelector('[data-testid="webb-where"]')?.textContent ?? ''), { timeout: 15000 });
  await waitMain(/What each instrument sees/);
  await page.evaluate(() => [...document.querySelectorAll('main [role=group] button')].find((b) => b.textContent === 'MIRI')?.click());
  expect((await page.$$('main ul li img')).length === 1, 'MIRI filter leaves one release');
});

await step('radio blackout: bands at your place, flare list and R scale', async () => {
  await go('/radio-blackout?place=new-york');
  await waitMain(/Shortwave radio at your place/);
  await waitMain(/(It is night in New York|The Sun is \d+° up in New York)/);
  await waitMain(/Flares in the past 7 days/);
  await waitMain(/R3 Strong/);
});

await step('fireballs: nearest to your place and the year table', async () => {
  await go('/fireballs?place=new-york');
  await waitMain(/The closest one on record to New York exploded 7,401 km to the west on Nov 2, 2026/);
  await waitMain(/None in the record came within 1,000 km/);
  await waitMain(/2 fireballs in 2026/);
  await page.select('#fb-year', '2013');
  await waitMain(/1 fireball in 2013/);
  await page.select('#fb-year', 'all');
  await page.select('#fb-sort', 'energy');
  const first = await page.$eval('main [aria-label="Fireball reports, scrollable"] tbody tr', (el) => el.textContent ?? '');
  expect(/440 kilotons/.test(first), 'most energetic first');
});

await step('gravitational waves: catalogue totals, months and all alerts', async () => {
  await go('/gravitational-waves');
  await waitMain(/490 confident detections in all, as of the GWTC-6\.0 catalogue/);
  await waitMain(/Alerts per month/);
  await waitMain(/Show all 2 alerts, weak ones included/);
  expect(!(await text('main')).includes('S250901x'), 'retracted alert still hidden');
});

await step('launch history: tallies and filters', async () => {
  await go('/launch-history');
  await waitMain(/launches a week/);
  await waitMain(/By rocket/);
  await waitMain(/By launch company/);
  await page.select('#launch-outcome', 'failed');
  await waitMain(/1 launch shown/);
  await page.select('#launch-outcome', 'all');
  await page.select('#launch-company', 'Test Launch Company');
  await waitMain(/1 launch shown/);
});

await step('space junk: shares and untracked debris by size', async () => {
  await go('/space-junk');
  await waitMain(/Dead satellites: 3,000 \(9%\)/);
  await waitMain(/below 2,000 km: 29,000 \(83%\)/);
  await waitMain(/230 million/);
  await waitMain(/The worst single events/);
});

await step('city page: local time, clock change, twilight and weather tile', async () => {
  await go('/cities/united-kingdom/london');
  await waitMain(/London: sunrise, sunset, Moon and sky/);
  await page.waitForFunction(() => /^Local time: \d{1,2}:\d\d [AP]M, .*\(UTC\+[01]/.test(document.querySelector('#city-clock')?.textContent ?? ''), { timeout: 15000 });
  expect(/Clocks go (forward|back) on/.test(await text('#city-clock-change')), 'next clock change');
  await waitMain(/First light/);
  await waitMain(/Solar noon/);
  await waitMain(/(longer|shorter) than yesterday/);
  await waitMain(/Next full moon/);
  expect(await page.$('#city-weather'), 'weather tile');
  await go('/cities/japan/tokyo');
  await page.waitForFunction(() => /Tokyo does not change its clocks/.test(document.querySelector('#city-clock-change')?.textContent ?? ''), { timeout: 15000 });
});

await step('city page: day-by-day month table with month buttons', async () => {
  await go('/cities/united-kingdom/london?month=2027-06');
  await page.waitForSelector('#city-month tbody tr', { timeout: 15000 });
  const rows = await page.$$eval('#city-month tbody tr', (r) => r.length);
  expect(rows === 30, 'June rows: ' + rows);
  const june21 = await page.$eval('#city-month tbody tr:nth-child(21)', (r) => r.textContent ?? '');
  expect(/4:4\d AM \(4\d°\)/.test(june21) && /16 h 3\d min/.test(june21), 'London 21 June: ' + june21);
  await page.click('#city-month button:last-of-type');
  await page.waitForFunction(() => document.querySelectorAll('#city-month tbody tr').length === 31);
  await go('/es/ciudades/spain/madrid');
  await waitMain(/Amanecer y atardecer en Madrid, día a día/);
});

await step('city page: time zone question', async () => {
  await go('/cities/united-kingdom/london');
  await page.waitForSelector('#faq h3');
  const t = await text('#faq');
  expect(/What time zone is London in\?/.test(t) && /London is on Greenwich Mean Time .*forward an hour on March 28 and back on October 31, 2027/.test(t), 'London zone: ' + t.slice(0, 400));
});

await step('country page: yearly daylight range, clocks now and questions', async () => {
  await go('/cities/japan');
  await waitMain(/Shortest to longest day/);
  expect(/Sapporo.*9h 0\dm – 15h 2\dm/.test(await text('#country-cities')), 'Sapporo range');
  await page.waitForFunction(() => /\(UTC\+9\): Chiba, .*Kobe, .*Osaka, .*Sapporo, .*Tokyo, Yokohama/.test(document.querySelector('#country-time-now')?.textContent ?? ''), { timeout: 15000 });
  const t = await text('#faq');
  expect(/Which city in Japan has the longest days\?/.test(t) && /All 17 cities on this page are on Japan Standard Time: UTC\+9 all year/.test(t), 'Japan answers');
  await go('/cities/united-states');
  await page.waitForFunction(() => document.querySelectorAll('#country-time-now li').length >= 5, { timeout: 15000 });
  expect(/What time zone is the United States in\?/.test(await text('#faq')), 'US question');
});

await step('constellation: tonight from your place and facts', async () => {
  await go('/constellations/orion?place=new-york');
  await waitMain(/Tonight from New York/);
  const t = await mainText();
  expect(/594 square degrees, the 26th largest of the 88/.test(t), 'size and rank shown');
  expect(/Bordering constellations/.test(t) && /Monoceros/.test(t), 'neighbours listed');
  expect(/Rigel\s*0\.2\s*blue-white\s*about 860 light years/.test(t), 'star table with distance');
  expect(/M42/.test(t) && /Orion Nebula/.test(t), 'deep-sky table');
  expect(!!(await page.$('#con-tonight[aria-live="polite"]')), 'tonight result is a live region');
});
await step('constellation: never rises, and the signpost hop', async () => {
  await go('/constellations/crux?place=new-york');
  await waitMain(/None of it rises from here\. It can be seen from south of 34° N\./);
  await go('/constellations/lynx?place=new-york');
  await waitMain(/about 16° from Castor/);
});
await step('constellation: faint constellation and translated page', async () => {
  await go('/constellations/mensa?place=new-york');
  await waitMain(/None of its stars is brighter than magnitude 5/);
  await go('/de/sternbilder/crux?place=new-york');
  await waitMain(/Benachbarte Sternbilder/);
  const t = await mainText();
  expect(/Offener Sternhaufen/.test(t) && /Heute Nacht von New York aus/.test(t), 'German words on the new sections');
});
await step('month page: keyword-first title', async () => {
  await go('/month/2026-12');
  expect(/December 2026 night sky/.test(await page.title()), 'title leads with the month night sky');
});

await step('cities: UK country page lists its big cities', async () => {
  await go('/cities/united-kingdom');
  await waitMain(/Manchester/);
  const n = await page.$$eval('#country-cities a[href^="/cities/united-kingdom/"]', (a) => a.length);
  expect(n >= 5, 'UK page lists at least 5 cities');
});
await step('cities: Germany in German lists München and Köln', async () => {
  await go('/de/staedte/germany');
  await waitMain(/München/);
  expect(/Köln/.test(await mainText()), 'Cologne shows as Köln');
});
await step('cities: new city page and shared-name title', async () => {
  await go('/cities/canada/hamilton-ca');
  await waitMain(/Hamilton/);
  expect((await page.title()).includes('Hamilton, Canada'), 'title names the country for a shared city name');
});
await step('cities: old slug still works and list shows the count', async () => {
  await go('/cities/kazakhstan/nur-sultan');
  await waitMain(/Astana/);
  await go('/cities');
  await waitMain(/998 cities/);
});

await step('constellation: story behind the name', async () => {
  await go('/constellations/andromeda');
  await waitMain(/The story behind the name/);
  const p = await page.$eval('#story-heading + p', (e) => e.textContent);
  expect(/chained to a rock/.test(p) && /Perseus/.test(p), 'Andromeda story text shown');
  await go('/constellations/orion');
  await waitMain(/The story behind the name/);
});

await step('sea-level: nearest gauge year by year', async () => {
  await go('/sea-level?place=new-york');
  await waitMain(/year by year/);
  expect(await page.$$eval('main button', (bs) => bs.some((b) => /Show every year \(\d+\)/.test(b.textContent || ''))), 'yearly table toggle is shown');
  expect((await page.$('main svg[aria-label^="Yearly average sea level"]')) !== null, 'yearly chart has an accessible label');
  expect(/Highest month on record/.test(await mainText()), 'record high/low sentence');
});
await step('floods: NWS forecast crest near the place', async () => {
  await go('/floods?place=new-york');
  await waitMain(/NWS forecast: crest of 14\.6 ft \(moderate flooding\)/);
  const t = await mainText();
  expect(/back below flood stage around/.test(t), 'says when it drops below flood stage');
  expect(/river forecast centers/.test(t), 'forecast credit line');
});

await step('events: what each kind of event is', async () => {
  await go('/events');
  await waitMain(/What each kind of event is/);
  const t = await mainText();
  expect(/64 knots \(119 km\/h, 74 mph\)/.test(t) && /A23a/.test(t), 'storm and iceberg explainers shown');
});
await step('asteroids: how close is close table', async () => {
  await go('/asteroids');
  await waitMain(/How close is close\?/);
  expect((await page.$$('#distance-scale tbody tr')).length === 6, 'six reference distances');
  expect(/19\.5/.test(await page.$eval('#distance-scale', (t) => t.textContent)), '0.05 au is 19.5 lunar distances');
});
await step('launch history: orbit types and success rates', async () => {
  await go('/launch-history');
  await waitMain(/Where the rockets go: orbit types/);
  expect((await page.$$('#orbit-types tbody tr')).length === 7, 'seven orbit rows');
  expect(/as high as 26% at 95% confidence/.test(await mainText()), 'clean-record bound for 10 flights');
});
await step('stargazing: score examples', async () => {
  await go('/stargazing-forecast?place=new-york');
  await waitMain(/How cloud, Moon and darkness combine/);
  const rows = await page.$$eval('#score-examples tbody tr', (r) => r.map((x) => x.textContent));
  expect(rows.length === 6 && /100Excellent/.test(rows[0]) && rows.some((r) => /30Poor/.test(r)), 'examples computed by scoreNight');
});
await step('weather: how to read the forecast', async () => {
  await go('/weather?place=new-york');
  await waitMain(/How to read the forecast/);
  expect(/a slight chance is 10 to 20%/.test(await mainText()), 'rain-chance words explained');
});
await step('place: parts table', async () => {
  await go('/place?place=new-york');
  await waitMain(/What this page covers, and how far it looks/);
  expect((await page.$$('#place-parts tbody tr')).length === 10, 'ten parts listed');
});
await step('month: what to look for and planets table', async () => {
  await go('/month/2026-08');
  await waitMain(/What to look for this month/);
  const t = await page.$eval('#look-for', (s) => s.textContent);
  expect(/Main event: Total solar eclipse, 12 August/.test(t) && /Sturgeon Moon/.test(t), 'summary built from the sky events');
  expect((await page.$$('#planets-month tbody tr')).length === 5, 'five bright planets');
  await go('/es/mes/2026-08');
  await waitMain(/Qué ver este mes/);
  expect(/Luna del Esturión/.test(await page.$eval('#look-for', (s) => s.textContent)), 'Spanish full moon name');
});
await step('full moon: sky facts and month summary', async () => {
  await go('/full-moons/december?place=new-york');
  await waitMain(/This full Moon in the sky/);
  expect(/Seen from 40° N .* climbs to about \d+°/.test(await page.$eval('#moon-sky-facts', (s) => s.textContent)), 'height computed');
  expect((await page.$('#look-for')) !== null, 'what else to look for summary present');
});

await step('translations t12: water cycle, wind, Yellowstone, widgets, Webb', async () => {
  await go('/es/ciclo-del-agua');
  await waitMain(/El ciclo del agua/);
  expect((await mainText()).includes('Cada año caen en la Tierra unos 486'), 'computed rain total in Spanish');
  await go('/de/windvorhersage?place=new-york');
  await waitMain(/Windvorhersage für Ihren Ort/);
  expect(/Am windigsten: .+ km\/h|keine Windvorhersage verfügbar|nicht verfügbar/.test(await mainText()), 'windiest hour in km/h');
  await go('/fr/volcan-yellowstone');
  await waitMain(/Yellowstone aujourd’hui/);
  await go('/pt/widgets-gratis');
  await waitMain(/Widgets grátis para o seu site/);
  expect((await mainText()).includes('Copiar o código') && (await page.$eval('textarea', (t) => t.value)).includes('lang=pt'), 'Portuguese buttons and lang=pt in embed code');
  await go('/es/imagenes-telescopio-james-webb');
  await waitMain(/Las últimas imágenes del telescopio Webb/);
});

await step('translations t09: retrograde, shadow, seasons, Ring of Fire, launches', async () => {
  await go('/es/planetas-retrogrados');
  await waitMain(/Próximo Mercurio retrógrado: del \d+ de \p{L}+ de \d{4} al \d+/u);
  expect(!/Next Mercury|days to go|Coming up/.test(await mainText()), 'retrogrados: no English left');
  await go('/pt/comprimento-da-sombra');
  await waitMain(/Hora a hora, hoje/);
  { const t = await mainText(); expect(/Sombra mais curta hoje: ao meio-dia solar, às? \d{1,2}:\d{2}/.test(t) && /\d+,\d metros/.test(t), 'sombra: noon line and metres'); }
  await go('/de/sonnenwende-und-tagundnachtgleiche');
  await waitMain(/Als Nächstes/);
  await go('/fr/ceinture-de-feu-du-pacifique');
  await waitMain(/La ceinture, arc par arc/);
  expect(/Andes \(Amérique du Sud\)/.test(await mainText()), 'ceinture: arcs');
  await go('/es/lanzamientos-de-cohetes');
  await waitMain(/Lanzamientos que podrías ver desde Nueva York/);
});

await step('translations t01', async () => {
  await go('/es/simulador-impacto-asteroide?d=1000'); await waitMain(/Simulador de impacto de asteroide/); expect(/abriría un cráter de unos .* km de diámetro/.test(await mainText()), 'es impact crater');
  await go('/pt/regra-dos-500-astrofotografia'); await waitMain(/regra dos 500/i);
  await go('/de/luftdruck?place=berlin'); await waitMain(/Luftdruck an Ihrem Ort/);
  await go('/es/estrellas-mas-brillantes?place=madrid'); await waitMain(/estrellas más brillantes/); expect(/de las 25 (está|están) a la vista/.test(await mainText()), 'es stars up');
  await go('/de/kohlenstoffkreislauf'); await waitMain(/Der Kohlenstoffkreislauf/);
  await go('/fr/changement-climatique'); await waitMain(/Le dioxyde de carbone au Mauna Loa/);
});
await step('translations t02', async () => {
  await go('/es/punto-de-rocio'); await waitMain(/Calculadora del punto de rocío/); expect(/Punto de rocío: \d+ °C \(\d+ °F\), /.test(await mainText()), 'es dew calc');
  await go('/de/wolkenarten'); await waitMain(/Die zehn Wolkengattungen/);
  await go('/pt/mapa-dia-e-noite'); await waitMain(/Mapa-múndi do dia e da noite/); expect(/\d+ das 17 cidades da tabela estão com o Sol acima do horizonte agora/.test(await mainText()), 'pt cities lit');
  await go('/es/calendario-cosmico'); await waitMain(/La historia del universo en un solo año/); expect((await mainText()).includes('Hace 66 millones de años, en el calendario cósmico, era el 30 de diciembre.'), 'es converter');
  await go('/fr/objets-messier-ce-soir'); await waitMain(/Objets du ciel profond à voir ce soir/);
  await go('/de/korallenbleiche'); await waitMain(/Warnungen vor Korallenbleiche heute/);
});
await step('translations t03', async () => {
  await go('/es/capas-de-la-tierra'); await waitMain(/Las capas de la Tierra/); expect(/estás en el núcleo externo, que es líquido/.test(await mainText()), 'es layers sentence');
  await go('/pt/comparador-de-terremotos'); await waitMain(/Comparador de terremotos/);
  await go('/fr/altitude?place=paris'); await waitMain(/Altitude : à quelle hauteur suis-je/); expect(/L’eau bout à environ/.test(await mainText()), 'fr boiling point');
  await go('/es/fenomeno-el-nino'); await waitMain(/Ahora mismo/);
  await go('/fr/risque-sismique?place=los-angeles'); await waitMain(/Risque sismique chez moi/);
});
await step('translations t04', async () => {
  await go('/es/hora-dorada'); await waitMain(/Hora dorada, hora azul y arcoíris/);
  await go('/pt/exoplanetas'); await waitMain(/Planetas em volta de outras estrelas/);
  await go('/de/feuerkugeln'); await waitMain(/Feuerkugeln/);
  await go('/fr/table-solunaire-peche'); await waitMain(/Table solunaire de pêche et de chasse/); expect(/Aujourd’hui : journée (excellente|bonne|moyenne|faible)/.test(await mainText()), 'day rating in French');
  await go('/de/globale-temperatur'); await waitMain(/Wie warm ist die Welt dieses Jahr/);
  await go('/es/deshielo-de-groenlandia'); await waitMain(/El deshielo de Groenlandia/);
});
await step('translations t05', async () => {
  await go('/es/segundo-intercalar'); await waitMain(/¿Cuántos segundos intercalares has vivido\?/);
  await go('/pt/passagem-da-iss'); await waitMain(/Quando ver a Estação Espacial passar/);
  await go('/fr/lancements-recents'); await waitMain(/Lancements de fusées récents/);
  expect(!/Where the rockets go/.test(await mainText()), 'no English section on the French launch page');
  await go('/es/magnitud-de-un-terremoto'); await waitMain(/¿Qué es la magnitud de un terremoto\?/); expect((await mainText()).includes('Un terremoto de magnitud 7,0 libera unas 31,6 veces más energía que uno de magnitud 6,0'), 'es calculator sentence');
  await go('/de/winterhaertezone'); await waitMain(/Welche Winterhärtezone habe ich\?/);
});
await step('translations t06', async () => {
  await go('/es/contaminacion-luminica'); await waitMain(/Qué tan oscuro es mi cielo/);
  await go('/pt/quanto-tempo-a-luz-leva'); await waitMain(/Quanto tempo a luz leva/);
  await go('/de/magnetische-deklination'); await waitMain(/Magnetische Deklination an Ihrem Ort/);
  await go('/de/datenquellen-und-methodik'); await waitMain(/Datenquellen und Methodik/); expect(/Kein offizielles Warnsystem/.test(await mainText()), 'de methodology');
  await go('/fr/distance-terre-lune'); await waitMain(/À quelle distance est la Lune/);
  await go('/es/mapa-de-la-luna'); await waitMain(/Mapa de la Luna esta noche/);
});
await step('translations t07', async () => {
  await go('/es/fase-lunar-de-mi-cumpleanos?d=1990-06-15'); await waitMain(/¿Qué luna había el día de mi cumpleaños\?/);
  await go('/fr/etoiles-les-plus-proches?place=paris'); await waitMain(/Les étoiles les plus proches/);
  await go('/es/eclipses-pasados?place=madrid'); await page.waitForFunction(() => /vistos desde Madrid desde 1950/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 60000 });
  await go('/fr/conjonctions-planetaires?place=paris'); await waitMain(/Couples de planètes : \d+ visibles depuis Paris/, 30000);
  await go('/es/capa-de-ozono'); await waitMain(/millones de km²/);
});
await step('translations t08', async () => {
  await go('/es/peso-en-otros-planetas'); await waitMain(/Tu peso y tu edad en otros planetas/); expect(/70 kg en la Tierra son \d+ kg en la Luna/.test(await mainText()), 'es weight sentence');
  await go('/de/merksatz-planeten'); await waitMain(/Merksätze für die Planeten/); expect((await mainText()).includes('Mein Vater erklärt mir jeden Sonntag unseren Nachthimmel'), 'de mnemonic');
  await go('/pt/planetas'); await waitMain(/Os planetas hoje/);
  await go('/es/indice-kp'); await waitMain(/Índice Kp planetario ahora/);
});
await step('translations t10', async () => {
  await go('/es/cielo-esta-noche?place=madrid'); await waitMain(/Planetas esta noche/);
  await go('/de/sternkarte?place=berlin'); await waitMain(/Das Hellste am Himmel:/);
  await go('/fr/meteo-astronomique?place=paris'); await waitMain(/Les 7 prochaines nuits/);
  await go('/pt/trajetoria-do-sol?place=sao-paulo'); await waitMain(/Inclinação das placas solares:/);
  await go('/es/basura-espacial'); await waitMain(/objetos seguidos en órbita/);
  await go('/de/wo-ist-voyager'); await waitMain(/Voyager 1 ist jetzt/);
});
await step('translations t11', async () => {
  await go('/es/el-sol-hoy'); await waitMain(/El Sol hoy/);
  await go('/de/teleskop-rechner?a=130&f=650&e=25'); await waitMain(/Teleskop-Rechner/);
  await go('/fr/indice-d-explosivite-volcanique'); await waitMain(/L’échelle VEI/);
  await go('/es/placas-tectonicas'); await waitMain(/Mapa de las placas tectónicas/);
  await go('/de/uv-index'); await waitMain(/UV-Index heute/);
  await go('/pt/tsunamis'); await waitMain(/Os sinais da natureza vêm primeiro/);
});

await step('translations: constellation FAQ', async () => {
  await go('/es/constelaciones/orion'); await waitMain(/Preguntas frecuentes/);
  { const t = await mainText(); expect(t.includes('¿Cómo encontrar Orión en el cielo?') && t.includes('M42 (Nebulosa de Orión)'), 'es Orion FAQ translated'); }
  expect(await page.$('main a[href="/es/mapa-estelar"]') !== null, 'es sky chart link goes to the Spanish chart');
  await go('/pt/constelacoes/crux'); await waitMain(/Perguntas frequentes/);
  { const t = await mainText(); expect(t.includes('Dá para vê-la inteira a partir do Brasil') && t.includes('significa “Cruz”'), 'pt Crux FAQ with hemisphere and meaning'); }
});

await step('translations: sections added after translation', async () => {
  await go('/fr/lancements-recents'); await waitMain(/Où vont les fusées : les types d’orbite/);
  { const t = await mainText(); expect(/Ce que dit un taux de réussite/.test(t) && /son vrai taux d’échec pourrait encore atteindre \d+\s?%/.test(t) && !/Where the rockets go/.test(t), 'fr orbit and success-rate sections'); }
  await go('/es/asteroides-cerca-de-la-tierra'); await waitMain(/¿Qué significa «cerca»\?/);
  { const t = await mainText(); expect(/una DL es la distancia media de la Luna, 384\.400 km/.test(t) && !/How close is close/.test(t), 'es distance scale'); }
  await go('/de/astrowetter'); await waitMain(/Wie Wolken, Mond und Dunkelheit zusammenwirken/);
  { const t = await mainText(); expect(/Wann es wirklich dunkel ist/.test(t) && !/Cloud from Open-Meteo|How cloud, Moon/.test(t), 'de stargazing sections'); }
  await go('/de/hellste-sterne');
  { const ld = await page.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => x.textContent).join('')); expect(/"name":"Sternbilder","item":"[^"]*\/de\/sternbilder"/.test(ld), 'de breadcrumb data names the parent'); }
  await go('/es/no-existe-esta-pagina'); await waitMain(/./);
  expect(!/Page not found|Nothing recorded at this address/.test(await mainText()), 'Spanish not-found page');
});

await step('translations: city and country FAQ', async () => {
  await go('/es/ciudades/spain/madrid'); await waitMain(/¿Cuándo es el día más largo del año en Madrid\?/);
  expect(/el 2[01] de junio de 20\d\d, con 15 horas y \d+ minutos de luz/.test(await mainText()), 'es city FAQ answer');
  await go('/de/staedte/united-states'); await waitMain(/Vereinigte Staaten: Welche Zeitzone gilt dort\?/);
  expect(/die Uhren werden am \d+\. März eine Stunde vorgestellt/.test(await mainText()), 'de country FAQ clocks');
  await go('/fr/villes/egypt/cairo'); await waitMain(/au Caire/);
});

await step('astronomy calendar: year list, filters and next up', async () => {
  await go('/astronomy-calendar?place=new-york');
  await waitMain(/Astronomy calendar 20\d\d/);
  await waitMain(/Showing \d+ of \d+ events/);
  const t = await mainText();
  expect(/Next up/.test(t) && /March equinox/.test(t) && /Full Moon: /.test(t) && /meteor shower peaks/.test(t), 'next up and event kinds');
  expect(/America\/New York time zone/.test(t), 'time zone note');
  const before = (await page.$$('li button[aria-label^="Add "]')).length;
  await page.click('fieldset label:first-of-type input[type=checkbox]');
  const after = (await page.$$('li button[aria-label^="Add "]')).length;
  expect(after < before, `moon filter hides events (${before} -> ${after})`);
});

await step('astronomy calendar: next year button', async () => {
  await go('/astronomy-calendar?place=london');
  await waitMain(/Astronomy calendar 20\d\d/);
  const y = Number((await page.$eval('h1', (h) => h.textContent ?? '')).match(/\d{4}/)[0]);
  await page.click('button[aria-label^="Next year"]');
  await waitMain(new RegExp(`Astronomy calendar ${y + 1}`));
  expect(page.url().includes(`year=${y + 1}`), 'year in the address');
});

await step('feels-like: NWS wind chill chart with frostbite bands', async () => {
  await go('/feels-like-temperature');
  await waitMain(/Cold safety: frostbite and hypothermia/);
  expect((await page.$$('#wind-table tbody tr')).length === 12, 'wind chill chart has 5 to 60 mph rows');
  expect((await page.$$('#wind-table thead th')).length === 19, '40 to -45 °F columns plus corner');
  const cell = await page.$$eval('#wind-table tbody tr:nth-child(3) td', (t) => t[8].textContent);
  expect(/^-19, Frostbite within 30 min$/.test(cell.trim()), '0 °F at 15 mph is -19 in the 30 minute band: ' + cell);
});

await step('feels-like: wind chill and frostbite risk now for the place', async () => {
  await go('/feels-like-temperature?place=london');
  await page.waitForFunction(() => /London, \d{1,2}:\d\d\s?[AP]M: air/.test(document.querySelector('#frost-now-result')?.textContent ?? ''), { timeout: 15000 });
  expect(/Wind chill|does not apply/.test(await page.$eval('#frost-now-result', (e) => e.textContent)), 'risk line shown');
});

await step('custom place: time zone from coordinates (Abuja)', async () => {
  await go('/wildfires?lat=9.10&lon=7.45&name=Abuja');
  await waitMain(/the time zone of Abuja, the nearest city we know/);
  const t = await text('main');
  expect(/Africa\/Lagos/.test(t) && !/your device's time zone/.test(t), 'Abuja times in Africa/Lagos, not the browser zone');
});

await step('custom place: mid-ocean point uses an approximate UTC offset', async () => {
  await go('/air-quality?lat=0&lon=-30&name=Mid%20Atlantic');
  await waitMain(/UTC−2, approximate/);
  expect(!/your device's time zone/.test(await text('main')), 'no browser-zone fallback at sea');
});

await step('translations t14: people in space', async () => {
  await go('/es/cuantas-personas-hay-en-el-espacio');
  await waitMain(/¿Cuántas personas hay en el espacio ahora mismo\?/);
  await waitMain(/Por agencia: /);
  let t = await mainText();
  expect(/Por estación: .*Estación Espacial Internacional \(\d+\)/.test(t), 'es station summary');
  expect(/\d+ vuelos?/.test(t) && !/ flights?\b/.test(t), 'es flight counts translated');
  await go('/de/wie-viele-menschen-sind-im-weltall');
  await waitMain(/Wie viele Menschen sind gerade im Weltall\?/);
  await waitMain(/Nach Agentur: /);
  await go('/fr/combien-de-personnes-dans-l-espace');
  await waitMain(/Combien de personnes sont dans l’espace en ce moment \?/);
  await waitMain(/Par agence : /);
});

await step('astronomy calendar in Spanish', async () => {
  await go('/es/calendario-astronomico?place=madrid');
  await waitMain(/Calendario astronómico 20\d\d/);
  await waitMain(/Se muestran \d+ de \d+ eventos/);
  const t = await mainText();
  expect(/Equinoccio de marzo/.test(t) && /Luna llena: /.test(t) && /Lluvia de estrellas: máximo de las /.test(t), 'translated event kinds');
  expect(!!(await page.$('li button[aria-label^="Añadir al calendario"]')), 'translated add button label');
});

await step('my places in French (noindex)', async () => {
  await go('/fr/mes-lieux');
  await waitMain(/Mes lieux/);
  expect(!!(await page.$('meta[name="robots"][content*="noindex"]')), 'noindex');
});

await step('search: index loads on first use and finds a page', async () => {
  await go('/coverage');
  await page.keyboard.press('/');
  await page.keyboard.type('wind chill');
  await page.waitForFunction(() => /Feels-like temperature/i.test(document.querySelector('[role=listbox]')?.textContent ?? ''), { timeout: 10000 });
});

await step('how long to get to Mars: answer, launch windows and missions (computed locally)', async () => {
  await go('/how-long-to-get-to-mars');
  await waitMain(/About 7 months: robotic missions have taken 131 to 323 days/);
  expect((await page.$$('#windows-heading ~ div tbody tr')).length === 3, 'three launch windows');
  expect(/Perseverance rover[\s\S]*203 days/.test(await text('#missions-heading ~ div table')), 'Perseverance 203 days');
  expect(/million km/.test(await text('#answer-heading ~ p:last-of-type')), 'distance today');
});

await step('escape velocity calculator: Earth answer, body picker and custom mass', async () => {
  await go('/escape-velocity-calculator');
  await waitMain(/Earth’s escape velocity is 11\.2 km\/s/);
  expect((await page.$$('#table-heading ~ div tbody tr')).length === 19, 'bodies table');
  await go('/escape-velocity-calculator?b=moon');
  await waitMain(/Escape velocity at the surface of the Moon: 2\.38 km\/s/);
  await go('/escape-velocity-calculator?b=custom&m=1&r=6371&h=420');
  await waitMain(/Escape velocity 420 km above its surface: 10\.8\d km\/s/);
  expect(/7\.66 km\/s/.test(await text('#res-heading ~ div')), 'orbit speed at ISS height');
});

await step('earth-sun distance: now, the table and another date', async () => {
  await go('/earth-sun-distance');
  await waitMain(/The Sun is [\d,]+ km \([\d,]+ miles\) from Earth right now/);
  const rows = await page.$$eval('main table', (ts) => ts[0]?.querySelectorAll('tbody tr').length ?? 0);
  expect(rows === 11, `11 years of perihelion and aphelion, got ${rows}`);
  await go('/earth-sun-distance?d=2027-01-03');
  await waitMain(/On Sunday, January 3, 2027 the Sun was 147,1\d\d,\d{3} km/);
});

await step('zodiac constellation dates: today, 13 constellations and a birthday', async () => {
  await go('/zodiac-constellation-dates');
  await waitMain(/The Sun is in [A-Z][a-z]+ today\./);
  const names = await page.$$eval('main table tbody th', (ths) => ths.map((t) => t.textContent.replace(/\s*\(now\)$/, '')));
  expect(new Set(names).size === 13 && names.includes('Ophiuchus'), `13 constellations with Ophiuchus, got ${names.join(', ')}`);
  await go('/zodiac-constellation-dates?d=2000-12-05');
  await waitMain(/On Tuesday, December 5, 2000 the Sun was in front of Ophiuchus/);
  await waitMain(/traditionally given for December 5 is Sagittarius/);
});

await step('wet bulb temperature: calculator, chart and 48-hour forecast', async () => {
  await go('/wet-bulb-temperature?place=new-york');
  await waitMain(/Wet bulb temperature calculator/);
  // 95 °F at 50% is worked out locally: 79 °F.
  expect(/79°F \(26°C\)/.test(await page.$eval('#wb-result', (e) => e.textContent)), 'default 95 °F / 50% gives 79 °F');
  // Wait until the page's scripts have taken over (the forecast appears) before typing, or the typing is lost.
  await waitMain(/Wet bulb forecast, next 48 hours/, 30000);
  await page.$eval('#wb-temp', (e) => e.select()); // a triple-click does not select in every Puppeteer version
  await page.type('#wb-temp', '104');
  await page.$eval('#wb-rh', (e) => e.select()); // a triple-click does not select in every Puppeteer version
  await page.type('#wb-rh', '40');
  await page.waitForFunction(() => /82°F \(28°C\)/.test(document.querySelector('#wb-result')?.textContent ?? ''), { timeout: 15000 });
  expect((await page.$$('#wb-chart-h ~ div table tbody tr')).length === 11, 'chart has 70 to 120 °F rows');
  await waitMain(/Wet bulb forecast, next 48 hours/, 30000);
  expect((await page.$$('#wb-fc-h ~ div table tbody tr')).length >= 10, 'forecast rows every three hours');
});

await step('growing degree days: station totals, month table and calculator', async () => {
  await go('/growing-degree-days?place=new-york');
  await waitMain(/growing degree days (since|from)/i, 30000);
  expect((await page.$$('#gdd-months-h ~ table tbody tr')).length === 12, 'twelve months');
  expect(!!(await page.$('svg[aria-label^="Growing degree days added up"] polyline')), 'running-total chart drawn');
  // 82/58 at base 50: (82 + 58) / 2 − 50 = 20.
  expect(/20\.0 GDD/.test(await page.$eval('#gdd-calc-result', (e) => e.textContent)), 'one-day calculator');
  await page.select('#gdd-base', '32');
  await page.waitForFunction(() => /38\.0 GDD/.test(document.querySelector('#gdd-calc-result')?.textContent ?? ''), { timeout: 5000 });
  await go('/growing-degree-days?place=london');
  await waitMain(/none reporting near London/, 30000);
});

await step('water cycle: process diagram with every stage, in two languages', async () => {
  await go('/water-cycle');
  await waitMain(/How water moves/);
  const label = await page.$eval('main figure svg[role="img"]', (e) => e.getAttribute('aria-label'));
  expect(/^Diagram of the water cycle\./.test(label) && /96\.5%/.test(label) && /20,000 years/.test(label), `text alternative with the page's numbers: ${label}`);
  const t = await page.$eval('main figure', (e) => e.textContent);
  for (const w of ['Evaporation', 'Transpiration', 'Condensation', 'Precipitation', 'Runoff', 'Infiltration', 'Groundwater flow', 'Ice and snow', 'Oceans']) expect(t.includes(w), `label ${w}`);
  expect(/tables on this page/.test(t), 'caption');
  await go('/de/wasserkreislauf');
  await waitMain(/Wie sich Wasser/);
  const de = await page.$eval('main figure', (e) => e.textContent);
  expect(/Versickerung/.test(de) && /Grundwasserstrom/.test(de) && /96,5/.test(de), 'German labels');
});

await step('fossils near me: public fossil sites nearest first, with the collecting rule', async () => {
  await go('/fossils-near-me?place=new-york');
  await waitMain(/Fossil sites you can visit/);
  const items = await page.$$eval('#fossil-sites > li', (l) => l.map((e) => e.textContent));
  expect(items.length === 5 && /Big Brook Park/.test(items[0]) && /Collecting allowed/.test(items[0]), `nearest first: ${items[0]}`);
  const links = await page.$$eval('#fossil-sites a', (l) => l.map((a) => a.href));
  expect(links.length === 5 && links.every((h) => h.startsWith('https://')), 'official links');
  expect(/illegal in every US national park and monument/.test(await mainText()), 'national parks rule');
  await go('/fossils-near-me?place=london');
  await waitMain(/Fossil sites you can visit/);
  const first = await page.$eval('#fossil-sites > li', (e) => e.textContent);
  expect(/Wren’s Nest/.test(first) && /Loose finds only/.test(first), `nearest to London: ${first}`);
});

await step('largest earthquakes: answer, filters and table', async () => {
  await go('/largest-earthquakes');
  await waitMain(/largest ever measured/);
  expect((await page.$$eval('h1', (h) => h.length)) === 1, 'one h1');
  expect(/magnitude 9\.5/.test(await page.$eval('main', (m) => m.textContent ?? '')), 'direct answer names the 9.5');
  await page.waitForFunction(() => document.querySelectorAll('main [aria-pressed]').length >= 6 || /unavailable/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 15000 });
});

await step('earthquakes per year: typical-year table', async () => {
  await go('/earthquakes-per-year');
  await waitMain(/The short answer/);
  await page.waitForFunction(() => [...document.querySelectorAll('main table')].some((t) => /Typical year/.test(t.textContent ?? '') && t.querySelectorAll('tbody tr').length === 5), { timeout: 15000 });
  expect(/about 13,000/.test(await page.$eval('main', (m) => m.textContent ?? '')), 'USGS average for magnitude 4 shown');
});

await step('prerender: the browser drops the build-day note and keeps the place zone', async () => {
  await go('/moon-phase-today?place=london');
  await waitMain(/lit/);
  expect((await page.$$('[data-prerender-note]')).length === 0, 'no "Prepared for" note once the page runs in the browser');
  expect(/Times are in (GMT|BST|UTC)/.test(await text('main')), 'place line names London’s zone');
  await go('/cities/norway/oslo');
  await page.waitForSelector('#city-clock');
  expect((await page.$$('[data-prerender-note]')).length === 0, 'city page shows the live clock, not the build note');
});

await step('live pages: explanations that do not wait for the data', async () => {
  await go('/rocket-launch-schedule?place=new-york');
  await waitMain(/Reading the schedule/);
  expect(/instantaneous window/.test(await text('main')), 'launch window explained');
  await go('/iss-tracker?place=london');
  await waitMain(/How to see one/);
  await go('/light-pollution?place=new-york');
  await waitMain(/sky, about Bortle|Could not read the night-lights images/);
  expect(!(await page.$$eval('main h2', (hs) => hs.some((h) => /Measuring night lights/.test(h.textContent ?? '')))), 'loading text is not a heading');
});

await step('eclipse pages: where in the world it is seen, shallow note first, FAQ', async () => {
  await go('/eclipses/2029-12-05?place=new-york');
  await waitMain(/Where in the world it can be seen/);
  const world = await page.$eval('#eclipse-regions', (el) => el.textContent ?? '');
await step('planets: which bright planets are up tonight from the place', async () => {
  await go('/planets?place=london');
  await waitMain(/Up tonight from London/);
  const up = await page.$eval('#planets-up', (el) => el.textContent ?? '');
  expect(/(Mercury|Venus|Mars|Jupiter|Saturn): from \d/.test(up) || /None of the five bright planets/.test(up), 'a time range for each planet up after dusk, or a plain "none"');
  expect(/Sun 6° below the horizon/.test(up), 'says what "up tonight" means');
  expect((await page.$$('[data-prerender-note]')).length === 0, 'no build note in the browser');
  await go('/es/planetas?place=madrid');
  await waitMain(/Sobre el horizonte esta noche desde Madrid/);
});

await step('computed pages: stargazing, seasons, fishing and moon map in the browser, with no build note', async () => {
  await go('/stargazing-forecast?place=new-york');
  await waitMain(/The next 7 nights/);
  expect(!/Darkness and the Moon for each night/.test(await text('main')), 'the prerender-only darkness list gives way to the scored week');
  await go('/seasons?place=new-york');
  await page.waitForSelector('#season-countdown');
  await go('/fishing-times?place=new-york');
  await page.waitForSelector('#fish-weather');
  await go('/moon-map-tonight');
  await waitMain(/The week ahead on the terminator/);
  expect((await page.$$('[data-prerender-note]')).length === 0, 'moon map: no build note in the browser');
});

await step('live pages: reading blocks on comets, fireballs, best time to visit and the solar cycle', async () => {
  await go('/comets?place=new-york');
  await waitMain(/Reading the list/);
  await go('/fireballs?place=new-york');
  await waitMain(/Reading the reports/);
  await go('/best-time-to-visit?place=new-york');
  await waitMain(/Reading the table/);
  await go('/solar-cycle');
  await waitMain(/Cycle 25 in brief/);
  expect(!!(await page.$('#cycle-brief a[href*="sidc.be"]')), 'solar cycle maximum credited to SIDC');
});

await step('eclipse 14 November 2031: hybrid, as NASA lists it', async () => {
  await go('/eclipses/2031-11-14?place=new-york');
  await waitMain(/Hybrid solar eclipse of 14 November 2031/);
  await waitMain(/Path of the central eclipse/);
  await waitMain(/1 min 8 s/);
});

  expect(/far south of Chile and Argentina/.test(world) && /Antarctica/.test(world), 'region sentence for an eclipse no covered city sees');
  expect(/None of the \d+ cities/.test(world), 'says none of our cities sees it');
  expect(!!(await page.$('#faq h3')), 'eclipse page has questions');
  await go('/eclipses/2027-07-18?place=new-york');
  await waitMain(/too slight to see by eye/);
  const first = await page.$eval('main article > p, main article > section', (el) => el.id);
  expect(first === 'eclipse-shallow', 'the shallow-eclipse note is the first thing after the header');
  await go('/eclipses/2027-08-02?place=cairo');
  await waitMain(/Total only inside a narrow path across Spain, Gibraltar, Morocco/);
  await go('/eclipses');
  await waitMain(/Seen from/);
  const cell = await page.$$eval('main table', (ts) => {
    const t = ts.find((x) => /Seen from/.test(x.querySelector('thead')?.textContent ?? ''));
    const col = [...(t?.querySelectorAll('thead th') ?? [])].findIndex((th) => /Seen from/.test(th.textContent ?? ''));
    return t?.querySelector('tbody tr')?.querySelectorAll('td, th')[col]?.textContent ?? '';
  });
  expect(cell.length > 3, 'eclipse list has a "Seen from" column');
  await go('/fr/eclipses/2027-02-06?place=paris');
  await waitMain(/Où elle est visible dans le monde/);
});

await step('meteor shower, month and full moon pages have questions', async () => {
  await go('/meteor-showers/perseids?place=new-york');
  await waitMain(/How many Perseids can I see per hour\?/);
  await go('/full-moons/january?place=new-york');
  await waitMain(/What is the January full moon called\?/);
  await go('/month/2027-02');
  await waitMain(/When is the full moon in February 2027\?/);
  await go('/de/sternschnuppen/geminids?place=berlin');
  await waitMain(/Woher kommen die Geminiden\?/);
});

await step('cities hub: today in the biggest cities', async () => {
  await go('/cities');
  await waitMain(/Sunrise and sunset today in the biggest cities/);
  const rows = await page.$$eval('#cities-today tbody tr', (trs) => trs.map((tr) => tr.textContent));
  expect(rows.length === 20, '20 cities in the table');
  expect(rows.every((r) => /\d{1,2}:\d\d/.test(r)), 'every row has sunrise and sunset times');
  const day = await page.$eval('#cities-today', (e) => e.getAttribute('data-day'));
  expect(/^\d{4}-\d\d-\d\d$/.test(day), 'the table says which day it is for');
});
await step('cities: midnight sun and polar night in Tromsø and Longyearbyen', async () => {
  await go('/cities/norway/tromso');
  await waitMain(/Does Tromsø have the midnight sun\?/);
  const t = await page.$eval('main', (e) => e.textContent);
  expect(/from May 1\d to July 2\d/.test(t) && /polar night/.test(t), 'midnight sun and polar night dates');
  await go('/de/staedte/norway/longyearbyen');
  await waitMain(/Mitternachtssonne/);
  await go('/cities/canada/st-johns');
  await waitMain(/St\. John's/);
});
await step('constellations: famous ones start from the patterns people know', async () => {
  await go('/constellations/orion');
  await waitMain(/Look for Orion’s Belt/);
  await go('/constellations/cassiopeia');
  await waitMain(/five bright stars in a W/);
  await waitMain(/Best evening month\s*November/);
  await go('/fr/constellations/ursa-minor');
  await waitMain(/Prolongez la ligne de Merak à Dubhe/);
});
await step('cloud types: a credited photo for each of the ten types', async () => {
  await go('/cloud-types');
  await waitMain(/The ten cloud types/);
  const figs = await page.$$eval('#guide-heading ~ ul figure', (f) => f.map((x) => ({ alt: x.querySelector('img')?.getAttribute('alt') ?? '', credit: x.querySelector('figcaption')?.textContent ?? '', lic: !!x.querySelector('a[rel~="license"]') })));
  expect(figs.length === 10, `ten photos, got ${figs.length}`);
  expect(figs.every((f) => f.alt.length > 20 && /^Photo: /.test(f.credit) && f.lic), 'each photo has a description, a credit and a licence link');
});

await step('blog: index lists every post; a post has its answer, sources, live links and FAQ', async () => {
  await go('/blog');
  await waitMain(/Sky and weather, explained/);
  const n = await page.$$eval('main li a[href^="/blog/"]', (a) => a.length);
  expect(n >= 14, `14 posts listed, got ${n}`);
  await go('/blog/what-is-sleet');
  await waitMain(/Quick answer/);
  await waitMain(/Sleet is small pellets of ice/);
  const got = await page.evaluate(() => ({
    h2: [...document.querySelectorAll('main h2')].map((h) => h.textContent),
    sources: document.querySelectorAll('#post-sources ~ ul a[href^="https://"]').length,
    live: [...document.querySelectorAll('[aria-labelledby="try-live"] a')].map((a) => a.getAttribute('href')),
    ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent).join(''),
  }));
  expect(got.h2.includes('See it live') && got.h2.includes('Sources') && got.h2.includes('Questions people ask'), `sections: ${got.h2.join(' | ')}`);
  expect(got.sources >= 2, 'sources listed');
  expect(got.live.includes('/alerts'), 'links to live alerts');
  await go('/moon-phase-today');
  await waitMain(/Explained on the blog/);
});

await step('hardiness zone: by place and by ZIP', async () => {
  await go('/hardiness-zone?place=new-york');
  await waitMain(/Zone 7a/);
  await page.type('input[inputmode=numeric]', '90002');
  await (await page.waitForSelector('xpath/.//button[normalize-space()="Look up"]')).click();
  await waitMain(/Zone 9b/);
  await page.waitForFunction(() => document.querySelectorAll('#plants-good li').length > 3, { timeout: 30000 });
  expect((await page.$$('#plants-good li')).length > 3, 'plants for the zone');
  expect(!!(await page.$('[aria-label^="Hardiness zone scale"] li.ring-2')), 'zone marked on the scale');
  await go('/hardiness-zone?place=london');
  await waitMain(/estimated from \d+ winters/, 30000);
  expect(/Zone \d{1,2}[ab]/.test(await page.$eval('#est-heading + p', (e) => e.textContent)), 'estimated zone for London');
  expect((await page.$$('#plants-good li')).length > 0, 'plants for London');
});

await step('seismograph: nearest live station and a drawn trace', async () => {
  await go('/seismograph?place=new-york');
  await waitMain(/Station XX\.TST1/);
  const d = await page.$eval('#trace-heading ~ figure path', (el) => el.getAttribute('d') ?? '');
  expect(d.length > 2000, 'trace path drawn');
});

await step('did you feel it: answer, lists and report links', async () => {
  await go('/did-you-feel-it?place=new-york');
  await page.waitForSelector('#answer-heading', { timeout: 15000 });
  expect((await page.$$('a[href*="/tellus"]')).length > 0, 'tell-us links');
});

await step('quake size comparer: pick two and compare', async () => {
  await go('/earthquake-size-comparer?a=m5&b=m7');
  await waitMain(/1,000 times/);
  await page.select('select', 'm6');
  await waitMain(/32 times/);
});

await step('ocean buoys: nearest stations and station lookup', async () => {
  await go('/ocean-buoys?place=new-york');
  await waitMain(/Station 44065/);
  await page.type('#find-heading ~ form input', '46059');
  await (await page.waitForSelector('xpath/.//button[normalize-space()="Find station"]')).click();
  await waitMain(/Waves 18\.4 ft/);
});

await step('great lakes: four lakes against normal', async () => {
  await go('/great-lakes-water-levels');
  await waitMain(/Lake Ontario/);
  expect((await page.$$('main section[aria-labelledby$="-h"]:not([aria-labelledby="glance-h"])')).length === 4, 'four lake cards');
  expect(/the usual/.test(await mainText()), 'normal comparison');
});

await step('coral bleaching: counts and region filter', async () => {
  await go('/coral-bleaching');
  await waitMain(/3 of 6 reef regions/);
  await (await page.waitForSelector('xpath/.//button[normalize-space()="US reefs"]')).click();
  const items = await page.$$eval('#list-heading ~ ul > li', (els) => els.map((e) => e.textContent));
  expect(items.length === 1 && /Mock Keys/.test(items[0]), `US filter: ${items.length}`);
});

await step('rainfall totals: nearest reporting station and totals table', async () => {
  await go('/rainfall-totals?place=new-york');
  await waitMain(/Testville International Airport/);
  const t = await mainText();
  expect(/Last 30 days/.test(t) && /normal/.test(t), 'totals vs normal');
  expect(!/Gappy/i.test(t), 'skips the station with gaps');
  expect((await page.$$('#months-heading ~ table tbody tr')).length === 12, 'twelve months');
  expect(/All of \d{4}/.test(t), 'last full year');
  const gauges = await page.$$eval('#gauges-heading ~ table tbody tr', (els) => els.map((e) => e.textContent ?? ''));
  expect(gauges.length === 1 && /Sampletown 2\.1 NE/.test(gauges[0]) && /mi northeast/.test(gauges[0]), `nearby gauges: ${gauges.join(' | ')}`);
});

await step('snowfall totals: depth, season, months, last winter, nearby reports and outside the US', async () => {
  await go('/snowfall-totals?place=new-york');
  await waitMain(/3 inches of snow on the ground/);
  const t = await mainText();
  expect(/has fallen this season/.test(t) && /Last 3 days/.test(t), 'season total and short windows');
  expect(/All of last season \(\d{4}–\d{2}\)/.test(t), 'last winter');
  expect((await page.$$('#months-heading ~ table tbody tr')).length >= 1, 'month by month');
  const near = await page.$$eval('#near-heading ~ table tbody tr', (els) => els.map((e) => e.textContent ?? ''));
  expect(near.length === 1 && /Sampletown 2\.1 NE/.test(near[0]), `nearby snow: ${near.join(' | ')}`);
  await go('/snowfall-totals?place=london');
  await waitMain(/reanalysis estimates \(ERA5\) for London/);
  await waitMain(/of snow this season, estimated/);
});

await step('heat risk: seven days in date order with the week peak', async () => {
  await go('/heat-risk?place=new-york');
  await waitMain(/Highest this week: major heat risk/);
  const items = await page.$$eval('#days-heading + ol > li', (els) => els.map((e) => e.textContent ?? ''));
  expect(items.length === 7 && /0: Little/.test(items[0]) && /3: Major/.test(items[5]), `days: ${items.join(' | ')}`);
});

await step('drought outlook: monthly and seasonal cards', async () => {
  await go('/drought-outlook?place=new-york');
  await waitMain(/Drought likely to persist/);
  expect(/Drought likely to ease/.test(await mainText()), 'seasonal card');
  await waitMain(/Rain lately compared with normal/);
  expect((await page.$$('#rain-heading ~ table tbody tr')).length === 3, '30, 60 and 90 days');
  const next = await page.$$eval('#next-heading + ul > li', (els) => els.map((e) => e.textContent ?? ''));
  expect(next.length === 2 && /^Monthly outlook: /.test(next[0]) && /Thursday/.test(next[1]), `next updates: ${next.join(' | ')}`);
});

await step('planetary mnemonic: words table, maker checks letters, quiz', async () => {
  await go('/planetary-mnemonic');
  await page.waitForSelector('#words-table tbody tr');
  expect((await page.$$('#words-table tbody tr')).length === 8, 'eight words');
  expect(/Planetary mnemonic/.test(await text('h1')), 'heading');
  const setFirst = (v) =>
    page.$eval(
      '#maker-heading ~ div input',
      (el, val) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, val);
        el.dispatchEvent(new Event('input', { bubbles: true }));
      },
      v,
    );
  await setFirst('Banana');
  await page.waitForFunction(() => /Every word needs the right first letter/.test(document.querySelector('#my-mnemonic')?.textContent ?? ''));
  await setFirst('Marvellous');
  await page.waitForFunction(() => /^“Marvellous V/.test(document.querySelector('#my-mnemonic')?.textContent ?? ''));
  expect(/^“Marvellous V/.test(await text('#my-mnemonic')), 'fixed mnemonic shown');
  await page.click('xpath/.//button[normalize-space()="Surprise me"]');
  expect(/^“M\S* V\S* E\S* M\S* J\S* S\S* U\S* N\S*”$/.test(await text('#my-mnemonic')), 'random mnemonic: ' + (await text('#my-mnemonic')));
  for (const p of ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune']) {
    await (await page.waitForSelector(`xpath/.//div[@id="quiz-pool"]/button[normalize-space()="${p}"]`)).click();
  }
  expect(/All eight in the right order/.test(await text('#quiz-result')), 'quiz');
});

await step('planetary K-index: now, Kp needed for a place, history, forecast, converter', async () => {
  await go('/planetary-k-index?place=tromso');
  await page.waitForSelector('#kp-history tbody tr', { timeout: 15000 });
  expect(/Planetary K-index \(Kp\) now/.test(await text('h1')), 'heading');
  expect(/^Kp \d[-o+]$/.test(await text('#kp-now')), 'kp now: ' + (await text('#kp-now')));
  expect(/^6\d\.\d° N$/.test(await text('#mag-lat')), 'Tromsø geomagnetic latitude: ' + (await text('#mag-lat')));
  expect((await text('#kp-overhead')) === 'Kp 0', 'Tromsø overhead at Kp 0');
  expect(/overhead/.test(await text('#kp-verdict')), 'verdict: ' + (await text('#kp-verdict')));
  expect((await page.$$('#kp-history tbody tr')).length >= 6, 'several past days');
  expect((await page.$$('#kp-forecast tbody tr')).length >= 2, 'forecast days');
  const storm = await page.$$eval('#kp-history td', (tds) => tds.some((td) => /^[5-9]/.test(td.textContent ?? '') && td.getAttribute('style')?.includes('background')));
  expect(storm, 'storm-level cell coloured');
  await page.$eval('#ap-heading ~ div input[type=range]', (el) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '6');
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.waitForFunction(() => /Kp 6o = ap 80/.test(document.querySelector('#kp-ap-result')?.textContent ?? ''));
  await go('/planetary-k-index?place=new-york');
  await page.waitForSelector('#kp-horizon');
  expect((await text('#kp-horizon')) === 'Kp 6' && (await text('#kp-overhead')) === 'Kp 9', 'New York needs: ' + (await text('#kp-horizon')) + ' / ' + (await text('#kp-overhead')));
});

await step('planetary nebula: tonight, table, life cycle', async () => {
  await go('/planetary-nebula?place=new-york');
  await page.waitForSelector('#pn-table tbody tr');
  expect(/Planetary nebulae/.test(await text('h1')), 'heading');
  expect((await page.$$('#pn-table tbody tr')).length === 13, 'thirteen nebulae');
  const t = await mainText();
  expect(/Ring Nebula/.test(t) && /Helix Nebula/.test(t) && /M57 · NGC 6720/.test(t), 'names and labels');
  expect(/Never rises|Low, at most|Up to \d+°/.test(t), 'visibility from place');
  expect(!!(await page.$('svg[aria-label^="Life of a Sun-like star"]')), 'life cycle drawing');
  await go('/planetary-nebula?place=sydney');
  await page.waitForSelector('#pn-table tbody tr');
  expect(/Southern Ring Nebula/.test(await mainText()), 'southern list');
});

await step('planetary science hub: tonight, planets compared, every planetary page', async () => {
  await go('/planetary-science?place=london');
  await page.waitForSelector('#hub-compare tbody tr');
  expect((await page.$$('#hub-compare tbody tr')).length === 8, 'eight planets');
  expect(/Evening sky:|No bright planet in the evening sky/.test(await text('#hub-tonight')), 'tonight line');
  const links = await page.$$eval('main section[aria-label] a', (as) => as.map((a) => a.getAttribute('href')));
  expect(links.includes('/planetary-nebula') && links.includes('/planetary-k-index') && links.length >= 20, 'hub links: ' + links.length);
});

await step('planetary alignment: next parade, sky view and three-year list', async () => {
  await go('/planetary-alignment?place=new-york');
  await page.waitForSelector('#parade-list li', { timeout: 15000 });
  const t = await mainText();
  expect(/Planetary alignment and planet parades/.test(await text('h1')), 'heading');
  expect(/\d planets in the (evening|morning) sky, [A-Z][a-z]{2} \d+ to [A-Z][a-z]{2} \d+/.test(await text('#next-parade')), 'next parade: ' + (await text('#next-parade')));
  expect((await page.$$('#parade-list li')).length >= 5, 'several parades in three years');
  expect(!!(await page.$('[aria-label^="Sky at "]')), 'sky view');
  expect(/For New York\./.test(t) && /Do the planets really line up\?/.test(t), 'place and explainer');
});

await step('planetary positions: sky table, eight planets on the map, slider and play', async () => {
  await go('/planetary-positions?place=london');
  await waitMain(/Today/);
  await page.waitForSelector('#positions-table tbody tr', { timeout: 15000 });
  const rows = await page.$$eval('#positions-table tbody tr', (r) => r.map((x) => x.textContent));
  expect(rows.length === 7 && /^Mercury/.test(rows[0]) && /^Neptune/.test(rows[6]), 'seven planets in the sky table');
  expect(rows.every((r) => /\d+h \d\dm[+−]\d+° \d\d′/.test(r) && /mag −?\d+\.\d/.test(r)), 'coordinates and brightness: ' + rows[0]);
  expect(/Planetary positions today/.test(await text('h1')), 'heading uses the keyword');
  expect((await page.$$eval('main svg text', (t) => t.map((x) => x.textContent))).filter((x) => /^(Mercury|Venus|Earth|Mars|Jupiter|Saturn|Uranus|Neptune)$/.test(x ?? '')).length === 8, 'eight planet labels');
  await page.$eval('input[type=range]', (el) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    set.call(el, '180');
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await waitMain(/Days from today: \+180/);
});

await step('weight and age: Moon weight and planet ages from the address', async () => {
  await go('/planet-weight-age?w=150&u=lb&b=2000-01-01');
  await waitMain(/24 lb/);
  expect(/Next birthday there/.test(await mainText()), 'age columns');
});

await step('light travel time: sunlight about 8 minutes', async () => {
  await go('/light-travel-time');
  await waitMain(/The sunlight on you left the Sun 8 minutes/);
  expect(/Andromeda/.test(await mainText()), 'far list');
});

await step('cosmic timeline: switch between calendar and years ago', async () => {
  await go('/cosmic-timeline');
  await waitMain(/September 1/);
  await (await page.waitForSelector('xpath/.//button[normalize-space()="In years ago"]')).click();
  await waitMain(/13\.8 billion years ago/);
});

await step('the Sun today: six ultraviolet images', async () => {
  await go('/sun-today');
  await page.waitForSelector('main img[alt*="SUVI"]');
  expect((await page.$$('main img[alt*="SUVI"]')).length === 6, 'six images');
});

await step('solar cycle: summary and chart', async () => {
  await go('/solar-cycle');
  await waitMain(/highest smoothed sunspot number so far/);
  expect((await page.$$('main figure svg path')).length >= 3, 'chart lines');
  expect(/Solar maximum is most likely behind us|at or near solar maximum|may not be over yet/.test(await text('#cycle-verdict')), 'verdict');
  expect(/Solar radio flux \(10\.7 cm\) for .+: \d+ sfu/.test(await mainText()), 'radio flux');
  const rows = await page.$$eval('#cycle-table tbody tr', (r) => r.map((x) => x.textContent));
  expect(rows.length === 3 && /^24December 2008/.test(rows[1]) && /11\.0 years/.test(rows[1]) && /running/.test(rows[2]), 'cycle table: ' + rows.join(' | '));
});

await step('deep-sky tonight: list, darkness times and gear filter', async () => {
  await go('/deep-sky-tonight?place=new-york');
  await waitMain(/of 110 are well placed tonight/);
  const all = (await page.$$('main tbody tr')).length;
  await (await page.waitForSelector('xpath/.//button[normalize-space()="Binoculars"]')).click();
  const bino = (await page.$$('main tbody tr')).length;
  expect(all > 10 && bino > 0 && bino < all, `rows all ${all}, binoculars ${bino}`);
});

await step('bright satellites: Hubble summary and pass list', async () => {
  await go('/bright-satellites?place=new-york');
  await page.waitForSelector('#hst-heading', { timeout: 20000 });
  expect(/Every visible pass/.test(await mainText()), 'pass list');
});

await step('astrophotography: NPF shorter than 500 rule on a 45 MP camera', async () => {
  await go('/astrophotography-calculator?s=ff&f=20&n=1.8&mp=45');
  await waitMain(/NPF rule/);
  const nums = await page.$$eval('main .text-5xl', (els) => els.map((e) => parseFloat(e.textContent ?? '')));
  expect(nums.length === 2 && nums[0] < nums[1], `npf ${nums[0]} vs 500 ${nums[1]}`);
});

await step('constellation questions: worked out from each constellation', async () => {
  await go('/constellations/crux');
  await page.waitForSelector('#faq h3');
  const t = await text('#faq');
  expect(/When can you see Crux\?/.test(t) && /never rises from the UK and Ireland/.test(t) && /Acrux, at magnitude 0\.8/.test(t), 'Crux answers: ' + t.slice(0, 300));
  await go('/constellations/ursa-minor');
  expect(/From north of 24° N it never sets/.test(await text('#faq')), 'circumpolar answer');
});

await step('city questions: longest day, earliest sunset and summer darkness for London', async () => {
  await go('/cities/united-kingdom/london');
  await page.waitForSelector('#faq h3');
  const t = await text('#faq');
  expect(/When is the longest day of the year in London\?/.test(t) && /When is the earliest sunset in London\?/.test(t) && /Truly dark nights return around July/.test(t), 'London answers: ' + t.slice(0, 300));
});

await step('tornado warnings: an answer for your place, and outside the US', async () => {
  await go('/tornado-warnings?place=new-york');
  await page.waitForSelector('#here-answer', { timeout: 15000 });
  expect(/(No tornado or severe thunderstorm warning or watch for New York right now\.|in force for New York\.)/.test(await text('#here-answer')), 'answer: ' + (await text('#here-answer')));
  await go('/tornado-warnings?place=london');
  await waitMain(/issues warnings only for the United States/);
});

await step('barometric pressure: the next three days, also outside the US', async () => {
  await go('/barometric-pressure?place=london');
  await page.waitForSelector('#pressure-outlook', { timeout: 15000 });
  const t = await text('#pressure-outlook');
  expect(/falling fast over the next day/.test(t) && /sharp drop of \d+ hPa in three hours/.test(t), 'outlook: ' + t);
  expect(await page.$('#pressure-ahead svg[role="img"]'), 'outlook chart');
});

await step('river levels: high, normal or low for the date', async () => {
  await go('/river-levels?place=new-york');
  await page.waitForSelector('#rivers-summary', { timeout: 15000 });
  expect(/Of 3 rivers with a long record near New York, 1 running high, 1 normal, 1 running low for [A-Z][a-z]+ \d+\./.test(await text('#rivers-summary')), 'summary: ' + (await text('#rivers-summary')));
  await waitMain(/Much below normal for [A-Z][a-z]+ \d+: the usual flow on this date is 150 cubic feet per second to 300 cubic feet per second, from 77 years of records/);
});

await step('dew point, wind and fog outside the US: the weather model, labelled', async () => {
  await go('/dew-point?place=london');
  await waitMain(/Model value for/);
  await waitMain(/Open-Meteo weather model/);
  expect(!/These readings cover the United States/.test(await text('main')), 'no US-only dead end');
  await go('/wind-forecast?place=london');
  await waitMain(/Open-Meteo weather model/);
  await go('/fog-visibility?place=london');
  await waitMain(/Model value for/);
});

await step('elevation outside the US: from the terrain model', async () => {
  await go('/elevation?place=london');
  await waitMain(/115 ft \(35 m\)/);
  await waitMain(/Copernicus 90 m terrain model/);
});

await step('rainfall totals outside the US: reanalysis with its own normal', async () => {
  await go('/rainfall-totals?place=london');
  await waitMain(/reanalysis estimates \(ERA5\) for London/);
  await waitMain(/inches so far in \d{4}|\d{4} so far/);
  await waitMain(/above normal \(160%\)/);
});

await step('clock changes: your own time zone first, with the sunrise shift', async () => {
  await page.emulateTimezone('America/New_York');
  await go('/daylight-saving-time');
  await page.waitForSelector('#your-clocks', { timeout: 10000 });
  const t = await text('#your-clocks');
  expect(/Your clocks \(New York\)/.test(t) && /Clocks go (forward|back) on [A-Z][a-z]+day, [A-Z][a-z]+ \d+, 20\d\d, at 02:00/.test(t) && /In New York, sunrise moves from .+ the day before to .+, and sunset from/.test(t), 'your clocks: ' + t);
  await page.emulateTimezone('Asia/Tokyo');
  await go('/daylight-saving-time');
  await page.waitForSelector('#your-clocks', { timeout: 10000 });
  expect(/does not change its clocks/.test(await text('#your-clocks')), 'Tokyo: no changes');
  await page.emulateTimezone();
});

await step('moonrise: what the Moon does next, and its highest point each day', async () => {
  await go('/moonrise-moonset?place=new-york');
  await page.waitForSelector('#moon-next', { timeout: 10000 });
  expect(/^(The Moon is up now|Next the Moon rises at)/.test(await text('#moon-next')), 'next: ' + (await text('#moon-next')));
  const heads = await page.$$eval('main table thead th', (ths) => ths.map((x) => x.textContent?.trim()));
  expect(heads.includes('Highest'), 'highest column');
  expect(await page.$$eval('main table tbody td', (tds) => tds.some((x) => /\d+° (N|S|NE|NW|SE|SW|E|W)\)/.test(x.textContent ?? ''))), 'a highest cell with height and direction');
});

await step('questions people ask: shown on English pages, not on translations', async () => {
  await go('/earthquakes');
  await page.waitForSelector('#faq h3');
  expect((await page.$$('#faq h3')).length >= 3, 'earthquake questions');
  expect(/Can earthquakes be predicted\?/.test(await text('#faq')), 'question text');
  await go('/es/terremotos');
  await page.waitForSelector('main h1');
  expect(!(await page.$('#faq')), 'no English questions on the Spanish page');
});

await step('magnetic declination: bearing corrections for New York', async () => {
  await go('/magnetic-declination?place=new-york');
  const t = await text('#correct-bearing');
  expect(/Map to compass: add 1[23]\.\d°/.test(t) && /feet \(\s*\d+ m\) off course/.test(t) && /In ten years/.test(t), 'bearing section: ' + t.slice(0, 200));
});

await step('shadow length: changes with the height entered', async () => {
  await go('/shadow-length?place=new-york');
  await page.waitForSelector('#sum-heading');
  await page.$eval('main input[type=range]', (el) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    set.call(el, '720');
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await waitMain(/A 6-foot object casts a/);
});

await step('sun path: chart lines and panel tilt', async () => {
  await go('/sun-path?place=new-york');
  await waitMain(/Fixed all year: about 41°/);
  expect((await page.$$('main figure polyline')).length === 4, 'four sun tracks');
});

await step('rocks under me: top unit, age and other maps', async () => {
  await go('/rocks-under-me?place=new-york');
  await waitMain(/Testland Schist/);
  const t = await mainText();
  expect(/about 470 million years old/.test(t) && /Ordovician/.test(t), 'age and period');
  expect((t.match(/Testland Schist/g) ?? []).length === 1, 'duplicates removed');
});

await step('fossils near me: count, groups and nearest finds', async () => {
  await go('/fossils-near-me?place=new-york');
  await waitMain(/40 fossil records/);
  expect(/molluscs/.test(await mainText()) && /Isotelus/.test(await mainText()), 'groups and finds');
});

await step('where your rain goes: distance, rivers in order and map', async () => {
  await go('/where-does-my-rain-go?place=new-york');
  await waitMain(/Your rain travels about/);
  expect(/Via Yahara River, Rock River and Mississippi River/.test(await mainText()), 'rivers in order');
  expect((await page.$$('main svg path')).length >= 1, 'path drawn');
});

await step('weather records today: record cards with years', async () => {
  await go('/weather-records-today?place=new-york');
  await waitMain(/Record high/);
  const t = await mainText();
  expect(/71°F/.test(t) && /2015/.test(t) && /-2°F/.test(t) && /14\.2 in/.test(t), 'records');
  expect(/Rain or melted snow \(0\.01 in or more\) in 1 of \d+ years/.test(t) && /Snow \(0\.1 in or more\) in 1 of \d+ years/.test(t), 'odds for the date');
  expect((await page.$$('#recent-heading ~ table tbody tr')).length === 10, 'last ten years');
  await go('/weather-records-today?place=new-york&d=07-04');
  await waitMain(/July 4 at Testville International Airport/);
  const back = await page.$$eval('main button', (els) => els.filter((e) => /Back to today/.test(e.textContent ?? '')).length);
  expect(back === 1, 'back to today');
});

await step('climate normals: table of twelve months and chart', async () => {
  await go('/climate-normals?place=new-york');
  await waitMain(/A year at Testville International Airport/);
  expect((await page.$$('main tbody tr')).length === 13, '12 months and the year');
});

await step('climate normals: worldwide averages, units switch and year row', async () => {
  await go('/climate-normals?place=london');
  await waitMain(/No US station here, so these are 1991–2020 averages from the ERA5 reanalysis/);
  expect((await page.$$('main tbody tr')).length === 13, '12 months and the year');
  expect(/°C/.test(await text('main table')), 'Celsius by default outside the US');
  await (await page.waitForSelector('xpath/.//button[normalize-space()="°F and inches"]')).click();
  await page.waitForFunction(() => /°F/.test(document.querySelector('main table')?.textContent ?? ''), { timeout: 5000 });
});

await step('this year vs normal: summary and month bars', async () => {
  await go('/this-year-vs-normal?place=new-york');
  await waitMain(/months ran warmer than normal/);
});

await step('this year vs normal: past year, rank on record and the numbers', async () => {
  const ly = new Date().getFullYear() - 1;
  await go(`/this-year-vs-normal?place=new-york&y=${ly}`);
  await waitMain(/In the station’s record back to 1871/);
  const t = await mainText();
  expect(new RegExp(`${ly} vs normal`).test(t), 'past-year title');
  expect(/warmest on record/.test(t) && /2nd wettest/.test(t), 'synthetic record: warmest, second wettest');
  expect((await page.$$('#table-heading ~ div tbody tr')).length === 12, 'twelve months in the table');
  expect((await page.$eval('main fieldset button[aria-pressed="true"]', (b) => b.textContent)) === String(ly), 'year button pressed');
});

await step('moon on your birthday: phase from the address and returns', async () => {
  await go('/moon-phase-on-my-birthday?d=1969-07-20');
  await waitMain(/July 20, 1969: Waxing crescent/);
  expect(/The same Moon returns on your birthday in/.test(await mainText()), 'returns');
});

await step('earthquake risk: design category, intensity and history', async () => {
  await go('/earthquake-risk?place=new-york');
  await waitMain(/Seismic design category D/);
  expect(/62% of gravity/.test(await mainText()) && /intensity/i.test(await mainText()), 'shaking');
  const odds = await page.$eval('#quake-odds', (e) => e.textContent);
  expect(/6 since 1973, about one every 9 years\. The chance of at least one in the next 30 years: very likely/.test(odds) && /1 since 1900, about one every 127 years.*about 1 in 5/.test(odds), 'odds: ' + odds);
  expect(!!(await page.$('#recent-heading')), 'recent activity section');
});

await step('disaster declarations: one per disaster, statewide included', async () => {
  await go('/disaster-declarations?place=new-york');
  await waitMain(/4 federal declarations for Test County/);
  expect(/Covid-19 pandemic|COVID-19 pandemic/.test(await mainText()), 'statewide');
});

await step('barometer: reading, tendency and chart', async () => {
  await go('/barometric-pressure?place=new-york');
  await waitMain(/30\.06 inHg, falling/);
  expect((await page.$$('main figure:not(#pressure-ahead figure) polyline')).length >= 1, 'chart');
});

await step('dew point: comfort now and next two days', async () => {
  await go('/dew-point?place=new-york');
  await waitMain(/Dew point 45°F: comfortable/);
  expect(/Next 24 hours/.test(await mainText()), 'forecast');
});

await step('wind forecast: windiest hour and chart', async () => {
  await go('/wind-forecast?place=new-york');
  await waitMain(/Windiest: .*30 mph gusting 50/);
});

await step('fog and visibility: reading and fog spell', async () => {
  await go('/fog-visibility?place=new-york');
  await waitMain(/Mist or haze: visibility 1 mile(?!s)/);
  expect(/dense fog, down to 1\/4 mile/.test(await mainText()), 'fog spell');
});

await step('planet conjunctions: list appears after calculation', async () => {
  await go('/planet-conjunctions');
  await waitMain(/Planet pairs: \d+ you can see from New York in the next two years/, 30000);
  expect((await page.$$('#list-heading ~ ol > li')).length > 0, 'pairings listed');
});

await step('retrograde: now and upcoming', async () => {
  await go('/retrograde');
  await waitMain(/Coming up/, 30000);
  expect((await page.$$('#up-heading + ul > li')).length > 3, 'upcoming list');
});

await step('Milky Way calendar: months listed', async () => {
  await go('/milky-way-calendar?place=new-york');
  await waitMain(/Month by month/, 45000);
  expect((await page.$$('#cal-heading ~ div table tbody tr, #cal-heading ~ table tbody tr')).length >= 12, '12 months');
});

await step('moon distance: now, apsides and full moons', async () => {
  await go('/moon-distance');
  await waitMain(/miles \(\d{3},\d{3} km\)/);
  expect((await page.$$('#full-heading + ul > li')).length === 13, '13 full moons');
});

await step('sunrise on other planets: eight worlds', async () => {
  await go('/sunrise-on-other-planets');
  await waitMain(/Mars/);
  expect((await page.$$('main section[aria-labelledby$="-h"]')).length === 10, 'ten worlds, the Moon and Pluto included');
});

await step('telescope calculator: 26x and 2 degrees from defaults', async () => {
  await go('/telescope-calculator');
  await waitMain(/26×/);
  expect(/2\.00°/.test(await mainText()), 'field of view');
});

await step('asteroid impact: airburst for 20 m, crater for 1 km', async () => {
  await go('/asteroid-impact-calculator?d=20');
  await waitMain(/explode high in the air/);
  await go('/asteroid-impact-calculator?d=1000');
  await waitMain(/blast a crater about/);
});

await step('day and night map: map, night shading and place status', async () => {
  await go('/day-night-map?place=new-york');
  await waitMain(/New York is in/);
  expect((await page.$$('main figure svg path')).length === 5, 'land, night and three twilight bands');
});

await step('day and night map: another time, solstice jump and world cities', async () => {
  await go('/day-night-map?place=new-york&t=2026-06-21T12:00');
  await waitMain(/Showing Sun, Jun 21, 2026, 12:00\sPM in New York/);
  expect(/New York (was|will be) in daylight/.test(await mainText()), 'noon in June is daylight');
  const rows = await page.$$eval('#cities-heading ~ div tbody tr', (r) => r.map((x) => x.textContent));
  expect(rows.length === 17, `17 cities: ${rows.length}`);
  expect(rows.some((r) => /^Sydney.*Night/.test(r)) && rows.some((r) => /^London.*Daylight/.test(r)), 'Sydney at night, London in daylight');
  await (await page.waitForSelector('xpath/.//button[normalize-space()="1 hour later"]')).click();
  await waitMain(/Showing Sun, Jun 21, 2026, 1:00\sPM in New York/);
  await (await page.waitForSelector('xpath/.//button[normalize-space()="December solstice"]')).click();
  await waitMain(/Showing Mon, Dec 21, 2026, 3:50\sPM in New York/);
  await (await page.waitForSelector('xpath/.//button[normalize-space()="Now"]')).click();
  await waitMain(/Showing now/);
});

await step('fishing times: today and the week', async () => {
  await go('/fishing-times?place=new-york');
  await waitMain(/The week ahead/);
  expect(/Major|Minor/.test(await mainText()), 'periods');
});

await step('Earth’s layers: switching layers updates the panel', async () => {
  await go('/earth-layers');
  await waitMain(/Solid rock/);
  await (await page.waitForSelector('xpath/.//button[normalize-space()="Outer core"]')).click();
  await waitMain(/Liquid iron and nickel/);
});

await step('VEI: table of nine levels', async () => {
  await go('/volcano-vei');
  await waitMain(/Pinatubo/);
  expect((await page.$$('main tbody tr')).length === 9, 'nine rows');
});

await step('cloud types: guide and quiz scoring', async () => {
  await go('/cloud-types');
  await waitMain(/The ten cloud types/);
  expect((await page.$$('#guide-heading + ul > li')).length === 10, 'ten clouds');
  await (await page.$('#quiz-heading ~ div[role=group] button')).click();
  await waitMain(/Score: \d of 1/);
});

await step('water and carbon cycles: stores listed', async () => {
  await go('/water-cycle');
  await waitMain(/96\.5%/);
  await go('/carbon-cycle');
  await waitMain(/37,000 GtC/);
});

await step('leap seconds: 27 dates and the 2027 change', async () => {
  await go('/leap-seconds');
  await waitMain(/May 20, 2027/);
  expect((await page.$$eval('details table tbody tr', (r) => r.length)) === 27, '27');
});

await step('constellations: index filter and a constellation page', async () => {
  await go('/constellations');
  await waitMain(/Andromeda/);
  expect((await page.$$('main ul.grid > li')).length === 88, '88 listed');
  await (await page.waitForSelector('xpath/.//button[normalize-space()="Along the Sun’s path (zodiac)"]')).click();
  const z = (await page.$$('main ul.grid > li')).length;
  expect(z === 13, `zodiac ${z}`);
  await go('/constellations/orion');
  await waitMain(/Rigel/);
  expect((await page.$$('main svg polyline')).length > 0, 'stick figure');
});

await step('brightest and nearest stars', async () => {
  await go('/brightest-stars');
  await waitMain(/Sirius/);
  expect((await page.$$('main ol.max-w-3xl > li')).length === 25, '25 stars');
  await go('/nearest-stars');
  await waitMain(/Alpha Centauri/);
  await page.select('#star-pick', '6');
  await waitMain(/Sirius, 1985|Sirius/);
});

await step('sky on your birthday: summary and star chart link', async () => {
  await go('/night-sky-on-my-birthday?place=new-york&d=1969-07-20&t=22:56');
  await waitMain(/July 20, 1969 at 22:56/);
  const href = await page.$eval('a[href^="/sky-chart?"]', (a) => a.getAttribute('href'));
  expect(/at=1969-07-21T02%3A56/.test(href ?? ''), `chart link ${href}`);
  await page.goto(`http://localhost:4173${href}`, { waitUntil: 'networkidle2' });
  await waitMain(/Jul 20, 1969/);
});

await step('past eclipses: totals and list', async () => {
  await go('/past-eclipses?place=new-york');
  await waitMain(/\d+ solar and \d+ lunar eclipses seen from New York since 1950/, 45000);
  expect((await page.$$('main ul.max-w-4xl > li')).length > 20, 'many eclipses');
});

await step('moon landing sites: map and picker', async () => {
  await go('/moon-landing-sites');
  await waitMain(/Apollo 11, 1969/);
  await page.select('#site-pick', '20');
  await waitMain(/Chandrayaan-3, 2023/);
});

await step('satellite catalog: search by name and by number', async () => {
  await go('/satellite-catalog?q=hubble');
  await waitMain(/1 result for “hubble”/);
  await waitMain(/HST/);
  await go('/satellite-catalog?q=1');
  await waitMain(/SL-1 R\/B/);
  await go('/satellite-catalog?q=zzzz');
  await waitMain(/Nothing found for “zzzz”/);
});

await step('mars rover photos: both rovers', async () => {
  await go('/mars-rover-photos');
  await page.waitForSelector('main img[src*="/mars/img/p-0"]', { timeout: 15000 });
  await page.evaluate(() => [...document.querySelectorAll('main [role=group] button')].find((b) => /Curiosity/.test(b.textContent ?? ''))?.click());
  await page.waitForSelector('main img[src*="/mars/img/c-0"]', { timeout: 15000 });
});

await step('radio blackout: current level and recent peak', async () => {
  await go('/radio-blackout');
  await waitMain(/No radio blackout now/);
  await waitMain(/Strongest in the last 6 hours: M2\.1/);
});

await step('moon map tonight: phase and terminator features', async () => {
  await go('/moon-map-tonight');
  await waitMain(/% lit/);
  expect((await page.$$('main svg[role=img] circle')).length > 5, 'moon features drawn');
});

await step('light pollution: sky class from the night-lights tile', async () => {
  await go('/light-pollution?place=new-york');
  await waitMain(/sky, about Bortle|Could not read the night-lights images/);
  expect(!/Could not read/.test(await text('main')), 'night-lights images unreadable');
  expect(/^City sky/.test(await text('#sum-heading')), 'synthetic city is a city sky');
  await page.waitForFunction(() => /to the (north|south|east|west)/.test(document.querySelector('#dark-very')?.textContent ?? ''), { timeout: 15000 });
  const km = async (sel) => Number(((await text(sel)).match(/about (\d+) km/) ?? [])[1]);
  const rural = await km('#dark-rural');
  const dark = await km('#dark-very');
  expect(rural >= 40 && rural <= 90 && dark >= 50 && dark <= 110 && dark >= rural, `distances ${rural} km, ${dark} km`);
  expect((await page.$$('#bortle-table tbody tr')).length === 6, 'Bortle table');
});

await step('tornado history: Moore, Oklahoma record and radius buttons', async () => {
  await go('/tornado-history?lat=35.339&lon=-97.487');
  await waitMain(/tornadoes within 25 miles of .* since 1950/);
  await waitMain(/F5, May 3, 1999, OK/);
  await page.evaluate(() => [...document.querySelectorAll('main [role=group] button')].find((b) => /10 miles/.test(b.textContent ?? ''))?.click());
  await waitMain(/within 10 miles of/);
  expect(page.url().includes('r=10'), 'radius in the address');
});

await step('hail history: El Reno giant hail and radius buttons', async () => {
  await go('/hail-history?lat=35.52&lon=-97.98');
  await waitMain(/hail reports? within 10 miles of .* since 1955/);
  await waitMain(/5\.9 inches \(grapefruit\), May 31, 2013/);
  await page.evaluate(() => [...document.querySelectorAll('main [role=group] button')].find((b) => /25 miles/.test(b.textContent ?? ''))?.click());
  await waitMain(/within 25 miles of/);
});

await step('webb images: lead picture, alt text from the image description, recent list', async () => {
  await go('/webb-images');
  await waitMain(/Test Galaxy Field \(NIRCam Image\)/);
  expect((await page.$eval('main article img', (i) => i.getAttribute('alt'))) === 'Test picture 1, galaxies on black.', 'alt text');
  expect((await page.$$('main ul li img')).length === 2, 'two more releases');
});

await step('solstices and equinoxes: season now, daylight trend, year chart, noon Sun and equilux', async () => {
  await go('/seasons?place=london');
  await page.waitForSelector('#season-now', { timeout: 15000 });
  expect(/Astronomical (spring|summer|autumn|winter), from .+: \d+ days in, \d+ to go\. Weather services count meteorological (spring|summer|autumn|winter)/.test(await text('#season-now')), 'season now: ' + (await text('#season-now')));
  expect(/Today has \d+ h \d+ min of daylight/.test(await text('#daylight-now')), 'daylight today');
  expect(/In \d+ days and \d+ hours/.test(await text('#season-countdown')), 'countdown');
  expect(!!(await page.$('[aria-label^="Chart of day length through the year in London"]')), 'year chart');
  expect(/Sun at noon: 62° up/.test(await text('#length-heading + ul')), 'noon Sun at the June solstice');
  expect(/closest to equal around March 1\d and September 2\d/.test(await text('#equilux')), 'equilux: ' + (await text('#equilux')));
});

await step('hurricane seasons: latest season, pick 2005, switch ocean', async () => {
  await go('/hurricane-seasons');
  await waitMain(/The 2025 Atlantic season: above normal/);
  await page.select('#season-pick', '2005');
  await waitMain(/28 named storms .* 15 hurricanes .* 7 major hurricanes/);
  expect(page.url().includes('year=2005'), 'year in the address');
  await page.evaluate(() => [...document.querySelectorAll('main [role=group] button')].find((b) => /Eastern Pacific/.test(b.textContent ?? ''))?.click());
  await waitMain(/The 2025 Eastern Pacific season/);
});

await step('server copies: fireballs, Greenland, exoplanets, gravitational waves, launches, space junk', async () => {
  await go('/fireballs');
  await waitMain(/4 fireballs reported since 2009/);
  await waitMain(/Feb 15, 2013: about 440 kilotons of TNT, 54\.8° N, 61\.1° E/);
  await go('/greenland-melt');
  await waitMain(/2026: \d+% of a normal season’s melt/);
  await go('/exoplanets');
  await waitMain(/9 confirmed planets around 4 stars/);
  await page.type('main input', 'prime');
  await waitMain(/Test Prime c: Neptune-like/);
  await go('/gravitational-waves');
  await waitMain(/No new alerts for [\d,]+ days: the detectors are between observing runs/);
  expect(!(await text('main')).includes('S250901x'), 'retracted alert hidden');
  await waitMain(/S251020ab/);
  await go('/launch-history');
  await waitMain(/\d+ orbital launch attempts (so far )?in 20\d\d/);
  await page.select('#launch-country', 'New Zealand');
  await waitMain(/What went wrong: Second stage shut down early/);
  await go('/space-junk');
  await waitMain(/35,000 tracked objects in orbit/);
  await waitMain(/Dead satellites: 3,000/);
});

await step('dark sky places: nearest to Moab and the sanctuary filter', async () => {
  await go('/dark-sky-places?lat=38.573&lon=-109.55');
  await waitMain(/Nearest dark sky park, reserve or sanctuary: /);
  await waitMain(/The City of Moab, Utah/);
  await page.evaluate(() => [...document.querySelectorAll('main [role=group] button')].find((b) => /Sanctuaries/.test(b.textContent ?? ''))?.click());
  await waitMain(/Closest to .*: sanctuaries/);
  expect(page.url().includes('type=Sanctuary'), 'kind in the address');
});

await step('global temperature: headline, chart and warmest years', async () => {
  await go('/global-temperature');
  await waitMain(/(January to \w+ )?20\d\d: \+\d\.\d\d °C warmer than before the industrial age/);
  await waitMain(/20\d\d: \+\d\.\d\d °C above pre-industrial/);
  expect((await page.$$('main ol.list-decimal li')).length === 10, 'ten warmest years');
});

await step('yellowstone: alert level and earthquakes', async () => {
  await go('/yellowstone');
  await waitMain(/Alert level: normal, aviation code green/);
  await waitMain(/earthquakes in the last 30 days/);
  await waitMain(/Latest earthquakes/);
});

await step('snow depth: deep snow in the West, none in the East, outside the US', async () => {
  await go('/snow-depth?lat=44.5&lon=-110.5&name=West');
  await waitMain(/Deep snow: about 24 inches \(61 cm\) near West/);
  await waitMain(/5\.9 inches \(150 mm\) of water/);
  await go('/snow-depth?lat=40.71&lon=-74.01&name=East');
  await waitMain(/No snow on the ground near East/);
  await go('/snow-depth?lat=51.5&lon=-0.13&name=London');
  await waitMain(/covers the lower 48 states only/);
});

await step('smoke forecast: peak, scale and hour buttons', async () => {
  await go('/smoke-forecast?lat=45.5&lon=-122.7&name=Portland');
  await waitMain(/Smoke peaks .* near Portland: unhealthy for sensitive groups/);
  await waitMain(/Moderate: 9\.1 to 35\.4 µg\/m³/);
  expect(Number(await page.$eval('main input[type=range]', (el) => el.max)) >= 40, 'hour slider covers the coming two days');
  await page.$eval('main input[type=range]', (el) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, '12'); el.dispatchEvent(new Event('input', { bubbles: true })); });
  await waitMain(/Hour shown on the map: .*, \d+\.\d µg\/m³ \((moderate|unhealthy for sensitive groups)\)/);
  await go('/smoke-forecast?lat=40.71&lon=-74.01&name=East');
  await waitMain(/Little wildfire smoke expected near East: good/);
});

await step('widgets: sun, eclipse and meteors embeds', async () => {
  await go('/embed/sun?lat=40.71&lon=-74.01&name=New+York');
  await waitBody(/daylight today/);
  await go('/embed/eclipse?lat=40.71&lon=-74.01&name=New+York');
  await waitBody(/[Ee]clipse glasses/);
  await go('/embed/meteors?lat=40.71&lon=-74.01&name=New+York');
  await waitBody(/Quadrantids|Lyrids|Perseids|Geminids/);
});

await step('translated eclipse pages: Spanish and Portuguese text, local formats, language switch', async () => {
  await go('/pt/eclipses/2027-02-06?place=rio-de-janeiro');
  expect((await page.evaluate(() => document.documentElement.lang)) === 'pt-BR', 'html lang pt-BR');
  await waitMain(/Eclipse solar anular de 6 de fevereiro de 2027/);
  await waitMain(/Faixa do anel de fogo/);
  await waitMain(/Local escolhido: Rio de Janeiro/);
  await waitMain(/Parcial, com 8\d\s?% do Sol coberto/);
  await waitMain(/Horários locais em \d+ cidades/);
  await waitMain(/Óculos de sol comuns não protegem/);
  await page.click('header nav[aria-label="Idioma"] a[lang="es"]');
  await page.waitForFunction(() => location.pathname === '/es/eclipses/2027-02-06');
  await waitMain(/Eclipse solar anular del 6 de febrero de 2027/);
  await waitMain(/Desde Río de Janeiro/);
  expect((await page.evaluate(() => document.documentElement.lang)) === 'es', 'html lang es');
  await page.click('header nav[aria-label="Idioma"] a[lang="en"]');
  await page.waitForFunction(() => location.pathname === '/eclipses/2027-02-06');
  await waitMain(/Annular solar eclipse of 6 February 2027/);
  await page.waitForFunction(() => document.documentElement.lang === 'en', { timeout: 10000 });
  await go('/pt/eclipses');
  await waitMain(/Cai no sábado de Carnaval/);
  await go('/es/eclipses');
  await waitMain(/anillo de fuego cruza el sur de Chile/);
  expect(await page.$('main a[href="/es/eclipses/2027-02-06"]'), 'Spanish list links to the Spanish eclipse page');
});

await step('old city addresses from before country pages still work', async () => {
  await go('/cities/london');
  await page.waitForFunction(() => location.pathname === '/cities/united-kingdom/london', { timeout: 15000 });
  await go('/es/ciudades/madrid?x=1');
  await page.waitForFunction(() => location.pathname === '/es/ciudades/spain/madrid' && location.search === '?x=1', { timeout: 15000 });
  await go('/cities/singapore');
  await page.waitForFunction(() => location.pathname === '/cities/singapore', { timeout: 15000 });
  await go('/cities/not-a-city');
  await waitMain(/Nothing recorded at this address/);
});

await step('home pages: today where you are, with links to the full tools for that place', async () => {
  await go('/?place=london');
  await waitMain(/Today in London/);
  await waitMain(/°C \(\d+ °F\)/);
  await waitMain(/Up \d{1,2}:\d\d\s?[AP]M, down \d{1,2}:\d\d\s?[AP]M/);
  await waitMain(/\d+ h \d+ min of daylight/);
  await waitMain(/\d+% lit/);
  await waitMain(/US AQI/);
  expect(await page.$('#today-weather a[href="/world-weather?place=london"]'), 'weather tile links to the forecast for London');
  expect(await page.$('#today-uv a[href="/uv-index?place=london"]'), 'UV tile links to the UV page');
  await go('/de?place=berlin');
  await waitMain(/Heute in Berlin/);
  await waitMain(/Auf \d{1,2}:\d\d, unter \d{1,2}:\d\d/);
  expect(await page.$('#today-weather a[href="/de/wetter?place=berlin"]'), 'German weather tile');
  await waitMain(/Alle Seiten/);
  await go('/es?place=madrid');
  await waitMain(/Hoy en Madrid/);
  await waitMain(/Todas las páginas/);
  await go('/fr?place=paris');
  await waitMain(/Aujourd’hui à Paris/);
  await waitMain(/éclairée à \d+\s?%/);
});

await step('solar eclipse page: countdown, Sun drawn to scale and clear-sky odds for your place', async () => {
  await go('/eclipses/2027-08-02?place=cairo');
  await waitMain(/In \d+ days\./);
  await waitMain(/the Sun is \d+° above the horizon, in the (south|southeast|east|southwest)/);
  expect(await page.$('#eclipse-local-extras svg[role="img"]'), 'sky drawing is there');
  await waitMain(/mostly clear 43% of the time over the last 10 years/);
  await waitMain(/Mostly cloudy\s*43%/);
  expect(await page.$('#eclipse-clouds a[href="/world-weather"]'), 'links to the world forecast');
  await go('/de/finsternisse/2027-08-02?place=berlin');
  await waitMain(/In \d+ Tagen\./);
  await waitMain(/zu 43\s?% überwiegend klar/);
  await go('/es/eclipses/2027-08-02?place=madrid');
  await waitMain(/mayormente despejado el 43\s?% de las veces/);
  await go('/eclipses/2026-08-12?place=madrid');
  await waitMain(/(Tomorrow|Today|In \d+ days)|has happened/);
});

await step('German and French eclipse pages: own addresses, text, cities and switch', async () => {
  await go('/de/finsternisse/2027-08-02?place=berlin');
  expect((await page.evaluate(() => document.documentElement.lang)) === 'de', 'html lang de');
  await waitMain(/Totale Sonnenfinsternis am 2\. August 2027/);
  await waitMain(/Von Berlin aus/);
  await waitMain(/Partiell, 3\d\s?% der Sonne bedeckt/);
  await waitMain(/Normale Sonnenbrillen schützen nicht/);
  await waitMain(/München/);
  await page.click('header nav[aria-label="Sprache"] a[lang="fr"]');
  await page.waitForFunction(() => location.pathname === '/fr/eclipses/2027-08-02');
  await waitMain(/Éclipse solaire totale du 2 août 2027/);
  await waitMain(/Tanger/);
  expect((await page.evaluate(() => document.documentElement.lang)) === 'fr', 'html lang fr');
  await go('/fr/eclipses');
  await waitMain(/plus de 5 minutes d’anneau à Lomé/);
  await go('/de/finsternisse');
  await waitMain(/In Berlin ist etwa 34/);
  expect(await page.$('main a[href="/de/finsternisse/2027-08-02"]'), 'German list links to the German page');
});

await step('month by month: sky events, earthquakes, temperature and the redirect', async () => {
  const now = new Date();
  await go('/month');
  await waitMain(new RegExp(`${['January','February','March','April','May','June','July','August','September','October','November','December'][now.getUTCMonth()]} ${now.getUTCFullYear()} on Earth and in the sky`));
  const prev = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const ym = `${prev.getUTCFullYear()}-${String(prev.getUTCMonth() + 1).padStart(2, '0')}`;
  await go(`/month/${ym}`);
  await waitMain(/on Earth and in the sky/);
  await waitMain(/The Moon’s phases/);
  await waitMain(/Full Moon/);
  await waitMain(/(earthquakes? of magnitude 6 or more|No earthquakes of magnitude 6 or more)/);
  await waitMain(/(compared with the late 1800s|publishes each month’s global temperature)/);
  await go('/month/2027-08');
  await waitMain(/Total solar eclipse/);
  await waitMain(/Perseids/);
  await waitMain(/fills in once August 2027 begins/);
  expect(!(await page.$('nav[aria-label="Other months"] a[href="/month/2027-09"]')), 'no link past the built months');
});

await step('month by month in four languages', async () => {
  await go('/es/mes/2027-08');
  await waitMain(/Agosto de 2027 en la Tierra y en el cielo/);
  await waitMain(/Eclipse solar total/);
  await waitMain(/Máximo de las Perseidas/);
  await waitMain(/Cuarto creciente/);
  expect(await page.$('main a[href="/es/eclipses/2027-08-02"]'), 'Spanish month links to the Spanish eclipse page');
  await go('/pt/mes/2027-08');
  await waitMain(/Eclipse solar total/);
  await waitMain(/Pico das Perseidas/);
  await go('/de/monat/2027-08');
  await waitMain(/Totale Sonnenfinsternis/);
  await waitMain(/Höhepunkt der Perseiden/);
  await go('/fr/mois/2027-08');
  await waitMain(/Éclipse solaire totale/);
  await waitMain(/Maximum des Perséides/);
  const now = new Date();
  const prev = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  const ym = `${prev.getUTCFullYear()}-${String(prev.getUTCMonth() + 1).padStart(2, '0')}`;
  await go(`/de/monat/${ym}`);
  await waitMain(/(Erdbeben der Stärke 6 oder mehr)/);
  await waitMain(/(gegenüber dem späten 19\. Jahrhundert|veröffentlicht die globale Temperatur)/);
  expect((await page.$eval('html', (h) => h.lang)) === 'de', 'German month page has lang de');
});

await step('hurricanes in French, for the Antilles', async () => {
  await go('/fr/ouragans');
  await waitMain(/Ouragans et tempêtes tropicales en cours/);
  await waitMain(/(Tempête tropicale|Ouragan de catégorie|Dépression tropicale|Aucune tempête en cours)/);
  expect(await page.$('main a[href="https://meteofrance.mq/fr/vigilance-meteo-antilles"]'), 'links to Météo-France vigilance');
  expect((await page.$eval('html', (h) => h.lang)) === 'fr', 'lang fr');
});

await step('privacy, terms and about pages, linked from every footer', async () => {
  await go('/privacy');
  await waitMain(/no accounts, no ads and no tracking/);
  await waitMain(/rounded to about 1 km/);
  await go('/terms');
  await waitMain(/Not an official warning service/);
  await go('/about');
  await waitMain(/The site is independent/);
  expect(await page.$('footer a[href="/privacy"]') && await page.$('footer a[href="/terms"]'), 'English footer links');
  await go('/fr/ouragans');
  expect(await page.$('footer a[href="/fr/confidentialite"]'), 'translated footer links to the French privacy page');
  await go('/es/privacidad');
  await waitMain(/no tiene cuentas, ni anuncios, ni rastreo/);
  await waitMain(/se aplica la versión en inglés/);
  expect(await page.$('main a[href="/privacy"][hreflang="en"]'), 'link to the English version');
  await go('/de/nutzungsbedingungen');
  await waitMain(/Kein offizieller Warndienst/);
  await go('/pt/sobre');
  await waitMain(/O site é independente/);
  await go('/fr/a-propos');
  await waitMain(/Le site est indépendant/);
});

await step('city pages in four languages, with local city names and accent-free search', async () => {
  await go('/es/ciudades/united-kingdom/london');
  await waitMain(/Londres: amanecer, atardecer, Luna y cielo/);
  await waitMain(/Amanecer/);
  await waitMain(/Auroras boreales en Londres/);
  expect(await page.$('main a[href^="/es/eclipses/"]'), 'Spanish city page links to Spanish eclipse pages');
  await go('/es/ciudades');
  await page.type('main input[type="search"]', 'bogota');
  await waitMain(/Bogotá/);
  await go('/pt/cidades/egypt/cairo');
  await waitMain(/Cairo: nascer e pôr do sol, Lua e céu/);
  await go('/de/staedte/china/beijing');
  await waitMain(/Peking: Sonnenaufgang, Sonnenuntergang, Mond und Himmel/);
  await waitMain(/Sonnenaufgang/);
  await go('/fr/villes/egypt/cairo');
  await waitMain(/Le Caire : lever et coucher du soleil, Lune et ciel/);
  await go('/fr/villes');
  await page.type('main input[type="search"]', 'pekin');
  await waitMain(/Pékin/);
  expect((await page.$eval('html', (h) => h.lang)) === 'fr', 'lang fr');
});

await step('constellations in four languages', async () => {
  await go('/es/constelaciones/ursa-major');
  await waitMain(/Osa Mayor \(Ursa Major\)/);
  await waitMain(/En resumen/);
  await go('/es/constelaciones');
  await waitMain(/Las 88 constelaciones/);
  await page.click('main [role="group"] button:nth-child(4)');
  await waitMain(/Escorpio/);
  await go('/pt/constelacoes/orion');
  await waitMain(/Órion \(Orion\)/);
  await go('/de/sternbilder/ursa-major');
  await waitMain(/Großer Bär \(Ursa Major\)/);
  await go('/fr/constellations/ursa-major');
  await waitMain(/Grande Ourse \(Ursa Major\)/);
  expect((await page.$eval('html', (h) => h.lang)) === 'fr', 'lang fr');
});

await step('2027 eclipse hub: places, sorting, five languages', async () => {
  await go('/eclipse-2027');
  await waitMain(/The total solar eclipse of 2 August 2027/);
  await waitMain(/Luxor/);
  await page.click('main [role="group"] button:nth-child(2)');
  const first = await page.$eval('main tbody tr th', (th) => th.textContent.trim());
  expect(['Sohag', 'Luxor'].includes(first), 'longest totality first: ' + first);
  await page.click('main [role="group"] button:nth-child(3)');
  const clear = await page.$eval('main tbody tr th', (th) => th.textContent.trim());
  expect(clear === 'Asyut', 'clearest first: ' + clear);
  await go('/eclipses/2027-08-02');
  expect(await page.$('main a[href="/eclipse-2027"]'), 'eclipse page links to the hub');
  await go('/es/eclipse-2027');
  await waitMain(/El eclipse total de Sol del 2 de agosto de 2027/);
  await waitMain(/Cádiz/);
  await go('/de/sonnenfinsternis-2027');
  await waitMain(/Kairo|Luxor/);
  await go('/fr/eclipse-2027');
  await waitMain(/Louxor|Luxor/);
});

await step('frost dates: NOAA in the US, 30-year reanalysis elsewhere and in four languages', async () => {
  await go('/frost-dates?place=london');
  await waitMain(/NOAA’s station normals cover the US/);
  await waitMain(/Last frost in spring/);
  await waitMain(/Usually around (March|April|May) \d+/);
  await page.click('main [role="group"] button:nth-child(2)');
  await waitMain(/Last frost in spring/);
  await go('/es/heladas?place=madrid');
  await waitMain(/Última helada de primavera/);
  await waitMain(/Suele ser hacia el \d+ de/);
  await go('/de/frosttermine?place=berlin');
  await waitMain(/Letzter Frost im Frühjahr/);
  await go('/fr/gelees?place=paris');
  await waitMain(/Dernière gelée de printemps/);
  await go('/pt/geadas?place=buenos-aires');
  await waitMain(/(Última geada|A geada é rara|Nenhuma geada)/);
});

await step('support page and eclipse-glasses advice', async () => {
  await go('/support');
  await waitMain(/no ads, no accounts and no tracking/);
  expect(await page.$('main a[href="https://example.test/tip"]'), 'tip button links to the tip page');
  expect(await page.$('footer a[href="/support"]'), 'footer links to support');
  await go('/es/apoyar');
  await waitMain(/Dejar una propina/);
  await go('/eclipse-2027');
  expect(await page.$('main a[href="https://eclipse.aas.org/resources/solar-filters"]'), 'hub points to the AAS list');
  await go('/eclipses/2027-08-02');
  expect(await page.$('main a[href="https://eclipse.aas.org/resources/solar-filters"]'), 'eclipse page points to the AAS list');
});

await step('clock changes by country in five languages', async () => {
  await go('/daylight-saving-time?country=es');
  await waitMain(/Clocks go forward on Sunday, March 28, 2027, at 02:00 \(to 03:00\)/);
  await waitMain(/Clocks go back on Sunday, October 31, 2027, at 03:00 \(to 02:00\)/);
  await waitMain(/Canary/);
  await go('/daylight-saving-time?country=jp');
  await waitMain(/does not change its clocks/);
  await go('/es/cambio-de-hora?country=mx');
  await waitMain(/no se cambia la hora|se adelantan/);
  await go('/de/zeitumstellung?country=de');
  await waitMain(/Die Uhren werden am Sonntag, 28\. März 2027 um 02:00 vorgestellt/);
  await go('/pt/horario-de-verao?country=br');
  await waitMain(/não há horário de verão/);
  await go('/fr/changement-heure?country=fr');
  await waitMain(/On recule les horloges le dimanche 31 octobre 2027/);
});

await step('pollen forecast for Europe in five languages', async () => {
  await go('/pollen?place=london');
  await waitMain(/Birch/);
  await waitMain(/High/);
  await waitMain(/up to \d+ grains\/m³/);
  await go('/pollen?place=new-york');
  await waitMain(/covers Europe/);
  await go('/es/polen?place=madrid');
  await waitMain(/Gramíneas/);
  await go('/de/pollenflug?place=berlin');
  await waitMain(/Birke/);
  await waitMain(/Stark/);
  await go('/fr/pollens?place=paris');
  await waitMain(/Bouleau/);
});

await step('earthquake pages: is today normal, where, and near you, in two languages', async () => {
  await go('/earthquakes?place=tokyo');
  await page.waitForFunction(() => /Is today normal\?/.test(document.querySelector('#quake-context')?.textContent ?? ''), { timeout: 20000 });
  await page.waitForFunction(() => /against an average of \d+ a day over the past 30 days/.test(document.querySelector('#quake-context')?.textContent ?? ''));
  await waitMain(/Where the shaking was this month/);
  await waitMain(/Near Tokyo/);
  await go('/es/terremotos?place=madrid');
  await page.waitForFunction(() => /¿Es un día normal\?/.test(document.querySelector('#quake-context')?.textContent ?? ''), { timeout: 20000 });
  await go('/de/erdbeben?place=berlin');
  await page.waitForFunction(() => /Ist heute ein normaler Tag\?/.test(document.querySelector('#quake-context')?.textContent ?? ''), { timeout: 20000 });
});

await step('country pages list each country’s cities with today’s Sun', async () => {
  await go('/cities/united-states');
  await waitMain(/United States: sunrise, sunset and Moon in 78 cities/);
  const rows = await page.$$eval('#country-cities tbody tr', (r) => r.length);
  expect(rows === 78, 'US cities: ' + rows);
  await page.waitForFunction(() => /\d+:\d\d [AP]M/.test(document.querySelector('#country-cities tbody td')?.textContent ?? ''));
  await page.click('#country-cities a[href="/cities/united-states/chicago"]');
  await page.waitForFunction(() => location.pathname === '/cities/united-states/chicago');
  await go('/cities/france/chicago');
  await waitMain(/Nothing recorded at this address/);
  await go('/es/ciudades/japan');
  await waitMain(/Japón: salida y puesta del sol y Luna/);
  await go('/de/staedte/germany');
  await waitMain(/Deutschland: Sonnenaufgang/);
});

await step('aurora pages: tonight’s darkness, clouds and Moon, in two languages', async () => {
  await go('/aurora-forecast?place=london');
  await page.waitForFunction(() => /(Fully dark from|never gets fully dark|does not get dark enough)/.test(document.querySelector('#aurora-tonight')?.textContent ?? ''));
  await page.waitForFunction(() => /Partly cloudy in the dark hours \(\d+% cloud on average\)/.test(document.querySelector('#aurora-tonight')?.textContent ?? ''));
  await waitMain(/The Moon is \d+% lit tonight/);
  await go('/de/polarlicht?place=berlin');
  await page.waitForFunction(() => /Sichtbedingungen heute Nacht/.test(document.querySelector('main')?.textContent ?? ''));
  await page.waitForFunction(() => /teilweise bewölkt/.test(document.querySelector('#aurora-tonight')?.textContent ?? ''));
});

await step('moon phase today, in five languages', async () => {
  await go('/moon-phase-today?place=london');
  await page.waitForFunction(() => /\d+% lit/.test(document.querySelector('#moon-today')?.textContent ?? ''));
  await waitMain(/Next full Moon: .* \(in \d+ days?\)/);
  await waitMain(/(Rises \d+:\d\d [AP]M in the |Does not rise)/);
  await waitMain(/km \([\d,]+ miles\) away, \d+% (closer|farther) than average/);
  expect((await page.$$('#next-phases li')).length === 4, 'four phases');
  await go('/moon-phase-today?place=sydney');
  await waitMain(/as it looks from the Southern Hemisphere/);
  await go('/es/fase-lunar-hoy?place=madrid');
  await waitMain(/Próxima luna llena/);
  await go('/de/mondphase-heute?place=berlin');
  await waitMain(/Nächster Vollmond/);
  await go('/fr/phase-de-la-lune-aujourdhui?place=paris');
  await waitMain(/Prochaine pleine lune/);
  await go('/pt/fase-da-lua-hoje?place=sao-paulo');
  await waitMain(/Próxima lua cheia/);
});

await step('sunrise page: today with directions, all twilights, the year curve', async () => {
  await go('/sunrise-sunset?place=london');
  await page.waitForFunction(() => /Sunrise \d+:\d\d [AP]M, (south-east|east|north-east) \(\d+°\)/.test(document.querySelector('#sun-today-box')?.textContent ?? ''));
  await waitMain(/of daylight, \d+m \d\ds (longer|shorter) than yesterday/);
  await waitMain(/This year the shortest day here has 7h \d\dm of daylight and the longest 16h \d\dm/);
  await waitMain(/Next (March equinox|June solstice|September equinox|December solstice):/);
  const before = (await page.$$('main thead th')).length;
  await page.click('button[aria-pressed]');
  await page.waitForFunction((n) => document.querySelectorAll('main thead th').length === n + 5, {}, before);
  await waitMain(/Astronomical dawn/);
  expect(await page.$('main svg[role="img"][aria-label^="Day length through the year"]'), 'year curve');
  await go('/de/sonnenaufgang?place=berlin');
  await waitMain(/Sonnenaufgang \d{1,2}:\d\d, (Südosten|Osten|Nordosten)/);
  await go('/fr/lever-et-coucher-du-soleil?place=paris');
  await waitMain(/Prochain (équinoxe|solstice)/);
});

await step('worldwide tide estimate, in five languages', async () => {
  await go('/tide-times?place=lisbon');
  await waitMain(/Not for navigation/);
  await page.waitForFunction(() => /The water is (rising|falling) now\. Next (high|low) tide: .*1\.8 m \(-?5\.9 ft\)/.test(document.querySelector('#tide-now')?.textContent ?? ''));
  const rows = await page.$$eval('#tide-turns tr', (r) => r.map((x) => x.textContent));
  expect(rows.length >= 10 && rows.some((r) => /High/.test(r)) && rows.some((r) => /Low/.test(r)), 'highs and lows: ' + rows.length);
  expect(await page.$('main svg[role="img"] path'), 'tide curve drawn');
  // Official predictions where an open national source covers the coast.
  await go('/tide-times?place=auckland');
  await page.waitForSelector('#official-turns tr', { timeout: 15000 });
  expect(/Official tide predictions for Auckland, \d+ km away/.test(await text('#official')), 'official heading: ' + (await text('#official')));
  expect(/The water is (rising|falling) now\. Next (high|low) tide: .*(3\.0|0\.8) m/.test(await text('#tide-now-official')), 'official headline');
  expect(!(await page.$('#tide-turns')), 'model table hidden when official exists');
  await waitMain(/Land Information New Zealand/);
  await go('/tide-times?lat=53.27&lon=-9.06&name=Galway');
  await page.waitForSelector('#official-turns tr', { timeout: 15000 });
  expect(/Galway Port/.test(await text('#official')), 'Irish station name tidied');
  await waitMain(/Ordnance Datum Malin/);
  await go('/de/gezeiten?lat=60.39&lon=5.33&name=Bergen');
  await waitMain(/Amtliche Gezeitenvorausberechnung für Bergen/);
  await go('/tide-times?place=madrid');
  await waitMain(/no sea at this spot/);
  // US coasts: NOAA's own predictions from the nearest station (merged in from the old /tides page).
  await go('/tide-times?place=new-york');
  await page.waitForSelector('#official-turns tr', { timeout: 15000 });
  expect(/Official tide predictions for .+, \d+ km away/.test(await text('#official')), 'NOAA heading: ' + (await text('#official')));
  await waitMain(/NOAA Tides and Currents/);
  await go('/es/mareas?place=lisbon');
  await waitMain(/No apto para la navegación/);
  await go('/de/gezeiten?place=lisbon');
  await waitMain(/Hochwasser/);
  await go('/fr/horaires-des-marees?place=lisbon');
  await waitMain(/Pleine mer/);
  await go('/pt/tabua-de-mares?place=lisbon');
  await waitMain(/Maré|Alta/);
});

await step('worldwide air quality, in five languages', async () => {
  await go('/world-air-quality?place=london');
  await waitMain(/US AQI 62/);
  await waitMain(/Acceptable\. People unusually sensitive/);
  await waitMain(/European index 38 \(fair\)/);
  await waitMain(/Fine particles \(PM2\.5\)/);
  const days = await page.$$eval('#air-days li', (l) => l.map((x) => x.textContent));
  expect(days.length === 4 && /Unhealthy for sensitive groups/.test(days[1]), 'tomorrow worse: ' + days.join(' | '));
  await waitMain(/Main pollutant now: Ozone\./);
  await waitMain(/1\.3 × the guideline/);
  await waitMain(/below the guideline/);
  await waitMain(/Cleanest air left today: 2:00\s?PM to 5:00\s?PM, AQI about 40 \(good\)\./);
  expect(await page.$('section[aria-labelledby="air-hours"] svg[role="img"]'), 'hourly chart');
  expect((await page.$$('section[aria-labelledby="air-hours"] svg rect')).length === 86, 'bars from 10:00 on');
  await go('/world-air-quality?place=chicago');
  await waitMain(/US air quality from AirNow monitors/);
  await go('/es/calidad-del-aire?place=madrid');
  await waitMain(/Índice europeo: 38 \(razonablemente buena\)/);
  await go('/de/luftqualitaet?place=berlin');
  await waitMain(/Feinstaub \(PM2,5\)/);
  await waitMain(/Sauberste Luft für den Rest des Tages: 14:00 bis 17:00 Uhr/);
  await waitMain(/1,3-facher Richtwert/);
  await go('/fr/qualite-de-l-air?place=paris');
  await waitMain(/Dioxyde d’azote/);
  await go('/pt/qualidade-do-ar?place=sao-paulo');
  await waitMain(/Ozônio/);
});

await step('worldwide weather forecast, in five languages', async () => {
  await go('/world-weather?place=london');
  await waitMain(/6 °C \(44 °F\)/);
  await waitMain(/Light rain/);
  await waitMain(/Wind 18 km\/h \(11 mph\) from the south-west, gusts 41 km\/h/);
  expect((await page.$$('#forecast-days > li')).length === 14, 'fourteen days');
  await waitMain(/Rain or snow now, easing off around 2:00\s?PM\./);
  await waitMain(/Sunrise \d{1,2}:\d\d\s?AM, sunset \d{1,2}:\d\d\s?PM/);
  await page.click('#forecast-days > li:first-child summary');
  await page.waitForFunction(() => document.querySelectorAll('#forecast-days > li:first-child tbody tr').length === 24);
  await waitMain(/10 mph, gusts 25 mph/);
  expect((await page.$$('main ol[aria-labelledby="hours"] li')).length === 24, 'twenty-four hours');
  await waitMain(/Light snow/);
  await go('/world-weather?place=chicago');
  await waitMain(/US forecast from the National Weather Service/);
  await go('/weather?place=london');
  await waitMain(/worldwide forecast/);
  await go('/es/el-tiempo?place=madrid');
  await waitMain(/Lluvia débil/);
  await go('/de/wetter?place=berlin');
  await waitMain(/Wind aus Südwesten/);
  await waitMain(/Jetzt Regen oder Schnee, nachlassend gegen 14:00 Uhr\./);
  await waitMain(/Nächste 14 Tage/);
  await go('/fr/meteo?place=paris');
  await waitMain(/Vent du sud-ouest/);
  await go('/pt/previsao-do-tempo?place=sao-paulo');
  await waitMain(/Chuva fraca/);
});

await step('best time to visit: weather month by month, in five languages', async () => {
  await go('/best-time-to-visit?place=lisbon');
  await page.waitForFunction(() => /usually in May, June, and September\./.test(document.querySelector('#best-months')?.textContent ?? ''), { timeout: 20000 });
  expect((await page.$$('main tbody tr')).length === 12, 'twelve months');
  await waitMain(/Wettest in December, with about 40 mm \(1\.6 in\) on 10 days\./);
  await waitMain(/Driest in July \(4 mm \(0\.2 in\)\)\./);
  await waitMain(/Most humid in July, when 50% of days feel muggy\./);
  expect(await page.$('main figure svg[role="img"]'), 'climate chart');
  expect(await page.$('main a[href="/sea-temperature?place=lisbon"]'), 'sea temperature link');
  await page.click('main fieldset button:nth-of-type(3)');
  await page.waitForFunction(() => /usually in June, July, August, and September\./.test(document.querySelector('#best-months')?.textContent ?? ''));
  await waitMain(/31 °C \(88 °F\)/);
  await go('/es/mejor-epoca-para-viajar?place=madrid');
  await waitMain(/suele darse en mayo, junio y septiembre/);
  await go('/de/beste-reisezeit?place=berlin');
  await waitMain(/meist im Mai, Juni und September/);
  await go('/fr/meilleure-periode-pour-partir?place=paris');
  await waitMain(/en général en mai, juin et septembre/);
  await waitMain(/Le plus humide en juillet/);
  await go('/pt/melhor-epoca-para-viajar?place=sao-paulo');
  await waitMain(/costuma ser em maio, junho e setembro/);
});

await step('white Christmas odds from 30 years of snow, in five languages', async () => {
  await go('/white-christmas-odds?place=chicago');
  await page.waitForFunction(() => /snow on the ground on the morning of December 25 in 12 of the last 30 years/.test(document.querySelector('#snow-odds')?.textContent ?? ''), { timeout: 30000 });
  await waitMain(/Snow fell during the day in 6 of 30 years\. The most recent was 2023\./);
  expect((await page.$$('main tbody tr')).length === 30, 'thirty years listed');
  await page.select('main fieldset select:nth-of-type(2)', '1');
  await page.waitForFunction(() => location.search.includes('date=01-25'));
  await page.waitForFunction(() => /January 25/.test(document.querySelector('#snow-odds')?.textContent ?? ''), { timeout: 30000 });
  await go('/es/probabilidad-de-nieve-en-navidad?place=madrid');
  await page.waitForFunction(() => /12 de los últimos 30 años/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 30000 });
  await go('/de/weisse-weihnachten-wahrscheinlichkeit?place=berlin');
  await page.waitForFunction(() => /in 12 der letzten 30 Jahre/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 30000 });
  await go('/fr/noel-blanc-probabilite?place=paris');
  await page.waitForFunction(() => /12 années sur les 30/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 30000 });
  await go('/pt/chance-de-neve-no-natal?place=sao-paulo');
  await page.waitForFunction(() => /12 dos últimos 30 anos/.test(document.querySelector('main')?.textContent ?? ''), { timeout: 30000 });
});

await step('one page per month’s full moon, in five languages', async () => {
  await go('/full-moons/january?place=new-york');
  await waitMain(/Full moon in January 2027/);
  await waitMain(/The Wolf Moon is full on January \d+/);
  await waitMain(/wolves heard howling/);
  await waitMain(/It rises \w{3} \d{1,2}:\d\d\s?[AP]M and sets \w{3} \d{1,2}:\d\d\s?[AP]M\./);
  expect(await page.$('#moon-facts a[href^="/constellations/"]'), 'constellation link');
  expect((await page.$$('#moon-years-table tbody tr')).length === 5, 'five years');
  await go('/full-moons');
  expect(await page.$('#full-moon-months-nav a[href="/full-moons/august"]'), 'calendar links to month pages');
  await go('/de/mondphasen/september?place=berlin');
  await waitMain(/Vollmond im September 2027/);
  await waitMain(/Warum er Erntemond heißt/);
  await go('/fr/phases-de-la-lune/august');
  await waitMain(/Pleine lune en août 2027/);
  await go('/full-moons/smarch');
  await waitMain(/Nothing recorded at this address/);
});

await step('one page per meteor shower, in five languages', async () => {
  await go('/meteor-showers/perseids?place=london');
  await waitMain(/Perseids 20\d\d/);
  await waitMain(/up to 100 an hour in a perfect sky/);
  expect(await page.$('#shower-facts a[href="/constellations/perseus"]'), 'radiant links to Perseus');
  await waitMain(/Best around \d{1,2}:\d\d\s?[AP]M, when the radiant is \d+° up/);
  await waitMain(/Expect about \d+ an hour/);
  expect((await page.$$('#shower-years tbody tr')).length === 5, 'five years');
  await go('/meteor-showers/quadrantids?place=london');
  await waitMain(/Quadrantids 20\d\d/);
  await waitMain(/Forecast cloud at that hour: (10|40)%\.|Best around/);
  await go('/meteor-showers');
  expect(await page.$('main a[href="/meteor-showers/geminids"]'), 'calendar links to the Geminids page');
  await go('/de/sternschnuppen/geminids?place=berlin');
  await waitMain(/Geminiden 20\d\d/);
  await waitMain(/im Sternbild/);
  await go('/es/lluvias-de-estrellas/leonidas');
  await waitMain(/Nothing recorded at this address|No hay nada|página/i);
  await go('/fr/etoiles-filantes/leonids');
  await waitMain(/Léonides 20\d\d/);
});

await step('rainbow forecast: low sun with showers, in five languages', async () => {
  await go('/rainbow-forecast?place=london');
  await waitMain(/When a rainbow is possible/);
  const spells = await page.$$eval('#rainbow-spells li', (l) => l.map((x) => x.textContent.trim()));
  expect(spells.length === 2, 'a morning and an evening spell on the showery day: ' + spells.join(' | '));
  expect(/Good chance/.test(spells[0]) && /look (west|south-west|north-west)/.test(spells[0]), 'morning bow is to the west: ' + spells[0]);
  expect(/look (east|south-east|north-east)/.test(spells[1]), 'evening bow is to the east: ' + spells[1]);
  await waitMain(/The top of the bow stands about \d+° above the horizon, roughly (one fist|\d fists) at arm’s length\./);
  await waitMain(/fainter second bow/);
  await waitMain(/All day while the Sun is up|Before \d{1,2}:\d\d\s?[AP]M and after \d{1,2}:\d\d\s?[AP]M/);
  await go('/es/prevision-arcoiris?place=madrid');
  await waitMain(/Buena probabilidad/);
  await go('/de/regenbogen-vorhersage?place=berlin');
  await waitMain(/Gute Chance/);
  await waitMain(/Wann die Sonne heute tief genug steht/);
  await go('/fr/prevision-arc-en-ciel?place=paris');
  await waitMain(/Bonne chance/);
  await go('/pt/previsao-arco-iris?place=sao-paulo');
  await waitMain(/Boa chance|Possível|Sem tempo de arco-íris/);
});

await step('thunder distance: tap timer and typed seconds, in five languages', async () => {
  await go('/thunder-distance');
  await page.click('main section button');
  await page.waitForFunction(() => /Counting: /.test(document.querySelector('main')?.textContent ?? ''));
  await new Promise((r) => setTimeout(r, 1200));
  await page.click('main section button');
  await page.waitForFunction(() => /The lightning struck about 0\.\d km/.test(document.querySelector('#thunder-result')?.textContent ?? ''));
  expect(/Very close/.test(await page.$eval('#thunder-result', (e) => e.textContent)), 'very close band');
  await waitMain(/If you hear no more thunder, wait until \d{1,2}:\d\d\s?[AP]M \((30|29) min\)/);
  for (const ms of [2500, 150]) {
    await page.click('main section button');
    await new Promise((r) => setTimeout(r, ms));
    await page.click('main section button');
  }
  await page.waitForFunction(() => document.querySelectorAll('#strike-log li').length === 3);
  await waitMain(/The storm is getting closer\./);
  expect((await page.$$('#thunder-table tbody tr')).length === 8, 'seconds table');
  const secs = (await page.$$('main form input'))[0];
  await secs.evaluate((e) => e.select());
  await secs.type('15');
  await page.waitForFunction(() => /about 5\.1 km \(3\.2 miles\)/.test(document.querySelector('#thunder-result')?.textContent ?? ''));
  await waitMain(/Within striking distance/);
  await go('/es/distancia-de-una-tormenta');
  await waitMain(/¡Relámpago!/);
  await go('/de/gewitter-entfernung');
  await waitMain(/Hören Sie Donner/);
  await waitMain(/Sekunden in Entfernung/);
  await go('/fr/distance-orage');
  await waitMain(/Quand le tonnerre gronde/);
  await go('/pt/distancia-do-trovao');
  await waitMain(/Ouviu trovão/);
});

await step('feels-like calculator: wind chill and heat index, in five languages', async () => {
  await go('/feels-like-temperature');
  const res = async () => page.$eval('#feels-result', (e) => e.textContent.trim());
  const set = async (label, v) => {
    const inputs = await page.$$('main form input');
    const i = { temp: 0, wind: 1, rh: 2 }[label];
    await inputs[i].evaluate((e) => e.select());
    await inputs[i].type(String(v));
  };
  await set('temp', 0);
  await page.waitForFunction(() => /Feels like -19 °F/.test(document.querySelector('#feels-result')?.textContent ?? ''));
  await set('temp', 90);
  await set('rh', 70);
  await page.waitForFunction(() => /Feels like 106 °F/.test(document.querySelector('#feels-result')?.textContent ?? ''));
  expect(/Danger/.test(await res()), 'heat danger band: ' + (await res()));
  await set('temp', 200);
  await page.waitForFunction(() => /formulas are not meant/.test(document.querySelector('#feels-result')?.textContent ?? ''));
  await set('temp', 65);
  await page.waitForFunction(() => /neither wind chill nor heat index/.test(document.querySelector('#feels-result')?.textContent ?? ''));
  await page.click('main fieldset button:nth-of-type(1)');
  expect((await page.$eval('main form input', (i) => i.value)) === '18', 'switched to °C');
  expect((await page.$$('#heat-table tbody tr')).length === 9 && (await page.$$('#wind-table tbody tr')).length === 10, 'metric charts');
  await waitMain(/Frostbite within 30 min/);
  await waitMain(/Extreme danger/);
  await go('/feels-like-temperature?place=london');
  await page.click('#use-weather');
  await page.waitForFunction(() => /Filled in with the weather in London at 1:15\s?PM\./.test(document.querySelector('#weather-note')?.textContent ?? ''), { timeout: 15000 });
  expect((await page.$eval('main form input', (i) => i.value)) === '44', 'temperature filled in °F');
  expect((await page.$$('#heat-table tbody tr')).length === 8, 'imperial heat chart');
  await go('/es/sensacion-termica');
  await waitMain(/Sensación de -\d+ °C/);
  await go('/de/gefuehlte-temperatur');
  await waitMain(/Gefühlt -\d+ °C/);
  await go('/fr/temperature-ressentie');
  await waitMain(/Ressenti -\d+ °C/);
  await go('/pt/sensacao-termica');
  await waitMain(/Sensação de -\d+ °C/);
});

await step('laundry drying forecast for a week, in five languages', async () => {
  await go('/laundry-drying-forecast?place=london');
  await waitMain(/A perfect drying day/);
  const levels = await page.$$eval('#drying-days li p span', (s) => s.map((x) => x.textContent.trim()));
  expect(levels.join(',') === 'Great,Keep it indoors,Good,Poor,Poor,Poor,Poor', 'levels: ' + levels.join(','));
  await waitMain(/Best dry hours: 8 AM to 7 PM/);
  await waitMain(/Best dry hours: 1 PM to 7 PM/);
  await waitMain(/Best day to hang washing out this week: Today\./);
  await waitMain(/Roughly 0\.5 h for shirts and light things, 1 h for jeans and towels/);
  await go('/es/tender-la-ropa?place=madrid');
  await waitMain(/Excelente/);
  await go('/de/waesche-trocknen-wetter?place=berlin');
  await waitMain(/Lieber drinnen/);
  await waitMain(/Bester Tag zum Wäscheaufhängen diese Woche/);
  await go('/fr/secher-le-linge-dehors?place=paris');
  await waitMain(/de 08:00 à 19:00/);
  await go('/pt/secar-roupa-no-varal?place=sao-paulo');
  await waitMain(/Ótimo/);
});

await step('sea temperature and waves at the coast, in five languages', async () => {
  await go('/sea-temperature?place=lisbon');
  await waitMain(/21\.4 °C \(71 °F\)/);
  await waitMain(/Mild: comfortable for most swimmers/);
  await waitMain(/0\.6 m from the south-west, every 7 s/);
  expect((await page.$$('section[aria-labelledby="week"] tbody tr')).length === 7, 'seven days of waves');
  await waitMain(/Wetsuit: A shorty or 2 mm suit/);
  await waitMain(/(warmer|cooler) than usual for this time of year|About usual/);
  await waitMain(/Warmest in August, at about 2\d\.\d °C/);
  await waitMain(/comfortable for most swimmers: July, August, and September\./);
  expect((await page.$$('#sea-months tbody tr')).length === 12, 'twelve months');
  await waitMain(/not a beach safety report/);
  await go('/sea-temperature?place=madrid');
  await waitMain(/There is no sea at this spot/);
  await go('/es/temperatura-del-mar?lat=41.39&lon=2.17&name=Barcelona');
  await waitMain(/Templada/);
  await waitMain(/Más cálida en agosto/);
  await waitMain(/agradable para la mayoría: julio, agosto y septiembre\./);
  await go('/fr/temperature-de-la-mer?lat=43.3&lon=5.37&name=Marseille');
  await waitMain(/venant du sud-ouest/);
  await go('/de/wassertemperatur-meer?lat=54.32&lon=10.13&name=Kiel');
  await waitMain(/aus Südwesten/);
  await go('/pt/temperatura-do-mar?place=rio-de-janeiro');
  await waitMain(/vindas do sudoeste/);
});

await step('what is that light: bright objects by direction, in five languages', async () => {
  await go('/whats-that-light?place=london');
  await waitMain(/bright lights? above the horizon/);
  const all = await page.$$eval('#light-list h3', (h) => h.map((x) => x.textContent.trim()));
  expect(all.length >= 5 && !all.includes('Acrux'), 'objects up from London: ' + all.join(', '));
  await page.click('main fieldset button:nth-of-type(2)'); // North
  await page.waitForFunction(() => document.querySelector('main fieldset button:nth-of-type(2)')?.getAttribute('aria-pressed') === 'true');
  const north = await page.$$eval('#light-list h3', (h) => h.length);
  expect(north < all.length, `north filter: ${north} of ${all.length}`);
  const starLinks = await page.$$eval('#light-list a', (a) => a.map((x) => x.getAttribute('href')));
  expect(starLinks.every((h) => h.startsWith('/constellations/')), 'star constellation links: ' + starLinks.slice(0, 3).join(' '));
  await waitMain(/International Space Station/);
  await go('/es/que-es-esa-luz-en-el-cielo?place=madrid');
  await waitMain(/sobre el horizonte/);
  await go('/de/was-ist-das-licht-am-himmel?place=berlin');
  await waitMain(/über dem Horizont/);
  await go('/fr/quelle-est-cette-lumiere-dans-le-ciel?place=paris');
  await waitMain(/au-dessus de l’horizon/);
  await go('/pt/que-luz-e-essa-no-ceu?place=sao-paulo');
  await waitMain(/acima do horizonte/);
});

await step('moonrise and moonset for every day of the month, in five languages', async () => {
  await go('/moonrise-moonset?place=london&month=2027-01');
  await waitMain(/January 2027 in London/);
  const rows = await page.$$eval('main tbody tr', (r) => r.length);
  expect(rows === 31, 'days in January: ' + rows);
  const cells = await page.$$eval('main tbody td:nth-child(2)', (c) => c.map((x) => x.textContent.trim()));
  expect(cells.filter((c) => /\d:\d\d [AP]M \((N|NE|E|SE)\)/.test(c)).length >= 29, 'moonrise with direction: ' + cells.slice(0, 3).join(' | '));
  expect((await page.$$('main tbody td span[aria-label="No moonrise this day"]')).length >= 1, 'a day without moonrise');
  await waitMain(/Full Moon/);
  await go('/es/salida-y-puesta-de-la-luna?place=madrid&month=2027-01');
  await waitMain(/Luna llena/);
  await go('/de/mondaufgang?place=berlin&month=2027-01');
  await waitMain(/\d\d:\d\d \((N|NO|O|SO)\)/);
  await go('/fr/lever-et-coucher-de-la-lune?place=paris&month=2027-01');
  await waitMain(/Pleine Lune/);
  await go('/pt/nascer-e-por-da-lua?place=sao-paulo&month=2027-01');
  await waitMain(/Lua cheia/);
});

await step('sunset forecast for seven evenings, in five languages', async () => {
  await go('/sunset-forecast?place=london');
  await waitMain(/Broken clouds high up/);
  const levels = await page.$$eval('main ol li [data-edge="sunset"] p span', (s) => s.map((x) => x.textContent.trim()));
  expect(levels.join(',') === 'Great,Poor,Poor,Fair,Great,Great,Great', 'levels: ' + levels.join(','));
  await waitMain(/Rain is expected around sunset/);
  await waitMain(/Sunset\s*6:41/);
  await waitMain(/Clear sky: a clean sunrise/);
  expect((await page.$$('main ol li [data-edge="sunrise"]')).length === 7, 'seven sunrises');
  await waitMain(/Golden hour \d{1,2}:\d\d\s?[AP]M to \d{1,2}:\d\d\s?[AP]M, blue hour/);
  await waitMain(/The Sun sets in the (west|northwest) \(\d+°\)/);
  await waitMain(/The Sun rises in the (east|northeast|southeast) \(\d+°\)/);
  await go('/es/prevision-atardecer?place=madrid');
  await waitMain(/Excelente/);
  await go('/de/sonnenuntergang-vorhersage?place=berlin');
  await waitMain(/Sehr gut/);
  await waitMain(/Goldene Stunde \d{1,2}:\d\d bis \d{1,2}:\d\d Uhr/);
  await go('/fr/prevision-coucher-soleil?place=paris');
  await waitMain(/Superbe/);
  await go('/pt/previsao-por-do-sol?place=sao-paulo');
  await waitMain(/Ótimo/);
});

await step('natural hazard risk for a US place, in five languages', async () => {
  await go('/natural-hazard-risk?place=chicago');
  await waitMain(/Relatively moderate: higher than 78% of US census tracts/);
  await waitMain(/Census tract 17031839100, Cook, Illinois/);
  const rows = await page.$$eval('main tbody th', (t) => t.map((x) => x.textContent.trim()));
  expect(rows[0] === 'Cold wave' && rows.length === 13, 'rated hazards, highest first: ' + rows.join(', '));
  await waitMain(/Tsunami \(not enough data\)/);
  await go('/natural-hazard-risk?place=london');
  await waitMain(/Pick a place in the United States/);
  await go('/es/riesgo-desastres-naturales?place=chicago');
  await waitMain(/Ola de frío/);
  await go('/de/naturgefahren-usa?place=chicago');
  await waitMain(/Kältewelle/);
  await go('/fr/risques-naturels-usa?place=chicago');
  await waitMain(/Vague de froid/);
  await go('/pt/risco-desastres-naturais?place=chicago');
  await waitMain(/Onda de frio/);
});

await step('how my climate has changed, in five languages', async () => {
  await go('/how-has-my-climate-changed?place=chicago');
  await waitMain(/(\d\.\d °C \(\d\.\d °F\) warmer)/);
  await waitMain(/The trend since 1950 is \+0\.\d °C/);
  expect(await page.$('main [role="img"][aria-label^="Warming stripes"]'), 'warming stripes drawn');
  await waitMain(/Hot days/);
  await go('/es/cambio-climatico-local?place=madrid');
  await waitMain(/más cálido/);
  await go('/de/klimawandel-vor-ort?place=berlin');
  await waitMain(/wärmer/);
  await go('/fr/climat-local?place=paris');
  await waitMain(/de plus/);
  await go('/pt/mudanca-climatica-local?place=sao-paulo');
  await waitMain(/mais quente/);
});

await step('translated pages: own menu, no English search, translated footer and theme controls', async () => {
  await go('/es/eclipses/2027-08-02');
  const nav = await page.$$eval('header nav[aria-label="Principal"] a', (as) => as.map((a) => a.textContent.trim()));
  expect(nav.includes('Terremotos') && nav.includes('Eclipses') && nav.includes('Auroras'), 'Spanish menu: ' + nav.join(', '));
  expect(!(await page.$('header input[data-global-search]')), 'no English search box on Spanish pages');
  await waitBody(/Créditos de los datos/);
  await waitBody(/No es un sistema oficial de alertas/);
  await waitBody(/Apariencia/);
  await page.click('footer nav[aria-label="Pie de página"] a[lang="en"]');
  await page.waitForFunction(() => location.pathname === '/' && document.documentElement.lang === 'en', { timeout: 10000 });
  await go('/fr/eclipses');
  const fr = await page.$$eval('header nav[aria-label="Navigation principale"] a', (as) => as.map((a) => a.textContent.trim()));
  expect(fr.includes('Accueil') && fr.includes('Éclipses'), 'French menu: ' + fr.join(', '));
  await waitBody(/Sources des données/);
});

await step('widgets in other languages: Spanish, Portuguese, German and French', async () => {
  await go('/embed/eclipse?lat=-22.91&lon=-43.17&name=Rio&lang=pt');
  await waitBody(/Próximo eclipse solar · Rio/);
  await waitBody(/Parcial: 8\d\s?% do Sol coberto/);
  expect((await page.evaluate(() => document.documentElement.lang)) === 'pt-BR', 'widget lang pt-BR');
  expect(await page.$('a[href*="/pt/eclipses/2027-02-06"]'), 'links to the Portuguese eclipse page');
  await go('/embed/moon?lang=es');
  await waitBody(/La Luna esta noche/);
  await waitBody(/iluminada/);
  await go('/embed/meteors?lang=de');
  await waitBody(/Nächster Meteorstrom/);
  await waitBody(/Quadrantiden|Lyriden|Perseiden|Geminiden|Ursiden|Orioniden|Leoniden|Draconiden|Aquariiden/);
  await go('/embed/sun?lat=48.86&lon=2.35&name=Paris&lang=fr');
  await waitBody(/Lever et coucher du Soleil · Paris/);
  await waitBody(/de jour aujourd’hui/);
  await go('/embed/earthquakes?lang=es');
  await waitBody(/Terremotos de hoy/);
  await go('/widgets');
  await page.select('main select:nth-of-type(1)', 'dark').catch(() => {});
  const langSel = await page.$$('main select');
  await langSel[langSel.length - 1].select('fr');
  await page.waitForFunction(() => [...document.querySelectorAll('main textarea')].every((t) => t.value.includes('lang=fr')));
});

await step('meteor showers in Spanish, Portuguese, German and French', async () => {
  await go('/es/lluvias-de-estrellas?place=madrid');
  await waitMain(/Calendario anual de lluvias de estrellas/);
  await waitMain(/Perseidas/);
  await waitMain(/cometa Swift-Tuttle/);
  await waitMain(/La próxima: las /);
  await go('/pt/chuvas-de-meteoros?place=sao-paulo');
  await waitMain(/Geminídeas/);
  await waitMain(/Principalmente hemisfério norte/);
  await go('/de/sternschnuppen?place=berlin');
  await waitMain(/Jahreskalender der Meteorströme/);
  await waitMain(/Perseiden/);
  await page.click('header nav[aria-label="Sprache"] a[lang="fr"]');
  await page.waitForFunction(() => location.pathname === '/fr/etoiles-filantes');
  await waitMain(/Perséides/);
  await waitMain(/comète Swift-Tuttle/);
  await go('/meteor-showers');
  await waitMain(/The yearly meteor shower calendar/);
  await waitMain(/Perseids/);
});

await step('Moon pages in Portuguese, German and French', async () => {
  await go('/pt/fases-da-lua');
  await waitMain(/A Lua hoje/);
  await waitMain(/Luas cheias dos próximos 12 meses/);
  await waitMain(/Hemisfério Sul/);
  await go('/de/mondphasen');
  await waitMain(/Der Mond heute/);
  await waitMain(/Nächster Vollmond: /);
  await page.click('header nav[aria-label="Sprache"] a[lang="fr"]');
  await page.waitForFunction(() => location.pathname === '/fr/phases-de-la-lune');
  await waitMain(/Pleines lunes des 12 prochains mois/);
  await page.click('header nav[aria-label="Langue"] a[lang="es"]');
  await page.waitForFunction(() => location.pathname === '/es/luna');
  await waitMain(/Lunas llenas de los próximos 12 meses/);
});

await step('aurora pages in Spanish, Portuguese, German and French', async () => {
  await go('/de/polarlicht?place=tromso');
  await waitMain(/Polarlicht-Chance: Tromsø/);
  await waitMain(/(Gute Chance|Etwas Chance|Möglich, tief|Unwahrscheinlich)/);
  await waitMain(/Der neueste Kp-Index ist/);
  await go('/es/auroras?place=reykjavik');
  await waitMain(/Probabilidad de aurora: Reikiavik/);
  await waitMain(/índice Kp más reciente/);
  await go('/fr/aurores');
  await waitMain(/Comment voir une aurore/);
  await go('/pt/auroras');
  await waitMain(/No Brasil elas praticamente nunca são visíveis/);
  await page.click('header nav[aria-label="Idioma"] a[lang="en"]');
  await page.waitForFunction(() => location.pathname === '/aurora-forecast');
});

await step('earthquake pages in Portuguese, German and French', async () => {
  await go('/de/erdbeben');
  await waitMain(/Erdbeben der Stärke 4,5 oder mehr/);
  await waitMain(/Liste, das neueste zuerst/);
  await waitMain(/km tief/);
  await page.click('main [role="group"] button:nth-child(2)');
  await waitMain(/Erdbeben der Stärke 4,5 oder mehr/);
  await go('/pt/terremotos');
  await waitMain(/Terremotos de magnitude 4,5 ou mais/);
  await waitMain(/Defesa Civil/);
  await page.click('header nav[aria-label="Idioma"] a[lang="fr"]');
  await page.waitForFunction(() => location.pathname === '/fr/seismes');
  await waitMain(/Séismes de magnitude 4,5 ou plus/);
});

await step('language homes list every translated page', async () => {
  await go('/de');
  for (const href of ['/de/erdbeben', '/de/mondphasen', '/de/finsternisse', '/de/sternschnuppen', '/de/polarlicht'])
    expect(await page.$(`main a[href="${href}"]`), `German home links ${href}`);
  await go('/es');
  expect(await page.$('main a[href="/es/auroras"]'), 'Spanish home links auroras');
});

await step('sunrise and sunset in Spanish, Portuguese, German and French', async () => {
  await go('/de/sonnenaufgang?place=berlin');
  await waitMain(/Sonnenaufgang und Sonnenuntergang/);
  await waitMain(/Tageslänge/);
  await waitMain(/in Berlin/);
  await page.click('main [role="group"] button:last-child');
  await waitMain(/Die Tage werden im Lauf des Monats/);
  await go('/es/amanecer-y-atardecer?place=madrid');
  await waitMain(/Mediodía solar/);
  await go('/pt/nascer-e-por-do-sol?place=rio-de-janeiro');
  await waitMain(/Meio-dia solar/);
  await page.click('header nav[aria-label="Idioma"] a[lang="fr"]');
  await page.waitForFunction(() => location.pathname === '/fr/lever-et-coucher-du-soleil');
  await waitMain(/Midi solaire/);
});

await step('Moon calendar in four languages, and the More menu', async () => {
  await go('/es/calendario-lunar?month=2027-02');
  await waitMain(/Cuarto creciente/);
  await waitMain(/Luna llena/);
  const first = await page.$eval('main thead th', (th) => th.textContent.trim().toLowerCase());
  expect(first.startsWith('lun'), 'Spanish calendar starts on Monday: ' + first);
  await page.click('header nav[aria-label="Principal"] details summary');
  await page.click('header nav[aria-label="Principal"] details a[href="/es/auroras"]');
  await page.waitForFunction(() => location.pathname === '/es/auroras');
  await go('/pt/calendario-lunar?month=2027-02');
  const ptFirst = await page.$eval('main thead th', (th) => th.textContent.trim().toLowerCase());
  expect(ptFirst.startsWith('dom'), 'Brazilian calendar starts on Sunday: ' + ptFirst);
  await go('/de/mondkalender');
  await waitMain(/Vollmond/);
  await go('/fr/calendrier-lunaire');
  await waitMain(/Pleine lune/);
});

await step('methane: latest level and yearly table', async () => {
  await go('/methane');
  await waitMain(/parts per billion in August 2026/);
  expect((await page.$$eval('main table', (t) => t[0].querySelectorAll('tbody tr').length)) === 12, 'twelve yearly rows');
  await waitMain(/2025\s*1953\.7\s*\+8\.0/);
});

await step('iss transits: safety note and a computed answer', async () => {
  await go('/iss-transits?place=new-york');
  await waitMain(/certified solar filter/);
  await waitMain(/(transits?|No transits) within 30 miles of New York in the next 7 days/);
});

await step('my places: save two places, both cards render, reorder and remove', async () => {
  await go('/place?place=new-york');
  await page.evaluate(() => localStorage.removeItem('esi-saved-places'));
  const save = (name) => page.$$eval('button', (bs, n) => bs.find((b) => b.textContent?.trim() === `Save ${n}`)?.click(), name);
  await go('/place?place=new-york');
  await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => b.textContent?.trim() === 'Save New York'));
  await save('New York');
  await go('/place?place=london');
  await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => b.textContent?.trim() === 'Save London'));
  await save('London');
  expect(!!(await page.$('a[href="/my-places"]')), 'picker links to my places');
  await go('/my-places');
  await waitMain(/2 saved places/);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForFunction(() => document.querySelectorAll('article[data-place-card]').length === 2);
  const names = () => page.$$eval('article[data-place-card]', (as) => as.map((a) => a.getAttribute('data-place-card')));
  expect((await names()).join() === 'New York,London', `order: ${(await names()).join()}`);
  await waitMain(/Wind Advisory/);
  await waitMain(/US only: this site shows National Weather Service alerts/);
  await waitMain(/Sunrise \d{1,2}:\d\d\s[AP]M, sunset \d{1,2}:\d\d\s[AP]M[\s\S]*Sunrise \d{1,2}:\d\d\s[AP]M, sunset/);
  await page.waitForFunction(() => (document.querySelector('main')?.textContent?.match(/in the past 24 hours, \d+ in the past 7 days/g) ?? []).length === 2);
  await page.waitForFunction(() => (document.querySelector('main')?.textContent?.match(/Today: high -?\d+ °C/g) ?? []).length === 2);
  expect(!!(await page.$('article[data-place-card="London"] a[href="/world-weather?place=london"]')), 'London links to its full forecast');
  await page.click('button[aria-label="Move London up"]');
  await page.waitForFunction(() => document.querySelector('article[data-place-card]')?.getAttribute('data-place-card') === 'London');
  await page.click('button[aria-label="Remove New York from saved places"]');
  await waitMain(/1 saved place(?!s)/);
  await page.click('button[aria-label="Remove London from saved places"]');
  await waitMain(/No saved places yet/);
  await page.waitForSelector('article[data-place-card]');
  await page.evaluate(() => localStorage.removeItem('esi-saved-places'));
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
