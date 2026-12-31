import { AGE_OF_UNIVERSE, cosmicCalendar } from './batch4';

const YEAR_S = 365 * 86_400;

/** Real years squeezed into one second, one hour and one day of the cosmic calendar. */
export const SCALE = {
  perSecond: AGE_OF_UNIVERSE / YEAR_S,
  perHour: (AGE_OF_UNIVERSE / YEAR_S) * 3600,
  perDay: AGE_OF_UNIVERSE / 365,
};

/** Seconds before midnight on December 31 that a moment `yearsAgo` falls on the cosmic calendar. */
export const secondsBeforeMidnight = (yearsAgo: number) => (yearsAgo / AGE_OF_UNIVERSE) * YEAR_S;

const dayFmt = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
const timeFmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });

/** Where a moment falls: "September 1", "December 31 at 11:52 PM", "December 31, 12 seconds before midnight". */
export function calendarLabel(yearsAgo: number): string {
  const d = cosmicCalendar(yearsAgo);
  const s = secondsBeforeMidnight(yearsAgo);
  if (s < 60) {
    const sec = s < 1 ? (s < 0.1 ? 'a fraction of a second' : `${s.toFixed(1)} seconds`) : `${Math.round(s)} second${Math.round(s) === 1 ? '' : 's'}`;
    return `December 31, ${sec} before midnight`;
  }
  if (s < 86_400) return `December 31 at ${timeFmt.format(d)}`;
  return dayFmt.format(d);
}

/** "13.8 billion years ago", "66 million years ago", "4,586 years ago". */
export function agoLabel(y: number): string {
  if (y >= 1e9) return `${(y / 1e9).toFixed(y % 1e9 === 0 ? 0 : 1)} billion years ago`;
  if (y >= 1e6) return `${y >= 10e6 ? Math.round(y / 1e6) : +(y / 1e6).toFixed(1)} million years ago`;
  return `${Math.round(y).toLocaleString('en-US')} years ago`;
}

/** Real years ago at a moment of the cosmic calendar (month 0–11, day 1–31, hour and minute in 24-hour time). */
export function yearsAgoAt(month: number, day: number, hour = 0, minute = 0): number {
  const start = Date.UTC(2026, 0, 1);
  const t = Date.UTC(2026, month, day, hour, minute);
  const frac = (t - start) / (YEAR_S * 1000);
  return Math.max(0, (1 - frac) * AGE_OF_UNIVERSE);
}

/** Convert an amount and unit into years ago: 66 + "million" → 66,000,000. A calendar year (CE, or negative for BCE) counts back from `nowYear`. */
export function toYearsAgo(amount: number, unit: 'years' | 'thousand' | 'million' | 'billion' | 'yearCE', nowYear: number): number | null {
  if (!Number.isFinite(amount)) return null;
  let y: number;
  if (unit === 'yearCE') {
    if (amount === 0 || amount > nowYear) return null;
    // There is no year 0: 1 BCE is followed by 1 CE.
    y = amount > 0 ? nowYear - amount : nowYear - amount - 1;
  } else {
    y = amount * { years: 1, thousand: 1e3, million: 1e6, billion: 1e9 }[unit];
  }
  return y >= 0 && y <= AGE_OF_UNIVERSE ? y : null;
}

/** How long a human life of `ageYears` lasts on the cosmic calendar, in seconds. */
export const lifeOnCalendar = (ageYears: number) => secondsBeforeMidnight(ageYears);
