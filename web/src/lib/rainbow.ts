/**
 * Rainbow chance: hours when the sun is low enough (under 42°) and shining where you are while showers
 * are around. The forecast cannot say the showers will be on the side away from the sun, so this
 * marks hours when a rainbow is possible, not promised.
 */
import * as A from 'astronomy-engine';

export interface RainbowHourly {
  time: string[];
  showers: (number | null)[];
  precipitation: (number | null)[];
  precipitation_probability: (number | null)[];
  direct_radiation: (number | null)[];
}

export interface RainbowHour {
  /** Local "YYYY-MM-DDTHH:MM" as the forecast gives it. */
  time: string;
  sunAlt: number;
  sunAz: number;
  strong: boolean;
}

export function sunAt(lat: number, lon: number, at: Date): { alt: number; az: number } {
  const obs = new A.Observer(lat, lon, 0);
  const e = A.Equator(A.Body.Sun, at, obs, true, true);
  const h = A.Horizon(at, obs, e.ra, e.dec, 'normal');
  return { alt: h.altitude, az: h.azimuth };
}

/** utcOffsetSeconds turns the forecast's local times into instants. Radiation is the mean of the hour before, so the sun is taken mid-hour. */
export function rainbowHours(lat: number, lon: number, h: RainbowHourly, utcOffsetSeconds: number): RainbowHour[] {
  const out: RainbowHour[] = [];
  h.time.forEach((t, i) => {
    const at = new Date(Date.parse(`${t}:00Z`) - utcOffsetSeconds * 1000 - 30 * 60_000);
    const { alt, az } = sunAt(lat, lon, at);
    if (alt <= 2 || alt >= 42) return;
    const sun = (h.direct_radiation[i] ?? 0) >= 120;
    const here = h.precipitation[i] ?? 0;
    const showers = h.showers[i] ?? 0;
    const prob = h.precipitation_probability[i] ?? 0;
    if (!sun || here >= 1) return;
    if (showers >= 0.1 || prob >= 30) out.push({ time: t, sunAlt: alt, sunAz: az, strong: showers >= 0.2 && prob >= 40 });
  });
  return out;
}

/** Where the top of a primary rainbow stands: opposite the sun, 42° minus the sun's height. */
export const bowAt = (sunAlt: number, sunAz: number) => ({ az: (sunAz + 180) % 360, topAlt: 42 - sunAlt });

/**
 * When the Sun is low enough for a rainbow (between 2° and 42° up) during the local day starting at `dayStart`:
 * 'all' when it never climbs past 42° while up, 'none' when it never gets 2° up, otherwise the morning window
 * ends and the afternoon window starts at the given instants.
 */
export type RainbowSun = { kind: 'all' } | { kind: 'none' } | { kind: 'split'; morningEnd: Date; afternoonStart: Date };

export function rainbowSun(lat: number, lon: number, dayStart: Date): RainbowSun {
  const obs = new A.Observer(lat, lon, 0);
  const limit = (dir: 1 | -1, alt: number) => {
    const r = A.SearchAltitude(A.Body.Sun, obs, dir, dayStart, 1, alt);
    return r && r.date.getTime() - dayStart.getTime() <= 86_400_000 ? r.date : null;
  };
  const up = limit(1, 2) ?? limit(-1, 2);
  if (!up) {
    // Never crosses 2°: polar night, or polar day with the Sun always above 2°.
    const noon = sunAt(lat, lon, new Date(dayStart.getTime() + 12 * 3_600_000)).alt;
    return noon > 2 && noon < 42 ? { kind: 'all' } : { kind: 'none' };
  }
  const rise42 = limit(1, 42);
  const set42 = limit(-1, 42);
  if (!rise42 || !set42 || set42 < rise42) return { kind: 'all' };
  return { kind: 'split', morningEnd: rise42, afternoonStart: set42 };
}

/** Height of the secondary bow's top: 51° from the antisolar point. */
export const secondTopAlt = (sunAlt: number) => 51 - sunAlt;
