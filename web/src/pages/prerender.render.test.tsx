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
});
