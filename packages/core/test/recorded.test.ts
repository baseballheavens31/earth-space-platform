import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseKpForecast, parseKpObserved, parseSolarWind } from '../src/providers/swpc';
import { parseUsgsFeed } from '../src/providers/usgs';

// Trimmed REAL responses (see test/recorded/README.md).
const load = (f: string): unknown => JSON.parse(readFileSync(new URL(`./recorded/${f}`, import.meta.url), 'utf8'));
const ctx = { fetchedAt: '2026-12-16T14:56:00.000Z', sourceUrl: 'https://example.invalid' };

describe('recorded live responses', () => {
  it('USGS 2.5_day: every real feature parses, none rejected', () => {
    const r = parseUsgsFeed(load('usgs-2.5_day.json'), ctx);
    expect(r.rejected).toEqual([]);
    expect(r.events).toHaveLength(4);
    const e = r.events.find((x) => x.providerEventId === 'us7000u6ik')!;
    expect(e.ext.magnitude).toBe(5.2);
    expect(e.ext.magnitudeType).toBe('mww');
    expect(e.status).toBe('reviewed');
    expect(e.location).toMatchObject({ lat: -35.9789, lon: -100.7414, depthKm: 10 });
    expect(r.feedTitle).toBe('USGS Magnitude 2.5+ Earthquakes, Past Day');
  });

  it('SWPC Kp (post-2026 object format, key "Kp")', () => {
    const r = parseKpObserved(load('swpc-kp.json'), ctx);
    expect(r.rejected).toEqual([]);
    expect(r.points.map((p) => p.kp)).toEqual([1, 1.33, 0, 2, 2.33]);
    expect(r.points[4]?.time).toBe('2026-12-16T09:00:00.000Z');
  });

  it('SWPC Kp forecast (key "kp", observed/estimated/predicted labels)', () => {
    const r = parseKpForecast(load('swpc-kp-forecast.json'), ctx);
    expect(r.rejected).toEqual([]);
    expect(r.points.map((p) => p.kind)).toEqual([
      'observed', 'observed', 'estimated', 'estimated', 'estimated', 'estimated', 'predicted', 'predicted', 'predicted',
    ]);
  });

  it('SWPC rtsw_wind_1m: keeps the active spacecraft, skips the empty minute', () => {
    const r = parseSolarWind(load('swpc-rtsw-wind.json'), ctx);
    expect(r.points).toEqual([{ time: '2026-12-16T14:51:00.000Z', speedKmS: 390.9, densityPerCm3: 2.14 }]);
  });
});
