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
