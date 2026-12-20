/** Offset of a time zone from UTC at an instant, in minutes (e.g. -300 for New York in winter). */
export function tzOffsetMin(at: Date, tz: string | null): number {
  if (!tz) return 0;
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })
      .formatToParts(at)
      .map((p) => [p.type, p.value]),
  );
  const asUtc = Date.UTC(+parts.year!, +parts.month! - 1, +parts.day!, +parts.hour!, +parts.minute!, +parts.second!);
  return Math.round((asUtc - Math.floor(at.getTime() / 1000) * 1000) / 60_000);
}

/** The instant of local midnight starting the given calendar day (month 1-12) in a time zone. */
export function localMidnight(year: number, month: number, day: number, tz: string | null): Date {
  const naive = Date.UTC(year, month - 1, day);
  let t = naive - tzOffsetMin(new Date(naive), tz) * 60_000;
  // A second pass settles days where the offset changes between UTC midnight and local midnight.
  t = naive - tzOffsetMin(new Date(t), tz) * 60_000;
  return new Date(t);
}

/** Calendar year and month (1-12) of an instant in a time zone. */
export function localYearMonth(at: Date, tz: string | null): { year: number; month: number } {
  const [y, m] = new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? 'UTC', year: 'numeric', month: '2-digit' }).format(at).split('-');
  return { year: +y!, month: +m! };
}

export const daysInMonth = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

/** "2027-01" → { year, month }, or null. */
export function parseMonth(s: string | null): { year: number; month: number } | null {
  const m = s ? /^(\d{4})-(\d{2})$/.exec(s) : null;
  if (!m) return null;
  const year = +m[1]!;
  const month = +m[2]!;
  return year >= 1900 && year <= 2100 && month >= 1 && month <= 12 ? { year, month } : null;
}
export const monthKey = (year: number, month: number) => `${year}-${String(month).padStart(2, '0')}`;
export const shiftMonth = (year: number, month: number, by: number) => {
  const i = year * 12 + (month - 1) + by;
  return { year: Math.floor(i / 12), month: (i % 12) + 1 };
};
