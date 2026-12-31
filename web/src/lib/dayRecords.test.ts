import { describe, expect, it } from 'vitest';
import { dateOdds, daysInMonth, mmdd, parseMonthDay, yearsOnDate } from './dayRecords';

describe('records for one date', () => {
  const rows = [
    ['2020-12-31', '45', '30', '0.25', '0.0', '41', '29'],
    ['2021-12-31', '92', '70', 'T', 'T', '41', '29'],
    ['2022-12-31', 'M', 'M', 'M', 'M', '41', '29'],
    ['2023-12-31', '30', '12', '0.50', '4.5', '41', '29'],
    ['bad'],
  ];
  it('reads each year, traces as zero, all-missing years dropped', () => {
    const y = yearsOnDate(rows);
    expect(y.map((x) => x.year)).toEqual([2020, 2021, 2023]);
    expect(y[1]).toEqual({ year: 2021, hi: 92, lo: 70, pcpn: 0, snow: 0 });
  });
  it('counts wet, snowy, hot and freezing years', () => {
    expect(dateOdds(yearsOnDate(rows))).toEqual({ rainYears: 3, wet: 2, snowYears: 3, snowy: 1, tempYears: 3, hot: 1, freezing: 2 });
  });
  it('reads a date from the address', () => {
    expect(parseMonthDay('12-31')).toEqual({ m: 12, d: 31 });
    expect(parseMonthDay('04-31')).toBeNull();
    expect(parseMonthDay('02-29')).toBeNull();
    expect(parseMonthDay('13-01')).toBeNull();
    expect(parseMonthDay('1-5')).toBeNull();
    expect(parseMonthDay(null)).toBeNull();
    expect(daysInMonth(2)).toBe(28);
    expect(mmdd(7, 4)).toBe('07-04');
  });
});
