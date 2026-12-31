import type { AcisStation, DailyClimate } from './batch3';

/** Daily values from `from` on, each with the mean for its calendar day over 1991–2020 (29 February borrows 28 February's). */
function withDailyNormals(time: string[], values: (number | null)[], from: string): { date: string; v: number | null; normal: number | null }[] {
  const sum = new Map<string, number>();
  const n = new Map<string, number>();
  const md = (t: string) => (t.slice(5) === '02-29' ? '02-28' : t.slice(5));
  time.forEach((t, i) => {
    const v = values[i];
    const y = Number(t.slice(0, 4));
    if (y < 1991 || y > 2020 || typeof v !== 'number') return;
    sum.set(md(t), (sum.get(md(t)) ?? 0) + v);
    n.set(md(t), (n.get(md(t)) ?? 0) + 1);
  });
  const out: { date: string; v: number | null; normal: number | null }[] = [];
  time.forEach((t, i) => {
    if (t < from) return;
    const c = n.get(md(t));
    const v = values[i];
    out.push({ date: t, v: typeof v === 'number' ? v : null, normal: c && c >= 20 ? sum.get(md(t))! / c : null });
  });
  // Drop the not-yet-analysed days at the end (the archive runs a few days behind).
  while (out.length && out[out.length - 1]!.v === null) out.pop();
  return out;
}

/**
 * Rain totals for places outside the US, from ERA5 reanalysis (Open-Meteo archive): the same rows the station version
 * gives (daily rain in inches with a 1991–2020 daily normal), so the rainfall page works unchanged.
 */
export function rainRowsFromArchive(body: unknown, from: string): DailyClimate[] | null {
  const d = (body as { daily?: { time?: string[]; precipitation_sum?: (number | null)[] } })?.daily;
  if (!d?.time?.length || !d.precipitation_sum) return null;
  const rows = withDailyNormals(d.time, d.precipitation_sum, from).map((r) => ({ date: r.date, pcpn: r.v, pcpnNormal: r.normal, snow: null, snwd: null, snowNormal: null }));
  return rows.length ? rows : null;
}

/**
 * Snowfall for places without a US station, from the same reanalysis: daily new snow in inches (the archive gives
 * centimetres, worked out from the model's snow water at about 7 cm of snow per centimetre of water) with a
 * 1991–2020 daily normal, in the rows the snowfall page uses. Snow depth is left out: ERA5-Land depth runs high.
 */
export function snowRowsFromArchive(body: unknown, from: string): DailyClimate[] | null {
  const d = (body as { daily?: { time?: string[]; snowfall_sum?: (number | null)[] } })?.daily;
  if (!d?.time?.length || !d.snowfall_sum) return null;
  const inches = d.snowfall_sum.map((v) => (typeof v === 'number' ? v / 2.54 : null));
  const rows = withDailyNormals(d.time, inches, from).map((r) => ({ date: r.date, pcpn: null, pcpnNormal: null, snow: r.v, snwd: null, snowNormal: r.normal }));
  return rows.length ? rows : null;
}

export const MODEL_STATION: AcisStation = { uid: 0, name: 'ERA5 reanalysis', lat: 0, lon: 0, km: 0 };
