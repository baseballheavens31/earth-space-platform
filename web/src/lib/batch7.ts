import { haversineKm, ProviderError, inNwsCoverage } from '@esi/core';
import { parseGridSeries, type SeriesValue } from '@esi/core';
import { NWS_BASE, OPEN_METEO_FORECAST_BASE } from './config';

// ---------- NWS station observations and forecast grid ----------

async function nws(url: string, signal: AbortSignal): Promise<unknown> {
  let r: Response;
  try {
    r = await fetch(url, { signal, headers: { Accept: 'application/geo+json' } });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the National Weather Service.');
  }
  if (r.status === 404) return null;
  if (!r.ok) throw new ProviderError('http', `The National Weather Service responded with an error (HTTP ${r.status}).`, r.status);
  return r.json();
}

/** Only follow links that stay on the NWS API host. */
function sameHost(u: unknown): string | null {
  if (typeof u !== 'string') return null;
  try {
    return new URL(u).origin === new URL(NWS_BASE).origin ? u : null;
  } catch {
    return null;
  }
}

export interface Obs {
  t: number;
  tempC: number | null;
  dewC: number | null;
  rh: number | null;
  pressHpa: number | null;
  windKmh: number | null;
  gustKmh: number | null;
  windDir: number | null;
  visM: number | null;
  text: string;
}

const val = (o: unknown): number | null => {
  const v = (o as { value?: unknown } | undefined)?.value;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
};

export function parseObservations(body: unknown): Obs[] {
  const feats = (body as { features?: unknown })?.features;
  if (!Array.isArray(feats)) return [];
  const out: Obs[] = [];
  for (const f of feats as { properties?: Record<string, unknown> }[]) {
    const p = f.properties ?? {};
    const t = typeof p.timestamp === 'string' ? Date.parse(p.timestamp) : NaN;
    if (!Number.isFinite(t)) continue;
    const sea = val(p.seaLevelPressure), baro = val(p.barometricPressure);
    out.push({
      t,
      tempC: val(p.temperature),
      dewC: val(p.dewpoint),
      rh: val(p.relativeHumidity),
      pressHpa: sea !== null ? sea / 100 : baro !== null ? baro / 100 : null,
      windKmh: val(p.windSpeed),
      gustKmh: val(p.windGust),
      windDir: val(p.windDirection),
      visM: val(p.visibility),
      text: typeof p.textDescription === 'string' ? p.textDescription : '',
    });
  }
  return out.sort((a, b) => a.t - b.t);
}

export interface Station {
  id: string;
  name: string;
  km: number;
}

export interface NwsLocal {
  station: Station | null;
  obs: Obs[];
  grid: Record<string, SeriesValue[]>;
  /** Where the numbers came from: NWS stations and grid (US), or the Open-Meteo weather model (everywhere else). */
  source?: 'nws' | 'model';
}

const MODEL_VARS = 'temperature_2m,dew_point_2m,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m,visibility,cloud_cover,pressure_msl';

/** Open-Meteo hourly values in the same shape as the NWS: past hours as observations, every hour as a one-hour grid value. */
export function modelLocal(body: unknown, nowMs: number): NwsLocal | null {
  const h = (body as { hourly?: Record<string, (number | null)[] | string[]> })?.hourly;
  const time = h?.time as string[] | undefined;
  if (!h || !time?.length) return null;
  const col = (k: string, i: number) => {
    const v = (h[k] as (number | null)[] | undefined)?.[i];
    return typeof v === 'number' && Number.isFinite(v) ? v : null;
  };
  const ts = time.map((t) => Date.parse(`${t}:00Z`));
  const layer = (k: string): SeriesValue[] =>
    ts.flatMap((t, i) => {
      const v = col(k, i);
      return v === null ? [] : [{ start: t, end: t + 3_600_000, value: v }];
    });
  const grid: Record<string, SeriesValue[]> = {
    temperature: layer('temperature_2m'),
    dewpoint: layer('dew_point_2m'),
    relativeHumidity: layer('relative_humidity_2m'),
    windSpeed: layer('wind_speed_10m'),
    windGust: layer('wind_gusts_10m'),
    windDirection: layer('wind_direction_10m'),
    visibility: layer('visibility'),
    skyCover: layer('cloud_cover'),
  };
  const obs: Obs[] = ts
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => t <= nowMs)
    .map(({ t, i }) => ({
      t,
      tempC: col('temperature_2m', i),
      dewC: col('dew_point_2m', i),
      rh: col('relative_humidity_2m', i),
      pressHpa: col('pressure_msl', i),
      windKmh: col('wind_speed_10m', i),
      gustKmh: col('wind_gusts_10m', i),
      windDir: col('wind_direction_10m', i),
      visM: col('visibility', i),
      text: '',
    }));
  return { station: null, obs, grid, source: 'model' };
}

