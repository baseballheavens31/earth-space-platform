import * as A from 'astronomy-engine';

const AU_KM = 149_597_870.7;
const LIGHT_KM_S = 299_792.458;
const DAY_MS = 86_400_000;

// ---------- Planet facts (NASA Planetary Fact Sheet, nssdc.gsfc.nasa.gov) ----------

export interface WorldFacts {
  id: string;
  name: string;
  /** Surface gravity, or cloud-top gravity for the giant planets, m/s². */
  gravity: number;
  /** Orbital period around the Sun, Earth days; null for the Moon. */
  yearDays: number | null;
  /** Length of a solar day, hours. */
  dayHours: number;
  color: string;
}

export const WORLDS: WorldFacts[] = [
  { id: 'mercury', name: 'Mercury', gravity: 3.7, yearDays: 88.0, dayHours: 4222.6, color: '#a9a39b' },
  { id: 'venus', name: 'Venus', gravity: 8.9, yearDays: 224.7, dayHours: 2802.0, color: '#e3c27a' },
  { id: 'earth', name: 'Earth', gravity: 9.8, yearDays: 365.2, dayHours: 24.0, color: '#3b82c4' },
  { id: 'moon', name: 'The Moon', gravity: 1.6, yearDays: null, dayHours: 708.7, color: '#c8c8c8' },
  { id: 'mars', name: 'Mars', gravity: 3.7, yearDays: 687.0, dayHours: 24.7, color: '#c8553d' },
  { id: 'jupiter', name: 'Jupiter', gravity: 23.1, yearDays: 4331, dayHours: 9.9, color: '#c9a27e' },
  { id: 'saturn', name: 'Saturn', gravity: 9.0, yearDays: 10747, dayHours: 10.7, color: '#d8c38f' },
  { id: 'uranus', name: 'Uranus', gravity: 8.7, yearDays: 30589, dayHours: 17.2, color: '#8fd3dc' },
  { id: 'neptune', name: 'Neptune', gravity: 11.0, yearDays: 59800, dayHours: 16.1, color: '#4f6fd8' },
  { id: 'pluto', name: 'Pluto (dwarf planet)', gravity: 0.7, yearDays: 90560, dayHours: 153.3, color: '#b9a48c' },
];

/** What a bathroom scale would read there, for a reading of `weight` on Earth (same units). */
export const weightOn = (weight: number, w: WorldFacts) => (weight * w.gravity) / 9.8;

/** Age in that world's years, and the date of the next birthday there. */
export function ageOn(birth: Date, now: Date, w: WorldFacts): { years: number; next: Date } | null {
  if (!w.yearDays) return null;
  const days = (now.getTime() - birth.getTime()) / DAY_MS;
  if (days < 0) return null;
  const years = days / w.yearDays;
  const next = new Date(birth.getTime() + Math.ceil(years + 1e-9) * w.yearDays * DAY_MS);
  return { years, next };
}

// ---------- Positions now ----------

const BODY: Record<string, A.Body> = {
  mercury: A.Body.Mercury,
  venus: A.Body.Venus,
  earth: A.Body.Earth,
  mars: A.Body.Mars,
  jupiter: A.Body.Jupiter,
  saturn: A.Body.Saturn,
  uranus: A.Body.Uranus,
  neptune: A.Body.Neptune,
  pluto: A.Body.Pluto,
};

/** Heliocentric ecliptic longitude (degrees) and distance from the Sun (AU) on a date. */
export function helio(id: string, t: Date): { lonDeg: number; au: number } | null {
  const b = BODY[id];
  if (b === undefined) return null;
  const v = A.HelioVector(b, t);
  const e = A.Ecliptic(v);
  return { lonDeg: e.elon, au: v.Length() };
}

/** Distance from Earth's centre, km, now. */
export function distanceFromEarthKm(id: 'sun' | 'moon' | string, t: Date): number | null {
  if (id === 'moon') return A.GeoVector(A.Body.Moon, t, true).Length() * AU_KM;
  if (id === 'sun') return A.GeoVector(A.Body.Sun, t, true).Length() * AU_KM;
  const b = BODY[id];
  if (b === undefined || id === 'earth') return null;
  return A.GeoVector(b, t, true).Length() * AU_KM;
}

export const lightSeconds = (km: number) => km / LIGHT_KM_S;

/** "1.3 seconds", "8 minutes 20 seconds", "4 hours 12 minutes", "4.2 years". */
export function formatLightTime(sec: number): string {
  if (sec < 60) return `${sec < 10 ? sec.toFixed(1) : Math.round(sec)} seconds`;
  if (sec < 3600) {
    const m = Math.floor(sec / 60),
      s = Math.round(sec % 60);
    return s === 0 || m >= 10 ? `${Math.round(sec / 60)} minutes` : `${m} minute${m === 1 ? '' : 's'} ${s} seconds`;
  }
  if (sec < 86_400 * 2) {
    const h = Math.floor(sec / 3600),
      m = Math.round((sec % 3600) / 60);
    return `${h} hour${h === 1 ? '' : 's'}${m ? ` ${m} minutes` : ''}`;
  }
  const yr = sec / (365.25 * 86_400);
  if (yr < 1) return `${Math.round(sec / 86_400)} days`;
  return `${yr < 10 ? yr.toFixed(1) : Math.round(yr).toLocaleString('en-US')} years`;
}

// ---------- Solar cycle (NOAA SWPC) ----------

export interface CycleMonth {
  month: string; // YYYY-MM
  ssn: number | null;
  smoothed: number | null;
  /** 10.7 cm solar radio flux, monthly mean (solar flux units), when given. */
  flux?: number | null;
}
export interface CyclePrediction {
  month: string;
  predicted: number;
  low: number;
  high: number;
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);

