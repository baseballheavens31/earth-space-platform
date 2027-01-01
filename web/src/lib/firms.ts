/**
 * NASA FIRMS satellite fire hotspots (VIIRS, last 24 hours) near a place, as returned by our `firms` server
 * function, which keeps the MAP_KEY on the server and passes FIRMS's CSV through.
 *
 * A hotspot is a 375 m satellite pixel that was much hotter than its surroundings during a pass. Most are fires
 * (wildfires, farm and prescribed burns), but gas flares, volcanoes and some industrial sites also show up, and
 * cloud or smoke can hide a fire. The page says so.
 */
import { distanceBearing } from './launchViewing';

export type Hotspot = {
  lat: number;
  lon: number;
  /** Detection time, UTC epoch ms. */
  atMs: number;
  /** Fire radiative power in megawatts, a rough measure of how intense the fire is. */
  frp: number | null;
  confidence: 'low' | 'nominal' | 'high';
  /** NOAA-20, Suomi NPP, … */
  satellite: string;
  night: boolean;
};

const SAT: Record<string, string> = { N: 'Suomi NPP', N20: 'NOAA-20', 'NOAA-20': 'NOAA-20', N21: 'NOAA-21', '1': 'NOAA-20' };
const CONF: Record<string, Hotspot['confidence']> = { l: 'low', n: 'nominal', h: 'high', low: 'low', nominal: 'nominal', high: 'high' };

/** Parses one FIRMS area CSV (VIIRS columns). Rows that do not parse are skipped. */
export function parseFirmsCsv(csv: string, fallbackSatellite = ''): Hotspot[] {
  const lines = csv.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const head = lines[0]!.split(',').map((h) => h.trim().toLowerCase());
  const col = (name: string) => head.indexOf(name);
  const iLat = col('latitude'),
    iLon = col('longitude'),
    iDate = col('acq_date'),
    iTime = col('acq_time'),
    iFrp = col('frp'),
    iConf = col('confidence'),
    iSat = col('satellite'),
    iDn = col('daynight');
  if (iLat < 0 || iLon < 0 || iDate < 0 || iTime < 0) return [];
  const out: Hotspot[] = [];
  for (const line of lines.slice(1)) {
    const c = line.split(',');
    const lat = Number(c[iLat]),
      lon = Number(c[iLon]);
    const hhmm = (c[iTime] ?? '').trim().padStart(4, '0');
    const atMs = Date.parse(`${(c[iDate] ?? '').trim()}T${hhmm.slice(0, 2)}:${hhmm.slice(2, 4)}:00Z`);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || !Number.isFinite(atMs)) continue;
    const frp = iFrp >= 0 && c[iFrp] !== '' ? Number(c[iFrp]) : NaN;
    const sat = iSat >= 0 ? (c[iSat] ?? '').trim() : '';
    out.push({
      lat,
      lon,
      atMs,
      frp: Number.isFinite(frp) ? frp : null,
      confidence: CONF[(iConf >= 0 ? (c[iConf] ?? '') : '').trim().toLowerCase()] ?? 'nominal',
      satellite: SAT[sat] ?? (sat || fallbackSatellite),
      night: iDn >= 0 && (c[iDn] ?? '').trim().toUpperCase() === 'N',
    });
  }
  return out;
}

export type HotspotCluster = {
  lat: number;
  lon: number;
  count: number;
  /** Strongest fire radiative power in the cluster, MW. */
  maxFrp: number | null;
  latestMs: number;
  distanceKm: number;
  bearing: number;
  highConfidence: boolean;
};

/**
 * Hotspots within `radiusKm` of a place in the last `hours`, joined into clusters (a big fire shows as many pixels):
 * each hotspot joins the first cluster whose seed is within `joinKm`. Low-confidence detections are dropped.
 * Nearest cluster first.
 */
export function hotspotsNear(
  all: Hotspot[],
  lat: number,
  lon: number,
  nowMs: number,
  radiusKm = 150,
  hours = 24,
  joinKm = 5,
): { total: number; clusters: HotspotCluster[] } {
  const recent = all.filter((h) => h.confidence !== 'low' && nowMs - h.atMs <= hours * 3_600_000 && h.atMs <= nowMs + 3_600_000);
  // Both satellites can see the same pixel on nearby passes; keep one per place and hour.
  const seen = new Set<string>();
  const unique = recent.filter((h) => {
    const k = `${h.lat.toFixed(3)},${h.lon.toFixed(3)},${Math.floor(h.atMs / 3_600_000)}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  const near = unique
    .map((h) => {
      const d = distanceBearing(lat, lon, h.lat, h.lon);
      return { h, distanceKm: d.km, bearing: d.bearing };
    })
    .filter((x) => x.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
  const clusters: (HotspotCluster & { seedLat: number; seedLon: number })[] = [];
  for (const x of near) {
    const c = clusters.find((k) => distanceBearing(k.seedLat, k.seedLon, x.h.lat, x.h.lon).km <= joinKm);
    if (c) {
      c.count++;
      if (x.h.frp != null) c.maxFrp = Math.max(c.maxFrp ?? 0, x.h.frp);
      c.latestMs = Math.max(c.latestMs, x.h.atMs);
      c.highConfidence ||= x.h.confidence === 'high';
    } else {
      clusters.push({
        seedLat: x.h.lat,
        seedLon: x.h.lon,
        lat: x.h.lat,
        lon: x.h.lon,
        count: 1,
        maxFrp: x.h.frp,
        latestMs: x.h.atMs,
        distanceKm: x.distanceKm,
        bearing: x.bearing,
        highConfidence: x.h.confidence === 'high',
      });
    }
  }
  return { total: near.length, clusters: clusters.map(({ seedLat: _a, seedLon: _b, ...c }) => c) };
}
