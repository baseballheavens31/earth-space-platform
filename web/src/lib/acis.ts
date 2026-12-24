import { ProviderError } from '@esi/core';
import { ACIS_BASE } from './config';
import { parseDailyClimate, pickAcisStations, type AcisStation, type DailyClimate } from './batch3';

const ymd = (d: Date) => d.toISOString().slice(0, 10);

async function acis(path: string, params: object, signal: AbortSignal): Promise<unknown> {
  let r: Response;
  try {
    r = await fetch(`${ACIS_BASE}/${path}?params=${encodeURIComponent(JSON.stringify(params))}`, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach NOAA’s climate data service (ACIS).');
  }
  if (!r.ok) throw new ProviderError('http', `NOAA’s climate data service responded with an error (HTTP ${r.status}).`, r.status);
  return r.json();
}

/**
 * The nearest weather station that has reported most of the last 30 days, and its daily rain, snow
 * and snow depth from `from` to today, with 1991-2020 daily normals where the station has them.
 * Returns null outside the US or where no station reports.
 */
export async function loadStationClimate(lat: number, lon: number, from: Date, signal: AbortSignal): Promise<{ station: AcisStation; rows: DailyClimate[] } | null> {
  const today = new Date();
  const monthAgo = new Date(today.getTime() - 30 * 86_400_000);
  for (const pad of [0.35, 0.9]) {
    const bbox = [lon - pad, lat - pad, lon + pad, lat + pad].map((x) => x.toFixed(3)).join(',');
    const body = await acis('MultiStnData', { bbox, elems: [{ name: 'pcpn', interval: 'dly' }], sdate: ymd(monthAgo), edate: ymd(today), meta: 'name,ll,uid' }, signal);
    const stations = pickAcisStations(body, lat, lon);
    for (const station of stations.slice(0, 3)) {
      const data = await acis(
        'StnData',
        {
          uid: station.uid,
          sdate: ymd(from),
          edate: ymd(today),
          elems: [
            { name: 'pcpn', interval: 'dly' },
            { name: 'pcpn', interval: 'dly', normal: '1' },
            { name: 'snow', interval: 'dly' },
            { name: 'snwd', interval: 'dly' },
            { name: 'snow', interval: 'dly', normal: '1' },
          ],
        },
        signal,
      );
      const rows = parseDailyClimate(data);
      if (rows.some((r) => r.pcpn !== null)) return { station, rows };
    }
  }
  return null;
}
