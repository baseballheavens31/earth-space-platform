import { describe, expect, it } from 'vitest';
import { isoDurationDays, monthDay, parseAstronauts, parseNormals, parseRadarTimes, pickFrames, tidyStationName } from './batch1';

describe('batch 1 parsers', () => {
  it('reads radar times and picks about one frame every 10 minutes', () => {
    const times = Array.from({ length: 61 }, (_, i) => new Date(Date.UTC(2026, 11, 21, 0, 0) + i * 2 * 60_000).toISOString());
    const xml = `<Dimension name="time" units="ISO8601">${times.join(',')}</Dimension>`;
    expect(parseRadarTimes(xml).length).toBe(61);
    const f = pickFrames(parseRadarTimes(xml), 60, 10);
    expect(f.length).toBe(7);
    expect(f[f.length - 1]).toBe(times[60]);
  });
  it('turns ISO durations into days', () => {
    expect(isoDurationDays('P1Y')).toBeCloseTo(365.25);
    expect(isoDurationDays('P10DT12H')).toBeCloseTo(10.5);
    expect(isoDurationDays('nonsense')).toBeNull();
  });
  it('reads astronauts without photos or bios', () => {
    const a = parseAstronauts({ results: [{ id: 1, name: 'Test Person', agency: { name: 'NASA', abbrev: 'NASA' }, nationality: [{ nationality_name: 'American' }], flights_count: 2, spacewalks_count: 1, time_in_space: 'P200D', last_flight: '2026-09-01T00:00:00Z', image: 'x', bio: 'y', wiki: 'https://en.wikipedia.org/wiki/X' }] });
    expect(a[0]).toEqual({ id: 1, name: 'Test Person', agency: 'NASA', agencyAbbrev: 'NASA', nationality: 'American', flights: 2, spacewalks: 1, daysInSpace: 200, lastFlight: '2026-09-01T00:00:00Z', wiki: 'https://en.wikipedia.org/wiki/X' });
  });
  it('leaves out non-humans and the dead (Starman, Laika)', () => {
    const a = parseAstronauts({ results: [
      { id: 1, name: 'Starman', type: { name: 'Non-Human' } },
      { id: 2, name: 'Laika', type: { name: 'Non-Human' }, date_of_death: '1957-11-03' },
      { id: 3, name: 'Real Person', type: { name: 'Government' }, date_of_death: null },
    ] });
    expect(a.map((x) => x.name)).toEqual(['Real Person']);
  });
  it('reads NOAA freeze normals and tidies names', () => {
    const r = parseNormals([{ STATION: 'USW00013743', NAME: 'WASHINGTON REAGAN AP, VA US', 'ANN-TMIN-PRBLST-T32FP50': ' 03/24', 'ANN-TMIN-PRBFST-T32FP50': ' 11/18', 'ANN-TMIN-PRBGSL-T32FP50': ' 241.0' }]);
    expect(r[0]!.name).toBe('Washington Reagan Airport, VA');
    expect(r[0]!.lastSpring.p50).toBe('03/24');
    expect(r[0]!.seasonDays).toBe(241);
    expect(monthDay('03/24')).toBe('March 24');
    expect(tidyStationName('NATL ARBORETUM DC, DC US')).toBe('National Arboretum DC, DC');
  });
});
