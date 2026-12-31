/**
 * Date and time picking for the star chart: turning a calendar date and clock time in a place's time zone into
 * an instant and back, and when the planets that are below the horizon rise next.
 */
import * as A from 'astronomy-engine';
import { tzOffsetMin } from './localDate';

/**
 * "2027-01-15" and "21:30" as wall-clock time in `tz` (an IANA zone; null means the viewer's own zone), as an
 * instant. Null for malformed input.
 */
export function instantFromLocal(date: string, time: string, tz: string | null): Date | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const c = /^(\d{2}):(\d{2})$/.exec(time);
  if (!d || !c) return null;
  const [y, mo, day, h, mi] = [+d[1]!, +d[2]!, +d[3]!, +c[1]!, +c[2]!];
  if (mo < 1 || mo > 12 || day < 1 || day > 31 || h > 23 || mi > 59) return null;
  if (!tz) return new Date(y, mo - 1, day, h, mi);
  const naive = Date.UTC(y, mo - 1, day, h, mi);
  let ms = naive - tzOffsetMin(new Date(naive), tz) * 60_000;
  // Second pass for days when the offset changes between the naive guess and the real instant.
  ms = naive - tzOffsetMin(new Date(ms), tz) * 60_000;
  return new Date(ms);
}

/** The calendar date ("YYYY-MM-DD") and clock time ("HH:MM", 24-hour) of an instant in `tz`. */
export function localInputs(at: Date, tz: string | null): { date: string; time: string } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      .formatToParts(at)
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

/** When a body next rises (top of the disc for the Sun and Moon, with normal refraction), searching up to `days` ahead. */
export function nextRise(body: A.Body, lat: number, lon: number, from: Date, days = 2): Date | null {
  const r = A.SearchRiseSet(body, new A.Observer(lat, lon, 0), +1, from, days);
  return r ? r.date : null;
}
