import { haversineKm } from '@esi/core';

// ---------- Seismograph ----------

export interface SeismicStation {
  net: string;
  sta: string;
  loc: string;
  lat: number;
  lon: number;
  km: number;
}

/** FDSN station service, level=channel text output: one line per channel, `|` separated. */
export function parseStationText(text: string, lat: number, lon: number): SeismicStation[] {
  const seen = new Map<string, SeismicStation>();
  for (const line of text.split('\n')) {
    if (!line || line.startsWith('#')) continue;
    const f = line.split('|');
    if (f.length < 6) continue;
    const [net = '', sta = '', loc = '', cha = ''] = f;
    const la = Number(f[4]), lo = Number(f[5]);
    if (cha !== 'LHZ' || !Number.isFinite(la) || !Number.isFinite(lo)) continue;
    const key = `${net}.${sta}`;
    const s = { net, sta, loc, lat: la, lon: lo, km: haversineKm(lat, lon, la, lo) };
    const prev = seen.get(key);
    // Prefer the primary sensor (location 00 or blank) when a station has several.
    if (!prev || (prev.loc !== '00' && prev.loc !== '' && (loc === '00' || loc === ''))) seen.set(key, s);
  }
  return [...seen.values()].sort((a, b) => a.km - b.km);
}

// First P-wave arrival, minutes, by distance in degrees (rounded from the standard iasp91 tables).
const P_TABLE: [number, number][] = [
  [0, 0], [10, 2.4], [20, 4.6], [30, 6.2], [40, 7.6], [50, 8.9], [60, 10.1], [70, 11.2], [80, 12.2], [90, 13.0], [100, 13.7],
];

/** About how many minutes after a quake its first waves reach a station this many degrees away. */
export function pArrivalMinutes(deg: number): number | null {
  if (!(deg >= 0) || deg > 100) return null; // beyond about 100° the direct P wave is in the core's shadow
  for (let i = 1; i < P_TABLE.length; i++) {
    const [d1, t1] = P_TABLE[i]!;
    if (deg <= d1) {
      const [d0, t0] = P_TABLE[i - 1]!;
      return t0 + ((deg - d0) / (d1 - d0)) * (t1 - t0);
    }
  }
  return null;
}

// ---------- Did you feel it ----------

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const MMI_WORDS = [
  'Not felt',
  'Weak, felt by a few people at rest',
  'Weak, felt indoors, like a passing truck',
  'Light, felt by many indoors; dishes rattle',
  'Moderate, felt by nearly everyone; some dishes break',
  'Strong, felt by all; furniture moves, slight damage',
  'Very strong, damage to poorly built buildings',
  'Severe, heavy damage to ordinary buildings',
  'Violent, serious damage even to strong buildings',
  'Extreme, most buildings destroyed',
];
/** Roman numeral and plain-words meaning for a Modified Mercalli intensity (1 to 10). */
export function intensity(v: number): { roman: string; words: string; level: number } {
  const level = Math.min(10, Math.max(1, Math.round(v)));
  return { roman: ROMAN[level - 1]!, words: MMI_WORDS[level - 1]!, level };
}

// ---------- Earthquake size ----------

/** Typical fault rupture for a given magnitude (Wells and Coppersmith 1994, all fault types). */
export function rupture(m: number): { lengthKm: number; areaKm2: number } {
  return { lengthKm: 10 ** (-2.44 + 0.59 * m), areaKm2: 10 ** (-3.49 + 0.91 * m) };
}

// ---------- Great Lakes ----------

export const LAKES = [
  { id: 'superior', name: 'Lake Superior', station: '9099064', gauge: 'Duluth, Minnesota' },
  { id: 'michigan-huron', name: 'Lakes Michigan and Huron', station: '9075014', gauge: 'Harbor Beach, Michigan' },
  { id: 'erie', name: 'Lake Erie', station: '9063063', gauge: 'Cleveland, Ohio' },
  { id: 'ontario', name: 'Lake Ontario', station: '9052030', gauge: 'Oswego, New York' },
] as const;

export interface MonthLevel {
  year: number;
  month: number;
  ft: number;
}

export function parseMonthlyMeans(body: unknown): MonthLevel[] {
  const data = (body as { data?: unknown })?.data;
  if (!Array.isArray(data)) return [];
  const out: MonthLevel[] = [];
  for (const d of data as Record<string, unknown>[]) {
    const year = Number(d.year), month = Number(d.month), ft = Number(d.MSL);
    if (Number.isInteger(year) && month >= 1 && month <= 12 && d.MSL !== '' && Number.isFinite(ft)) out.push({ year, month, ft });
  }
  return out.sort((a, b) => a.year - b.year || a.month - b.month);
}

