/**
 * Starlink: the cached summary from CelesTrak, and visible passes of the newest batches grouped into "trains"
 * (satellites from one launch crossing the sky within a few minutes of each other).
 */
import { parseGp, predictPasses, type OmmRecord, type PassPoint } from './passes';

export interface StarlinkBatch {
  /** International designator of the launch, e.g. "2026-256" (year and launch number that year). */
  launch: string;
  count: number;
  /** Mean and lowest altitude, km. Newly launched satellites start low and climb to about 550 km. */
  altKm: number;
  altMinKm: number;
  epoch: string;
}

export interface StarlinkSummary {
  total: number;
  batches: StarlinkBatch[];
  newest: OmmRecord[];
}

export function parseStarlink(body: unknown): StarlinkSummary {
  const b = (body ?? {}) as { total?: unknown; batches?: unknown; newest?: unknown };
  const batches = Array.isArray(b.batches)
    ? b.batches.flatMap((x) => {
        const o = x as Record<string, unknown>;
        const launch = typeof o.launch === 'string' ? o.launch : null;
        const count = Number(o.count);
        const altKm = Number(o.altKm);
        if (!launch || !Number.isFinite(count) || !Number.isFinite(altKm)) return [];
        return [{ launch, count, altKm, altMinKm: Number.isFinite(Number(o.altMinKm)) ? Number(o.altMinKm) : altKm, epoch: String(o.epoch ?? '') }];
      })
    : [];
  return {
    total: Number.isFinite(Number(b.total)) ? Number(b.total) : 0,
    batches,
    newest: Array.isArray(b.newest) ? parseGp(b.newest) : [],
  };
}

/** Satellites still well below the working altitude are still climbing, and fly close together. */
export const STARLINK_WORKING_ALT_KM = 480;

export interface StarlinkTrain {
  launch: string;
  /** How many of the batch's satellites are visible in this pass. */
  count: number;
  /** First satellite appears / last disappears, and the highest point any of them reaches. */
  start: PassPoint;
  end: PassPoint;
  peak: PassPoint;
}

/**
 * Visible passes of the given satellites over a place, grouped into trains: visible passes of one batch that
 * begin within `gapMin` minutes of each other. Sorted by time.
 */
export function starlinkTrains(sats: OmmRecord[], lat: number, lon: number, start: Date, hours = 48, gapMin = 8): StarlinkTrain[] {
  const hits: { launch: string; from: PassPoint; peak: PassPoint; until: PassPoint }[] = [];
  for (const s of sats) {
    const launch = s.OBJECT_ID.slice(0, 8);
    for (const p of predictPasses(s, lat, lon, start, hours, 10, 30)) {
      if (p.visible && p.visibleFrom && p.visiblePeak && p.visibleUntil)
        hits.push({ launch, from: p.visibleFrom, peak: p.visiblePeak, until: p.visibleUntil });
    }
  }
  hits.sort((a, b) => a.from.time.getTime() - b.from.time.getTime());
  const trains: StarlinkTrain[] = [];
  for (const h of hits) {
    const t = trains.find((x) => x.launch === h.launch && h.from.time.getTime() - x.start.time.getTime() <= gapMin * 60_000 && h.from.time >= x.start.time);
    if (t) {
      t.count += 1;
      if (h.until.time > t.end.time) t.end = h.until;
      if (h.peak.altitudeDeg > t.peak.altitudeDeg) t.peak = h.peak;
    } else trains.push({ launch: h.launch, count: 1, start: h.from, end: h.until, peak: h.peak });
  }
  return trains;
}
