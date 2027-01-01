/**
 * How long it takes to get to Mars (/how-long-to-get-to-mars): the minimum-energy (Hohmann) transfer,
 * worked out two ways, the next launch windows from the real positions of Earth and Mars
 * (astronomy-engine), the time at everyday speeds over today's distance, and past missions' flight times.
 */
import * as A from 'astronomy-engine';
import { distanceFromEarthKm } from './batch4';

export const AU_KM = 149_597_870.7;
/** The Sun's gravitational parameter GM, km³/s² (IAU 2015 nominal value). */
export const MU_SUN = 1.32712440018e11;
/** Mars's mean distance from the Sun (semi-major axis), AU, and its orbital period, days (NASA Mars Fact Sheet). */
export const MARS_A_AU = 1.523679;
export const MARS_YEAR_DAYS = 686.98;
export const EARTH_YEAR_DAYS = 365.256;
const DAY_MS = 86_400_000;

/** Days to fly half an ellipse that touches the Sun-distances r1 and r2 (both km): π·√(a³/GM). */
export function hohmannDaysKm(r1Km: number, r2Km: number): number {
  const a = (r1Km + r2Km) / 2;
  return (Math.PI * Math.sqrt((a * a * a) / MU_SUN)) / 86_400;
}

/** The textbook figures with both orbits taken as circles. */
export function circularHohmann() {
  const days = hohmannDaysKm(AU_KM, MARS_A_AU * AU_KM);
  const marsMoves = (360 * days) / MARS_YEAR_DAYS;
  const earthMoves = (360 * days) / EARTH_YEAR_DAYS;
  // At launch Mars must be ahead of Earth by this angle, so it reaches the far end of the ellipse when the ship does.
  const leadDeg = 180 - marsMoves;
  // On arrival Earth is ahead of Mars by (earthMoves - 180); to come home, Earth must be behind Mars by (earthMoves - 180).
  const gap = earthMoves - 180;
  const relPerDay = 360 / EARTH_YEAR_DAYS - 360 / MARS_YEAR_DAYS;
  const waitDays = (360 - 2 * gap) / relPerDay;
  const synodicDays = 360 / relPerDay;
  return { days, leadDeg, waitDays, roundTripDays: 2 * days + waitDays, synodicDays };
}

const wrap180 = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

export interface Window {
  /** Launch date of the ideal minimum-energy path. */
  depart: Date;
  arrive: Date;
  days: number;
  /** Earth–Mars distance at launch, km. */
  departKm: number;
}

/** Travel days for a launch at `t`, from Earth's real distance from the Sun then and Mars's at arrival. */
function transferAt(t: number): { days: number; arrive: number } {
  const r1 = A.HelioDistance(A.Body.Earth, new Date(t)) * AU_KM;
  let days = hohmannDaysKm(r1, MARS_A_AU * AU_KM);
  for (let i = 0; i < 4; i++) {
    const r2 = A.HelioDistance(A.Body.Mars, new Date(t + days * DAY_MS)) * AU_KM;
    days = hohmannDaysKm(r1, r2);
  }
  return { days, arrive: t + days * DAY_MS };
}

/** How far (degrees) Mars misses the far end of the ellipse when the ship gets there; 0 in a perfect window. */
function miss(t: number): number {
  const { arrive } = transferAt(t);
  return wrap180(A.EclipticLongitude(A.Body.Mars, new Date(arrive)) - (A.EclipticLongitude(A.Body.Earth, new Date(t)) + 180));
}

/**
 * The next `count` launch windows after `from`: the dates when a half-ellipse from Earth's place that day
 * meets Mars where Mars will be. The tilt between the two orbits is ignored, so a real mission's best
 * date can differ by a few weeks and its flight time by a month or two.
 */
export function nextWindows(from: Date, count = 3): Window[] {
  const out: Window[] = [];
  let t = from.getTime();
  let prev = miss(t);
  const end = t + (count + 1) * 800 * DAY_MS;
  for (t += 2 * DAY_MS; t < end && out.length < count; t += 2 * DAY_MS) {
    const cur = miss(t);
    // The miss falls by about half a degree a day; a jump from -180 to +180 is not a window.
    if (prev > 0 && cur <= 0 && prev - cur < 20) {
      let lo = t - 2 * DAY_MS,
        hi = t;
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi) / 2;
        if (miss(mid) > 0) lo = mid;
        else hi = mid;
      }
      const { days, arrive } = transferAt(hi);
      out.push({ depart: new Date(hi), arrive: new Date(arrive), days, departKm: distanceFromEarthKm('mars', new Date(hi))! });
    }
    prev = cur;
  }
  return out;
}

/** Earth–Mars distance now, km (light-time corrected, as on the planets pages). */
export const marsDistanceKm = (t: Date) => distanceFromEarthKm('mars', t)!;

