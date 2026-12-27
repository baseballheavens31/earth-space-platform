import { describe, expect, it } from 'vitest';
import { frostDates, frostOffsetToDate, percentile } from './frost';

/** Synthetic years: cold winter, warm summer, with the last spring frost on a chosen day each year. */
function series(years: number, lat: number, lastOffset: (y: number) => number, firstOffset: (y: number) => number) {
  const dates: string[] = [], tmin: number[] = [];
  const start = Date.UTC(1996, 0, 1);
  const end = Date.UTC(1996 + years, 0, 1);
  for (let t = start; t < end; t += 86_400_000) {
    const d = new Date(t);
    dates.push(d.toISOString().slice(0, 10));
    const y = d.getUTCFullYear();
    const mw = Date.UTC(y, lat < 0 ? 6 : 0, 15);
    const base = t >= mw ? mw : Date.UTC(y - 1, lat < 0 ? 6 : 0, 15);
    const off = Math.round((t - base) / 86_400_000);
    const yy = new Date(base).getUTCFullYear() - 1996;
    tmin.push(off <= lastOffset(yy) || off >= firstOffset(yy) ? -3 : 8);
  }
  return { dates, tmin };
}

describe('frost dates', () => {
  it('percentile interpolates', () => {
    expect(percentile([1, 2, 3, 4, 5], 0.5)).toBe(3);
    expect(percentile([0, 10], 0.1)).toBeCloseTo(1);
  });
  it('finds the last spring and first autumn frost in the north', () => {
    const { dates, tmin } = series(30, 45, (y) => 90 + (y % 10), (y) => 270 - (y % 10));
    const f = frostDates(dates, tmin, 45);
    expect(f.seasons).toBeGreaterThanOrEqual(28);
    expect(f.lastSpring!.median).toBeGreaterThanOrEqual(93);
    expect(f.lastSpring!.median).toBeLessThanOrEqual(96);
    expect(f.lastSpring!.late).toBeGreaterThan(f.lastSpring!.median);
    expect(f.firstAutumn!.early).toBeLessThan(f.firstAutumn!.median);
    expect(f.frostFreeDays).toBeGreaterThan(160);
    // Offset 95 from 15 January is about 20 April.
    expect(frostOffsetToDate(95, 45).toISOString().slice(5, 10)).toBe('04-20');
  });
  it('works in the southern hemisphere', () => {
    const { dates, tmin } = series(30, -35, () => 95, () => 270);
    const f = frostDates(dates, tmin, -35);
    expect(f.lastSpring!.median).toBe(95);
    // 95 days after 15 July is 18 October.
    expect(frostOffsetToDate(95, -35).toISOString().slice(5, 10)).toBe('10-18');
  });
  it('reports places where frost is rare', () => {
    const dates: string[] = [], tmin: number[] = [];
    for (let t = Date.UTC(1996, 0, 1); t < Date.UTC(2026, 0, 1); t += 86_400_000) {
      dates.push(new Date(t).toISOString().slice(0, 10));
      tmin.push(t === Date.UTC(2010, 0, 20) ? -1 : 12);
    }
    const f = frostDates(dates, tmin, 30);
    expect(f.seasonsWithFrost).toBe(1);
    expect(f.lastSpring).toBeNull();
    expect(f.frostFreeDays).toBeNull();
  });
});
