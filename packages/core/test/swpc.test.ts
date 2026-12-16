import { describe, expect, it } from 'vitest';
import { gScale, parseKpForecast, parseKpObserved, parseSolarWind, parseSwpcTime, swpcRows } from '../src/providers/swpc';
import { ProviderError } from '../src/types';

// Hand-built, labelled fixtures in both documented SWPC shapes. NOT recordings of real data.
const ctx = { fetchedAt: '2026-12-16T12:00:00.000Z', sourceUrl: 'https://example.invalid/swpc' };
const kpHeaderStyle = [
  ['time_tag', 'Kp', 'a_running', 'station_count'],
  ['2026-12-15 21:00:00.000', '2.33', '9', '8'],
  ['2026-12-15 18:00:00.000', '5.00', '48', '8'],
  ['2026-12-16 00:00:00.000', 'not-a-number', '9', '8'],
];
const kpObjectStyle = [
  { time_tag: '2026-12-15T18:00:00', Kp: 5.0, a_running: 48, station_count: 8 },
  { time_tag: '2026-12-15T21:00:00', Kp: 2.33, a_running: 9, station_count: 8 },
];

describe('swpcRows', () => {
  it('reads header-style arrays and object arrays identically', () => {
    const a = swpcRows(kpHeaderStyle, 't')[0];
    expect(a).toMatchObject({ time_tag: '2026-12-15 21:00:00.000', Kp: '2.33' });
    expect(swpcRows(kpObjectStyle, 't')[0]).toMatchObject({ Kp: 5 });
  });
  it('rejects a payload that is not an array', () => {
    expect(() => swpcRows({ hello: 1 }, 't')).toThrow(ProviderError);
  });
});

describe('parseSwpcTime', () => {
  it('treats zone-less time tags as UTC', () => {
    expect(parseSwpcTime('2026-12-15 21:00:00.000')).toBe('2026-12-15T21:00:00.000Z');
    expect(parseSwpcTime('2026-12-15T21:00:00')).toBe('2026-12-15T21:00:00.000Z');
    expect(parseSwpcTime('garbage')).toBeNull();
  });
});

describe('Kp parsing', () => {
  it('gives the same points from both formats, sorted, and rejects bad rows', () => {
    const a = parseKpObserved(kpHeaderStyle, ctx);
    const b = parseKpObserved(kpObjectStyle, ctx);
    expect(a.points.map((p) => [p.time, p.kp])).toEqual(b.points.map((p) => [p.time, p.kp]));
    expect(a.points[0]?.kp).toBe(5);
    expect(a.rejected).toHaveLength(1);
  });
  it('reads observed/estimated/predicted from the forecast product', () => {
    const f = parseKpForecast(
      [
        ['time_tag', 'kp', 'observed', 'noaa_scale'],
        ['2026-12-16 00:00:00', '3.67', 'observed', null],
        ['2026-12-16 03:00:00', '4.33', 'estimated', null],
        ['2026-12-17 00:00:00', '5.67', 'predicted', 'G2'],
      ],
      ctx,
    );
    expect(f.points.map((p) => p.kind)).toEqual(['observed', 'estimated', 'predicted']);
    expect(f.points[2]?.noaaScale).toBe('G2');
  });
});

describe('solar wind parsing', () => {
  it('keeps only the active spacecraft and drops implausible values', () => {
    const r = parseSolarWind(
      [
        { time_tag: '2026-12-16T11:58:00', active: true, source: 'DSCOVR', proton_speed: 420.5, proton_density: 5.1 },
        { time_tag: '2026-12-16T11:58:00', active: false, source: 'ACE', proton_speed: 999, proton_density: 1 },
        { time_tag: '2026-12-16T11:59:00', active: true, source: 'DSCOVR', proton_speed: -99999, proton_density: 5.3 },
        { time_tag: '2026-12-16T11:57:00', active: true, source: 'DSCOVR', proton_speed: null, proton_density: null },
      ],
      ctx,
    );
    expect(r.points).toEqual([
      { time: '2026-12-16T11:58:00.000Z', speedKmS: 420.5, densityPerCm3: 5.1 },
      { time: '2026-12-16T11:59:00.000Z', speedKmS: null, densityPerCm3: 5.3 },
    ]);
  });
});

describe('gScale', () => {
  it('follows the NOAA G-scale thresholds with decimal thirds', () => {
    expect(gScale(4.33).level).toBe(0);
    expect(gScale(4.67).level).toBe(1); // 5-
    expect(gScale(6.0).level).toBe(2);
    expect(gScale(7.33).level).toBe(3);
    expect(gScale(8.67).level).toBe(4); // 9- is still G4
    expect(gScale(9).level).toBe(5);
  });
});
