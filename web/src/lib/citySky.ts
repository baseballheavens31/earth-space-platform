/**
 * Facts for the city and country pages that come from the time zone rules and the Sun alone: the UTC offset,
 * the next clock change, the year's shortest and longest day, and the cities of a country grouped by clock.
 * Everything is worked out here (astronomy-engine and the browser's tz database); nothing is fetched.
 */
import { clockChanges, localTimeBefore, offsetMinutes, type ClockChange } from '@esi/core/dst';
import { seasonsOf } from '@esi/core/calendar';
import { sunDay } from '@esi/core/sky';
import { startOfLocalDay } from './places';

/** "UTC+9", "UTC−5", "UTC+5:30", "UTC+0" (with a real minus sign). */
export function utcOffsetLabel(minutes: number): string {
  const sign = minutes < 0 ? '−' : '+';
  const a = Math.abs(minutes);
  const h = Math.floor(a / 60),
    m = a % 60;
  return `UTC${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`;
}

/** The first change of UTC offset after `from` in this zone, looking through this year and next; null if none. */
export function nextClockChange(tz: string, from: Date): ClockChange | null {
  const y = from.getUTCFullYear();
  for (const year of [y, y + 1]) {
    const hit = clockChanges(tz, year).find((c) => c.at > from);
    if (hit) return hit;
  }
  return null;
}

/** Local wall-clock "HH:MM" before and after a change: 01:00 → 02:00 for Europe in March. */
export function changeWallTimes(c: ClockChange): { before: string; after: string } {
  const t = localTimeBefore(c);
  const pad = (n: number) => String(n).padStart(2, '0');
  const afterMin = (((t.hours * 60 + t.minutes + c.to - c.from) % 1440) + 1440) % 1440;
  return { before: `${pad(t.hours)}:${pad(t.minutes)}`, after: `${pad(Math.floor(afterMin / 60))}:${pad(afterMin % 60)}` };
}

export interface DayRange {
  /** Day length in minutes on the shortest and longest day of the year (the solstices); 0 / 1440 in polar night / day. */
  short: number;
  long: number;
}

/** Daylight on the year's two solstices, in the city's own calendar day. */
export function dayLengthRange(lat: number, lon: number, tz: string, year: number): DayRange {
  const ss = seasonsOf(year);
  const len = (at: Date) => {
    const s = sunDay(lat, lon, startOfLocalDay(at, tz));
    return s.dayLengthMin ?? (s.regime === 'polar-day' ? 1440 : 0);
  };
  const a = len(ss.juneSolstice),
    b = len(ss.decemberSolstice);
  return { short: Math.min(a, b), long: Math.max(a, b) };
}

/** Day length today minus yesterday, in minutes (positive when days are getting longer); null if either has none. */
export function dayLengthChange(lat: number, lon: number, todayStart: Date, yesterdayStart: Date): number | null {
  const a = sunDay(lat, lon, todayStart).dayLengthMin;
  const b = sunDay(lat, lon, yesterdayStart).dayLengthMin;
  return a !== null && b !== null ? a - b : null;
}

/** "+1m 02s" / "−0m 45s", as the sunrise table writes changes. */
export function changeText(min: number): string {
  const a = Math.abs(min);
  let m = Math.floor(a),
    s = Math.round((a - m) * 60);
  if (s === 60) {
    m += 1;
    s = 0;
  }
  return `${min >= 0 ? '+' : '−'}${m}m ${String(s).padStart(2, '0')}s`;
}

export interface ZoneGroup<C> {
  /** Minutes from UTC at the moment asked. */
  offset: number;
  cities: C[];
}

/** Cities grouped by the UTC offset their clocks show at `at`, east to west. */
export function zoneGroups<C extends { tz: string }>(cities: C[], at: Date): ZoneGroup<C>[] {
  const by = new Map<number, C[]>();
  for (const c of cities) {
    const o = offsetMinutes(c.tz, at);
    by.set(o, [...(by.get(o) ?? []), c]);
  }
  return [...by.entries()].sort((a, b) => b[0] - a[0]).map(([offset, list]) => ({ offset, cities: list }));
}

/**
 * English name of a zone's standard time ("Greenwich Mean Time", "Eastern Standard Time"), read on a day the zone
 * is on standard time; the IANA name if the browser has no name for it.
 */
export function zoneName(tz: string, year: number): string {
  const jan = new Date(Date.UTC(year, 0, 15)),
    jul = new Date(Date.UTC(year, 6, 15));
  const at = offsetMinutes(tz, jan) <= offsetMinutes(tz, jul) ? jan : jul;
  try {
    const n = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'long' })
      .formatToParts(at)
      .find((p) => p.type === 'timeZoneName')?.value;
    if (n && !/^GMT/.test(n)) return n;
  } catch {
    /* fall through */
  }
  return tz.replace(/_/g, ' ');
}

/**
 * One sentence part on a zone's clocks in a year, in English: "UTC+9 all year, with no daylight saving time" or
 * "UTC+0, with the clocks going forward an hour on March 28 and back on October 31, 2027".
 */
export function zoneYearWords(tz: string, year: number): string {
  const changes = clockChanges(tz, year);
  const mid = new Date(Date.UTC(year, 0, 15));
  if (!changes.length) return `${utcOffsetLabel(offsetMinutes(tz, mid))} all year, with no daylight saving time`;
  const std = Math.min(...changes.flatMap((c) => [c.from, c.to]));
  const day = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: tz, month: 'long', day: 'numeric' }).format(d);
  const amount = (c: ClockChange) => {
    const h = Math.abs(c.to - c.from) / 60;
    return h === 1 ? 'an hour' : h === 0.5 ? 'half an hour' : `${h} hours`;
  };
  // "forward an hour on March 28 and back on October 31": the amount is said once when it is the same.
  const same = changes.every((c) => amount(c) === amount(changes[0]!));
  const list = changes.map((c, i) => `${c.direction}${i === 0 || !same ? ` ${amount(c)}` : ''} on ${day(c.at)}`);
  const joined = list.length === 1 ? list[0] : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
  return `${utcOffsetLabel(std)}, with the clocks going ${joined}, ${year}`;
}
