/**
 * Tools that read server-side copies (provider_cache) because their sources block browser reads:
 * CNEOS fireballs, NSIDC Greenland melt, NASA Exoplanet Archive, GraceDB, Launch Library 2 (past launches) and
 * CelesTrak SATCAT counts. Copies are made by the jobs in supabase/migrations/2026122{4,6}*.sql.
 */

// ---------- Fireballs ----------

export interface Fireball {
  date: string; // ISO UTC
  radiatedJ: number; // total radiated energy, joules
  impactKt: number; // estimated total impact energy, kilotons of TNT
  lat: number | null;
  lon: number | null;
  altKm: number | null;
  speedKms: number | null;
}

/** JPL Fireball API body: { fields: [...], data: [[...strings]] }. */
export function parseFireballs(body: unknown): Fireball[] {
  const b = body as { fields?: string[]; data?: (string | null)[][] };
  if (!Array.isArray(b?.fields) || !Array.isArray(b?.data)) return [];
  const ix = (k: string) => b.fields!.indexOf(k);
  const num = (v: string | null | undefined) => (v === null || v === undefined || v === '' ? null : Number(v));
  const out: Fireball[] = [];
  for (const r of b.data) {
    const date = r[ix('date')];
    const e = num(r[ix('energy')]), ie = num(r[ix('impact-e')]);
    if (!date || e === null || ie === null) continue;
    const lat = num(r[ix('lat')]), lon = num(r[ix('lon')]);
    out.push({
      date: `${date.replace(' ', 'T')}Z`,
      radiatedJ: e * 1e10,
      impactKt: ie,
      lat: lat === null ? null : r[ix('lat-dir')] === 'S' ? -lat : lat,
      lon: lon === null ? null : r[ix('lon-dir')] === 'W' ? -lon : lon,
      altKm: num(r[ix('alt')]),
      speedKms: num(r[ix('vel')]),
    });
  }
  return out.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function fireballsPerYear(list: Fireball[]): { year: number; count: number }[] {
  const m = new Map<number, number>();
  for (const f of list) m.set(Number(f.date.slice(0, 4)), (m.get(Number(f.date.slice(0, 4))) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([year, count]) => ({ year, count }));
}

/** "0.18 kilotons" / "440 kilotons" / "18 tons" of TNT. */
export function tnt(kt: number): string {
  if (kt < 1) return `${Math.round(kt * 1000).toLocaleString("en-US")} tons of TNT`;
  return `${kt < 10 ? kt.toFixed(1) : Math.round(kt).toLocaleString('en-US')} kilotons of TNT`;
}

// ---------- Greenland melt ----------

export interface MeltSeries {
  median: [number, number][];
  years: Record<string, [number, number][]>;
  iceSheetKm2: number;
}

export function parseMelt(body: unknown): MeltSeries | null {
  const b = body as Partial<MeltSeries>;
  if (!Array.isArray(b?.median) || !b.years || typeof b.years !== 'object') return null;
  return { median: b.median, years: b.years, iceSheetKm2: b.iceSheetKm2 ?? 1_710_000 };
}

/** Sum of daily melt area (km² × days) — a simple measure of how much melting a season had. */
export function meltTotal(series: [number, number][]): number {
  return series.reduce((a, [, v]) => a + v, 0);
}

export function peak(series: [number, number][]): { doy: number; km2: number } | null {
  let best: { doy: number; km2: number } | null = null;
  for (const [doy, km2] of series) if (!best || km2 > best.km2) best = { doy, km2 };
  return best;
}

export function doyToDate(year: number, doy: number): Date {
  return new Date(Date.UTC(year, 0, doy));
}

// ---------- Exoplanets ----------

export interface Planet {
  name: string;
  host: string;
  year: number | null;
  method: string;
  radiusEarth: number | null;
  massEarth: number | null;
  periodDays: number | null;
  distancePc: number | null;
  tempK: number | null;
}

/** Accepts the archive's array of objects, or the server's compact { fields, rows } form. */
export function parsePlanets(body: unknown): Planet[] {
  const compact = body as { fields?: string[]; rows?: unknown[][] };
  if (!Array.isArray(body) && Array.isArray(compact?.fields) && Array.isArray(compact?.rows)) {
    const f = compact.fields;
    body = compact.rows.map((r) => Object.fromEntries(f.map((k, i) => [k, r[i]])));
  }
  if (!Array.isArray(body)) return [];
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  return (body as Record<string, unknown>[])
    .filter((r) => typeof r.pl_name === 'string')
    .map((r) => ({
      name: String(r.pl_name),
      host: String(r.hostname ?? ''),
      year: n(r.disc_year),
      method: String(r.discoverymethod ?? 'Unknown'),
      radiusEarth: n(r.pl_rade),
      massEarth: n(r.pl_bmasse),
      periodDays: n(r.pl_orbper),
      distancePc: n(r.sy_dist),
      tempK: n(r.pl_eqt),
    }));
}

export const LY_PER_PC = 3.26156;

/** Rocky-sized (0.5 to 1.6 Earth radii) with an equilibrium temperature between about 180 and 310 K. */
export function earthLike(p: Planet): boolean {
  return p.radiusEarth !== null && p.radiusEarth >= 0.5 && p.radiusEarth <= 1.6 && p.tempK !== null && p.tempK >= 180 && p.tempK <= 310;
}

export function sizeClass(r: number | null): string {
  if (r === null) return 'size unknown';
  if (r < 1.25) return 'Earth-size';
  if (r < 2) return 'super-Earth';
  if (r < 6) return 'Neptune-like';
  return 'gas giant';
}

export function tally<T>(list: T[], key: (x: T) => string): [string, number][] {
  const m = new Map<string, number>();
  for (const x of list) m.set(key(x), (m.get(key(x)) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

// ---------- Gravitational waves ----------

export interface GwEvent {
  id: string;
  time: Date;
  farPerYear: number; // false alarms per year
  group: string;
  instruments: string;
  significant: boolean;
  retracted: boolean;
  url: string;
}

/** GPS minus UTC: 18 s from 1 Jan 2017 (no leap second since), 17 s from 1 Jul 2015, 16 s from 1 Jul 2012, 15 s from 1 Jan 2009. */
const GPS_LEAPS: [number, number][] = [[1_167_264_018, 18], [1_119_744_017, 17], [1_025_136_016, 16], [914_803_215, 15]];

/** GPS seconds to UTC. */
export function gpsToDate(gps: number): Date {
  const leap = GPS_LEAPS.find(([from]) => gps >= from)?.[1] ?? 14;
  return new Date((gps + 315_964_800 - leap) * 1000);
}

export function parseGw(body: unknown): GwEvent[] {
  const list = (body as { superevents?: Record<string, unknown>[] })?.superevents;
  if (!Array.isArray(list)) return [];
  const out: GwEvent[] = [];
  for (const s of list) {
    const id = String(s.superevent_id ?? '');
    if (!/^S\d{6}[a-z]+$/.test(id) || s.category !== 'Production') continue;
    const labels = Array.isArray(s.labels) ? (s.labels as string[]) : [];
    const pe = (s.preferred_event_data ?? {}) as Record<string, unknown>;
    const far = typeof s.far === 'number' ? s.far : Number(pe.far);
    out.push({
      id,
      time: gpsToDate(Number(s.t_0)),
      farPerYear: far * 31_557_600,
      group: String(pe.group ?? ''),
      instruments: String(pe.instruments ?? ''),
      significant: labels.includes('SIGNIF_LOCKED'),
      retracted: labels.includes('ADVNO'),
      url: `https://gracedb.ligo.org/superevents/${id}/view/`,
    });
  }
  return out.sort((a, b) => b.time.getTime() - a.time.getTime());
}

/** "about once every 3,000 years" from a false-alarm rate per year. */
export function falseAlarmWords(perYear: number): string {
  if (!(perYear > 0)) return 'unknown false-alarm rate';
  const every = 1 / perYear;
  if (every >= 1e6) return 'less than once in a million years by chance';
  if (every >= 1) return `about once every ${every >= 100 ? Math.round(every).toLocaleString('en-US') : every.toFixed(every < 10 ? 1 : 0)} years by chance`;
  const perMonth = perYear / 12;
  return perMonth >= 1 ? `about ${Math.round(perMonth)} times a month by chance` : `about ${Math.round(perYear)} times a year by chance`;
}

// ---------- Launch history ----------

export interface Launch {
  net: string;
  name: string;
  rocket: string;
  mission: string | null;
  type: string | null;
  orbit: string | null;
  provider: string;
  providerAbbrev: string | null;
  site: string;
  country: string;
  status: string;
  failreason: string | null;
  designator: string | null;
  yearCount: number | null;
}

export function parseLaunches(body: unknown): { count: number; launches: Launch[] } {
  const b = body as { count?: number; launches?: Record<string, unknown>[] };
  const s = (v: unknown) => (typeof v === 'string' && v ? v : null);
  const launches = (Array.isArray(b?.launches) ? b.launches : []).map((x) => ({
    net: String(x.net ?? ''),
    name: String(x.name ?? ''),
    rocket: s(x.rocket) ?? String(x.name ?? '').split(' | ')[0] ?? '',
    mission: s(x.mission),
    type: s(x.type),
    orbit: s(x.orbit),
    provider: s(x.provider) ?? 'Unknown',
    providerAbbrev: s(x.providerAbbrev),
    site: s(x.site) ?? '',
    country: s(x.country) ?? 'Unknown',
    status: s(x.status) ?? 'Unknown',
    failreason: s(x.failreason),
    designator: s(x.designator),
    yearCount: typeof x.yearCount === 'number' ? x.yearCount : null,
  }));
  return { count: typeof b?.count === 'number' ? b.count : launches.length, launches };
}

// ---------- Space junk ----------

export interface SatcatCounts {
  tracked: number;
  inOrbit: number;
  byType: Record<string, number>;
  activePayloads: number;
  byOrbit: { leo: number; meo: number; geo: number; heo: number };
  decayed: number;
  beyondEarth: number;
  topOwners: [string, number][];
}

export function parseSatcatCounts(body: unknown): SatcatCounts | null {
  const b = body as Partial<SatcatCounts>;
  if (typeof b?.inOrbit !== 'number' || !b.byType || !b.byOrbit) return null;
  return b as SatcatCounts;
}

/** CelesTrak owner codes for the biggest operators. */
export const OWNER_NAMES: Record<string, string> = {
  US: 'United States', CIS: 'Russia and the former Soviet Union', PRC: 'China', UK: 'United Kingdom', FR: 'France', JPN: 'Japan', IND: 'India',
  ESA: 'European Space Agency', ITSO: 'Intelsat', TBD: 'Owner not yet known', GER: 'Germany', CA: 'Canada', IT: 'Italy', SES: 'SES', EUME: 'EUMETSAT', GLOB: 'Globalstar', ORB: 'ORBCOMM', IRID: 'Iridium',
};

export interface PlanetSystem {
  host: string;
  planets: Planet[];
  distancePc: number | null;
}

/** Groups planets by host star. Systems are sorted by planet count, then nearest first; planets inside a system by orbital period. */
export function planetSystems(all: Planet[]): { systems: PlanetSystem[]; multi: number; inMulti: number } {
  const by = new Map<string, Planet[]>();
  for (const p of all) {
    if (!p.host) continue;
    const list = by.get(p.host);
    if (list) list.push(p);
    else by.set(p.host, [p]);
  }
  const systems = [...by.entries()].map(([host, planets]) => ({
    host,
    planets: [...planets].sort((a, b) => (a.periodDays ?? Infinity) - (b.periodDays ?? Infinity)),
    distancePc: planets.find((p) => p.distancePc !== null)?.distancePc ?? null,
  }));
  systems.sort((a, b) => b.planets.length - a.planets.length || (a.distancePc ?? 1e9) - (b.distancePc ?? 1e9) || a.host.localeCompare(b.host));
  const multiSystems = systems.filter((s) => s.planets.length > 1);
  return { systems, multi: multiSystems.length, inMulti: multiSystems.reduce((k, s) => k + s.planets.length, 0) };
}

/** Our own system on the same footing, for comparison (NASA fact sheet periods in days, radii in Earth radii). */
export const SOLAR_SYSTEM: { name: string; periodDays: number; radiusEarth: number }[] = [
  { name: 'Mercury', periodDays: 88, radiusEarth: 0.38 },
  { name: 'Venus', periodDays: 224.7, radiusEarth: 0.95 },
  { name: 'Earth', periodDays: 365.2, radiusEarth: 1 },
  { name: 'Mars', periodDays: 687, radiusEarth: 0.53 },
  { name: 'Jupiter', periodDays: 4331, radiusEarth: 11.2 },
  { name: 'Saturn', periodDays: 10747, radiusEarth: 9.45 },
  { name: 'Uranus', periodDays: 30589, radiusEarth: 4.01 },
  { name: 'Neptune', periodDays: 59800, radiusEarth: 3.88 },
];
