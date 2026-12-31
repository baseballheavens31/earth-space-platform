import { describe, expect, it } from 'vitest';
import { firstListedYear, mToFeet, shareSlower, US_RISE_M, whenSummary, yearsAtPace } from './seaLevelScenarios';

describe('NOAA 2022 US sea level scenarios', () => {
  it('holds the published contiguous-US medians (Sweet et al. 2022, Tables 2.1 and 2.3)', () => {
    expect(US_RISE_M.Intermediate[2050]).toBe(0.4);
    expect(US_RISE_M.High[2100]).toBe(2.2);
    expect(US_RISE_M.Low[2150]).toBe(0.8);
    // NOAA's headline: 10 to 12 inches of rise 2020-2050 (2020 medians are 0.12-0.13 m).
    expect((US_RISE_M.Intermediate[2050] - 0.13) / 0.0254).toBeCloseTo(10.6, 1);
    expect(mToFeet(2.2)).toBeCloseTo(7.22, 2);
  });
  it('finds the first listed year that reaches a height', () => {
    expect(firstListedYear('High', 1)).toBe(2040); // 0.35 m >= 0.3048 m
    expect(firstListedYear('Intermediate', 1)).toBe(2050); // 0.30 m in 2040 is just short
    expect(firstListedYear('Low', 2)).toBe(2150); // 0.6 m in 2100 is 1.97 ft
    expect(firstListedYear('Low', 3)).toBeNull();
    expect(firstListedYear('High', 10)).toBe(2150);
    expect(firstListedYear('Intermediate-High', 10)).toBeNull();
  });
  it('writes the summary from those years only', () => {
    expect(whenSummary(1)).toBe(
      'By 2040 under the Intermediate-High and High scenarios; by 2050 under the Low, Intermediate-Low and Intermediate too.',
    );
    expect(whenSummary(3)).toBe(
      'By 2100 under the Intermediate, Intermediate-High and High scenarios; by 2150 under the Intermediate-Low too; not by 2150 under Low.',
    );
    expect(whenSummary(10)).toBe(
      'By 2150 under the High scenario; not by 2150 under Low, Intermediate-Low, Intermediate and Intermediate-High.',
    );
  });
  it('carries a local straight-line trend forward', () => {
    expect(yearsAtPace(1, 1.2)).toBeCloseTo(100);
    expect(yearsAtPace(3, 1.8)).toBeCloseTo(200);
    expect(yearsAtPace(1, 0)).toBeNull();
    expect(yearsAtPace(1, -0.5)).toBeNull();
  });
  it('ranks a gauge among the others', () => {
    expect(shareSlower(3, [1, 2, 3, 4])).toBeCloseTo(2 / 3);
    expect(shareSlower(4, [1, 2, 3, 4])).toBe(1);
    expect(shareSlower(1, [1])).toBe(0);
  });
});
