import { describe, expect, it } from 'vitest';
import { compareCycles, peakStatus } from './cycleCompare';

const months = (from: string, n: number, f: (k: number) => number) => {
  const [y, m] = from.split('-').map(Number) as [number, number];
  return Array.from({ length: n }, (_, k) => {
    const d = new Date(Date.UTC(y, m - 1 + k, 1));
    return { month: d.toISOString().slice(0, 7), ssn: f(k), smoothed: f(k) };
  });
};

describe('solar cycle comparison', () => {
  it('aligns cycles by months since their start and finds peaks and lengths', () => {
    const obs = [
      ...months('2008-12', 132, (k) => 100 - Math.abs(k - 64)),
      ...months('2019-12', 80, (k) => (k < 56 ? k * 2.8 : 156.8 - (k - 56) * 2)),
    ];
    const c = compareCycles(obs);
    const c24 = c.find((x) => x.n === 24)!;
    expect(c24.lengthMonths).toBe(132);
    expect(c24.peak).toEqual({ k: 64, v: 100, month: '2014-04' });
    const c25 = c.find((x) => x.n === 25)!;
    expect(c25.lengthMonths).toBeNull();
    expect(c25.peak!.k).toBe(56);
    expect(c.find((x) => x.n === 21)!.points).toEqual([]);
    const st = peakStatus(c25)!;
    expect(st.monthsSincePeak).toBe(23);
    expect(st.pastPeak).toBe(true);
    expect(peakStatus(c.find((x) => x.n === 21)!)).toBeNull();
  });
});
