/**
 * Forecast data from the US National Weather Service (public domain): the 7-day forecast, the hourly
 * forecast and the forecast grid (we use sky cover), plus two calculations built on them: a clear-sky UV index
 * adjusted for cloud, and a nightly stargazing score.
 */
import { ProviderError } from '../types';
import { inNwsCoverage, NWS_DEFAULT_BASE, nwsPointUrl, parseForecast, type ForecastPeriod } from './nws';

export interface NwsLinks {
  forecast: string;
  hourly: string;
  grid: string;
  city: string | null;
  state: string | null;
  timeZone: string | null;
}

/** The three forecast links from /points, each checked to be on the same NWS host. */
export function parsePointLinks(json: unknown, base = NWS_DEFAULT_BASE): NwsLinks {
  const p = ((json ?? {}) as { properties?: Record<string, unknown> }).properties ?? {};
  const origin = new URL(base).origin;
  const link = (v: unknown) => {
    if (typeof v !== 'string') return null;
    try {
      return new URL(v).origin === origin ? v : null;
    } catch {
      return null;
    }
  };
  const forecast = link(p.forecast);
  const hourly = link(p.forecastHourly);
  const grid = link(p.forecastGridData);
  if (!forecast || !hourly || !grid)
    throw new ProviderError('schema', 'The National Weather Service did not return forecast links for this place.');
  const rel = ((p.relativeLocation as { properties?: Record<string, unknown> } | undefined)?.properties ?? {}) as Record<string, unknown>;
  const s = (v: unknown) => (typeof v === 'string' && v ? v : null);
  return { forecast, hourly, grid, city: s(rel.city), state: s(rel.state), timeZone: s(p.timeZone) };
}

export interface SeriesValue {
  start: number;
  end: number;
  value: number;
}

/** "2026-12-19T22:00:00+00:00/PT3H" -> [start, end] in ms. Supports D, H and M durations. */
export function parseValidTime(v: string): [number, number] | null {
  const [t, d] = v.split('/');
  const start = Date.parse(t ?? '');
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/.exec(d ?? '');
  if (!Number.isFinite(start) || !m) return null;
  const ms = ((Number(m[1] ?? 0) * 24 + Number(m[2] ?? 0)) * 60 + Number(m[3] ?? 0)) * 60_000;
  return ms > 0 ? [start, start + ms] : null;
}

/** One layer of the forecast grid (e.g. skyCover, percent) as time ranges. */
export function parseGridSeries(json: unknown, layer: string): SeriesValue[] {
  const values = (((json ?? {}) as { properties?: Record<string, { values?: unknown }> }).properties?.[layer]?.values ?? []) as unknown[];
  return values.flatMap((v) => {
    const o = v as { validTime?: unknown; value?: unknown };
    const r = typeof o.validTime === 'string' ? parseValidTime(o.validTime) : null;
    return r && typeof o.value === 'number' ? [{ start: r[0], end: r[1], value: o.value }] : [];
  });
}

export const seriesAt = (s: SeriesValue[], t: number): number | null => s.find((v) => t >= v.start && t < v.end)?.value ?? null;

/**
 * Totals of an amount layer (e.g. snowfallAmount, mm) for each window [starts[i], starts[i+1]). A grid value
 * covering several hours is split between windows in proportion to the overlap. Null when no forecast covers
 * any of the window.
 */
export function amountByWindow(s: SeriesValue[], starts: number[]): (number | null)[] {
  return starts.slice(0, -1).map((a, i) => {
    const b = starts[i + 1]!;
    let total = 0;
    let covered = false;
    for (const v of s) {
      const overlap = Math.min(b, v.end) - Math.max(a, v.start);
      if (overlap <= 0 || v.end <= v.start) continue;
      covered = true;
      total += (v.value * overlap) / (v.end - v.start);
    }
    return covered ? total : null;
  });
}

export interface NwsWeather {
  links: NwsLinks;
  periods: ForecastPeriod[];
  hourly: ForecastPeriod[];
  skyCover: SeriesValue[];
  /** Expected new snow, millimetres per grid period (NWS snowfallAmount). */
  snowfall: SeriesValue[];
  /** "Feels like" temperature in °C (NWS apparentTemperature: heat index when hot, wind chill when cold). */
  apparent: SeriesValue[];
  /** Grid layers for the hourly table: percent, °C, km/h and mm of rain or melted snow. */
  humidity?: SeriesValue[];
  dewpoint?: SeriesValue[];
  gust?: SeriesValue[];
  rain?: SeriesValue[];
  updated: string | null;
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(url, { signal, headers: { Accept: 'application/geo+json' } });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach the National Weather Service. Check your connection and try again.');
  }
  if (!res.ok) throw new ProviderError('http', `The National Weather Service responded with an error (HTTP ${res.status}).`, res.status);
  return res.json();
}

