import { describe, expect, it } from 'vitest';
import { annualFromMonths, era5MonthlyNormals } from './era5Normals';

/** 1991-2020 daily: high = 40 + month °F, low = high − 20, and 0.1 inch every day except 0.3 in July. */
function body(years = 30, dropRain = false) {
  const time: string[] = [], hi: number[] = [], lo: number[] = [], pr: (number | null)[] = [];
  for (let t = Date.UTC(1991, 0, 1); t < Date.UTC(1991 + years, 0, 1); t += 86_400_000) {
    const d = new Date(t), m = d.getUTCMonth() + 1;
    time.push(d.toISOString().slice(0, 10));
    hi.push(40 + m);
    lo.push(20 + m);
    pr.push(dropRain ? null : m === 7 ? 0.3 : 0.1);
  }
  return { daily: { time, temperature_2m_max: hi, temperature_2m_min: lo, precipitation_sum: pr } };
}

describe('era5MonthlyNormals', () => {
  const n = era5MonthlyNormals(body());
  it('averages each calendar month over 30 years', () => {
    expect(n).toHaveLength(12);
    expect(n[0]).toMatchObject({ month: 1, highNormal: 41, lowNormal: 21, avgNormal: 31 });
    expect(n[11]!.highNormal).toBe(52);
    // July: 31 days × 0.3 in = 9.3 in a month.
    expect(n[6]!.pcpnNormal).toBeCloseTo(9.3, 6);
    // February: mean daily 0.1 in × 28.25 days.
    expect(n[1]!.pcpnNormal).toBeCloseTo(2.825, 6);
    expect(n[0]!.snowNormal).toBeNull();
  });
  it('needs 25 years and tolerates missing rain', () => {
    expect(era5MonthlyNormals(body(10))[0]!.highNormal).toBeNull();
    const noRain = era5MonthlyNormals(body(30, true));
    expect(noRain[0]!.highNormal).toBe(41);
    expect(noRain[0]!.pcpnNormal).toBeNull();
    expect(era5MonthlyNormals({})).toHaveLength(12);
  });
});

describe('annualFromMonths', () => {
  it('weights months by days and sums rain', () => {
    const a = annualFromMonths(era5MonthlyNormals(body()));
    // Sum of (40 + m) × days / 365.25: highs 41..52 weighted by month length.
    const days = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const want = days.reduce((s, d, i) => s + (41 + i) * d, 0) / 365.25;
    expect(a.high).toBeCloseTo(want, 6);
    expect(a.low).toBeCloseTo(want - 20, 6);
    // 0.1 in a day for 365.25 days plus 0.2 extra on July's 31 days = 36.525 + 6.2.
    expect(a.pcpn).toBeCloseTo(42.725, 6);
    expect(a.snow).toBeNull();
  });
});
