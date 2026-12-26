/**
 * Batch 12 tools: tornado history near a place (NOAA SPC Severe Weather Database, split into map squares at build time
 * by tools/build-tornadoes.py), global methane (NOAA GML) and ISS transits (core `findTransits`).
 * Logic lives here so Spanish pages can reuse it with their own wording.
 */

// ---------- Tornado history ----------

/** [yyyymmdd, magnitude (-9 unknown), injuries, deaths, start lat, start lon, end lat, end lon, length mi, width yd, state] */
export type TornadoRow = [number, number, number, number, number, number, number, number, number, number, string];

export interface Tornado {
  date: string; // YYYY-MM-DD
  year: number;
  month: number;
  mag: number | null;
  injuries: number;
  deaths: number;
  start: [number, number]; // [lat, lon]
  end: [number, number];
  lengthMi: number;
  widthYd: number;
  state: string;
  /** Closest distance (miles) from the place to the track. */
  distanceMi: number;
}

/** 2-degree map squares (keys like "34_-98") that a circle of `radiusMi` around a point touches. */
export function cellsNear(lat: number, lon: number, radiusMi: number): string[] {
  const dLat = radiusMi / 69;
  const dLon = radiusMi / (69 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
  const out: string[] = [];
  for (let la = Math.floor((lat - dLat) / 2) * 2; la <= Math.floor((lat + dLat) / 2) * 2; la += 2) {
    for (let lo = Math.floor((lon - dLon) / 2) * 2; lo <= Math.floor((lon + dLon) / 2) * 2; lo += 2) out.push(`${la}_${lo}`);
  }
  return out;
}

/** Distance in miles from a point to a track segment, on a local flat projection (accurate at tornado scales). */
export function distanceToTrackMi(lat: number, lon: number, a: [number, number], b: [number, number]): number {
  const k = Math.cos((lat * Math.PI) / 180);
  const P = [0, 0];
  const A0 = [(a[1] - lon) * 69.172 * k, (a[0] - lat) * 69.0];
  const B0 = [(b[1] - lon) * 69.172 * k, (b[0] - lat) * 69.0];
  const dx = B0[0]! - A0[0]!, dy = B0[1]! - A0[1]!;
  const len2 = dx * dx + dy * dy;
  let t = len2 > 0 ? ((P[0]! - A0[0]!) * dx + (P[1]! - A0[1]!) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(A0[0]! + t * dx, A0[1]! + t * dy);
}

/** Tornadoes whose track passed within `radiusMi`, de-duplicated across map squares, newest first. */
export function tornadoesNear(rows: TornadoRow[], lat: number, lon: number, radiusMi: number): Tornado[] {
  const seen = new Set<string>();
  const out: Tornado[] = [];
  for (const r of rows) {
    const key = `${r[0]}|${r[4]}|${r[5]}|${r[6]}|${r[7]}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const d = distanceToTrackMi(lat, lon, [r[4], r[5]], [r[6], r[7]]);
    if (d > radiusMi) continue;
    const s = String(r[0]);
    out.push({
      date: `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`,
      year: Number(s.slice(0, 4)),
      month: Number(s.slice(4, 6)),
      mag: r[1] < 0 ? null : r[1],
      injuries: r[2],
      deaths: r[3],
      start: [r[4], r[5]],
      end: [r[6], r[7]],
      lengthMi: r[8],
      widthYd: r[9],
      state: r[10],
      distanceMi: d,
    });
  }
  return out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** "EF3" from 2007 (the Enhanced Fujita scale began 1 February 2007), "F3" before, "EF?" when unrated. */
export function ratingLabel(t: Pick<Tornado, 'mag' | 'date'>): string {
  const ef = t.date >= '2007-02-01';
  if (t.mag === null) return ef ? 'EF?' : 'F?';
  return `${ef ? 'EF' : 'F'}${t.mag}`;
}

export interface TornadoSummary {
  total: number;
  byRating: number[]; // index 0..5
  unrated: number;
  deaths: number;
  injuries: number;
  byDecade: { decade: number; count: number }[];
  byMonth: number[]; // 12
  strongest: Tornado[];
  deadliest: Tornado[];
  busiestYear: { year: number; count: number } | null;
}

export function summarizeTornadoes(list: Tornado[], firstYear: number, lastYear: number): TornadoSummary {
  const byRating = [0, 0, 0, 0, 0, 0];
  const byMonth = Array.from({ length: 12 }, () => 0);
  const dec = new Map<number, number>();
  const yr = new Map<number, number>();
  let unrated = 0, deaths = 0, injuries = 0;
  for (const t of list) {
    if (t.mag === null) unrated++;
    else byRating[Math.min(5, t.mag)]!++;
    byMonth[t.month - 1]!++;
    deaths += t.deaths;
    injuries += t.injuries;
    const d = Math.floor(t.year / 10) * 10;
    dec.set(d, (dec.get(d) ?? 0) + 1);
    yr.set(t.year, (yr.get(t.year) ?? 0) + 1);
  }
  const byDecade: { decade: number; count: number }[] = [];
  for (let d = Math.floor(firstYear / 10) * 10; d <= lastYear; d += 10) byDecade.push({ decade: d, count: dec.get(d) ?? 0 });
  let busiestYear: { year: number; count: number } | null = null;
  for (const [year, count] of yr) if (!busiestYear || count > busiestYear.count || (count === busiestYear.count && year > busiestYear.year)) busiestYear = { year, count };
  const strongest = list.filter((t) => t.mag !== null).sort((a, b) => b.mag! - a.mag! || b.lengthMi - a.lengthMi).slice(0, 5);
  const deadliest = list.filter((t) => t.deaths > 0).sort((a, b) => b.deaths - a.deaths || b.injuries - a.injuries).slice(0, 5);
  return { total: list.length, byRating, unrated, deaths, injuries, byDecade, byMonth, strongest, deadliest, busiestYear };
}

// ---------- Methane ----------

export interface GasMonth {
  year: number;
  month: number;
  value: number;
  trend: number;
}

/** NOAA GML monthly global means CSV (year,month,decimal,average,average_unc,trend,trend_unc), comments start with #. */
export function parseGmlMonthly(text: string): GasMonth[] {
  const out: GasMonth[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line || line.startsWith('#') || line.startsWith('year')) continue;
    const c = line.split(',');
    const year = Number(c[0]), month = Number(c[1]), value = Number(c[3]), trend = Number(c[5]);
    if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(value) || value <= 0) continue;
    out.push({ year, month, value, trend: Number.isFinite(trend) && trend > 0 ? trend : value });
  }
  return out;
}

/** Yearly means for complete years and the rise from the year before. */
export function yearlyGrowth(months: GasMonth[]): { year: number; mean: number; rise: number | null }[] {
  const by = new Map<number, number[]>();
  for (const m of months) by.set(m.year, [...(by.get(m.year) ?? []), m.value]);
  const years = [...by.entries()].filter(([, v]) => v.length === 12).map(([year, v]) => ({ year, mean: v.reduce((a, b) => a + b, 0) / 12 }));
  years.sort((a, b) => a.year - b.year);
  return years.map((y, i) => ({ ...y, rise: i > 0 && years[i - 1]!.year === y.year - 1 ? y.mean - years[i - 1]!.mean : null }));
}

/** Methane in 1750, about 729 ppb (IPCC AR6 WG1, Chapter 2: 729.2 ± 9.4 ppb). */
export const PREINDUSTRIAL_CH4_PPB = 729;

// ---------- ISS transits ----------

export const COMPASS8 = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
export function compass8(deg: number): string {
  return COMPASS8[Math.round((((deg % 360) + 360) % 360) / 45) % 8]!;
}

// ---------- Hail history ----------

/** [yyyymmdd, size in hundredths of an inch, hundredths of a degree north of the square's south edge, hundredths east of its west edge] */
export type HailRow = [number, number, number, number];

export interface HailReport {
  date: string;
  year: number;
  month: number;
  sizeIn: number;
  lat: number;
  lon: number;
  distanceMi: number;
}

/** 1-degree map squares a circle touches. */
export function hailCellsNear(lat: number, lon: number, radiusMi: number): string[] {
  const dLat = radiusMi / 69;
  const dLon = radiusMi / (69 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
  const out: string[] = [];
  for (let la = Math.floor(lat - dLat); la <= Math.floor(lat + dLat); la++) for (let lo = Math.floor(lon - dLon); lo <= Math.floor(lon + dLon); lo++) out.push(`${la}_${lo}`);
  return out;
}

export function hailNear(cells: { key: string; rows: HailRow[] }[], lat: number, lon: number, radiusMi: number): HailReport[] {
  const k = Math.cos((lat * Math.PI) / 180);
  const out: HailReport[] = [];
  for (const c of cells) {
    const [cla, clo] = c.key.split('_').map(Number) as [number, number];
    for (const r of c.rows) {
      const la = cla + r[2] / 100, lo = clo + r[3] / 100;
      const d = Math.hypot((lo - lon) * 69.172 * k, (la - lat) * 69);
      if (d > radiusMi) continue;
      const s = String(r[0]);
      out.push({ date: `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`, year: Number(s.slice(0, 4)), month: Number(s.slice(4, 6)), sizeIn: r[1] / 100, lat: la, lon: lo, distanceMi: d });
    }
  }
  return out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.sizeIn - a.sizeIn));
}

/** NWS hail size comparisons (inches). */
export const HAIL_SIZES: [number, string][] = [
  [0.25, 'pea'], [0.5, 'marble'], [0.75, 'penny'], [0.88, 'nickel'], [1.0, 'quarter'], [1.25, 'half dollar'], [1.5, 'ping pong ball'],
  [1.75, 'golf ball'], [2.0, 'hen egg'], [2.5, 'tennis ball'], [2.75, 'baseball'], [3.0, 'teacup'], [4.0, 'softball'], [4.5, 'grapefruit'],
];

/** The nearest everyday comparison at or below a size, e.g. 1.75 → "golf ball". */
export function hailName(sizeIn: number): string {
  let name = 'pea';
  for (const [s, n] of HAIL_SIZES) if (sizeIn + 1e-9 >= s) name = n;
  return name;
}

export interface HailSummary {
  total: number;
  days: number;
  atLeast1: number;
  atLeast2: number;
  largest: HailReport[];
  byDecade: { decade: number; count: number }[];
  byMonth: number[];
}

export function summarizeHail(list: HailReport[], firstYear: number, lastYear: number): HailSummary {
  const byMonth = Array.from({ length: 12 }, () => 0);
  const dec = new Map<number, number>();
  const days = new Set<string>();
  let a1 = 0, a2 = 0;
  for (const h of list) {
    byMonth[h.month - 1]!++;
    days.add(h.date);
    if (h.sizeIn >= 1) a1++;
    if (h.sizeIn >= 2) a2++;
    const d = Math.floor(h.year / 10) * 10;
    dec.set(d, (dec.get(d) ?? 0) + 1);
  }
  const byDecade: { decade: number; count: number }[] = [];
  for (let d = Math.floor(firstYear / 10) * 10; d <= lastYear; d += 10) byDecade.push({ decade: d, count: dec.get(d) ?? 0 });
  // Largest: one report per day, so a single storm does not fill the list.
  const bestByDay = new Map<string, HailReport>();
  for (const h of list) if (!bestByDay.has(h.date) || h.sizeIn > bestByDay.get(h.date)!.sizeIn) bestByDay.set(h.date, h);
  const largest = [...bestByDay.values()].sort((a, b) => b.sizeIn - a.sizeIn || (a.date < b.date ? 1 : -1)).slice(0, 10);
  return { total: list.length, days: days.size, atLeast1: a1, atLeast2: a2, largest, byDecade, byMonth };
}

// ---------- Webb images ----------

export interface WebbImage {
  title: string;
  link: string;
  image: string;
  date: string; // ISO
  summary: string;
  alt: string;
}

const decode = (s: string) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&amp;/g, '&');
const stripTags = (s: string) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const firstSentences = (s: string, max = 260) => {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
  return end > 60 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(' '))}…`;
};

/** ESA/Webb images RSS: title, page, screen-size picture, date, a short summary and the published image description. */
export function parseWebbFeed(xml: string, testOrigin?: string): WebbImage[] {
  const out: WebbImage[] = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const it = m[1]!;
    const tag = (t: string) => it.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`))?.[1] ?? '';
    const link = decode(tag('link')).trim();
    const image = it.match(/<enclosure[^>]*url="([^"]+)"/)?.[1] ?? '';
    const okImage = /^https:\/\/cdn\.esawebb\.org\//.test(image) || (testOrigin !== undefined && image.startsWith(`${testOrigin}/`));
    if (!/^https:\/\/esawebb\.org\//.test(link) || !okImage) continue;
    const html = decode(tag('description'));
    const paras = [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((p) => stripTags(p[1]!)).filter(Boolean);
    const descPara = paras.find((p) => /^\[?\s*Image description\s*:/i.test(p));
    const alt = descPara ? descPara.replace(/^\[?\s*Image description\s*:\s*/i, '').replace(/\]\s*$/, '').trim() : '';
    const body = paras.filter((p) => p !== descPara);
    const pub = new Date(tag('pubDate'));
    out.push({
      title: stripTags(decode(tag('title'))),
      link,
      image,
      date: Number.isNaN(pub.getTime()) ? '' : pub.toISOString(),
      summary: firstSentences(body[0] ?? ''),
      alt,
    });
  }
  return out;
}

// ---------- Hurricane seasons compared ----------

export interface Season {
  year: number;
  named: number;
  hurricanes: number;
  majors: number;
  ace: number;
  strongestKt: number | null;
  strongest: string | null;
}

export function seasonsFrom(rows: (number | string | null)[][]): Season[] {
  return rows.map((r) => ({ year: Number(r[0]), named: Number(r[1]), hurricanes: Number(r[2]), majors: Number(r[3]), ace: Number(r[4]), strongestKt: r[5] === null ? null : Number(r[5]), strongest: r[6] === null ? null : String(r[6]) }));
}

/** Averages over a span of years (NOAA uses 1991-2020). */
export function seasonAverage(list: Season[], from = 1991, to = 2020): { named: number; hurricanes: number; majors: number; ace: number } {
  const s = list.filter((x) => x.year >= from && x.year <= to);
  const n = Math.max(1, s.length);
  return { named: s.reduce((a, b) => a + b.named, 0) / n, hurricanes: s.reduce((a, b) => a + b.hurricanes, 0) / n, majors: s.reduce((a, b) => a + b.majors, 0) / n, ace: s.reduce((a, b) => a + b.ace, 0) / n };
}

/** NOAA CPC's Atlantic season types by ACE (based on 1951-2020): extremely active > 159.6, above > 126.1, below < 73.0. */
export function atlanticSeasonType(ace: number): 'extremely active' | 'above normal' | 'near normal' | 'below normal' {
  if (ace > 159.6) return 'extremely active';
  if (ace > 126.1) return 'above normal';
  if (ace < 73.0) return 'below normal';
  return 'near normal';
}

/** 1-based rank of a season's value among seasons since `since` (1 = highest). */
export function seasonRank(list: Season[], year: number, key: 'named' | 'hurricanes' | 'majors' | 'ace', since: number): { rank: number; of: number } | null {
  const pool = list.filter((s) => s.year >= since);
  const me = pool.find((s) => s.year === year);
  if (!me) return null;
  return { rank: 1 + pool.filter((s) => s[key] > me[key]).length, of: pool.length };
}

/** Knots to the Saffir-Simpson category ("Category 5", or "tropical storm" below 64 kt). */
export function saffirSimpson(kt: number): string {
  if (kt >= 137) return 'Category 5';
  if (kt >= 113) return 'Category 4';
  if (kt >= 96) return 'Category 3';
  if (kt >= 83) return 'Category 2';
  if (kt >= 64) return 'Category 1';
  return 'tropical storm';
}

// ---------- Dark sky places ----------

export type DarkSkyType = 'Park' | 'Reserve' | 'Sanctuary' | 'Community' | 'Urban Night Sky Place';

export interface DarkSkyPlace {
  name: string;
  type: DarkSkyType;
  country: string;
  lat: number;
  lon: number;
  url: string;
  approximate: boolean;
  distanceMi?: number;
}

export function parseDarkSky(data: { places: (string | number)[][] }): DarkSkyPlace[] {
  return data.places.map((r) => ({
    name: String(r[0]),
    type: String(r[1]) as DarkSkyType,
    country: String(r[2]),
    lat: Number(r[3]),
    lon: Number(r[4]),
    url: `https://darksky.org/places/${String(r[5])}/`,
    approximate: r[6] === 1,
  }));
}

/** Great-circle distance in miles. */
export function milesBetween(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = Math.PI / 180;
  const h = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function nearestDarkSky(list: DarkSkyPlace[], lat: number, lon: number, types: DarkSkyType[] | null, n = 12): DarkSkyPlace[] {
  return list
    .filter((p) => !types || types.includes(p.type))
    .map((p) => ({ ...p, distanceMi: milesBetween(lat, lon, p.lat, p.lon) }))
    .sort((a, b) => a.distanceMi! - b.distanceMi!)
    .slice(0, n);
}
