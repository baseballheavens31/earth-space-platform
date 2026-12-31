import { subsolarSelenographic } from './batch11';

export interface LandingSite {
  name: string;
  year: number;
  who: string;
  lat: number;
  lon: number;
  crew: boolean;
  note: string;
}

/**
 * Soft landings on the Moon's near side, selenographic latitude and longitude rounded to 0.1° (east positive), from NASA,
 * CNSA, ISRO, JAXA and company mission reports and the coordinates collected on Wikipedia's list of objects on the Moon.
 * Landers that tipped over are included and say so.
 */
export const SITES: LandingSite[] = [
  { name: 'Luna 9', year: 1966, who: 'Soviet Union', lat: 7.1, lon: -64.4, crew: false, note: 'First soft landing and first photos from the surface' },
  { name: 'Surveyor 1', year: 1966, who: 'USA', lat: -2.5, lon: -43.3, crew: false, note: 'First US soft landing' },
  { name: 'Luna 13', year: 1966, who: 'Soviet Union', lat: 18.9, lon: -62.1, crew: false, note: 'Tested the soil with a probe arm, Ocean of Storms' },
  { name: 'Surveyor 3', year: 1967, who: 'USA', lat: -3.0, lon: -23.4, crew: false, note: 'Dug the first trench; Apollo 12 astronauts later brought parts of it home' },
  { name: 'Surveyor 5', year: 1967, who: 'USA', lat: 1.5, lon: 23.2, crew: false, note: 'First chemical analysis of lunar soil, Sea of Tranquility' },
  { name: 'Surveyor 6', year: 1967, who: 'USA', lat: 0.5, lon: -1.4, crew: false, note: 'First lift-off from the Moon: hopped about 3 metres' },
  { name: 'Surveyor 7', year: 1968, who: 'USA', lat: -41.0, lon: -11.5, crew: false, note: 'Highlands just north of Tycho crater' },
  { name: 'Apollo 11', year: 1969, who: 'USA', lat: 0.7, lon: 23.5, crew: true, note: 'Neil Armstrong and Buzz Aldrin, Sea of Tranquility' },
  { name: 'Apollo 12', year: 1969, who: 'USA', lat: -3.0, lon: -23.4, crew: true, note: 'Landed beside the Surveyor 3 probe' },
  { name: 'Luna 16', year: 1970, who: 'Soviet Union', lat: -0.5, lon: 56.3, crew: false, note: 'First robotic sample return' },
  { name: 'Luna 17', year: 1970, who: 'Soviet Union', lat: 38.2, lon: -35.0, crew: false, note: 'Delivered Lunokhod 1, the first rover' },
  { name: 'Apollo 14', year: 1971, who: 'USA', lat: -3.6, lon: -17.5, crew: true, note: 'Fra Mauro highlands' },
  { name: 'Apollo 15', year: 1971, who: 'USA', lat: 26.1, lon: 3.6, crew: true, note: 'First lunar rover drive' },
  { name: 'Luna 20', year: 1972, who: 'Soviet Union', lat: 3.6, lon: 56.5, crew: false, note: 'Sample return from the highlands beside the Sea of Fertility' },
  { name: 'Apollo 16', year: 1972, who: 'USA', lat: -9.0, lon: 15.5, crew: true, note: 'Descartes highlands' },
  { name: 'Apollo 17', year: 1972, who: 'USA', lat: 20.2, lon: 30.8, crew: true, note: 'Last crewed landing, Taurus–Littrow valley' },
  { name: 'Luna 21', year: 1973, who: 'Soviet Union', lat: 25.9, lon: 30.5, crew: false, note: 'Delivered the Lunokhod 2 rover, Le Monnier crater' },
  { name: 'Luna 24', year: 1976, who: 'Soviet Union', lat: 12.8, lon: 62.2, crew: false, note: 'Last Soviet sample return, Sea of Crises' },
  { name: 'Chang’e 3', year: 2013, who: 'China', lat: 44.1, lon: -19.5, crew: false, note: 'Yutu rover' },
  { name: 'Chang’e 5', year: 2020, who: 'China', lat: 43.1, lon: -51.9, crew: false, note: 'Returned the youngest lunar samples' },
  { name: 'Chandrayaan-3', year: 2023, who: 'India', lat: -69.4, lon: 32.3, crew: false, note: 'First landing near the south pole' },
  { name: 'SLIM', year: 2024, who: 'Japan', lat: -13.3, lon: 25.2, crew: false, note: 'Pinpoint landing, ended up on its nose' },
  { name: 'Intuitive Machines IM-1', year: 2024, who: 'USA (private)', lat: -80.1, lon: 1.4, crew: false, note: 'First private landing; tipped over' },
  { name: 'Blue Ghost 1', year: 2025, who: 'USA (private)', lat: 18.6, lon: 61.8, crew: false, note: 'Firefly Aerospace, Sea of Crises' },
  { name: 'Intuitive Machines IM-2', year: 2025, who: 'USA (private)', lat: -84.8, lon: 29.2, crew: false, note: 'Closest landing yet to the south pole; landed on its side' },
];