/** Everyday and record speeds, km/h, to put today's distance in human terms. */
export const SPEEDS: { id: string; label: string; kmh: number; note: string }[] = [
  { id: 'walk', label: 'Walking', kmh: 5, note: 'without stopping' },
  { id: 'car', label: 'Car on a highway', kmh: 100, note: '' },
  { id: 'jet', label: 'Airliner', kmh: 900, note: 'cruising speed' },
  { id: 'iss', label: 'Space station speed', kmh: 27_600, note: 'about 7.66 km/s in orbit' },
  { id: 'nh', label: 'New Horizons at launch', kmh: 58_500, note: 'fastest launch from Earth, 16.26 km/s' },
  { id: 'light', label: 'Light and radio', kmh: 299_792.458 * 3600, note: '' },
];

/** Hours to cover `km` at a steady `kmh`, in a straight line, with Mars standing still. */
export const hoursAt = (km: number, kmh: number) => km / kmh;

/** "3 min 12 s", "5 h 30 min", "27 days", "4.2 years", "5,400 years". */
export function formatHours(h: number): string {
  if (h < 1) {
    const s = Math.round(h * 3600);
    return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`;
  }
  if (h < 48) return `${Math.floor(h)} h ${Math.round((h % 1) * 60)} min`;
  const d = h / 24;
  if (d < 730) return `${Math.round(d).toLocaleString('en-US')} days`;
  const y = d / 365.25;
  return y < 100 ? `${y.toFixed(1)} years` : `${(Math.round(y / 100) * 100).toLocaleString('en-US')} years`;
}

export type MissionKind = 'flyby' | 'orbit' | 'landing';
export interface Mission {
  name: string;
  agency: string;
  /** Launch and arrival dates, UTC (arrival: the flyby, going into orbit, or landing). */
  launch: string;
  arrive: string;
  kind: MissionKind;
}

/** Launch and arrival dates of spacecraft that reached Mars, from each agency's mission pages (dates UTC). */
export const MISSIONS: Mission[] = [
  { name: 'Mariner 4', agency: 'NASA', launch: '1964-11-28', arrive: '1965-07-15', kind: 'flyby' },
  { name: 'Mariner 6', agency: 'NASA', launch: '1969-02-25', arrive: '1969-07-31', kind: 'flyby' },
  { name: 'Mariner 7', agency: 'NASA', launch: '1969-03-27', arrive: '1969-08-05', kind: 'flyby' },
  { name: 'Mariner 9', agency: 'NASA', launch: '1971-05-30', arrive: '1971-11-14', kind: 'orbit' },
  { name: 'Viking 1', agency: 'NASA', launch: '1975-08-20', arrive: '1976-06-19', kind: 'orbit' },
  { name: 'Mars Global Surveyor', agency: 'NASA', launch: '1996-11-07', arrive: '1997-09-12', kind: 'orbit' },
  { name: 'Mars Pathfinder', agency: 'NASA', launch: '1996-12-04', arrive: '1997-07-04', kind: 'landing' },
  { name: 'Spirit rover', agency: 'NASA', launch: '2003-06-10', arrive: '2004-01-04', kind: 'landing' },
  { name: 'Opportunity rover', agency: 'NASA', launch: '2003-07-07', arrive: '2004-01-25', kind: 'landing' },
  { name: 'Mars Reconnaissance Orbiter', agency: 'NASA', launch: '2005-08-12', arrive: '2006-03-10', kind: 'orbit' },
  { name: 'Phoenix', agency: 'NASA', launch: '2007-08-04', arrive: '2008-05-25', kind: 'landing' },
  { name: 'Curiosity rover', agency: 'NASA', launch: '2011-11-26', arrive: '2012-08-06', kind: 'landing' },
  { name: 'Mangalyaan (Mars Orbiter Mission)', agency: 'ISRO', launch: '2013-11-05', arrive: '2014-09-24', kind: 'orbit' },
  { name: 'MAVEN', agency: 'NASA', launch: '2013-11-18', arrive: '2014-09-22', kind: 'orbit' },
  { name: 'InSight', agency: 'NASA', launch: '2018-05-05', arrive: '2018-11-26', kind: 'landing' },
  { name: 'Hope', agency: 'UAE Space Agency', launch: '2020-07-19', arrive: '2021-02-09', kind: 'orbit' },
  { name: 'Tianwen-1', agency: 'CNSA', launch: '2020-07-23', arrive: '2021-02-10', kind: 'orbit' },
  { name: 'Perseverance rover', agency: 'NASA', launch: '2020-07-30', arrive: '2021-02-18', kind: 'landing' },
];

export const missionDays = (m: Mission) => Math.round((Date.parse(`${m.arrive}T00:00:00Z`) - Date.parse(`${m.launch}T00:00:00Z`)) / DAY_MS);

export function missionStats() {
  const days = MISSIONS.map(missionDays);
  const sorted = [...days].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return {
    fastest: MISSIONS[days.indexOf(sorted[0]!)]!,
    slowest: MISSIONS[days.indexOf(sorted[sorted.length - 1]!)]!,
    minDays: sorted[0]!,
    maxDays: sorted[sorted.length - 1]!,
    medianDays: sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2,
  };
}
