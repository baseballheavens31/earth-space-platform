import * as A from 'astronomy-engine';
import { shadowLength, sunAt } from './batch5';

const D2R = Math.PI / 180;

export interface ShadowRow {
  time: Date;
  alt: number;
  az: number;
  /** Shadow length as a multiple of the object's height, or null with the Sun down. */
  ratio: number | null;
}

/** Sun height, direction and shadow ratio every `stepMin` minutes through the day starting at `dayStart`. */
export function shadowTable(lat: number, lon: number, dayStart: Date, stepMin = 60): ShadowRow[] {
  const out: ShadowRow[] = [];
  for (let m = 0; m < 1440; m += stepMin) {
    const time = new Date(dayStart.getTime() + m * 60_000);
    const s = sunAt(lat, lon, time);
    out.push({ time, alt: s.alt, az: s.az, ratio: shadowLength(1, s.alt) });
  }
  return out;
}

/** Solar noon (the Sun crossing the meridian) after `dayStart`, with the Sun's height then. */
export function solarNoon(lat: number, lon: number, dayStart: Date): { time: Date; alt: number } {
  const ev = A.SearchHourAngle(A.Body.Sun, new A.Observer(lat, lon, 0), 0, dayStart, +1);
  return { time: ev.time.date, alt: ev.hor.altitude };
}

/** Height of an object from the length of its shadow and the Sun's altitude: shadow × tan(altitude). */
export function heightFromShadow(shadow: number, sunAltDeg: number): number | null {
  if (sunAltDeg <= 0.5 || shadow <= 0) return null;
  return shadow * Math.tan(sunAltDeg * D2R);
}

/** Height of an object by comparing shadows: a stick or person of known height and their shadow, measured at the same moment. */
export const heightByRatio = (objectShadow: number, knownHeight: number, knownShadow: number) =>
  objectShadow > 0 && knownHeight > 0 && knownShadow > 0 ? (objectShadow * knownHeight) / knownShadow : null;