export interface LakeSummary {
  latest: MonthLevel;
  /** 1991–2020 average for the latest month's calendar month. */
  normal: number | null;
  yearAgo: MonthLevel | null;
  highest: MonthLevel;
  lowest: MonthLevel;
  /** Average of each calendar month, 1991–2020, January first. */
  normals: (number | null)[];
}

export function summarizeLake(rows: MonthLevel[]): LakeSummary | null {
  if (rows.length === 0) return null;
  const latest = rows[rows.length - 1]!;
  const normals = Array.from({ length: 12 }, (_, i) => {
    const xs = rows.filter((r) => r.month === i + 1 && r.year >= 1991 && r.year <= 2020).map((r) => r.ft);
    return xs.length >= 20 ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
  });
  const yearAgo = rows.find((r) => r.year === latest.year - 1 && r.month === latest.month) ?? null;
  let highest = rows[0]!, lowest = rows[0]!;
  for (const r of rows) {
    if (r.ft > highest.ft) highest = r;
    if (r.ft < lowest.ft) lowest = r;
  }
  return { latest, normal: normals[latest.month - 1] ?? null, yearAgo, highest, lowest, normals };
}

// ---------- Coral bleaching ----------

export interface ReefStation {
  name: string;
  date: string;
  alert: number;
  sst: number;
  ssta: number;
  hs: number;
  dhw: number;
  page: string | null;
  lat: number;
  lon: number;
}

// Levels and wording from NOAA Coral Reef Watch's table (updated 15 December 2023 with levels 3 to 5).
export const CORAL_ALERTS = [
  { label: 'No stress', color: '#c9d4e3', text: '#1b2433', rule: 'HotSpot 0 or less', meaning: 'No bleaching expected.' },
  { label: 'Bleaching watch', color: '#fff27a', text: '#1b2433', rule: 'HotSpot between 0 and 1 °C', meaning: 'Water is a little above the usual summer maximum.' },
  { label: 'Bleaching warning', color: '#f7c043', text: '#1b2433', rule: 'HotSpot 1 °C or more, under 4 heating weeks', meaning: 'Risk of possible bleaching.' },
  { label: 'Alert level 1', color: '#ef7d2a', text: '#1b2433', rule: '4 to 8 degree heating weeks', meaning: 'Risk of reef-wide bleaching.' },
  { label: 'Alert level 2', color: '#d7301f', text: '#ffffff', rule: '8 to 12 degree heating weeks', meaning: 'Risk of reef-wide bleaching, with heat-sensitive corals dying.' },
  { label: 'Alert level 3', color: '#a50f15', text: '#ffffff', rule: '12 to 16 degree heating weeks', meaning: 'Risk of many coral species dying.' },
  { label: 'Alert level 4', color: '#6e0a3c', text: '#ffffff', rule: '16 to 20 degree heating weeks', meaning: 'Risk of severe deaths across species, over half of corals.' },
  { label: 'Alert level 5', color: '#3a0a4f', text: '#ffffff', rule: '20 or more degree heating weeks', meaning: 'Risk of nearly all corals dying, over 80%.' },
] as const;

export function parseReefs(body: unknown): ReefStation[] {
  const list = (body as { stations?: unknown })?.stations;
  if (!Array.isArray(list)) return [];
  const out: ReefStation[] = [];
  for (const s of list as Record<string, unknown>[]) {
    const n = (k: string) => (typeof s[k] === 'number' && Number.isFinite(s[k]) ? (s[k] as number) : null);
    const alert = n('alert'), lat = n('lat'), lon = n('lon');
    if (typeof s.name !== 'string' || alert === null || alert < 0 || alert > 7 || lat === null || lon === null) continue;
    out.push({
      name: s.name,
      date: typeof s.date === 'string' ? s.date : '',
      alert,
      sst: n('sst') ?? NaN,
      ssta: n('ssta') ?? NaN,
      hs: n('hs') ?? 0,
      dhw: n('dhw') ?? 0,
      page: typeof s.page === 'string' && /^[a-z0-9_]+\.php$/.test(s.page) ? s.page : null,
      lat,
      lon,
    });
  }
  return out;
}
