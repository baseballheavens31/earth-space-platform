import { haversineKm } from '@esi/core';

// ---------- NOAA ACIS daily station data (rain and snow) ----------

export interface AcisStation {
  uid: number;
  name: string;
  lat: number;
  lon: number;
  km: number;
}

/** ACIS values are strings: numbers, "T" for a trace, "M" for missing, sometimes with a flag letter after. */
export function acisNum(v: unknown, traceAs = 0): number | null {
  if (typeof v !== 'string') return null;
  if (v === 'T') return traceAs;
  const m = /^(-?\d+(?:\.\d+)?)[A-Z]?$/.exec(v);
  return m ? Number(m[1]) : null;
}

/** Stations from a MultiStnData bounding-box query, nearest first, keeping those that reported most days. */
export function pickAcisStations(body: unknown, lat: number, lon: number, minShare = 0.85): AcisStation[] {
  const data = (body as { data?: unknown })?.data;
  if (!Array.isArray(data)) return [];
  const out: AcisStation[] = [];
  for (const s of data as { meta?: { uid?: unknown; name?: unknown; ll?: unknown }; data?: unknown[] }[]) {
    const m = s.meta;
    if (!m || typeof m.uid !== 'number' || typeof m.name !== 'string' || !Array.isArray(m.ll)) continue;
    const [lo, la] = m.ll as number[];
    if (typeof la !== 'number' || typeof lo !== 'number') continue;
    const rows = Array.isArray(s.data) ? s.data : [];
    const ok = rows.filter((r) => Array.isArray(r) && acisNum(r[0]) !== null).length;
    if (rows.length === 0 || ok / rows.length < minShare) continue;
    out.push({ uid: m.uid, name: m.name, lat: la, lon: lo, km: haversineKm(lat, lon, la, lo) });
  }
  return out.sort((a, b) => a.km - b.km);
}

const KEEP_UPPER = new Set(['AP', 'NWS', 'WFO', 'CO', 'WSO', 'NY', 'NJ', 'DC', 'US', 'COOP']);
/** "NY CITY CENTRAL PARK" → "NY City Central Park"; "PALISADES PARK 0.2 WNW" stays readable. */
export function tidyAcisName(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => (KEEP_UPPER.has(w) || /\d/.test(w) || /^[NSEW]{1,3}$/.test(w) ? w : w.charAt(0) + w.slice(1).toLowerCase()))
    .join(' ')
    .replace(/\bAp\b|\bAP\b/, 'Airport')
    .replace(/\bIntl\b/i, 'International');
}

export interface DailyClimate {
  date: string;
  pcpn: number | null;
  pcpnNormal: number | null;
  snow: number | null;
  snwd: number | null;
  snowNormal: number | null;
}

/** StnData rows asked for as [date, pcpn, pcpn normal, snow, snow depth, snow normal]. */
export function parseDailyClimate(body: unknown): DailyClimate[] {
  const data = (body as { data?: unknown })?.data;
  if (!Array.isArray(data)) return [];
  const out: DailyClimate[] = [];
  for (const r of data) {
    if (!Array.isArray(r) || typeof r[0] !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r[0])) continue;
    out.push({ date: r[0], pcpn: acisNum(r[1]), pcpnNormal: acisNum(r[2]), snow: acisNum(r[3]), snwd: acisNum(r[4]), snowNormal: acisNum(r[5]) });
  }
  return out;
}

export interface WindowTotal {
  total: number;
  normal: number | null;
  /** Days with a reading, out of days in the window. */
  reported: number;
  days: number;
}

/** Sums one field over the last `days` rows ending at the last row with a reading. */
export function windowTotal(rows: DailyClimate[], field: 'pcpn' | 'snow', days: number | 'all'): WindowTotal | null {
  let end = rows.length - 1;
  while (end >= 0 && rows[end]![field] === null) end--;
  if (end < 0) return null;
  const start = days === 'all' ? 0 : Math.max(0, end - days + 1);
  const slice = rows.slice(start, end + 1);
  const nKey = field === 'pcpn' ? 'pcpnNormal' : 'snowNormal';
  let total = 0, reported = 0, normal = 0, normalOk = true;
  for (const r of slice) {
    const v = r[field];
    if (v !== null) { total += v; reported++; }
    const n = r[nKey];
    if (n === null) normalOk = false;
    else normal += n;
  }
  return { total, normal: normalOk ? normal : null, reported, days: slice.length };
}

