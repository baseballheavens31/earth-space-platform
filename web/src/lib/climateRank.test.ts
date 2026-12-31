import { describe, expect, it } from 'vitest';
import { meanThrough, ordinal, parsePorMonthly, rankWords, rankYear, sumThrough } from './climateRank';

/** Twelve years 2015-2026; each year's months are 30 + (year − 2015) °F and 3 inches, except where noted. */
function body() {
  const data: string[][] = [];
  for (let y = 2015; y <= 2026; y += 1)
    for (let m = 1; m <= 12; m += 1) {
      const t = y === 2026 && m === 12 ? 'M' : y === 2020 ? '50.0' : (30 + (y - 2015)).toFixed(1);
      const p = y === 2018 ? '9.00' : y === 2019 && m === 2 ? 'M' : y === 2021 ? 'T' : '3.00';
      data.push([`${y}-${String(m).padStart(2, '0')}`, t, p]);
    }
  return { meta: { name: 'X' }, data };
}

describe('parsePorMonthly', () => {
  it('reads years, months, missing and trace', () => {
    const s = parsePorMonthly(body());
    expect(s.size).toBe(12);
    expect(s.get(2016)!.avg[0]).toBe(31);
    expect(s.get(2026)!.avg[11]).toBeNull();
    expect(s.get(2019)!.pcpn[1]).toBeNull();
    expect(s.get(2021)!.pcpn[0]).toBe(0);
    expect(parsePorMonthly({}).size).toBe(0);
  });
});

describe('meanThrough and sumThrough', () => {
  it('weights months by their days', () => {
    // January 31 days at 10 °F and February 28 days at 40 °F: (310 + 1120) / 59 = 24.24 °F.
    const a = [10, 40, ...Array(10).fill(0)];
    expect(meanThrough(a, 2026, 2)).toBeCloseTo(1430 / 59, 6);
    // 2024 is a leap year: (310 + 1160) / 60 = 24.5.
    expect(meanThrough(a, 2024, 2)).toBeCloseTo(24.5, 6);
    expect(meanThrough([10, null], 2026, 2)).toBeNull();
    expect(sumThrough([1, 2, 3], 3)).toBe(6);
    expect(sumThrough([1, null, 3], 3)).toBeNull();
  });
});

describe('rankYear', () => {
  const s = parsePorMonthly(body());
  it('ranks the year so far against the same months of every year', () => {
    // 2026 asks for all 12 months but December is missing, so January to November are compared.
    const r = rankYear(s, 2026, 12)!;
    expect(r.through).toBe(11);
    expect(r.avg).toBeCloseTo(41, 6);
    // Only 2020 (50 °F) is warmer than 2026 (41 °F).
    expect(r.warmRank).toBe(2);
    expect(r.years).toBe(12);
    expect(r.warmest).toEqual({ year: 2020, avg: 50 });
    expect(r.coldest.year).toBe(2015);
    expect(r.firstYear).toBe(2015);
    // 2019 lacks February rain, so 11 years compare; only 2018 (99 in) is wetter than 2026's 33.
    expect(r.pcpn).toBeCloseTo(33, 6);
    expect(r.wetYears).toBe(11);
    expect(r.wetRank).toBe(2);
  });
  it('returns null with too few years or no data for the year', () => {
    expect(rankYear(s, 2030, 12)).toBeNull();
    const short = parsePorMonthly({ data: [['2025-01', '30', '1'], ['2026-01', '31', '1']] });
    expect(rankYear(short, 2026, 1)).toBeNull();
  });
});

describe('words', () => {
  it('writes ordinals and ranks', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 101, 111].map(ordinal)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd', '101st', '111th']);
    expect(rankWords(1, 120, 'warmest', 'coolest')).toBe('warmest on record');
    expect(rankWords(3, 120, 'warmest', 'coolest')).toBe('3rd warmest');
    expect(rankWords(118, 120, 'warmest', 'coolest')).toBe('3rd coolest');
    expect(rankWords(120, 120, 'warmest', 'coolest')).toBe('coolest on record');
  });
});
