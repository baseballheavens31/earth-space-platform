import { haversineKm } from '@esi/core';
import { acisNum } from './batch3';

// ---------- Rocks under you (Macrostrat) ----------

export interface RockUnit {
  name: string;
  lith: string;
  descrip: string;
  ageTopMa: number | null;
  ageBottomMa: number | null;
  period: string | null;
  color: string | null;
}

export function parseRocks(body: unknown): RockUnit[] {
  const data = (body as { success?: { data?: unknown } })?.success?.data;
  if (!Array.isArray(data)) return [];
  const out: RockUnit[] = [];
  for (const d of data as Record<string, unknown>[]) {
    const name = typeof d.name === 'string' ? d.name.trim() : '';
    if (!name || name.toLowerCase() === 'water') continue;
    const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
    const b = typeof d.b_int_name === 'string' ? d.b_int_name : null, t = typeof d.t_int_name === 'string' ? d.t_int_name : null;
    out.push({
      name,
      lith: typeof d.lith === 'string' ? d.lith : '',
      descrip: typeof d.descrip === 'string' ? d.descrip : '',
      ageTopMa: n(d.t_age),
      ageBottomMa: n(d.b_age),
      period: typeof d.best_int_name === 'string' && d.best_int_name ? d.best_int_name : b && t ? (b === t ? b : `${b} to ${t}`) : b ?? t,
      color: typeof d.color === 'string' && /^#[0-9a-f]{6}$/i.test(d.color) ? d.color : null,
    });
  }
  // Macrostrat returns the same spot at several map scales; keep the most detailed (first) of each name.
  return out.filter((u, i) => out.findIndex((x) => x.name === u.name) === i);
}

/** "about 450 million years old" / "about 12,000 years old". */
export function ageText(ma: number | null): string {
  if (ma === null) return 'of unknown age';
  if (ma >= 1000) return `about ${(ma / 1000).toFixed(1)} billion years old`;
  if (ma >= 1) return `about ${Math.round(ma).toLocaleString('en-US')} million years old`;
  return `about ${Math.round(ma * 1e6).toLocaleString('en-US')} years old`;
}

// ---------- Fossils near you (Paleobiology Database) ----------

export interface Fossil {
  taxon: string;
  phylum: string | null;
  cls: string | null;
  interval: string | null;
  earlyMa: number | null;
  lateMa: number | null;
  lat: number;
  lon: number;
  km: number;
}

export function parseFossils(body: unknown, lat: number, lon: number): Fossil[] {
  const recs = (body as { records?: unknown })?.records;
  if (!Array.isArray(recs)) return [];
  const out: Fossil[] = [];
  for (const r of recs as Record<string, unknown>[]) {
    const la = Number(r.lat), lo = Number(r.lng);
    const taxon = typeof r.tna === 'string' ? r.tna : typeof r.idn === 'string' ? r.idn : '';
    if (!taxon || !Number.isFinite(la) || !Number.isFinite(lo)) continue;
    const s = (k: string) => (typeof r[k] === 'string' && r[k] ? (r[k] as string) : null);
    out.push({
      taxon,
      phylum: s('phl'),
      cls: s('cll'),
      interval: s('oei'),
      earlyMa: typeof r.eag === 'number' ? r.eag : null,
      lateMa: typeof r.lag === 'number' ? r.lag : null,
      lat: la,
      lon: lo,
      km: haversineKm(lat, lon, la, lo),
    });
  }
  return out;
}

