import { ProviderError } from '@esi/core';
import { ACIS_BASE } from './config';
import { parseDailyClimate, pickAcisStations, type AcisStation, type DailyClimate } from './batch3';
import { pickLongRecord } from './batch6';
import { nearbyGauges, type NearbyGauge } from './precipTotals';
import { parseTempDays, type TempDay } from './degreeDays';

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
export async function loadStationClimate(
  lat: number,
  lon: number,
  from: Date,
  signal: AbortSignal,
): Promise<{ station: AcisStation; rows: DailyClimate[]; nearby: NearbyGauge[] } | null> {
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
      // Other gauges in the same box that reported nearly every day this week: rain is patchy.
      if (rows.some((r) => r.pcpn !== null)) return { station, rows, nearby: nearbyGauges(body, lat, lon, ymd(monthAgo), { skipUid: station.uid }) };
    }
  }
  return null;
}

/**
 * Snow observers near a place: new snow on each of the last 7 days and the latest snow depth, from every station
 * in a box about 40 km across (wider if fewer than three report), nearest first. US only.
 */
export async function loadNearbySnow(lat: number, lon: number, signal: AbortSignal): Promise<NearbyGauge[]> {
  const today = new Date();
  const sdate = ymd(new Date(today.getTime() - 9 * 86_400_000));
  let out: NearbyGauge[] = [];
  for (const pad of [0.35, 0.9]) {
    const bbox = [lon - pad, lat - pad, lon + pad, lat + pad].map((x) => x.toFixed(3)).join(',');
    const body = await acis('MultiStnData', { bbox, elems: [{ name: 'snow', interval: 'dly' }, { name: 'snwd', interval: 'dly' }], sdate, edate: ymd(today), meta: 'name,ll,uid' }, signal);
    // Today is often not in yet, so 5 of the last 7 days is enough here.
    out = nearbyGauges(body, lat, lon, sdate, { minDays: 5 });
    if (out.length >= 3) break;
  }
  return out;
}

/** The nearby station with the longest record (see pickLongRecord); null outside the US. */
export async function loadLongRecordStation(lat: number, lon: number, signal: AbortSignal) {
  const today = new Date();
  for (const pad of [0.4, 1]) {
    const bbox = [lon - pad, lat - pad, lon + pad, lat + pad].map((x) => x.toFixed(3)).join(',');
    const body = await acis(
      'MultiStnData',
      { bbox, elems: [{ name: 'maxt', interval: 'dly' }], sdate: ymd(new Date(today.getTime() - 10 * 86_400_000)), edate: ymd(today), meta: 'name,ll,uid,valid_daterange' },
      signal,
    );
    const s = pickLongRecord(body, lat, lon);
    if (s) return s;
  }
  return null;
}

/** Each year's value on one calendar date, for max and min temperature, rain and snow. */
export async function loadSameDay(uid: number, month: number, day: number, signal: AbortSignal) {
  const mm = String(month).padStart(2, '0'), dd = String(day).padStart(2, '0');
  const today = new Date();
  const body = (await acis(
    'StnData',
    {
      uid,
      sdate: `1840-${mm}-${dd}`,
      edate: ymd(today),
      elems: [
        { name: 'maxt', interval: [1, 0, 0] },
        { name: 'mint', interval: [1, 0, 0] },
        { name: 'pcpn', interval: [1, 0, 0] },
        { name: 'snow', interval: [1, 0, 0] },
        { name: 'maxt', interval: [1, 0, 0], normal: '1' },
        { name: 'mint', interval: [1, 0, 0], normal: '1' },
      ],
    },
    signal,
  )) as { data?: unknown[][] };
  return Array.isArray(body.data) ? body.data : [];
}

/** Monthly mean temperature and rain for a year, with 1991-2020 monthly normals. */
export async function loadMonthly(uid: number, year: number, signal: AbortSignal) {
  return acis(
    'StnData',
    {
      uid,
      sdate: `${year}-01`,
      edate: `${year}-12`,
      elems: [
        { name: 'avgt', interval: 'mly', reduce: 'mean' },
        { name: 'avgt', interval: 'mly', reduce: 'mean', normal: '1' },
        { name: 'maxt', interval: 'mly', reduce: 'mean', normal: '1' },
        { name: 'mint', interval: 'mly', reduce: 'mean', normal: '1' },
        { name: 'pcpn', interval: 'mly', reduce: 'sum' },
        { name: 'pcpn', interval: 'mly', reduce: 'sum', normal: '1' },
        { name: 'snow', interval: 'mly', reduce: 'sum', normal: '1' },
      ],
    },
    signal,
  );
}

/** Monthly mean temperature and total precipitation for the station's whole record, to the end of `endYear`; months with more than two missing days are left out. */
export async function loadMonthlyRecord(uid: number, endYear: number, signal: AbortSignal) {
  return acis(
    'StnData',
    {
      uid,
      // Before any station began, as loadSameDay does; years before the record starts come back missing.
      sdate: '1840-01',
      edate: `${endYear}-12`,
      elems: [
        { name: 'avgt', interval: 'mly', reduce: 'mean', maxmissing: 2 },
        { name: 'pcpn', interval: 'mly', reduce: 'sum', maxmissing: 2 },
      ],
    },
    signal,
  );
}

/**
 * The nearest station that has reported daily highs on most of the last 30 days, and its daily high and low from
 * `from` to today with the 1991–2020 daily normals (°F). For growing degree days. Null outside the US or where none reports.
 */
export async function loadStationTemps(lat: number, lon: number, from: Date, signal: AbortSignal): Promise<{ station: AcisStation; rows: TempDay[] } | null> {
  const today = new Date();
  const monthAgo = new Date(today.getTime() - 30 * 86_400_000);
  for (const pad of [0.35, 0.9]) {
    const bbox = [lon - pad, lat - pad, lon + pad, lat + pad].map((x) => x.toFixed(3)).join(',');
    const body = await acis('MultiStnData', { bbox, elems: [{ name: 'maxt', interval: 'dly' }], sdate: ymd(monthAgo), edate: ymd(today), meta: 'name,ll,uid' }, signal);
    for (const station of pickAcisStations(body, lat, lon).slice(0, 3)) {
      const data = await acis(
        'StnData',
        {
          uid: station.uid,
          sdate: ymd(from),
          edate: ymd(today),
          elems: [
            { name: 'maxt', interval: 'dly' },
            { name: 'mint', interval: 'dly' },
            { name: 'maxt', interval: 'dly', normal: '1' },
            { name: 'mint', interval: 'dly', normal: '1' },
          ],
        },
        signal,
      );
      const rows = parseTempDays(data);
      if (rows.filter((r) => r.high !== null && r.low !== null).length >= rows.length * 0.5) return { station, rows };
    }
  }
  return null;
}
