/** The bright lights in the sky at a place and time: Moon, naked-eye planets and the 21 brightest stars. */
import * as A from 'astronomy-engine';

export type LightId =
  | 'Moon'
  | 'Venus'
  | 'Jupiter'
  | 'Mars'
  | 'Saturn'
  | 'Mercury'
  | 'Sirius'
  | 'Canopus'
  | 'AlphaCentauri'
  | 'Arcturus'
  | 'Vega'
  | 'Capella'
  | 'Rigel'
  | 'Procyon'
  | 'Achernar'
  | 'Betelgeuse'
  | 'Hadar'
  | 'Altair'
  | 'Acrux'
  | 'Aldebaran'
  | 'Antares'
  | 'Spica'
  | 'Pollux'
  | 'Fomalhaut'
  | 'Deneb'
  | 'Mimosa'
  | 'Regulus';
export type LightKind = 'moon' | 'planet' | 'star';

/** J2000 right ascension (hours), declination (degrees), visual magnitude. */
const STARS: [LightId, number, number, number][] = [
  ['Sirius', 6.7525, -16.7161, -1.46],
  ['Canopus', 6.3992, -52.6957, -0.74],
  ['AlphaCentauri', 14.66, -60.834, -0.27],
  ['Arcturus', 14.261, 19.1824, -0.05],
  ['Vega', 18.6156, 38.7837, 0.03],
  ['Capella', 5.2782, 45.998, 0.08],
  ['Rigel', 5.2423, -8.2016, 0.13],
  ['Procyon', 7.655, 5.225, 0.34],
  ['Achernar', 1.6286, -57.2368, 0.46],
  ['Betelgeuse', 5.9195, 7.4071, 0.5],
  ['Hadar', 14.0637, -60.373, 0.61],
  ['Altair', 19.8464, 8.8683, 0.76],
  ['Acrux', 12.4433, -63.0991, 0.76],
  ['Aldebaran', 4.5987, 16.5093, 0.86],
  ['Antares', 16.4901, -26.432, 0.96],
  ['Spica', 13.4199, -11.1613, 0.97],
  ['Pollux', 7.7553, 28.0262, 1.14],
  ['Fomalhaut', 22.9608, -29.6222, 1.16],
  ['Deneb', 20.6905, 45.2803, 1.25],
  ['Mimosa', 12.7954, -59.6888, 1.25],
  ['Regulus', 10.1395, 11.9672, 1.4],
];
const PLANETS = ['Venus', 'Jupiter', 'Mars', 'Saturn', 'Mercury'] as const;

export interface BrightLight {
  id: LightId;
  kind: LightKind;
  altitudeDeg: number;
  azimuthDeg: number;
  magnitude: number;
}

export interface SkyNow {
  sunAltitudeDeg: number;
  /** Everything at least 2 degrees above the horizon, brightest first. */
  lights: BrightLight[];
}

/** Stars move with precession by under half a degree since 2000, far less than this page needs. */
export function brightLights(lat: number, lon: number, at: Date): SkyNow {
  const obs = new A.Observer(lat, lon, 0);
  const hor = (ra: number, dec: number) => A.Horizon(at, obs, ra, dec, 'normal');
  const body = (b: A.Body) => {
    const e = A.Equator(b, at, obs, true, true);
    return hor(e.ra, e.dec);
  };
  const out: BrightLight[] = [];
  const moon = body(A.Body.Moon);
  out.push({
    id: 'Moon',
    kind: 'moon',
    altitudeDeg: moon.altitude,
    azimuthDeg: moon.azimuth,
    magnitude: A.Illumination(A.Body.Moon, at).mag,
  });
  for (const p of PLANETS) {
    const h = body(A.Body[p]);
    out.push({ id: p, kind: 'planet', altitudeDeg: h.altitude, azimuthDeg: h.azimuth, magnitude: A.Illumination(A.Body[p], at).mag });
  }
  for (const [id, ra, dec, mag] of STARS) {
    const h = hor(ra, dec);
    out.push({ id, kind: 'star', altitudeDeg: h.altitude, azimuthDeg: h.azimuth, magnitude: mag });
  }
  return {
    sunAltitudeDeg: body(A.Body.Sun).altitude,
    lights: out.filter((l) => l.altitudeDeg >= 2).sort((a, b) => a.magnitude - b.magnitude),
  };
}

export type Direction = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
export const DIRECTIONS: Direction[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
/** Within 35 degrees of the chosen compass point: people point roughly. */
export function inDirection(azimuthDeg: number, d: Direction): boolean {
  const centre = DIRECTIONS.indexOf(d) * 45;
  const diff = Math.abs(((azimuthDeg - centre + 540) % 360) - 180);
  return diff <= 35;
}
export type SkyLight = 'day' | 'twilight' | 'dark';
export const skyLight = (sunAlt: number): SkyLight => (sunAlt > -0.8 ? 'day' : sunAlt > -12 ? 'twilight' : 'dark');

export type StarColour = 'blueWhite' | 'white' | 'yellow' | 'orange' | 'red';
/** IAU constellation and the colour people see. */
export const STAR_INFO: Partial<Record<LightId, [abbr: string, colour: StarColour]>> = {
  Sirius: ['CMa', 'white'],
  Canopus: ['Car', 'white'],
  AlphaCentauri: ['Cen', 'yellow'],
  Arcturus: ['Boo', 'orange'],
  Vega: ['Lyr', 'blueWhite'],
  Capella: ['Aur', 'yellow'],
  Rigel: ['Ori', 'blueWhite'],
  Procyon: ['CMi', 'white'],
  Achernar: ['Eri', 'blueWhite'],
  Betelgeuse: ['Ori', 'red'],
  Hadar: ['Cen', 'blueWhite'],
  Altair: ['Aql', 'white'],
  Acrux: ['Cru', 'blueWhite'],
  Aldebaran: ['Tau', 'orange'],
  Antares: ['Sco', 'red'],
  Spica: ['Vir', 'blueWhite'],
  Pollux: ['Gem', 'orange'],
  Fomalhaut: ['PsA', 'white'],
  Deneb: ['Cyg', 'white'],
  Mimosa: ['Cru', 'blueWhite'],
  Regulus: ['Leo', 'blueWhite'],
};
