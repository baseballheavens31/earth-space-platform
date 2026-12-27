/**
 * Daylight saving time changes for any IANA time zone, worked out from the time zone rules every browser
 * carries (the IANA tz database via Intl). No network, no data file.
 */

const fmtCache = new Map<string, Intl.DateTimeFormat>();
/** UTC offset of a zone at an instant, in minutes (Madrid in summer: +120). */
export function offsetMinutes(tz: string, at: Date): number {
  let f = fmtCache.get(tz);
  if (!f) fmtCache.set(tz, (f = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'longOffset' })));
  const name = f.formatToParts(at).find((p) => p.type === 'timeZoneName')?.value ?? 'GMT';
  const m = /GMT([+-])(\d{2}):?(\d{2})?/.exec(name);
  if (!m) return 0;
  return (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0));
}

export interface ClockChange {
  /** The instant the clocks change. */
  at: Date;
  /** Offset before and after, minutes from UTC. */
  from: number;
  to: number;
  /** Clocks go forward (spring) or back (autumn). */
  direction: 'forward' | 'back';
}

/** Every change of UTC offset in a calendar year (UTC), in order. Empty where the zone keeps one offset. */
export function clockChanges(tz: string, year: number): ClockChange[] {
  const out: ClockChange[] = [];
  const HOUR = 3_600_000;
  let t = Date.UTC(year, 0, 1);
  const end = Date.UTC(year + 1, 0, 1);
  let prev = offsetMinutes(tz, new Date(t));
  // Step a day at a time; when the offset differs, narrow down to the minute.
  for (; t < end; t += 24 * HOUR) {
    const next = offsetMinutes(tz, new Date(Math.min(t + 24 * HOUR, end)));
    if (next !== prev) {
      let lo = t, hi = Math.min(t + 24 * HOUR, end);
      while (hi - lo > 60_000) {
        const mid = Math.floor((lo + hi) / 2 / 60_000) * 60_000;
        if (offsetMinutes(tz, new Date(mid)) === prev) lo = mid;
        else hi = mid;
      }
      out.push({ at: new Date(hi), from: prev, to: next, direction: next > prev ? 'forward' : 'back' });
      prev = next;
    }
  }
  return out;
}

/** Local wall-clock time just before a change, e.g. "02:00" for Europe's spring change: what people are told. */
export function localTimeBefore(c: ClockChange): { hours: number; minutes: number } {
  const local = c.at.getTime() + c.from * 60_000;
  const d = new Date(local);
  return { hours: d.getUTCHours(), minutes: d.getUTCMinutes() };
}
