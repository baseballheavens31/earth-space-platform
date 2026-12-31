import { describe, expect, it } from 'vitest';
import { earthLike, falseAlarmWords, fireballsPerYear, gpsToDate, meltTotal, parseFireballs, parseGw, parseLaunches, parsePlanets, parseSatcatCounts, peak, planetSystems, SOLAR_SYSTEM, type Planet, sizeClass, tnt } from './serverCopies';

describe('fireballs', () => {
  const body = { fields: ['date', 'energy', 'impact-e', 'lat', 'lat-dir', 'lon', 'lon-dir', 'alt', 'vel'], data: [['2013-02-15 03:20:33', '3750', '440', '54.8', 'N', '61.1', 'E', '23.3', '18.6'], ['2026-06-10 22:01:00', '3.1', '0.11', null, null, null, null, null, null]] };
  it('parses the JPL Fireball API shape with signed coordinates', () => {
    const f = parseFireballs(body);
    expect(f[0]!.date).toBe('2026-06-10T22:01:00Z');
    expect(f[1]).toMatchObject({ lat: 54.8, lon: 61.1, impactKt: 440, altKm: 23.3, radiatedJ: 3.75e13 });
    expect(f[0]!.lat).toBeNull();
    expect(fireballsPerYear(f)).toEqual([{ year: 2013, count: 1 }, { year: 2026, count: 1 }]);
    expect(parseFireballs({ fields: ['date', 'energy', 'impact-e', 'lat', 'lat-dir', 'lon', 'lon-dir'], data: [['2020-01-01 00:00:00', '1', '0.1', '10', 'S', '20', 'W']] })[0]).toMatchObject({ lat: -10, lon: -20 });
  });
  it('words energies', () => {
    expect(tnt(440)).toBe('440 kilotons of TNT');
    expect(tnt(0.18)).toBe('180 tons of TNT');
    expect(tnt(1.24)).toBe('1.2 kilotons of TNT');
  });
});

describe('Greenland melt', () => {
  it('finds the peak and totals', () => {
    expect(peak([[150, 10], [200, 50], [250, 20]])).toEqual({ doy: 200, km2: 50 });
    expect(meltTotal([[1, 2], [2, 3]])).toBe(5);
  });
});

describe('exoplanets', () => {
  it('parses archive rows and classes sizes', () => {
    const p = parsePlanets([{ pl_name: 'TRAPPIST-1 e', hostname: 'TRAPPIST-1', disc_year: 2017, discoverymethod: 'Transit', pl_rade: 0.92, pl_bmasse: 0.69, pl_orbper: 6.1, sy_dist: 12.47, pl_eqt: 250 }, { bad: true }]);
    expect(p).toHaveLength(1);
    expect(earthLike(p[0]!)).toBe(true);
    expect(sizeClass(0.92)).toBe('Earth-size');
    expect(sizeClass(1.6)).toBe('super-Earth');
    expect(sizeClass(11)).toBe('gas giant');
    const c = parsePlanets({ fields: ['pl_name', 'hostname', 'disc_year', 'discoverymethod', 'pl_rade', 'pl_bmasse', 'pl_orbper', 'sy_dist', 'pl_eqt'], rows: [['TRAPPIST-1 e', 'TRAPPIST-1', 2017, 'Transit', 0.92, 0.69, 6.1, 12.47, 250]] });
    expect(c[0]).toEqual(p[0]);
  });
});

describe('gravitational waves', () => {
  it('converts GPS time to UTC (GW150914 at 09:50:45 UTC)', () => {
    expect(gpsToDate(1126259462.4).toISOString()).toBe('2015-09-14T09:50:45.400Z');
  });
  it('flags significant and retracted alerts and words false-alarm rates', () => {
    const e = parseGw({ superevents: [
      { superevent_id: 'S251020ab', category: 'Production', t_0: 1445040018, far: 1e-12, labels: ['SIGNIF_LOCKED'], preferred_event_data: { group: 'CBC', instruments: 'H1,L1' } },
      { superevent_id: 'MS251020a', category: 'MDC', t_0: 1, far: 1, labels: [] },
      { superevent_id: 'S250901x', category: 'Production', t_0: 1440720018, far: 2e-9, labels: ['SIGNIF_LOCKED', 'ADVNO'], preferred_event_data: { group: 'CBC' } },
    ] });
    expect(e.map((x) => x.id)).toEqual(['S251020ab', 'S250901x']);
    expect(e[0]!.significant && !e[0]!.retracted).toBe(true);
    expect(e[1]!.retracted).toBe(true);
    expect(falseAlarmWords(1e-15 * 31_557_600)).toBe('less than once in a million years by chance');
    expect(falseAlarmWords(1e-12 * 31_557_600)).toBe('about once every 31,688 years by chance');
    expect(gpsToDate(1447504872.73).toISOString().slice(0, 19)).toBe('2025-11-18T12:40:54');
    expect(falseAlarmWords(0.001)).toBe('about once every 1,000 years by chance');
    expect(falseAlarmWords(5.9e-6 * 31_557_600)).toBe('about 16 times a month by chance');
  });
});

describe('launches and space junk', () => {
  it('parses the trimmed launch copy', () => {
    const l = parseLaunches({ count: 7700, launches: [{ net: '2026-12-24T14:27:00Z', name: 'Long March 2C | Yaogan 51-01 to 03', rocket: 'Long March 2C', status: 'Success', country: 'China', yearCount: 303 }] });
    expect(l.count).toBe(7700);
    expect(l.launches[0]).toMatchObject({ rocket: 'Long March 2C', status: 'Success', yearCount: 303, provider: 'Unknown' });
  });
  it('accepts only complete counts', () => {
    expect(parseSatcatCounts({ inOrbit: 35471, byType: {}, byOrbit: {} })).not.toBeNull();
    expect(parseSatcatCounts({ tracked: 1 })).toBeNull();
  });
});

describe('planet systems', () => {
  const p = (name: string, host: string, periodDays: number | null, distancePc: number | null = 10): Planet => ({ name, host, year: 2020, method: 'Transit', radiusEarth: 1, massEarth: null, periodDays, distancePc, tempK: null });
  it('groups by host, busiest first, then nearest, and orders planets by period', () => {
    const r = planetSystems([p('A c', 'A', 9), p('A b', 'A', 2), p('B b', 'B', 5, 3), p('C b', 'C', 4, 50), p('C c', 'C', null, 50), p('D b', 'D', 1, 1)]);
    expect(r.systems.map((s) => s.host)).toEqual(['A', 'C', 'D', 'B']);
    expect(r.systems[0]!.planets.map((x) => x.name)).toEqual(['A b', 'A c']);
    expect(r.systems[1]!.planets.map((x) => x.name)).toEqual(['C b', 'C c']);
    expect(r.multi).toBe(2);
    expect(r.inMulti).toBe(4);
  });
  it('the Solar System reference is in order', () => {
    expect(SOLAR_SYSTEM.map((s) => s.periodDays)).toEqual([...SOLAR_SYSTEM.map((s) => s.periodDays)].sort((a, b) => a - b));
  });
});
