/**
 * Distances of deep-space probes, from our daily copy of JPL Horizons observer tables (dataset `jpl-spacecraft`).
 * Each craft has daily rows [time, r au from Sun, rdot km/s, delta au from Earth, deldot km/s]; values between rows
 * are interpolated so counters can tick in real time.
 */
export const AU_KM = 149_597_870.7;
export const LIGHT_KM_S = 299_792.458;

export interface SpacecraftRow {
  t: number;
  sunAu: number;
  sunKmS: number;
  earthAu: number;
  earthKmS: number;
}
export interface Spacecraft {
  id: string;
  name: string;
  rows: SpacecraftRow[];
}

export function parseSpacecraft(body: unknown): Spacecraft[] {
  const list = (body as { craft?: unknown })?.craft;
  if (!Array.isArray(list)) return [];
  const out: Spacecraft[] = [];
  for (const c of list) {
    const o = c as { id?: unknown; name?: unknown; rows?: unknown };
    if (typeof o.id !== 'string' || typeof o.name !== 'string' || !Array.isArray(o.rows)) continue;
    const rows: SpacecraftRow[] = [];
    for (const r of o.rows) {
      if (!Array.isArray(r) || r.length < 5) continue;
      const t = Date.parse(String(r[0]));
      const v = r.slice(1, 5).map(Number);
      if (!Number.isFinite(t) || v.some((x) => !Number.isFinite(x))) continue;
      rows.push({ t, sunAu: v[0]!, sunKmS: v[1]!, earthAu: v[2]!, earthKmS: v[3]! });
    }
    rows.sort((a, b) => a.t - b.t);
    if (rows.length >= 2) out.push({ id: o.id, name: o.name, rows });
  }
  return out;
}

/** Position at a moment, linear between daily rows (and extrapolated a little past either end). */
export function spacecraftAt(c: Spacecraft, at: number): SpacecraftRow {
  const rows = c.rows;
  let i = rows.findIndex((r) => r.t > at) - 1;
  if (i < 0) i = at < rows[0]!.t ? 0 : rows.length - 2;
  i = Math.min(Math.max(i, 0), rows.length - 2);
  const a = rows[i]!;
  const b = rows[i + 1]!;
  const f = (at - a.t) / (b.t - a.t);
  const lerp = (x: number, y: number) => x + (y - x) * f;
  return { t: at, sunAu: lerp(a.sunAu, b.sunAu), sunKmS: lerp(a.sunKmS, b.sunKmS), earthAu: lerp(a.earthAu, b.earthAu), earthKmS: lerp(a.earthKmS, b.earthKmS) };
}

/** One-way light time from Earth, in seconds. */
export const lightSeconds = (earthAu: number) => (earthAu * AU_KM) / LIGHT_KM_S;
