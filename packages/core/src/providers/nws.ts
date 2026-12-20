/**
 * US forecasts and official alerts from the National Weather Service API (api.weather.gov). Read by
 * the browser (CORS *). NWS asks server-side callers for a User-Agent with contact details; browsers
 * send their own and cannot override it. Places outside the US get no data (the points lookup 404s).
 */
import { ProviderError } from '../types';

import { NWS_DEFAULT_BASE } from '../endpoints';
export { NWS_DEFAULT_BASE };

export interface NwsPoint {
  forecastUrl: string;
  office: string | null;
  timeZone: string | null;
  city: string | null;
  state: string | null;
}

export interface ForecastPeriod {
  name: string;
  start: string;
  end: string;
  isDaytime: boolean;
  temperature: number;
  temperatureUnit: 'F' | 'C';
  wind: string;
  shortForecast: string;
  detailedForecast: string;
  precipChance: number | null;
}

export type AlertSeverity = 'Extreme' | 'Severe' | 'Moderate' | 'Minor' | 'Unknown';
export interface NwsAlert {
  id: string;
  event: string;
  headline: string | null;
  severity: AlertSeverity;
  urgency: string | null;
  certainty: string | null;
  sent: string | null;
  onset: string | null;
  ends: string | null;
  expires: string | null;
  sender: string | null;
  area: string | null;
  description: string | null;
  instruction: string | null;
}

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);
const iso = (v: unknown) => {
  const s = str(v);
  const t = s ? Date.parse(s) : NaN;
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
};
const SEVERITIES: AlertSeverity[] = ['Extreme', 'Severe', 'Moderate', 'Minor', 'Unknown'];

// Rough boxes around the areas NWS forecasts for: the lower 48, Alaska (both sides of 180°), Hawaii,
// Puerto Rico and the Virgin Islands, Guam and the Northern Marianas, American Samoa. Places outside
// are not looked up at all; places inside a box but outside coverage (parts of Canada and Mexico) get
// NWS's own "no data" answer, which is handled.
const NWS_BOXES: [number, number, number, number][] = [
  [24, 50, -125, -66],
  [51, 72, -180, -129],
  [51, 56, 172, 180],
  [18, 23, -161, -154],
  [17.5, 18.8, -68, -64.3],
  [13, 21, 144, 147],
  [-15, -11, -172, -168],
];
export const inNwsCoverage = (lat: number, lon: number) => NWS_BOXES.some(([s, n, w, e]) => lat >= s && lat <= n && lon >= w && lon <= e);

/** NWS redirects coordinates with more than four decimals; round first. */
export const nwsPointUrl = (lat: number, lon: number, base = NWS_DEFAULT_BASE) => `${base}/points/${lat.toFixed(4)},${lon.toFixed(4)}`;
export const nwsAlertsUrl = (lat: number, lon: number, base = NWS_DEFAULT_BASE) =>
  `${base}/alerts/active?status=actual&point=${lat.toFixed(4)},${lon.toFixed(4)}`;

export function parsePoint(json: unknown, base = NWS_DEFAULT_BASE): NwsPoint {
  const p = ((json ?? {}) as { properties?: Record<string, unknown> }).properties ?? {};
  const forecastUrl = str(p.forecast);
  // Only follow forecast links on the same NWS host, so a bad record cannot send the browser elsewhere.
  if (!forecastUrl || new URL(forecastUrl).origin !== new URL(base).origin) {
    throw new ProviderError('schema', 'The National Weather Service did not return a forecast link for this place.');
  }
  const rel = ((p.relativeLocation as { properties?: Record<string, unknown> } | undefined)?.properties ?? {}) as Record<string, unknown>;
  return { forecastUrl, office: str(p.gridId), timeZone: str(p.timeZone), city: str(rel.city), state: str(rel.state) };
}