/** Count fossils by a key, biggest first. */
export function tally<T>(xs: T[], key: (x: T) => string | null): [string, number][] {
  const m = new Map<string, number>();
  for (const x of xs) {
    const k = key(x);
    if (k) m.set(k, (m.get(k) ?? 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

// ---------- Where your rain goes (USGS NLDI) ----------

type Coords = [number, number][];

/** Total length of the downstream flowlines, km, and the path as one list of points. */
export function flowPath(body: unknown): { km: number; points: Coords } {
  const feats = (body as { features?: unknown })?.features;
  if (!Array.isArray(feats)) return { km: 0, points: [] };
  let km = 0;
  const points: Coords = [];
  for (const f of feats as { geometry?: { type?: string; coordinates?: unknown } }[]) {
    const g = f.geometry;
    const lines = g?.type === 'LineString' ? [g.coordinates] : g?.type === 'MultiLineString' ? (g.coordinates as unknown[]) : [];
    for (const line of lines) {
      if (!Array.isArray(line)) continue;
      const pts = (line as unknown[]).filter((p): p is [number, number] => Array.isArray(p) && typeof p[0] === 'number' && typeof p[1] === 'number');
      for (let i = 1; i < pts.length; i++) km += haversineKm(pts[i - 1]![1], pts[i - 1]![0], pts[i]![1], pts[i]![0]);
      points.push(...pts);
    }
  }
  return { km, points };
}

const RIVER = /^(?:\([^)]*\)\s*)?([A-Z][A-Z.' -]*?\b(?:RIVER|CREEK|BROOK|BAYOU|STREAM|KILL|RUN))\b/i;

/** River names from USGS gauge names along the path, in downstream order. */
export function riversAlong(sites: unknown, points: Coords): string[] {
  const feats = (sites as { features?: unknown })?.features;
  if (!Array.isArray(feats) || points.length === 0) return [];
  // Sample the path so each gauge can be placed by its nearest point.
  const step = Math.max(1, Math.floor(points.length / 2000));
  const sample = points.filter((_, i) => i % step === 0);
  const placed: { name: string; at: number }[] = [];
  for (const f of feats as { properties?: { name?: unknown }; geometry?: { coordinates?: unknown } }[]) {
    const nm = typeof f.properties?.name === 'string' ? f.properties.name : '';
    const c = f.geometry?.coordinates;
    const m = RIVER.exec(nm.trim());
    if (!m || !Array.isArray(c) || typeof c[0] !== 'number' || typeof c[1] !== 'number') continue;
    let best = 0, bd = Infinity;
    sample.forEach((p, i) => {
      const d = (p[0] - (c[0] as number)) ** 2 + (p[1] - (c[1] as number)) ** 2;
      if (d < bd) { bd = d; best = i; }
    });
    const name = m[1]!.toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase()).replace(/\s+/g, ' ').trim();
    placed.push({ name, at: best });
  }
  placed.sort((a, b) => a.at - b.at);
  const out: string[] = [];
  for (const p of placed) if (!out.includes(p.name)) out.push(p.name);
  return out;
}

/** Rough name for where the US river network ends, from its last point. */
export function outletName(p: [number, number] | undefined): string {
  if (!p) return 'its outlet';
  const [lon, lat] = p;
  if (lat < 30.9 && lon > -98 && lon < -81) return 'the Gulf of Mexico';
  if (lon < -117 && lat < 49.5) return 'the Pacific Ocean';
  if (lon > -82 && lat < 45.5 && lat > 24) return 'the Atlantic Ocean';
  if (lat > 41 && lat < 49.5 && lon > -93 && lon < -74.5) return 'the Great Lakes';
  if (lat >= 49) return 'the Canadian border, on its way north';
  return 'a lake or basin with no outlet to the sea';
}

// ---------- Climate stations with long records (ACIS) ----------

export interface ClimateStation {
  uid: number;
  name: string;
  km: number;
  since: number;
}

/** Among stations reporting lately, the longest record within 40 km, else the nearest. */
export function pickLongRecord(body: unknown, lat: number, lon: number): ClimateStation | null {
  const data = (body as { data?: unknown })?.data;
  if (!Array.isArray(data)) return null;
  const list: ClimateStation[] = [];
  for (const s of data as { meta?: Record<string, unknown>; data?: unknown[] }[]) {
    const m = s.meta ?? {};
    const ll = m.ll as number[] | undefined;
    const vr = m.valid_daterange as string[][] | undefined;
    const rows = Array.isArray(s.data) ? s.data : [];
    if (typeof m.uid !== 'number' || typeof m.name !== 'string' || !Array.isArray(ll) || !vr?.[0]?.[0]) continue;
    if (rows.filter((r) => Array.isArray(r) && acisNum(r[0]) !== null).length < rows.length * 0.6) continue;
    list.push({ uid: m.uid, name: m.name, km: haversineKm(lat, lon, ll[1]!, ll[0]!), since: Number(vr[0][0].slice(0, 4)) });
  }
  if (list.length === 0) return null;
  const near = list.filter((s) => s.km <= 40);
  return (near.length ? near.sort((a, b) => a.since - b.since || a.km - b.km) : list.sort((a, b) => a.km - b.km))[0]!;
}

export interface DayRecord {
  value: number;
  years: number[];
}

/** Highest and lowest values across years for one calendar date; rows are [date, value]. */
export function extremes(rows: [string, number | null][], kind: 'high' | 'low'): DayRecord | null {
  const ok = rows.filter((r): r is [string, number] => r[1] !== null);
  if (ok.length === 0) return null;
  const v = kind === 'high' ? Math.max(...ok.map((r) => r[1])) : Math.min(...ok.map((r) => r[1]));
  return { value: v, years: ok.filter((r) => r[1] === v).map((r) => Number(r[0].slice(0, 4))) };
}

export interface MonthClimate {
  month: number;
  avg: number | null;
  avgNormal: number | null;
  highNormal: number | null;
  lowNormal: number | null;
  pcpn: number | null;
  pcpnNormal: number | null;
  snowNormal: number | null;
}

/** Monthly rows asked for as [YYYY-MM, avg, avg normal, high normal, low normal, pcpn, pcpn normal, snow normal]. */
export function parseMonthly(body: unknown): MonthClimate[] {
  const data = (body as { data?: unknown })?.data;
  if (!Array.isArray(data)) return [];
  return (data as unknown[][])
    .filter((r) => Array.isArray(r) && typeof r[0] === 'string' && /^\d{4}-\d{2}$/.test(r[0] as string))
    .map((r) => ({
      month: Number((r[0] as string).slice(5)),
      avg: acisNum(r[1]),
      avgNormal: acisNum(r[2]),
      highNormal: acisNum(r[3]),
      lowNormal: acisNum(r[4]),
      pcpn: acisNum(r[5]),
      pcpnNormal: acisNum(r[6]),
      snowNormal: acisNum(r[7]),
    }));
}
