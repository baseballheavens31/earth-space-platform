import { GLOBAL_TEMP_URL } from './config';
/**
 * Batch 13 tools: global temperature (NOAA NCEI Climate at a Glance), Yellowstone (USGS volcano and earthquake data),
 * plus snow and smoke maps. Logic here so the Spanish pages can reuse it.
 */

// ---------- Global temperature ----------

export interface TempMonth {
  year: number;
  month: number;
  anomaly: number; // °C against NOAA's 1901–2000 average
}

/** NCEI Climate at a Glance data.json: { description, data: { "YYYYMM": { anomaly | departure } } }. */
export function parseCag(body: unknown): TempMonth[] {
  const data = (body as { data?: Record<string, { anomaly?: number; departure?: number } | number> })?.data;
  if (!data || typeof data !== 'object') return [];
  const out: TempMonth[] = [];
  for (const [k, v] of Object.entries(data)) {
    if (!/^\d{6}$/.test(k)) continue;
    const a = typeof v === 'number' ? v : (v?.anomaly ?? v?.departure);
    if (typeof a !== 'number' || !Number.isFinite(a) || a < -90) continue;
    out.push({ year: Number(k.slice(0, 4)), month: Number(k.slice(4)), anomaly: a });
  }
  return out.sort((a, b) => a.year - b.year || a.month - b.month);
}

export interface TempYear {
  year: number;
  anomaly: number;
  months: number;
}

/** Yearly means. Only years with all 12 months count as complete. */
export function yearlyMeans(months: TempMonth[]): TempYear[] {
  const by = new Map<number, number[]>();
  for (const m of months) by.set(m.year, [...(by.get(m.year) ?? []), m.anomaly]);
  return [...by.entries()].sort((a, b) => a[0] - b[0]).map(([year, v]) => ({ year, anomaly: v.reduce((s, x) => s + x, 0) / v.length, months: v.length }));
}

/**
 * The 1850–1900 average expressed on NOAA's 1901–2000 scale. The usual stand-in for "pre-industrial" (IPCC);
 * adding its absolute value turns an anomaly into warming since then.
 */
export function preindustrialOffset(months: TempMonth[]): number {
  const v = months.filter((m) => m.year >= 1850 && m.year <= 1900).map((m) => m.anomaly);
  return v.length ? v.reduce((s, x) => s + x, 0) / v.length : 0;
}

/** The latest year's January-to-latest-month mean, and its rank among the same months of every year (1 = warmest). */
export function yearToDate(months: TempMonth[]): { year: number; through: number; anomaly: number; rank: number; of: number } | null {
  const last = months.at(-1);
  if (!last) return null;
  const means = new Map<number, number[]>();
  for (const m of months) if (m.month <= last.month) means.set(m.year, [...(means.get(m.year) ?? []), m.anomaly]);
  const complete = [...means.entries()].filter(([, v]) => v.length === last.month).map(([y, v]) => ({ y, a: v.reduce((s, x) => s + x, 0) / v.length }));
  const me = complete.find((c) => c.y === last.year);
  if (!me) return null;
  return { year: last.year, through: last.month, anomaly: me.a, rank: 1 + complete.filter((c) => c.a > me.a).length, of: complete.length };
}

export const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// ---------- Yellowstone ----------

export interface VolcanoStatus {
  name: string;
  alertLevel: string; // NORMAL, ADVISORY, WATCH, WARNING
  color: string; // GREEN, YELLOW, ORANGE, RED
  sent: Date | null;
  url: string | null;
}

/** One volcano out of USGS HANS getMonitoredVolcanoes, by its Smithsonian number. */
export function volcanoStatus(body: unknown, vnum: string): VolcanoStatus | null {
  if (!Array.isArray(body)) return null;
  const v = (body as Record<string, unknown>[]).find((x) => String(x.vnum) === vnum);
  if (!v) return null;
  const t = Number(v.sent_unixtime);
  return {
    name: String(v.volcano_name ?? ''),
    alertLevel: String(v.alert_level ?? 'UNASSIGNED').toUpperCase(),
    color: String(v.color_code ?? 'UNASSIGNED').toUpperCase(),
    sent: Number.isFinite(t) && t > 0 ? new Date(t * 1000) : null,
    url: typeof v.notice_url === 'string' ? v.notice_url : null,
  };
}

/** USGS volcano alert levels in plain words (USGS Volcano Hazards Program definitions). */
export const ALERT_WORDS: Record<string, string> = {
  NORMAL: 'The volcano is in its usual quiet, non-eruptive state.',
  ADVISORY: 'The volcano shows signs of unrest above its usual background level.',
  WATCH: 'Unrest is heightened and could lead to an eruption, or a minor eruption is under way.',
  WARNING: 'A hazardous eruption is happening, about to happen or suspected.',
};

