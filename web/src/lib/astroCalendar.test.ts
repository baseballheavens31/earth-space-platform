import { describe, expect, it } from 'vitest';
import { astroCalendar, byMonth, CAL_TYPES, calendarFile, eventPath, nextUp, QUICK_TYPES, slowCalendar, yearBounds, type CalEvent } from './astroCalendar';
import type { Locale } from '../i18n/locales';

const MIN = 60_000;
/** Within `min` minutes of a published time. */
const near = (d: Date | undefined, iso: string, min = 3) => {
  expect(d, iso).toBeDefined();
  expect(Math.abs(d!.getTime() - new Date(iso).getTime()) / MIN).toBeLessThan(min);
};

describe('astroCalendar 2027', () => {
  const all = astroCalendar(2027, 'UTC');
  const find = (re: RegExp) => all.filter((e) => re.test(e.title));

  it('has the solstices and equinoxes at the times NOAA/USNO publish', () => {
    // weather.gov astronomical seasons table (USNO): 20 Mar 20:25, 21 Jun 14:11, 23 Sep 06:02, 22 Dec 02:42 UT.
    near(find(/^March equinox$/)[0]?.time, '2027-03-20T20:25:00Z', 2);
    near(find(/^June solstice$/)[0]?.time, '2027-06-21T14:11:00Z', 2);
    near(find(/^September equinox$/)[0]?.time, '2027-09-23T06:02:00Z', 2);
    near(find(/^December solstice$/)[0]?.time, '2027-12-22T02:42:00Z', 2);
    expect(find(/perihelion/)).toHaveLength(1);
    expect(find(/perihelion/)[0]!.time.toISOString().slice(0, 10)).toBe('2027-01-03');
    expect(find(/aphelion/)[0]!.time.toISOString().slice(0, 10)).toBe('2027-07-05');
  });

  it('has the January full moon as the Wolf Moon and the year’s closest supermoon', () => {
    // Star Walk: 22 January 2027, 12:17 UTC, about 357,644 km.
    const jan = all.find((e) => e.type === 'moon' && e.title.startsWith('Full Moon') && e.time.getUTCMonth() === 0)!;
    near(jan.time, '2027-01-22T12:17:00Z', 2);
    expect(jan.title).toBe('Full Moon: Wolf Moon, supermoon (closest of the year)');
    expect(jan.path).toBe('/full-moons/january');
    expect(find(/^Full Moon/)).toHaveLength(12);
    expect(find(/^New Moon$/)).toHaveLength(13);
    expect(find(/Harvest Moon/)[0]!.time.toISOString().slice(0, 10)).toBe('2027-09-15');
    expect(find(/Hunter's Moon/)[0]!.time.toISOString().slice(0, 10)).toBe('2027-10-15');
  });

  it('has every eclipse of 2027 at NASA’s times, with where it is seen', () => {
    // NASA (Espenak) greatest eclipse, TD; UT is about 70 s earlier.
    const ecl = all.filter((e) => e.type === 'eclipse');
    expect(ecl.map((e) => e.title)).toEqual([
      'Annular solar eclipse',
      'Penumbral lunar eclipse',
      'Penumbral lunar eclipse',
      'Total solar eclipse',
      'Penumbral lunar eclipse',
    ]);
    const total = ecl[3]!;
    near(total.time, '2027-08-02T10:06:40Z', 2);
    expect(total.path).toBe('/eclipses/2027-08-02');
    expect(total.eclipse!.countries).toEqual(expect.arrayContaining(['Egypt', 'Spain', 'Morocco', 'Saudi Arabia']));
    expect(total.eclipse!.countries).not.toContain('United States');
    near(ecl[0]!.time, '2027-02-06T15:59:37Z', 2);
    // A lunar eclipse carries its real length for calendar files.
    expect(ecl[1]!.span!.start.getTime()).toBeLessThan(ecl[1]!.time.getTime());
    expect(ecl[1]!.span!.end.getTime()).toBeGreaterThan(ecl[1]!.time.getTime());
  });

  it('has the meteor shower peaks of the IMO 2027 calendar with the Moon that night', () => {
    // IMO 2027 Meteor Shower Calendar: Quadrantids 4 Jan 03:25 UT; Perseids 13 Aug 08h–10h UT; Geminids 14 Dec about 20h UT.
    near(find(/^Quadrantids/)[0]?.time, '2027-01-04T03:25:00Z', 10);
    const per = find(/^Perseids/)[0]!;
    expect(per.time.toISOString().slice(0, 13)).toBe('2027-08-13T08');
    expect(per.detail).toMatch(/waxing gibbous, 8\d% lit \(strong moonlight\)/);
    expect(per.path).toBe('/meteor-showers/perseids');
    near(find(/^Geminids/)[0]?.time, '2027-12-14T20:00:00Z', 60);
  });

  it('has oppositions and elongations, retrograde stations and conjunctions', () => {
    // Mars at opposition 19 Feb 2027, Jupiter 11 Feb 2027 (UT).
    expect(find(/^Mars at opposition$/)[0]!.time.toISOString().slice(0, 10)).toBe('2027-02-19');
    expect(find(/^Jupiter at opposition$/)[0]!.time.toISOString().slice(0, 10)).toBe('2027-02-11');
    expect(find(/^Mercury at greatest (evening|morning) elongation$/)).toHaveLength(6);
    expect(find(/^Mars turns retrograde$/)).toHaveLength(1);
    // Venus passes 19 arc-minutes from Mars in late November 2027.
    const vm = find(/^Venus and Mars in conjunction$/)[0]!;
    expect(vm.time.toISOString().slice(0, 10)).toBe('2027-11-25');
    expect(vm.detail).toMatch(/^19 arc-minutes apart/);
    expect(all.filter((e) => e.type === 'conjunctions').every((e) => e.path === '/planet-conjunctions')).toBe(true);
  });

  it('is in date order, inside the year, with unique ids', () => {
    const [start, end] = yearBounds(2027, 'UTC');
    expect(all.every((e, i) => i === 0 || all[i - 1]!.time <= e.time)).toBe(true);
    expect(all.every((e) => e.time >= start && e.time < end)).toBe(true);
    expect(new Set(all.map((e) => e.id)).size).toBe(all.length);
    expect(all.every((e) => /^\d{4}-\d{2}-\d{2}-[a-z0-9-]+@planetarynow\.com$/.test(e.id))).toBe(true);
  });
});

describe('time zones', () => {
  it('uses the visitor’s year: the 2027 December solstice is in 2027 everywhere, but a 31 Dec UTC event moves', () => {
    const [s, e] = yearBounds(2027, 'America/New_York');
    expect(s.toISOString()).toBe('2027-01-01T05:00:00.000Z');
    expect(e.toISOString()).toBe('2028-01-01T05:00:00.000Z');
    const ny = astroCalendar(2027, 'America/New_York', ['seasons']);
    const tokyo = astroCalendar(2027, 'Asia/Tokyo', ['seasons']);
    expect(ny.map((x) => x.title)).toEqual(tokyo.map((x) => x.title));
  });
  it('gives the same ids whatever the zone, so calendar files update rather than duplicate', () => {
    const a = astroCalendar(2027, 'Europe/London', ['moon']).map((x) => x.id);
    const b = astroCalendar(2027, 'America/Los_Angeles', ['moon']).map((x) => x.id);
    expect(a.filter((x) => b.includes(x)).length).toBeGreaterThanOrEqual(24);
  });
  it('groups by local month', () => {
    const ev = astroCalendar(2027, 'Asia/Tokyo', ['seasons']);
    const g = byMonth(ev, 'Asia/Tokyo');
    // The March equinox is 21 March in Tokyo (05:24 JST), still March.
    expect(g.map((x) => x.month)).toEqual([0, 2, 5, 6, 8, 11]);
  });
});

describe('next up, links and calendar files', () => {
  const ev = astroCalendar(2027, 'UTC', ['seasons', 'eclipse']);
  it('lists the next three from a moment', () => {
    const n = nextUp(ev, new Date('2027-06-01T00:00:00Z'));
    expect(n.map((e) => e.title)).toEqual(['June solstice', 'Earth at aphelion (farthest from the Sun)', 'Penumbral lunar eclipse']);
  });
  it('sends past eclipses to the past eclipses page', () => {
    const feb: CalEvent = ev.find((e) => e.title === 'Annular solar eclipse')!;
    expect(eventPath(feb, new Date('2027-01-01T00:00:00Z'))).toBe('/eclipses/2027-02-06');
    expect(eventPath(feb, new Date('2027-12-01T00:00:00Z'))).toBe('/past-eclipses');
  });
  it('writes a calendar file with a link to the page and the real span of a lunar eclipse', () => {
    const now = new Date('2027-01-01T00:00:00Z');
    const f = calendarFile(ev, now, 'Astronomy calendar 2027').replace(/\r\n /g, '');
    expect(f.match(/BEGIN:VEVENT/g)?.length).toBe(ev.length);
    expect(f).toContain('URL:https://planetarynow.com/eclipses/2027-08-02\r\n');
    expect(f).toMatch(/UID:2027-03-20-march-equinox@planetarynow\.com\r\nDTSTAMP:20270101T000000Z\r\nDTSTART:20270320T2024\d\dZ\r\n/);
    expect(f).toContain('More: https://planetarynow.com/seasons');
    expect(f.match(/^DTEND:/gm)?.length).toBe(3);
  });
});


describe('slowCalendar (the page works it out in small slices)', () => {
  it.each([
    [2027, 'UTC', 'en'],
    [2027, 'America/New_York', 'es'],
    [2026, 'Asia/Tokyo', 'de'],
    [2027, 'Europe/Paris', 'fr'],
  ] as [number, string, Locale][])('gives exactly astroCalendar for %i in %s (%s), with no job taking long', (year, tz, locale) => {
    const { jobs, finish } = slowCalendar(year, tz, locale);
    let longest = 0;
    const pieces = jobs.flatMap((job) => {
      const t0 = performance.now();
      const out = job();
      longest = Math.max(longest, performance.now() - t0);
      return out;
    });
    const quick = astroCalendar(year, tz, QUICK_TYPES, { whereSeen: false, locale });
    const t0 = performance.now();
    const whole = astroCalendar(year, tz, CAL_TYPES, { locale });
    const wholeMs = performance.now() - t0;
    const sliced = finish(pieces, quick);
    expect(sliced).toEqual(whole);
    expect(sliced.map((e) => e.id)).toEqual(whole.map((e) => e.id));
    expect(jobs.length).toBeGreaterThan(100);
    console.info(`slowCalendar ${year} ${tz} ${locale}: ${jobs.length} jobs, longest ${longest.toFixed(1)} ms; whole ${wholeMs.toFixed(0)} ms`);
    // About 30 ms jobs are the aim; generous for a busy test machine (the whole calendar in one go takes a second or more).
    // Aim about 12 ms (measured on a quiet machine); 250 leaves room for a busy CI or several test runs at once.
    expect(longest).toBeLessThan(250);
  }, 60_000);

  it('finds every Moon pass once across its stretches, and the eclipse cities', () => {
    const { jobs, finish } = slowCalendar(2027, 'UTC');
    const events = finish(
      jobs.flatMap((j) => j()),
      astroCalendar(2027, 'UTC', QUICK_TYPES, { whereSeen: false }),
    );
    const ids = events.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(events.filter((e) => e.title.startsWith('Moon passes')).length).toBeGreaterThan(10);
    expect(events.filter((e) => e.type === 'eclipse').every((e) => e.eclipse!.countries.length > 0)).toBe(true);
  });
});
