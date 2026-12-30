import { describe, expect, it } from 'vitest';
import { bestStretch, darkHours, meanCloudOf, moonAltitude, parseSkyHourly } from './stargazingHours';

const H = 3_600_000;
const t0 = Date.parse('2027-01-10T00:00:00Z');

describe('stargazing hours', () => {
  it('parses the hourly forecast', () => {
    const h = parseSkyHourly({
      hourly: {
        time: ['2027-01-10T00:00', '2027-01-10T01:00'],
        cloud_cover: [10, null],
        cloud_cover_low: [5, 0],
        cloud_cover_mid: [0, 0],
        cloud_cover_high: [5, 0],
        temperature_2m: [2, 1],
        dew_point_2m: [0, 0],
      },
    });
    expect(h).toHaveLength(1);
    expect(h[0]).toMatchObject({ t: t0, cloud: 10, low: 5, high: 5, temp: 2, dew: 0, rh: null });
    expect(parseSkyHourly({})).toEqual([]);
  });
  it('picks dark hours, flags dew and finds the best stretch', () => {
    const hours = [5, 60, 10, 10, 10, 10, 20, 80].map((cloud, i) => ({
      t: t0 + i * H,
      cloud,
      low: cloud,
      mid: 0,
      high: 0,
      rh: null,
      temp: 3,
      dew: i === 3 ? 1 : -5,
      wind: 5,
    }));
    const rows = darkHours(hours, new Date(t0 + H), new Date(t0 + 8 * H), (t) => t.getTime() > t0 + 5.5 * H && t.getTime() < t0 + 6.9 * H);
    expect(rows.map((r) => r.cloud)).toEqual([60, 10, 10, 10, 10, 20, 80]);
    expect(rows[2]!.dewRisk).toBe(true);
    expect(rows[5]!.moonUp).toBe(true);
    expect(rows[4]!.moonUp).toBe(false);
    expect(Math.round(meanCloudOf(rows)!)).toBe(29);
    const b = bestStretch(rows)!;
    expect(b.hours).toBe(4);
    expect(b.from).toBe(t0 + 2 * H);
    expect(b.to).toBe(t0 + 6 * H);
    expect(bestStretch(rows.map((r) => ({ ...r, cloud: 90 })))).toBeNull();
  });
  it('knows where the Moon is', () => {
    // Full Moon of 2027-01-22 around local midnight in London is high in the south.
    expect(moonAltitude(51.5, -0.1, new Date('2027-01-22T00:00:00Z'))).toBeGreaterThan(40);
  });
});