/** Everything for one US place, or null outside NWS coverage. */
export async function fetchNwsWeather(lat: number, lon: number, signal?: AbortSignal, base = NWS_DEFAULT_BASE): Promise<NwsWeather | null> {
  if (!inNwsCoverage(lat, lon)) return null;
  let point: unknown;
  try {
    point = await getJson(nwsPointUrl(lat, lon, base), signal);
  } catch (err) {
    if ((err as ProviderError).status === 404) return null;
    throw err;
  }
  const links = parsePointLinks(point, base);
  const [daily, hourly, grid] = await Promise.all([
    getJson(links.forecast, signal),
    getJson(links.hourly, signal),
    getJson(links.grid, signal).catch(() => null),
  ]);
  const d = parseForecast(daily);
  return {
    links,
    periods: d.periods,
    hourly: parseForecast(hourly).periods,
    skyCover: grid ? parseGridSeries(grid, 'skyCover') : [],
    snowfall: grid ? parseGridSeries(grid, 'snowfallAmount') : [],
    apparent: grid ? parseGridSeries(grid, 'apparentTemperature') : [],
    humidity: grid ? parseGridSeries(grid, 'relativeHumidity') : [],
    dewpoint: grid ? parseGridSeries(grid, 'dewpoint') : [],
    gust: grid ? parseGridSeries(grid, 'windGust') : [],
    rain: grid ? parseGridSeries(grid, 'quantitativePrecipitation') : [],
    updated: d.updated,
  };
}

/**
 * Clear-sky UV index from the Sun's altitude (Madronich's approximation, UVI ≈ 12.5 μ^2.42, μ = cos of the
 * solar zenith angle), reduced for cloud with the Kasten–Czeplak factor 1 − 0.75·c^3.4 (c = cloud fraction).
 * An estimate: ozone, altitude, haze and snow also matter.
 */
export function uvIndex(sunAltitudeDeg: number, cloudPercent: number | null = null): number {
  if (sunAltitudeDeg <= 0) return 0;
  const mu = Math.sin((sunAltitudeDeg * Math.PI) / 180);
  const clear = 12.5 * mu ** 2.42;
  const c = cloudPercent === null ? 0 : Math.max(0, Math.min(1, cloudPercent / 100));
  return clear * (1 - 0.75 * c ** 3.4);
}

/** WHO categories. */
export function uvCategory(uvi: number): { label: string; advice: string } {
  const u = Math.round(uvi);
  if (u <= 2) return { label: 'Low', advice: 'No protection needed for most people.' };
  if (u <= 5) return { label: 'Moderate', advice: 'Seek shade around midday; wear a hat and sunscreen.' };
  if (u <= 7) return { label: 'High', advice: 'Protection needed: shade, hat, sunglasses and sunscreen, and less time in the midday sun.' };
  if (u <= 10) return { label: 'Very high', advice: 'Extra protection: avoid the midday sun and cover up.' };
  return { label: 'Extreme', advice: 'Avoid being outside around midday; unprotected skin burns very quickly.' };
}

export interface NightScore {
  /** Start of astronomical darkness, end of it. */
  darkStart: Date;
  darkEnd: Date;
  /** 0 to 100, higher is better. */
  score: number;
  label: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  /** Mean sky cover during darkness (percent), null if unknown (outside the US or beyond the forecast). */
  cloud: number | null;
  /** Moon's lit fraction and the share of the dark hours it is above the horizon. */
  moonLit: number;
  moonUpShare: number;
}

/**
 * Score a night: clouds count for 70 points and moonlight for 30. Without a cloud forecast the score uses
 * moonlight only, scaled to 100, and says so.
 */
export function scoreNight(cloud: number | null, moonLit: number, moonUpShare: number): Pick<NightScore, 'score' | 'label'> {
  // Clouds and moonlight multiply: a clear sky under a full Moon only shows the brightest stars, and no Moon
  // helps under thick cloud. A full Moon up all night costs 70% of the score.
  const moonlight = Math.max(0, Math.min(1, moonLit * moonUpShare));
  const clear = cloud === null ? 1 : 1 - Math.min(100, Math.max(0, cloud)) / 100;
  const score = Math.round(clear * (1 - 0.7 * moonlight) * 100);
  return { score, label: score >= 75 ? 'Excellent' : score >= 55 ? 'Good' : score >= 35 ? 'Fair' : 'Poor' };
}
