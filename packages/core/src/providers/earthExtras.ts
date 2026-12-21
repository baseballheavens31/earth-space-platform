/**
 * Parsers for our copies of three public datasets: avalanche danger by zone
 * (avalanche.org), sea level trends at tide gauges (NOAA CO-OPS) and the yearly ozone hole (NASA Ozone Watch).
 * Each drops records it cannot read rather than guessing.
 */
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : null);
const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() !== '' ? v.trim() : null);

export const DANGER_LABELS = ['No rating', 'Low', 'Moderate', 'Considerable', 'High', 'Extreme'] as const;
/** North American avalanche danger scale colours (Low green to Extreme black). */
export const DANGER_COLORS = ['#9aa3ad', '#50b848', '#fff200', '#f7941e', '#ed1c24', '#231f20'] as const;

export interface AvalancheZone {
  id: string;
  name: string;
  center: string;
  centerId: string | null;
  state: string | null;
  /** 1 Low … 5 Extreme; 0 when the zone has no rating today. */
  level: number;
  advice: string | null;
  link: string | null;
  offSeason: boolean;
  geometry: { type: 'Polygon' | 'MultiPolygon'; coordinates: unknown };
}

export function parseAvalanche(body: unknown): AvalancheZone[] {
  const feats = (body as { features?: unknown[] })?.features;
  if (!Array.isArray(feats)) return [];
  const out: AvalancheZone[] = [];
  for (const f of feats) {
    const g = (f as { geometry?: { type?: string; coordinates?: unknown } }).geometry;
    const p = (f as { properties?: Record<string, unknown>; id?: unknown }).properties ?? {};
    if (!g || (g.type !== 'Polygon' && g.type !== 'MultiPolygon')) continue;
    const lvl = num(p.danger_level);
    const center = str(p.center) ?? str(p.name);
    if (!center) continue;
    const link = str(p.link);
    out.push({
      id: String((f as { id?: unknown }).id ?? `${center}-${out.length}`),
      name: str(p.name) ?? center,
      center,
      centerId: str(p.center_id),
      state: str(p.state),
      level: lvl !== null && lvl >= 1 && lvl <= 5 ? Math.round(lvl) : 0,
      advice: str(p.travel_advice),
      link: link && /^https:\/\//.test(link) ? link : null,
      offSeason: p.off_season === true,
      geometry: { type: g.type, coordinates: g.coordinates },
    });
  }
  return out;
}

export interface SeaLevelGauge {
  id: string;
  name: string;
  lat: number;
  lon: number;
  /** Relative sea level trend, inches per decade, and its 95% error. */
  inchesPerDecade: number;
  error: number | null;
  startYear: number | null;
  endYear: number | null;
}

export function parseSeaLevelTrends(body: unknown): SeaLevelGauge[] {
  const list = (body as { SeaLvlTrends?: unknown[] })?.SeaLvlTrends;
  if (!Array.isArray(list)) return [];
  const yr = (s: unknown) => {
    const m = /(\d{4})$/.exec(str(s) ?? '');
    return m ? Number(m[1]) : null;
  };
  const out: SeaLevelGauge[] = [];
  for (const s of list) {
    const o = s as Record<string, unknown>;
    const lat = num(o.latitude);
    const lon = num(o.longitude);
    const t = num(o.trend);
    const id = str(o.stationId);
    if (lat === null || lon === null || t === null || !id || o.trendUnits !== 'inches/decade') continue;
    out.push({ id, name: str(o.stationName) ?? id, lat, lon, inchesPerDecade: t, error: num(o.trendError), startYear: yr(o.startDate), endYear: yr(o.endDate) });
  }
  return out;
}

export interface OzoneYear {
  year: number;
  /** Mean hole area, 7 September to 13 October, million km². */
  areaMkm2: number;
  /** Lowest ozone over Antarctica, 21 September to 16 October, Dobson units. */
  minDu: number;
}

export function parseOzone(body: unknown): OzoneYear[] {
  const rows = (body as { rows?: unknown[] })?.rows;
  if (!Array.isArray(rows)) return [];
  return rows
    .map((r) => (Array.isArray(r) ? { year: num(r[0]), areaMkm2: num(r[1]), minDu: num(r[2]) } : null))
    .filter((r): r is OzoneYear => !!r && r.year !== null && r.areaMkm2 !== null && r.minDu !== null)
    .sort((a, b) => a.year - b.year);
}
