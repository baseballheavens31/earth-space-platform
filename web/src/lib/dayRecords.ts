import { acisNum } from './batch3';

/** One year's weather on the chosen calendar date at one station. */
export interface YearOnDate {
  year: number;
  hi: number | null;
  lo: number | null;
  /** Rain and melted snow, inches; a trace counts as 0. */
  pcpn: number | null;
  /** New snow, inches; a trace counts as 0. */
  snow: number | null;
}

/** ACIS same-date rows asked for as [date, max, min, rain, snow, normal max, normal min], oldest first. */
export function yearsOnDate(rows: unknown[][]): YearOnDate[] {
  const out: YearOnDate[] = [];
  for (const r of rows) {
    if (!Array.isArray(r) || typeof r[0] !== 'string' || !/^\d{4}-/.test(r[0])) continue;
    const y: YearOnDate = { year: Number(r[0].slice(0, 4)), hi: acisNum(r[1]), lo: acisNum(r[2]), pcpn: acisNum(r[3], 0), snow: acisNum(r[4], 0) };
    if (y.hi !== null || y.lo !== null || y.pcpn !== null || y.snow !== null) out.push(y);
  }
  return out;
}

export interface DateOdds {
  /** Years with a rain reading, and how many of them had 0.01 in or more. */
  rainYears: number;
  wet: number;
  /** Years with a snow reading, and how many had 0.1 in or more. */
  snowYears: number;
  snowy: number;
  /** Years with both temperatures, and how many had a high at or above 90 °F or a low at or below 32 °F. */
  tempYears: number;
  hot: number;
  freezing: number;
}

/** How often this date has been wet, snowy, hot or freezing across the station's record. */
export function dateOdds(years: YearOnDate[]): DateOdds {
  const rain = years.filter((y) => y.pcpn !== null);
  const snow = years.filter((y) => y.snow !== null);
  const temp = years.filter((y) => y.hi !== null && y.lo !== null);
  return {
    rainYears: rain.length,
    wet: rain.filter((y) => y.pcpn! >= 0.01).length,
    snowYears: snow.length,
    snowy: snow.filter((y) => y.snow! >= 0.1).length,
    tempYears: temp.length,
    hot: temp.filter((y) => y.hi! >= 90).length,
    freezing: temp.filter((y) => y.lo! <= 32).length,
  };
}

/** A month-day from the address (?d=MM-DD), or null if it is not a real date. 29 February is left out: not every year has one. */
export function parseMonthDay(v: string | null): { m: number; d: number } | null {
  const x = /^(\d{2})-(\d{2})$/.exec(v ?? '');
  if (!x) return null;
  const m = Number(x[1]), d = Number(x[2]);
  if (m < 1 || m > 12 || d < 1 || d > daysInMonth(m)) return null;
  return { m, d };
}

/** Days in a month for the date picker; February has 28 (see parseMonthDay). */
export function daysInMonth(m: number): number {
  return [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1] ?? 31;
}

export const mmdd = (m: number, d: number) => `${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
