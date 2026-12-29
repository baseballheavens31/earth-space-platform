import { describe, expect, it } from 'vitest';
import { seaMonths, usualFor, wetsuitFor } from './seaTemp';

function series(from: string, days: number, f: (d: Date) => number | null) {
  const t0 = Date.parse(`${from}T00:00:00Z`);
  const time: string[] = [];
  const sst: (number | null)[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(t0 + i * 86_400_000);
    time.push(d.toISOString().slice(0, 10));
    sst.push(f(d));
  }
  return { time, sst };
}

describe('sea history', () => {
  // Warmest in August (24), coolest in February (14); 2024 one degree warmer than 2023.
  const h = series(
    '2023-01-01',
    731,
    (d) => 19 - 5 * Math.cos(((d.getUTCMonth() + 0.5 - 1.5) / 12) * 2 * Math.PI) + (d.getUTCFullYear() === 2024 ? 0.5 : -0.5),
  );
  it('averages each calendar month and keeps the yearly range', () => {
    const ms = seaMonths(h);
    expect(ms).toHaveLength(12);
    const aug = ms.find((x) => x.month === 8)!;
    expect(aug.mean).toBeGreaterThan(23.5);
    expect(aug.high - aug.low).toBeCloseTo(1, 5);
    expect(ms.reduce((a, b) => (b.mean > a.mean ? b : a)).month).toBe(8);
  });
  it('skips months with too little data', () => {
    const short = series('2023-01-01', 45, () => 15);
    expect(seaMonths(short).map((x) => x.month)).toEqual([1]);
  });
  it('gives the usual value around a date, across the new year', () => {
    expect(usualFor(h, '2026-08-10')).toBeGreaterThan(23);
    expect(usualFor(h, '2026-01-02')).not.toBeNull();
    expect(usualFor({ time: [], sst: [] }, '2026-08-10')).toBeNull();
  });
  it('suggests a wetsuit by temperature', () => {
    expect([26, 23, 20, 17, 14, 11, 8].map(wetsuitFor)).toEqual(['none', 'rash', 'shorty', 'w32', 'w43', 'w54', 'w65']);
  });
});