const GRID_LAYERS = ['temperature', 'dewpoint', 'relativeHumidity', 'windSpeed', 'windGust', 'windDirection', 'visibility', 'skyCover'] as const;

/** The nearest observing station's last three days, and the forecast grid's hourly layers. Null outside NWS coverage. */
export async function loadNwsLocal(lat: number, lon: number, signal: AbortSignal, withObs = true): Promise<NwsLocal | null> {
  // The NWS covers only the US and its territories; everywhere else, the Open-Meteo model in the same shape.
  if (!inNwsCoverage(lat, lon)) {
    const r = await fetch(
      `${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&hourly=${MODEL_VARS}&past_days=3&forecast_days=3&timezone=GMT`,
      { signal },
    );
    if (!r.ok) throw new ProviderError('http', `The weather model is unavailable right now (HTTP ${r.status}).`, r.status);
    return modelLocal(await r.json(), Date.now());
  }
  const point = (await nws(`${NWS_BASE}/points/${lat.toFixed(4)},${lon.toFixed(4)}`, signal)) as { properties?: Record<string, unknown> } | null;
  if (!point?.properties) return null;
  const gridUrl = sameHost(point.properties.forecastGridData);
  const stUrl = sameHost(point.properties.observationStations);
  const [gridBody, stBody] = await Promise.all([gridUrl ? nws(gridUrl, signal).catch(() => null) : null, withObs && stUrl ? nws(stUrl, signal).catch(() => null) : null]);
  const grid: Record<string, SeriesValue[]> = {};
  for (const k of GRID_LAYERS) grid[k] = gridBody ? parseGridSeries(gridBody, k) : [];
  let station: Station | null = null;
  let obs: Obs[] = [];
  const feats = (stBody as { features?: { properties?: Record<string, unknown>; geometry?: { coordinates?: number[] } }[] } | null)?.features ?? [];
  for (const f of feats.slice(0, 3)) {
    const id = f.properties?.stationIdentifier;
    if (typeof id !== 'string' || !/^[A-Z0-9]{3,6}$/.test(id)) continue;
    const c = f.geometry?.coordinates;
    const o = parseObservations(await nws(`${NWS_BASE}/stations/${id}/observations?limit=80`, signal).catch(() => null));
    if (o.length >= 6) {
      station = { id, name: typeof f.properties?.name === 'string' ? f.properties.name : id, km: c && c.length >= 2 ? haversineKm(lat, lon, c[1]!, c[0]!) : 0 };
      obs = o;
      break;
    }
  }
  return { station, obs, grid, source: 'nws' };
}

/** Hourly values from a grid layer for the next `hours` hours. */
export function hourly(s: SeriesValue[], from: number, hours: number): { t: number; v: number | null }[] {
  const out: { t: number; v: number | null }[] = [];
  const h0 = Math.floor(from / 3_600_000) * 3_600_000;
  for (let i = 0; i < hours; i++) {
    const t = h0 + i * 3_600_000;
    out.push({ t, v: s.find((x) => t >= x.start && t < x.end)?.value ?? null });
  }
  return out;
}

// ---------- Pressure, humidity, wind, visibility ----------

export const hpaToInHg = (h: number) => h * 0.0295300;
export const cToF = (c: number) => (c * 9) / 5 + 32;
export const kmhToMph = (k: number) => k * 0.621371;

/** Three-hour pressure tendency, in the terms forecasters use. */
export function tendency(obs: Obs[]): { change: number; word: string } | null {
  const last = [...obs].reverse().find((o) => o.pressHpa !== null);
  if (!last) return null;
  const before = [...obs].reverse().find((o) => o.pressHpa !== null && last.t - o.t >= 2.5 * 3_600_000 && last.t - o.t <= 4 * 3_600_000);
  if (!before) return null;
  const change = last.pressHpa! - before.pressHpa!;
  const a = Math.abs(change);
  const word = a < 1 ? 'steady' : `${a >= 3 ? 'quickly ' : ''}${change > 0 ? 'rising' : 'falling'}`;
  return { change, word };
}

/** What a barometer reading usually means (inHg at sea level). */
export function pressureWord(inHg: number): string {
  if (inHg >= 30.2) return 'High: usually settled, dry weather';
  if (inHg >= 29.8) return 'Normal';
  if (inHg >= 29.5) return 'Low: unsettled weather is likely';
  return 'Very low: a strong storm is nearby';
}

/** Dew point comfort, °F, on the scale the National Weather Service uses in its outreach. */
export function dewComfort(dewF: number): { label: string; tone: string } {
  if (dewF < 40) return { label: 'Dry', tone: '#4f6fd8' };
  if (dewF < 55) return { label: 'Comfortable', tone: '#2e9d4f' };
  if (dewF < 60) return { label: 'Pleasant, a little humid', tone: '#7aa83a' };
  if (dewF < 65) return { label: 'Sticky', tone: '#c99a1d' };
  if (dewF < 70) return { label: 'Muggy', tone: '#e0782a' };
  if (dewF < 75) return { label: 'Oppressive', tone: '#c0271a' };
  return { label: 'Miserable', tone: '#8a1538' };
}