export function parseObservedCycle(body: unknown): CycleMonth[] {
  if (!Array.isArray(body)) return [];
  return (body as Record<string, unknown>[])
    .filter((r) => typeof r['time-tag'] === 'string' && /^\d{4}-\d{2}$/.test(r['time-tag'] as string))
    .map((r) => ({ month: r['time-tag'] as string, ssn: num(r.ssn), smoothed: num(r.smoothed_ssn), flux: num(r['f10.7']) }));
}

export function parsePredictedCycle(body: unknown): CyclePrediction[] {
  if (!Array.isArray(body)) return [];
  const out: CyclePrediction[] = [];
  for (const r of body as Record<string, unknown>[]) {
    const p = num(r.predicted_ssn),
      lo = num(r.low_ssn),
      hi = num(r.high_ssn);
    if (typeof r['time-tag'] === 'string' && p !== null) out.push({ month: r['time-tag'], predicted: p, low: lo ?? p, high: hi ?? p });
  }
  return out;
}

/** Solar Cycle 25 began at the smoothed minimum of December 2019 (NASA and NOAA, September 2020). */
export const CYCLE25_START = '2019-12';

export function cycleSummary(obs: CycleMonth[]): {
  latest: CycleMonth | null;
  latestSmoothed: CycleMonth | null;
  peak: CycleMonth | null;
  monthsIn: number;
} {
  const since = obs.filter((m) => m.month >= CYCLE25_START);
  const latest = [...since].reverse().find((m) => m.ssn !== null) ?? null;
  const latestSmoothed = [...since].reverse().find((m) => m.smoothed !== null) ?? null;
  const peak = since
    .filter((m) => m.smoothed !== null)
    .reduce<CycleMonth | null>((a, m) => (!a || m.smoothed! > a.smoothed! ? m : a), null);
  const [y0, m0] = CYCLE25_START.split('-').map(Number) as [number, number];
  const now = latest ? latest.month.split('-').map(Number) : [y0, m0];
  return { latest, latestSmoothed, peak, monthsIn: (now[0]! - y0) * 12 + (now[1]! - m0) };
}

// ---------- Cosmic timeline ----------

export interface CosmicEvent {
  yearsAgo: number;
  label: string;
}

/** Ages from NASA and the scientific consensus; rounded. */
export const AGE_OF_UNIVERSE = 13.8e9;
export const COSMIC_EVENTS: CosmicEvent[] = [
  { yearsAgo: 13.8e9, label: 'The Big Bang' },
  { yearsAgo: 13.8e9 - 380_000, label: 'The universe becomes transparent; the light we see as the cosmic microwave background sets out' },
  { yearsAgo: 13.5e9, label: 'The first stars and galaxies shine' },
  { yearsAgo: 13.2e9, label: 'The oldest stars in our Milky Way form' },
  { yearsAgo: 4.6e9, label: 'The Sun and planets form from a collapsing cloud' },
  { yearsAgo: 4.5e9, label: 'A Mars-sized body hits the young Earth; the Moon forms from the debris' },
  { yearsAgo: 3.5e9, label: 'The oldest widely accepted fossils of life on Earth' },
  { yearsAgo: 3.4e9, label: 'Microbes start to harvest sunlight (early photosynthesis)' },
  { yearsAgo: 2.4e9, label: 'The Great Oxidation Event: oxygen builds up in the air' },
  { yearsAgo: 2e9, label: 'Complex cells with a nucleus (eukaryotes) appear' },
  { yearsAgo: 539e6, label: 'The Cambrian explosion of animal life begins' },
  { yearsAgo: 470e6, label: 'The first plants grow on land' },
  { yearsAgo: 400e6, label: 'The first insects' },
  { yearsAgo: 375e6, label: 'The first animals with four limbs walk on land' },
  { yearsAgo: 252e6, label: 'The Great Dying: the end-Permian extinction wipes out most species' },
  { yearsAgo: 230e6, label: 'The first dinosaurs' },
  { yearsAgo: 200e6, label: 'The first mammals' },
  { yearsAgo: 150e6, label: 'The first birds, such as Archaeopteryx' },
  { yearsAgo: 130e6, label: 'The first flowering plants' },
  { yearsAgo: 66e6, label: 'An asteroid impact ends the age of dinosaurs' },
  { yearsAgo: 7e6, label: 'The lines leading to humans and to chimpanzees split' },
  { yearsAgo: 3.3e6, label: 'The oldest known stone tools' },
  { yearsAgo: 2.8e6, label: 'The first members of our genus, Homo' },
  { yearsAgo: 300_000, label: 'The oldest known fossils of modern humans' },
  { yearsAgo: 12_000, label: 'Farming begins' },
  { yearsAgo: 5_200, label: 'The first writing' },
  { yearsAgo: new Date().getUTCFullYear() + 2560 - 1, label: 'The Great Pyramid of Giza is built (about 2560 BCE)' },
  { yearsAgo: new Date().getUTCFullYear() - 1609, label: 'Galileo turns a telescope to the sky (1609)' },
  { yearsAgo: new Date().getUTCFullYear() - 1969, label: 'People walk on the Moon (1969)' },
];

/** Where an event falls if the universe’s whole history were squeezed into one calendar year. */
export function cosmicCalendar(yearsAgo: number, ageYears = AGE_OF_UNIVERSE, year = 2026): Date {
  const frac = 1 - yearsAgo / ageYears;
  const start = Date.UTC(year, 0, 1);
  const end = Date.UTC(year + 1, 0, 1);
  return new Date(start + frac * (end - start));
}
