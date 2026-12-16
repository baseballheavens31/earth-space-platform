/**
 * Major annual meteor showers. Shower facts come from the International Meteor Organization's
 * Working List of Visual Meteor Showers (IMO 2027 Meteor Shower Calendar, Table 5): solar longitude
 * of maximum (J2000), radiant, entry speed and ZHR. Peak dates, Moon interference and how well a
 * radiant rises at a given place are calculated here with astronomy-engine.
 */
import * as A from 'astronomy-engine';

export interface MeteorShower {
  code: string;
  name: string;
  /** Solar longitude of maximum, J2000, degrees. */
  solarLongitude: number;
  /** Radiant at maximum, J2000, degrees. */
  raDeg: number;
  decDeg: number;
  speedKms: number;
  /** Zenithal hourly rate at maximum (ideal sky, radiant overhead). */
  zhr: number;
  /** IMO's usual activity period, as month-day strings. */
  activity: [string, string];
  parent: string;
}

export const METEOR_SHOWERS: MeteorShower[] = [
  {
    code: 'QUA',
    name: 'Quadrantids',
    solarLongitude: 283.15,
    raDeg: 230,
    decDeg: 49,
    speedKms: 41,
    zhr: 80,
    activity: ['12-28', '01-12'],
    parent: 'asteroid 2003 EH1',
  },
  {
    code: 'LYR',
    name: 'Lyrids',
    solarLongitude: 32.32,
    raDeg: 271,
    decDeg: 34,
    speedKms: 49,
    zhr: 18,
    activity: ['04-14', '04-30'],
    parent: 'comet Thatcher',
  },
  {
    code: 'ETA',
    name: 'Eta Aquariids',
    solarLongitude: 45.5,
    raDeg: 338,
    decDeg: -1,
    speedKms: 66,
    zhr: 50,
    activity: ['04-19', '05-28'],
    parent: "Halley's Comet",
  },
  {
    code: 'SDA',
    name: 'Southern Delta Aquariids',
    solarLongitude: 128,
    raDeg: 340,
    decDeg: -16,
    speedKms: 41,
    zhr: 25,
    activity: ['07-12', '08-23'],
    parent: 'comet 96P/Machholz (probably)',
  },
  {
    code: 'PER',
    name: 'Perseids',
    solarLongitude: 140.0,
    raDeg: 48,
    decDeg: 58,
    speedKms: 59,
    zhr: 110,
    activity: ['07-17', '08-24'],
    parent: 'comet Swift-Tuttle',
  },
  {
    code: 'DRA',
    name: 'Draconids',
    solarLongitude: 195.4,
    raDeg: 263,
    decDeg: 56,
    speedKms: 20,
    zhr: 5,
    activity: ['10-06', '10-10'],
    parent: 'comet Giacobini-Zinner',
  },
  {
    code: 'ORI',
    name: 'Orionids',
    solarLongitude: 208,
    raDeg: 95,
    decDeg: 16,
    speedKms: 66,
    zhr: 20,
    activity: ['10-02', '11-07'],
    parent: "Halley's Comet",
  },
  {
    code: 'LEO',
    name: 'Leonids',
    solarLongitude: 235.27,
    raDeg: 152,
    decDeg: 22,
    speedKms: 71,
    zhr: 15,
    activity: ['11-06', '11-30'],
    parent: 'comet Tempel-Tuttle',
  },
  {
    code: 'GEM',
    name: 'Geminids',
    solarLongitude: 262.2,
    raDeg: 112,
    decDeg: 33,
    speedKms: 35,
    zhr: 150,
    activity: ['12-04', '12-20'],
    parent: 'asteroid 3200 Phaethon',
  },
  {
    code: 'URS',
    name: 'Ursids',
    solarLongitude: 270.7,
    raDeg: 217,
    decDeg: 76,
    speedKms: 33,
    zhr: 10,
    activity: ['12-17', '12-26'],
    parent: 'comet Tuttle',
  },
];

/**
 * Time the Sun reaches a J2000 solar longitude. astronomy-engine searches longitude of date, which
 * runs ahead of J2000 by precession (about 1.397° per century), so the target is shifted to match.
 */
export function solarLongitudeTime(lambdaJ2000: number, after: Date): Date {
  const years = (after.getTime() - Date.UTC(2000, 0, 1, 12)) / (365.25 * 86_400_000);
  const target = (lambdaJ2000 + (1.397 * years) / 100) % 360;
  const t = A.SearchSunLongitude(target, after, 370);
  if (!t) throw new Error(`No solar longitude ${lambdaJ2000} within a year of ${after.toISOString()}`);
  return t.date;
}

export interface ShowerPeak {
  shower: MeteorShower;
  peak: Date;
  /** Moon's illuminated fraction at peak (0 to 1). */
  moonFraction: number;
  moonInterference: 'little' | 'some' | 'strong';
}

/** The next peak of each shower after `from`, soonest first. */
export function upcomingShowerPeaks(from: Date): ShowerPeak[] {
  return METEOR_SHOWERS.map((shower) => {
    const peak = solarLongitudeTime(shower.solarLongitude, from);
    const moonFraction = A.Illumination(A.Body.Moon, peak).phase_fraction;
    return {
      shower,
      peak,
      moonFraction,
      moonInterference: moonFraction < 0.3 ? 'little' : moonFraction < 0.65 ? 'some' : 'strong',
    } as ShowerPeak;
  }).sort((a, b) => a.peak.getTime() - b.peak.getTime());
}

export interface ShowerViewing {
  /** Highest the radiant gets above the horizon at this latitude, degrees (negative: never rises). */
  maxRadiantAltitude: number;
  /** Best dark time on the peak night: radiant highest while the Sun is 12° or more below the horizon. */
  best: { time: Date; radiantAltitude: number; moonUp: boolean } | null;
  /** ZHR scaled by the sine of the radiant altitude at the best time: an upper bound for a very dark sky. */
  darkSkyRate: number;
}

const altitudeOf = (raDeg: number, decDeg: number, t: Date, obs: A.Observer) => A.Horizon(t, obs, raDeg / 15, decDeg, 'normal').altitude;
const bodyAlt = (body: A.Body, t: Date, obs: A.Observer) => {
  const eq = A.Equator(body, t, obs, true, true);
  return A.Horizon(t, obs, eq.ra, eq.dec, 'normal').altitude;
};

/**
 * How a shower's peak night looks from a place: the 24 hours centred on the peak are searched in
 * 10-minute steps for the moment the radiant is highest in a dark sky.
 */
export function showerViewing(peak: ShowerPeak, lat: number, lon: number): ShowerViewing {
  const obs = new A.Observer(lat, lon, 0);
  const s = peak.shower;
  const maxRadiantAltitude = 90 - Math.abs(lat - s.decDeg);
  let best: ShowerViewing['best'] = null;
  for (let m = -12 * 60; m <= 12 * 60; m += 10) {
    const t = new Date(peak.peak.getTime() + m * 60_000);
    if (bodyAlt(A.Body.Sun, t, obs) > -12) continue;
    const alt = altitudeOf(s.raDeg, s.decDeg, t, obs);
    if (alt > 0 && (!best || alt > best.radiantAltitude)) best = { time: t, radiantAltitude: alt, moonUp: false };
  }
  if (best) best.moonUp = bodyAlt(A.Body.Moon, best.time, obs) > 0;
  const darkSkyRate = best ? Math.round(s.zhr * Math.sin((best.radiantAltitude * Math.PI) / 180)) : 0;
  return { maxRadiantAltitude, best, darkSkyRate };
}