/** Far-side landings, which never face Earth and are not drawn on the near-side map. */
export const FAR_SIDE: LandingSite[] = [
  { name: 'Chang’e 4', year: 2019, who: 'China', lat: -45.5, lon: 177.6, crew: false, note: 'First landing on the far side, Von Kármán crater' },
  { name: 'Chang’e 6', year: 2024, who: 'China', lat: -41.6, lon: -154.0, crew: false, note: 'First samples from the far side, Apollo basin' },
];

const wrap = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;

/** Whether the Sun is up at a lunar longitude (ignores the Sun's small latitude, under 1.6°). */
export function sunUpAt(lon: number, t: Date): boolean {
  return Math.abs(wrap(lon - subsolarSelenographic(t))) < 90;
}

/**
 * The next sunrise (or sunset) at a lunar longitude after `from`: the moment the morning line of sunlight crosses it.
 * Found by hourly steps over one lunar month, then refined to the minute.
 */
export function nextLunarEvent(lon: number, from: Date, kind: 'sunrise' | 'sunset' = 'sunrise'): Date {
  const target = kind === 'sunrise' ? -90 : 90; // longitude east of the subsolar point
  const g = (ms: number) => wrap(wrap(lon - subsolarSelenographic(new Date(ms))) - target);
  let a = from.getTime();
  let ga = g(a);
  for (let i = 0; i < 31 * 24; i++) {
    const b = a + 3_600_000;
    const gb = g(b);
    // The subsolar point moves west, so lon − subsolar rises through the target.
    if (ga < 0 && gb >= 0 && gb - ga < 90) {
      let lo = a,
        hi = b;
      while (hi - lo > 60_000) {
        const mid = (lo + hi) / 2;
        if (g(mid) < 0) lo = mid;
        else hi = mid;
      }
      return new Date(hi);
    }
    a = b;
    ga = gb;
  }
  return new Date(NaN);
}

/**
 * SVG path of the part of the Moon's near side in darkness, for an orthographic disc of radius r (north up, east to the
 * right, as the map draws it). Empty at full Moon.
 */
export function nightPath(t: Date, r: number): string {
  const ls = subsolarSelenographic(t);
  // Visible longitudes are −90..90; the dark ones form one band at the west or east edge.
  const rise = wrap(ls - 90); // sunrise line: dark to the west of it
  const set = wrap(ls + 90); // sunset line: dark to the east of it
  let a: number, b: number;
  if (ls >= 0) {
    // Waxing: the sunrise line is on the disc (or beyond its west edge); darkness from the west limb to it.
    a = -90;
    b = Math.max(-90, Math.min(90, rise));
  } else {
    a = Math.max(-90, Math.min(90, set));
    b = 90;
  }
  if (b - a < 0.05) return '';
  const D = Math.PI / 180;
  const pts: string[] = [];
  for (let lat = -90; lat <= 90; lat += 3) pts.push(`${(r * Math.cos(lat * D) * Math.sin(b * D)).toFixed(1)},${(-r * Math.sin(lat * D)).toFixed(1)}`);
  for (let lat = 90; lat >= -90; lat -= 3) pts.push(`${(r * Math.cos(lat * D) * Math.sin(a * D)).toFixed(1)},${(-r * Math.sin(lat * D)).toFixed(1)}`);
  return `M${pts.join('L')}Z`;
}
