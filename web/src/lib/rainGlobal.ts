import type { AcisStation, DailyClimate } from './batch3';

/**
 * Rain totals for places outside the US, from ERA5 reanalysis (Open-Meteo archive): the same rows the station version
 * gives (daily rain in inches with a 1991–2020 daily normal), so the rainfall page works unchanged.
 */
export function rainRowsFromArchive(body: unknown, from: string): DailyClimate[] | null {
  const d = (body as { daily?: { time?: string[]; precipitation_sum?: (number | null)[] } })?.daily;
  if (!d?.time?.length || !d.precipitation_sum) return null;
  // Mean rain for each calendar day over 1991–2020; 29 February borrows 28 February's.
  const sum = new Map<string, number>();
  const n = new Map<string, number>();
  d.time.forEach((t, i) => {
    const v = d.precipitation_sum![i];
    const y = Number(t.slice(0, 4));
    if (y < 1991 || y > 2020 || typeof v !== 'number') return;
    const md = t.slice(5) === '02-29' ? '02-28' : t.slice(5);
    sum.set(md, (sum.get(md) ?? 0) + v);
    n.set(md, (n.get(md) ?? 0) + 1);
  });
  const normal = (md: string) => {
    const k = md === '02-29' ? '02-28' : md;
    const c = n.get(k);
    return c && c >= 20 ? sum.get(k)! / c : null;
  };
  const rows: DailyClimate[] = [];
  d.time.forEach((t, i) => {
    if (t < from) return;
    const v = d.precipitation_sum![i];
    rows.push({ date: t, pcpn: typeof v === 'number' ? v : null, pcpnNormal: normal(t.slice(5)), snow: null, snwd: null, snowNormal: null });
  });
  // Drop the not-yet-analysed days at the end (the archive runs a few days behind).
  while (rows.length && rows[rows.length - 1]!.pcpn === null) rows.pop();
  return rows.length ? rows : null;
}

export const MODEL_STATION: AcisStation = { uid: 0, name: 'ERA5 reanalysis', lat: 0, lon: 0, km: 0 };