export function parseForecast(json: unknown): { periods: ForecastPeriod[]; updated: string | null } {
  const p = ((json ?? {}) as { properties?: Record<string, unknown> }).properties;
  if (!p || !Array.isArray(p.periods)) throw new ProviderError('schema', 'The forecast came back in an unexpected format.');
  const periods: ForecastPeriod[] = [];
  for (const r of p.periods as Record<string, unknown>[]) {
    const start = iso(r?.startTime);
    const end = iso(r?.endTime);
    // Hourly periods come with an empty name; the 7-day ones are named ("Tonight", "Monday").
    const name = str(r?.name) ?? '';
    if (!start || !end || typeof r.temperature !== 'number') continue;
    const pop = (r.probabilityOfPrecipitation as { value?: unknown } | undefined)?.value;
    periods.push({
      name,
      start,
      end,
      isDaytime: r.isDaytime === true,
      temperature: r.temperature,
      temperatureUnit: r.temperatureUnit === 'C' ? 'C' : 'F',
      wind: [str(r.windSpeed), str(r.windDirection)].filter(Boolean).join(' '),
      shortForecast: str(r.shortForecast) ?? '',
      detailedForecast: str(r.detailedForecast) ?? '',
      precipChance: typeof pop === 'number' ? pop : null,
    });
  }
  return { periods, updated: iso(p.updateTime) ?? iso(p.generatedAt) };
}

export function parseAlerts(json: unknown): NwsAlert[] {
  const f = ((json ?? {}) as { features?: unknown }).features;
  if (!Array.isArray(f)) throw new ProviderError('schema', 'Weather alerts came back in an unexpected format.');
  const out: NwsAlert[] = [];
  for (const feat of f as { properties?: Record<string, unknown> }[]) {
    const p = feat?.properties;
    const id = str(p?.id);
    const event = str(p?.event);
    if (!p || !id || !event || str(p.status) !== 'Actual') continue;
    const sev = str(p.severity) as AlertSeverity | null;
    out.push({
      id,
      event,
      headline: str(p.headline),
      severity: sev && SEVERITIES.includes(sev) ? sev : 'Unknown',
      urgency: str(p.urgency),
      certainty: str(p.certainty),
      sent: iso(p.sent),
      onset: iso(p.onset),
      ends: iso(p.ends),
      expires: iso(p.expires),
      sender: str(p.senderName),
      area: str(p.areaDesc),
      description: str(p.description),
      instruction: str(p.instruction),
    });
  }
  return out.sort((a, b) => SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity) || (b.sent ?? '').localeCompare(a.sent ?? ''));
}

async function getNws(url: string, signal?: AbortSignal): Promise<Response> {
  try {
    return await fetch(url, { signal, headers: { Accept: 'application/geo+json' } });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach the National Weather Service. Check your connection and try again.');
  }
}

/** Forecast for a US place, or null outside NWS coverage. */
export async function fetchNwsForecast(lat: number, lon: number, signal?: AbortSignal, base = NWS_DEFAULT_BASE) {
  if (!inNwsCoverage(lat, lon)) return null;
  const pr = await getNws(nwsPointUrl(lat, lon, base), signal);
  if (pr.status === 404) return null;
  if (!pr.ok) throw new ProviderError('http', `The National Weather Service responded with an error (HTTP ${pr.status}).`, pr.status);
  const point = parsePoint(await pr.json(), base);
  const fr = await getNws(point.forecastUrl, signal);
  if (!fr.ok)
    throw new ProviderError('http', `The National Weather Service forecast is unavailable right now (HTTP ${fr.status}).`, fr.status);
  return { point, ...parseForecast(await fr.json()) };
}

export async function fetchNwsAlerts(lat: number, lon: number, signal?: AbortSignal, base = NWS_DEFAULT_BASE): Promise<NwsAlert[]> {
  if (!inNwsCoverage(lat, lon)) return [];
  const r = await getNws(nwsAlertsUrl(lat, lon, base), signal);
  if (!r.ok) throw new ProviderError('http', `Weather alerts are unavailable right now (HTTP ${r.status}).`, r.status);
  return parseAlerts(await r.json());
}

export const SEVERE_EVENTS = ['Tornado Warning', 'Tornado Watch', 'Severe Thunderstorm Warning', 'Severe Thunderstorm Watch'] as const;

/** Active alerts of the given types anywhere in the US. */
export async function fetchNwsAlertsByEvent(events: readonly string[], signal?: AbortSignal, base = NWS_DEFAULT_BASE): Promise<NwsAlert[]> {
  const r = await getNws(`${base}/alerts/active?status=actual&event=${events.map(encodeURIComponent).join(',')}`, signal);
  if (!r.ok) throw new ProviderError('http', `Weather alerts are unavailable right now (HTTP ${r.status}).`, r.status);
  return parseAlerts(await r.json());
}
