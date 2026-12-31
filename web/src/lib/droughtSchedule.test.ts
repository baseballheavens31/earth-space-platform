import { describe, expect, it } from 'vitest';
import { nextMonthlyOutlook, nextSeasonalOutlook, thirdThursday } from './droughtSchedule';

describe('drought outlook release dates', () => {
  it('third Thursdays', () => {
    // December 2026 starts on a Tuesday (17th); January 2027 on a Friday (21st); October 2026 on a Thursday (15th).
    expect(thirdThursday(2026, 12)).toBe('2026-12-17');
    expect(thirdThursday(2027, 1)).toBe('2027-01-21');
    expect(thirdThursday(2026, 10)).toBe('2026-10-15');
    expect(thirdThursday(2027, 2)).toBe('2027-02-18');
  });
  it('next seasonal outlook', () => {
    expect(nextSeasonalOutlook('2026-12-31')).toBe('2027-01-21');
    expect(nextSeasonalOutlook('2026-12-17')).toBe('2026-12-17');
    expect(nextSeasonalOutlook('2026-12-01')).toBe('2026-12-17');
    expect(nextSeasonalOutlook('2027-01-22')).toBe('2027-02-18');
  });
  it('next monthly outlook is the last day of the month', () => {
    expect(nextMonthlyOutlook('2026-12-31')).toBe('2026-12-31');
    expect(nextMonthlyOutlook('2027-01-01')).toBe('2027-01-31');
    expect(nextMonthlyOutlook('2027-02-10')).toBe('2027-02-28');
    expect(nextMonthlyOutlook('2028-02-10')).toBe('2028-02-29');
  });
});