/** Yellowstone's monitoring area as the USGS draws it for its earthquake lists. */
export const YELLOWSTONE_BOX = { minlatitude: 44.0, maxlatitude: 45.2, minlongitude: -111.4, maxlongitude: -109.8 };

// ---------- Snow ----------

/** NOHRSC Snow Analysis MapServer identify: snow depth (layer 3, metres) and snow water equivalent (layer 7, metres). */
export function parseSnowIdentify(body: unknown): { depthM: number | null; sweM: number | null; valid: Date | null } {
  const results = (body as { results?: { layerId?: number; attributes?: Record<string, string> }[] })?.results ?? [];
  // Depth (layer 3) is in metres; snow water equivalent (layer 7) is in millimetres.
  const px = (id: number, max: number) => {
    const v = results.find((r) => r.layerId === id)?.attributes?.['Service Pixel Value'];
    const n = v === undefined || v === 'NoData' ? NaN : Number(v);
    return Number.isFinite(n) && n >= 0 && n < max ? n : null;
  };
  const sweMm = px(7, 20_000);
  const vt = results.find((r) => r.layerId === 2)?.attributes?.idp_validtime;
  const valid = vt ? new Date(`${vt} UTC`) : null;
  return { depthM: px(3, 50), sweM: sweMm === null ? null : sweMm / 1000, valid: valid && !Number.isNaN(valid.getTime()) ? valid : null };
}

export function snowWords(depthM: number | null): string {
  if (depthM === null) return 'No snow data for this spot';
  const inch = depthM * 39.37;
  if (inch < 0.5) return 'No snow on the ground';
  if (inch < 3) return 'A dusting of snow';
  if (inch < 12) return 'Snow on the ground';
  if (inch < 36) return 'Deep snow';
  return 'Very deep snow';
}

// ---------- Smoke ----------

export interface SmokeHour {
  time: Date;
  ugm3: number;
}

/**
 * NOAA NDGD surface smoke ImageServer identify with catalog items: one value per forecast hour. The service stores
 * mass density in kg/m³ (GRIB2 convention), so ×10⁹ gives µg/m³.
 */
export function parseSmokeIdentify(body: unknown): SmokeHour[] {
  const b = body as { properties?: { Values?: string[] }; catalogItems?: { features?: { attributes?: Record<string, unknown> }[] } };
  const vals = b?.properties?.Values ?? [];
  const feats = b?.catalogItems?.features ?? [];
  const out: SmokeHour[] = [];
  feats.forEach((f, i) => {
    const t = Number(f.attributes?.idp_validtime);
    const v = Number(vals[i]);
    if (!Number.isFinite(t) || !Number.isFinite(v)) return;
    out.push({ time: new Date(t), ugm3: Math.max(0, v * 1e9) });
  });
  return out.sort((a, b) => a.time.getTime() - b.time.getTime());
}

/** EPA fine-particle (PM2.5) AQI categories, 24-hour basis, 2024 revision (µg/m³). Smoke alone, so a lower bound. */
export const PM25_LEVELS: { max: number; label: string; color: string }[] = [
  { max: 9.0, label: 'Good', color: '#1e7b3a' },
  { max: 35.4, label: 'Moderate', color: '#b8860b' },
  { max: 55.4, label: 'Unhealthy for sensitive groups', color: '#d2691e' },
  { max: 125.4, label: 'Unhealthy', color: '#c0271a' },
  { max: 225.4, label: 'Very unhealthy', color: '#6d1a4f' },
  { max: Infinity, label: 'Hazardous', color: '#4a0e0e' },
];
export const pm25Level = (ugm3: number) => PM25_LEVELS.find((l) => ugm3 <= l.max)!;

/** NOAA's global series, every month since 1850. */
export async function loadGlobalTemp(signal: AbortSignal) {
  // The address names a final year. NCEI answers 404 for a year that has not started, and possibly early in a
  // year with no months yet, so ask for this year and fall back to last year.
  const year = new Date().getUTCFullYear();
  let r = await fetch(GLOBAL_TEMP_URL.replace(/1850-\d{4}/, `1850-${year}`), { signal });
  if (r.status === 404) r = await fetch(GLOBAL_TEMP_URL.replace(/1850-\d{4}/, `1850-${year - 1}`), { signal });
  if (!r.ok) throw new Error(`NOAA’s temperature record did not load (HTTP ${r.status}).`);
  const months = parseCag(await r.json());
  if (months.length < 1200) throw new Error('NOAA’s temperature record came back incomplete.');
  return months;
}
