/**
 * What search engines get first: the prerendered HTML of place-dependent pages carries the real answer for
 * New York (or the city itself) on the build day, in the zone the place line names (lib/prerender.ts).
 * The clock is fixed at the daily rebuild's time, 06:17 UTC on 1 January 2027 (01:17 EST).
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { render } from '../entry-server';

const text = async (path: string) => {
  const html = await render(path);
  return html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/\s+/g, ' ');
};

beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2027-01-01T06:17:00Z'));
});
afterAll(() => vi.useRealTimers());

const NOTE = 'Prepared for New York, January 1, 2027. In your browser this page switches to your place and the current time.';

describe('prerendered answers', () => {
  it('Moon phase today: the phase and the next full Moon in New York time', async () => {
    const t = await text('/moon-phase-today');
    expect(t).toContain('Times are in EST.');
    expect(t).toContain(NOTE);
    expect(t).toMatch(/Waning crescent \d+% lit/);
    // Full Moon 22 January 2027, 12:17 UT (USNO) = 7:17 AM EST.
    expect(t).toContain('Next full Moon: Friday, January 22 at 7:17 AM');
    expect(t).not.toContain('Working out');
    expect(t).not.toMatch(/UTC/);
  }, 60_000);

  it('Moon calendar: quarter times in EST, no longer labelled UTC', async () => {
    const t = await text('/moon-calendar');
    expect(t).toContain('Times are in EST.');
    // New Moon 7 January 20:24 UT = 3:24 or 3:25 PM EST (USNO gives 20:24).
    expect(t).toMatch(/New Moon Thu, Jan 7, 3:2[45] PM/);
    expect(t).toContain('Full Moon Fri, Jan 22, 7:17 AM');
    expect(t).not.toMatch(/\d UTC/);
  }, 60_000);

  it('Sunrise and sunset: today’s times and the month for New York', async () => {
    const t = await text('/sunrise-sunset');
    expect(t).toContain(NOTE);
    // NOAA / timeanddate: New York, 1 January 2027, sunrise 7:20 AM, sunset 4:39 PM EST.
    expect(t).toMatch(/Sunrise 7:20 AM/);
    expect(t).toMatch(/Sunset 4:39 PM/);
    expect(t).toContain('January 2027 in New York');
  }, 60_000);

  it('Planetary alignment: worked out for New York, not 40° N 0°', async () => {
    const t = await text('/planetary-alignment');
    expect(t).toContain('Times are in EST.');
    expect(t).toContain('Next planet parade from New York');
    expect(t).not.toMatch(/40°\s?N\)|mid-northern/);
  }, 60_000);

  it('City page: today’s times for the city itself, dated, with no build-machine clock', async () => {
    const t = await text('/cities/norway/oslo');
    expect(t).toContain('Prepared on January 1, 2027. In your browser this page switches to the current time.');
    // Oslo, 1 January: sunrise about 9:18 AM, sunset about 3:22 PM (timeanddate: 09:18, 15:21–15:22).
    expect(t).toMatch(/Sunrise 9:1[78] AM/);
    expect(t).toMatch(/Sunset 3:2[12] PM/);
    expect(t).toContain('Sun times for January 2027 in Oslo');
    expect(t).not.toContain('Working out');
    expect(t).not.toMatch(/Local time:/);
  }, 60_000);

  it('Live pages: a static explanation instead of only a loading line', async () => {
    const launches = await text('/rocket-launch-schedule');
    expect(launches).toContain('Reading the schedule');
    expect(launches).toMatch(/instantaneous window/);
    const iss = await text('/iss-tracker');
    expect(iss).toContain('How to see one');
    const light = await render('/light-pollution');
    expect(light).not.toMatch(/<h2[^>]*>Measuring night lights/);
    expect(light).toMatch(/<p[^>]*>Measuring night lights/);
  }, 60_000);

  it('Golden hour: today’s windows, but no "right now" reading from the build’s moment', async () => {
    const t = await text('/golden-hour');
    expect(t).toMatch(/Morning golden hour \d+:\d\d AM to \d+:\d\d AM/);
    expect(t).not.toMatch(/The Sun is (\d+° up|down) in New York/);
    expect(t).not.toContain('Right now:');
  }, 60_000);

  it('Meteor shower: the peak and the best hour for New York, not a loading line', async () => {
    const t = await text('/meteor-showers/quadrantids');
    expect(t).toContain(NOTE);
    // IMO 2027: Quadrantids peak 4 January 03:30 UT = 10:30 PM EST on 3 January.
    expect(t).toContain('Peak Sunday, January 3 at 10:30 PM');
    expect(t).toContain('Peak night from New York');
    expect(t).toMatch(/Best around \d+:\d\d AM, when the radiant is \d+° up/);
    expect(t).not.toContain('Working out');
  }, 60_000);

  it('Seasons: the season and daylight in New York, the dates in its zone, no countdown from the build', async () => {
    const html = await render('/seasons');
    const t = await text('/seasons');
    expect(t).toContain(NOTE);
    // March equinox 20 March 2027, 20:24 UT (USNO) = 4:24 PM EDT.
    expect(t).toContain('At 4:24 PM EDT');
    expect(t).toContain('The season in New York now');
    // New York, 1 January: sunrise 7:20, sunset 4:39, 9 h 19 min of daylight (timeanddate).
    expect(t).toContain('Today has 9 h 19 min of daylight');
    expect(html).not.toContain('season-countdown');
  }, 60_000);

  it('Stargazing: darkness and Moon for each night, but no score without a cloud forecast', async () => {
    const t = await text('/stargazing-forecast');
    expect(t).toContain(NOTE);
    expect(t).toContain('Darkness and the Moon for each night.');
    expect(t).toMatch(/Fri, Jan 1 Dark from 6:\d\d PM to 5:\d\d AM, Moon \d+% lit/);
    expect(t).not.toMatch(/\d+\/100 ·/);
    expect(t).not.toContain('Best night this week');
  }, 60_000);

  it('Planets: which bright planets are up after dusk tonight from New York', async () => {
    const t = await text('/planets');
    expect(t).toContain('Up tonight from New York');
    expect(t).toContain('Prepared for New York, January 1, 2027.');
    // 1 January 2027: Saturn sets in the late evening; Mercury, a few days before conjunction, is lost in twilight.
    expect(t).toMatch(/Saturn: from 5:\d\d PM to 1\d:\d\d PM/);
    expect(t).toContain('Not up in the dark tonight: Mercury.');
  }, 60_000);

  it('Eclipse page: what New York sees, matching its row in the city table, with no cloud "loading"', async () => {
    const t = await text('/eclipses/2029-01-14');
    expect(t).toContain(NOTE);
    expect(t).toMatch(/Partial, \d+% of the Sun covered Begins 11:25 AM, greatest at 12:50 PM, ends 2:10 PM/);
    expect(t).toContain('New York United States 11:25 AM 12:50 PM 2:10 PM');
    expect(t).not.toContain('Calculating');
    expect(t).not.toMatch(/Loading .*cloud/i);
  }, 60_000);

  it('Moon map: tonight is 9 pm in New York, dated, with the craters on the terminator', async () => {
    const t = await text('/moon-map-tonight');
    expect(t).toContain(NOTE);
    expect(t).toMatch(/Best tonight along the terminator: [A-Z]/);
    expect(t).toMatch(/Fri, Jan 1 Waning crescent/);
  }, 60_000);

  it('Live pages without a snapshot: a short, true answer block before the data loads', async () => {
    expect(await text('/comets')).toContain('Reading the list');
    expect(await text('/fireballs')).toContain('Reading the reports');
    expect(await text('/best-time-to-visit')).toContain('Reading the table');
    const cycle = await text('/solar-cycle');
    expect(cycle).toContain('Cycle 25 in brief');
    expect(cycle).toContain('October 2024, at a smoothed sunspot number of 161');
  }, 60_000);
});