/** Beaufort force from wind speed in mph. */
export function beaufort(mph: number): { force: number; label: string } {
  const limits = [1, 4, 8, 13, 19, 25, 32, 39, 47, 55, 64, 73];
  const labels = ['Calm', 'Light air', 'Light breeze', 'Gentle breeze', 'Moderate breeze', 'Fresh breeze', 'Strong breeze', 'Near gale', 'Gale', 'Strong gale', 'Storm', 'Violent storm', 'Hurricane force'];
  const force = limits.findIndex((l) => mph < l);
  const f = force === -1 ? 12 : force;
  return { force: f, label: labels[f]! };
}

export const COMPASS16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
export const compass16 = (deg: number) => COMPASS16[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16]!;

/** Visibility in miles with fog terms: under 1/4 mile is dense fog, under 1 mile fog. */
export function visWord(m: number): string {
  const mi = m / 1609.344;
  if (mi < 0.25) return 'Dense fog';
  if (mi < 1) return 'Fog';
  if (mi < 3) return 'Mist or haze';
  if (mi < 7) return 'Slightly hazy';
  return 'Clear';
}

// ---------- Earthquake risk ----------

/** Peak ground acceleration (g) to Modified Mercalli intensity (Worden et al. 2012, California). */
export function pgaToMmi(g: number): number {
  const cms2 = g * 980.665;
  if (cms2 <= 0) return 1;
  const low = 1.78 + 1.55 * Math.log10(cms2);
  return Math.max(1, Math.min(10, low <= 4.22 ? low : -1.6 + 3.7 * Math.log10(cms2)));
}

export const SDC: Record<string, string> = {
  A: 'Very low: strong shaking is not expected.',
  B: 'Low: moderate shaking is possible.',
  C: 'Moderate: strong shaking is possible.',
  D: 'High: very strong shaking is possible.',
  E: 'Very high: next to a major active fault.',
  F: 'Very high: next to a major active fault.',
};

export function parseNehrp(body: unknown): { pgaG: number; sdc: string | null } | null {
  const d = (body as { response?: { data?: Record<string, unknown> } })?.response?.data;
  const pga = d?.pgam;
  if (typeof pga !== 'number' || !Number.isFinite(pga)) return null;
  return { pgaG: pga, sdc: typeof d?.sdc === 'string' ? d.sdc : null };
}

// ---------- FEMA disaster declarations ----------

export interface Declaration {
  number: number;
  type: string;
  incident: string;
  title: string;
  date: string;
  programs: string[];
  /** Individuals and Households (or Individual Assistance) help was approved. */
  households: boolean;
  /** Incident period (YYYY-MM-DD); end is null while FEMA lists it as ongoing. */
  begin: string | null;
  end: string | null;
  /** Last day households could apply (YYYY-MM-DD), when FEMA has set one. */
  lastIaDate: string | null;
}

const day = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null);

export function parseDeclarations(body: unknown): Declaration[] {
  const list = (body as { DisasterDeclarationsSummaries?: unknown })?.DisasterDeclarationsSummaries;
  if (!Array.isArray(list)) return [];
  const seen = new Set<number>();
  const out: Declaration[] = [];
  for (const d of list as Record<string, unknown>[]) {
    const n = Number(d.disasterNumber);
    if (!Number.isFinite(n) || seen.has(n)) continue;
    seen.add(n);
    const programs = [d.ihProgramDeclared && 'Help for households', d.iaProgramDeclared && 'Help for households', d.paProgramDeclared && 'Public repairs', d.hmProgramDeclared && 'Hazard reduction'].filter(
      (x, i, a): x is string => typeof x === 'string' && a.indexOf(x) === i,
    );
    out.push({
      number: n,
      type: typeof d.declarationType === 'string' ? d.declarationType : '',
      incident: typeof d.incidentType === 'string' ? d.incidentType : 'Other',
      title: typeof d.declarationTitle === 'string' ? d.declarationTitle : '',
      date: typeof d.declarationDate === 'string' ? d.declarationDate.slice(0, 10) : '',
      programs,
      households: d.ihProgramDeclared === true || d.iaProgramDeclared === true,
      begin: day(d.incidentBeginDate),
      end: day(d.incidentEndDate),
      lastIaDate: day(d.lastIAFilingDate),
    });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

export const DECL_TYPE: Record<string, string> = { DR: 'Major disaster', EM: 'Emergency', FM: 'Fire management' };

/** "SEVERE STORMS AND FLOODING" → "Severe storms and flooding". */
export const sentence = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : s).replace(/\bcovid-19\b/i, 'COVID-19');
