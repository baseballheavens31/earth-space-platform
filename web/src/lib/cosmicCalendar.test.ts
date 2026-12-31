import { describe, expect, it } from 'vitest';
import { AGE_OF_UNIVERSE, COSMIC_EVENTS } from './batch4';
import { agoLabel, calendarLabel, lifeOnCalendar, SCALE, secondsBeforeMidnight, toYearsAgo, yearsAgoAt } from './cosmicCalendar';

describe('cosmic calendar scale', () => {
  it('squeezes 13.8 billion years into 365 days', () => {
    // 13.8e9 / 31,536,000 s = 437.6 years a second; × 3600 = 1.58 million a hour; / 365 = 37.8 million a day
    expect(SCALE.perSecond).toBeCloseTo(437.6, 1);
    expect(SCALE.perHour / 1e6).toBeCloseTo(1.575, 3);
    expect(SCALE.perDay / 1e6).toBeCloseTo(37.81, 2);
  });
  it('puts known moments where Sagan-style calendars do', () => {
    expect(calendarLabel(AGE_OF_UNIVERSE)).toBe('January 1');
    expect(calendarLabel(4.6e9)).toBe('September 1');
    // 66 million years: 66e6 / 37.81e6 = 1.746 days before the end → December 30 at about 06:06
    expect(calendarLabel(66e6)).toBe('December 30');
    // 300,000 years: 300,000 / 437.6 = 685.6 s = 11 min 26 s before midnight → 11:48 PM
    expect(calendarLabel(300_000)).toBe('December 31 at 11:48 PM');
    // 5,200 years: 11.9 s before midnight
    expect(calendarLabel(5_200)).toBe('December 31, 12 seconds before midnight');
    expect(calendarLabel(57)).toBe('December 31, 0.1 seconds before midnight');
    expect(calendarLabel(10)).toBe('December 31, a fraction of a second before midnight');
  });
  it('runs backwards from a calendar moment to years ago', () => {
    expect(yearsAgoAt(0, 1)).toBe(AGE_OF_UNIVERSE);
    expect(yearsAgoAt(11, 31, 24, 0)).toBe(0);
    // Noon on July 2 is the middle of the year (182.5 days): half the age of the universe
    expect(yearsAgoAt(6, 2, 12)).toBeCloseTo(AGE_OF_UNIVERSE / 2, -3);
    for (const y of [4.6e9, 66e6, 2e6]) {
      const d = new Date(Date.UTC(2026, 0, 1) + (1 - y / AGE_OF_UNIVERSE) * 365 * 86_400_000);
      expect(yearsAgoAt(d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes())).toBeCloseTo(y, -5);
    }
  });
  it('turns amounts and calendar years into years ago', () => {
    expect(toYearsAgo(66, 'million', 2026)).toBe(66e6);
    expect(toYearsAgo(1969, 'yearCE', 2026)).toBe(57);
    // 2560 BCE to 2026 CE: 4,585 years, with no year 0
    expect(toYearsAgo(-2560, 'yearCE', 2026)).toBe(4585);
    expect(toYearsAgo(0, 'yearCE', 2026)).toBeNull();
    expect(toYearsAgo(3000, 'yearCE', 2026)).toBeNull();
    expect(toYearsAgo(20, 'billion', 2026)).toBeNull();
  });
  it('fits a human life into a fraction of a second', () => {
    expect(lifeOnCalendar(80)).toBeCloseTo(0.183, 3);
    expect(secondsBeforeMidnight(AGE_OF_UNIVERSE)).toBe(365 * 86_400);
  });
  it('labels years ago', () => {
    expect(agoLabel(13.8e9)).toBe('13.8 billion years ago');
    expect(agoLabel(2.8e6)).toBe('2.8 million years ago');
    expect(agoLabel(66e6)).toBe('66 million years ago');
    expect(agoLabel(4585)).toBe('4,585 years ago');
  });
  it('keeps every event inside the age of the universe', () => {
    expect(COSMIC_EVENTS.every((e) => e.yearsAgo > 0 && e.yearsAgo <= AGE_OF_UNIVERSE)).toBe(true);
    expect(new Set(COSMIC_EVENTS.map((e) => e.label)).size).toBe(COSMIC_EVENTS.length);
  });
});