/** Last day with a reading, and the date it applies to. */
export function lastReading(rows: DailyClimate[], field: 'pcpn' | 'snow' | 'snwd'): { date: string; value: number } | null {
  for (let i = rows.length - 1; i >= 0; i--) {
    const v = rows[i]![field];
    if (v !== null) return { date: rows[i]!.date, value: v };
  }
  return null;
}

/** Percent of normal, or null when the normal is missing or too small to divide by. */
export function pctOfNormal(t: WindowTotal | null): number | null {
  if (!t || t.normal === null || t.normal < 0.05) return null;
  return Math.round((t.total / t.normal) * 100);
}

// ---------- NWS HeatRisk ----------

export const HEAT_RISK = [
  { label: 'Little to no risk', color: '#1e7b3a', text: '#ffffff', who: 'No elevated risk from the expected heat.' },
  { label: 'Minor', color: '#f2d31b', text: '#1b2433', who: 'Mainly people extremely sensitive to heat, especially outdoors without cooling or enough water.' },
  { label: 'Moderate', color: '#f08a24', text: '#1b2433', who: 'Most people sensitive to heat, especially without cooling or enough water.' },
  { label: 'Major', color: '#c0271a', text: '#ffffff', who: 'Anyone without effective cooling or enough water.' },
  { label: 'Extreme', color: '#a3178f', text: '#ffffff', who: 'Anyone without effective cooling: rare, long-lasting heat with little relief at night.' },
] as const;

export interface HeatDay {
  validMs: number;
  level: number;
}

/** ArcGIS ImageServer identify with catalog items: Values[i] belongs to catalogItems.features[i]. */
export function parseHeatRisk(body: unknown): HeatDay[] {
  const b = body as { properties?: { Values?: unknown }; catalogItems?: { features?: unknown } };
  const vals = b?.properties?.Values;
  const feats = b?.catalogItems?.features;
  if (!Array.isArray(vals) || !Array.isArray(feats) || vals.length !== feats.length) return [];
  const out: HeatDay[] = [];
  vals.forEach((v, i) => {
    const level = Number(v);
    const t = (feats[i] as { attributes?: { idp_validtime?: unknown } })?.attributes?.idp_validtime;
    if (Number.isInteger(level) && level >= 0 && level <= 4 && typeof t === 'number') out.push({ validMs: t, level });
  });
  return out.sort((a, b) => a.validMs - b.validMs);
}

// ---------- CPC drought outlook ----------

export const OUTLOOK_WORDS: Record<string, { label: string; meaning: string; tone: 'good' | 'bad' | 'neutral' }> = {
  No_Drought: { label: 'No drought expected', meaning: 'No drought now, and none is expected to develop.', tone: 'good' },
  Removal: { label: 'Drought likely to end', meaning: 'Drought is here now but is likely to be removed.', tone: 'good' },
  Improvement: { label: 'Drought likely to ease', meaning: 'Drought is likely to remain, but improve.', tone: 'neutral' },
  Persistence: { label: 'Drought likely to persist', meaning: 'Drought is here now and is likely to continue.', tone: 'bad' },
  Development: { label: 'Drought likely to develop', meaning: 'No drought now, but it is likely to develop.', tone: 'bad' },
};

export interface OutlookAt {
  kind: 'monthly' | 'seasonal';
  outlook: string;
  issued: string | null;
  target: string | null;
}

export function parseDroughtOutlook(body: unknown): OutlookAt[] {
  const res = (body as { results?: unknown })?.results;
  if (!Array.isArray(res)) return [];
  const out: OutlookAt[] = [];
  for (const r of res as { layerName?: unknown; attributes?: Record<string, unknown> }[]) {
    const name = typeof r.layerName === 'string' ? r.layerName : '';
    const kind = /monthly/i.test(name) ? 'monthly' : /seasonal/i.test(name) ? 'seasonal' : null;
    const a = r.attributes ?? {};
    const o = typeof a.Outlook === 'string' ? a.Outlook : null;
    if (!kind || !o || out.some((x) => x.kind === kind)) continue;
    out.push({ kind, outlook: o, issued: typeof a['Forecast Date'] === 'string' ? a['Forecast Date'] : null, target: typeof a.Target === 'string' ? a.Target : null });
  }
  return out.sort((a, b) => (a.kind === 'monthly' ? 0 : 1) - (b.kind === 'monthly' ? 0 : 1));
}
