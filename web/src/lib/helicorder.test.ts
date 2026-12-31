import { describe, expect, it } from 'vitest';
import { absQuantile, helicorderRows } from './helicorder';

const H = 3_600_000;

describe('absQuantile', () => {
  it('ignores NaN and takes the absolute value', () => {
    expect(absQuantile([1, -4, NaN, 2, -3], 0.5)).toBe(3);
    expect(absQuantile([NaN], 0.5)).toBe(0);
  });
});

describe('helicorderRows', () => {
  // Three hours at 1 sample a second: quiet ±1, a burst of ±50 in the middle of the second hour, a gap in the third.
  const n = 3 * 3600;
  const v = new Float64Array(n);
  for (let i = 0; i < n; i++) v[i] = i % 2 ? 1 : -1;
  for (let i = 3600 + 1800; i < 3600 + 1800 + 30; i++) v[i] = i % 2 ? 50 : -50;
  for (let i = 7200; i < 7200 + 600; i++) v[i] = NaN;
  const start = Date.UTC(2026, 11, 31, 0);
  const rows = helicorderRows(v, start, 1, start, start + 3 * H, H, 60, 3);

  it('makes one row per hour with the asked number of buckets', () => {
    expect(rows).toHaveLength(3);
    expect(rows.map((r) => r.startMs)).toEqual([start, start + H, start + 2 * H]);
    expect(rows.every((r) => r.lo.length === 60 && r.hi.length === 60)).toBe(true);
  });

  it('shares one scale, so the quiet hour stays small and the burst is clipped', () => {
    // 99.5th percentile of |v| is 1 (the burst is 30 of 10,800 samples), times gain 3: quiet = 1/3.
    expect(rows[0]!.hi[10]).toBeCloseTo(1 / 3, 6);
    expect(rows[0]!.lo[10]).toBeCloseTo(-1 / 3, 6);
    expect(rows[1]!.hi[30]).toBe(1);
    expect(rows[1]!.lo[30]).toBe(-1);
  });

  it('leaves gaps as NaN', () => {
    expect(rows[2]!.hi.slice(0, 10).every(Number.isNaN)).toBe(true);
    expect(Number.isNaN(rows[2]!.hi[10]!)).toBe(false);
  });

  it('marks time with no data at all (before the record starts) as gaps', () => {
    const early = helicorderRows(v, start, 1, start - H, start, H, 10);
    expect(early[0]!.hi.every(Number.isNaN)).toBe(true);
  });
});
