/**
 * Solar and lunar eclipses, computed with astronomy-engine (MIT). No network: every result is a
 * calculation, checked in tests against NASA's eclipse catalogue (Espenak) to within two minutes.
 *
 * NASA lists times in Terrestrial Dynamical Time (TD); astronomy-engine works in UT. They differ by
 * Delta T, about 69 to 70 seconds in the 2020s.
 */
import * as A from 'astronomy-engine';

export type SolarKind = 'partial' | 'annular' | 'total' | 'hybrid';
export type LunarKind = 'penumbral' | 'partial' | 'total';

const kindOf = (k: A.EclipseKind) => String(k).toLowerCase() as SolarKind & LunarKind;

export interface SolarEclipse {
  kind: SolarKind;
  /** Time of greatest eclipse. */
  peak: Date;
  /** Where on Earth the eclipse is greatest; null for partial eclipses, whose shadow axis misses Earth. */
  latitude: number | null;
  longitude: number | null;
}

export interface LunarEclipse {
  kind: LunarKind;
  peak: Date;
  /** Fraction of the Moon's disc in the dark umbra at peak (1 when total, 0 when penumbral). */
  obscuration: number;
  /** Phase start and end. Penumbral is always present; partial and total only if reached. */
  penumbral: { start: Date; end: Date };
  partial: { start: Date; end: Date } | null;
  total: { start: Date; end: Date } | null;
}

const around = (peak: A.AstroTime, halfMinutes: number) =>
  halfMinutes > 0 ? { start: peak.AddDays(-halfMinutes / 1440).date, end: peak.AddDays(halfMinutes / 1440).date } : null;

/**
 * Hybrid solar eclipses from 1901 to 2100, by the UT date of greatest eclipse, from NASA's Five Millennium Catalog of
 * Solar Eclipses (Espenak and Meeus; eclipse.gsfc.nasa.gov/SEcat5/SE1901-2000.html and SE2001-2100.html, types H, H2
 * and H3). A hybrid is total along part of its path and annular along the rest, because the curve of the Earth brings
 * some places close enough to the Moon to fall inside its dark shadow. astronomy-engine classifies a central eclipse
 * only at the point of greatest eclipse, so it reports every hybrid as total (or annular); these dates override that.
 * None of them falls within an hour of midnight UT, so the date is unambiguous.
 */
export const HYBRID_SOLAR_ECLIPSES: readonly string[] = [
  '1908-12-23',
  '1909-06-17',
  '1912-04-17',
  '1930-04-28',
  '1986-10-03',
  '1987-03-29',
  '2005-04-08',
  '2013-11-03',
  '2023-04-20',
  '2031-11-14',
  '2049-11-25',
  '2050-05-20',
  '2067-12-06',
];
const HYBRID = new Set(HYBRID_SOLAR_ECLIPSES);

/** The type NASA gives a global solar eclipse: astronomy-engine's, except for the hybrids above. */
export function solarKindOf(kind: A.EclipseKind, peak: Date): SolarKind {
  return kind !== A.EclipseKind.Partial && HYBRID.has(peak.toISOString().slice(0, 10)) ? 'hybrid' : kindOf(kind);
}

export function upcomingSolarEclipses(from: Date, count = 6): SolarEclipse[] {
  const out: SolarEclipse[] = [];
  let e = A.SearchGlobalSolarEclipse(from);
  while (out.length < count) {
    const central = e.kind !== A.EclipseKind.Partial;
    out.push({
      kind: solarKindOf(e.kind, e.peak.date),
      peak: e.peak.date,
      latitude: central ? (e.latitude ?? null) : null,
      longitude: central ? (e.longitude ?? null) : null,
    });
    e = A.NextGlobalSolarEclipse(e.peak);
  }
  return out;
}

export function upcomingLunarEclipses(from: Date, count = 6): LunarEclipse[] {
  const out: LunarEclipse[] = [];
  let e = A.SearchLunarEclipse(from);
  while (out.length < count) {
    out.push({
      kind: kindOf(e.kind),
      peak: e.peak.date,
      obscuration: e.obscuration,
      penumbral: around(e.peak, e.sd_penum)!,
      partial: around(e.peak, e.sd_partial),
      total: around(e.peak, e.sd_total),
    });
    e = A.NextLunarEclipse(e.peak);
  }
  return out;
}

export type Visibility = 'all' | 'part' | 'none';

export interface LunarView {
  visibility: Visibility;
  /** Moon's altitude in degrees at greatest eclipse. */
  peakAltitude: number;
}

/**
 * How much of a lunar eclipse can be seen from a place: the Moon must be above the horizon. For
 * penumbral eclipses (barely noticeable) the penumbral phase counts; otherwise the umbral phases.
 */
export function lunarEclipseView(e: LunarEclipse, lat: number, lon: number): LunarView {
  const obs = new A.Observer(lat, lon, 0);
  const alt = (t: Date) => {
    const eq = A.Equator(A.Body.Moon, t, obs, true, true);
    return A.Horizon(t, obs, eq.ra, eq.dec, 'normal').altitude;
  };
  const span = e.partial ?? e.penumbral;
  const samples: number[] = [];
  const steps = 24;
  for (let i = 0; i <= steps; i += 1)
    samples.push(alt(new Date(span.start.getTime() + ((span.end.getTime() - span.start.getTime()) * i) / steps)));
  const up = samples.filter((a) => a > 0).length;
  return { visibility: up === 0 ? 'none' : up === samples.length ? 'all' : 'part', peakAltitude: alt(e.peak) };
}

export interface LocalSolarEclipse {
  kind: 'partial' | 'annular' | 'total';
  /** Fraction of the Sun's disc covered at the local peak (0 to 1). */
  obscuration: number;
  start: { time: Date; sunAltitude: number };
  peak: { time: Date; sunAltitude: number };
  end: { time: Date; sunAltitude: number };
  /** Total or annular phase, if the place is inside the central path. */
  central: { start: Date; end: Date } | null;
  /** Whether the Sun is up for all, part or none of the eclipse. */
  visibility: Visibility;
}

const ev = (e: A.EclipseEvent) => ({ time: e.time.date, sunAltitude: e.altitude });

/**
 * The next solar eclipses that can be seen from a place (Sun above the horizon for at least part of
 * the eclipse), searching up to `maxYears` ahead.
 */
export function localSolarEclipses(from: Date, lat: number, lon: number, count = 3, maxYears = 25): LocalSolarEclipse[] {
  const obs = new A.Observer(lat, lon, 0);
  const limit = from.getTime() + maxYears * 365.25 * 86_400_000;
  const out: LocalSolarEclipse[] = [];
  let e = A.SearchLocalSolarEclipse(from, obs);
  while (out.length < count && e.peak.time.date.getTime() < limit) {
    const alts = [e.partial_begin.altitude, e.peak.altitude, e.partial_end.altitude];
    // Start, peak and end are enough: within a few hours the Sun crosses the horizon at most once.
    const up = alts.filter((a) => a > 0).length;
    const visibility: Visibility = up === 0 ? 'none' : up === alts.length ? 'all' : 'part';
    if (visibility !== 'none') {
      out.push({
        kind: kindOf(e.kind) as LocalSolarEclipse['kind'],
        obscuration: e.obscuration,
        start: ev(e.partial_begin),
        peak: ev(e.peak),
        end: ev(e.partial_end),
        central: e.total_begin && e.total_end ? { start: e.total_begin.time.date, end: e.total_end.time.date } : null,
        visibility,
      });
    }
    e = A.NextLocalSolarEclipse(e.peak.time, obs);
  }
  return out;
}

/** URL slug for an eclipse: its UTC date of greatest eclipse, e.g. "2027-08-02". */
export const eclipseSlug = (peak: Date): string => peak.toISOString().slice(0, 10);

/**
 * NASA's central duration at greatest eclipse, in seconds (Five Millennium Canon, decade tables
 * eclipse.gsfc.nasa.gov/SEdecade/SEdecade2021.html and 2031.html). astronomy-engine uses a slightly different
 * lunar radius, so its durations run 3 to 8 seconds off NASA's; pages show these figures where they exist.
 */
export const NASA_CENTRAL_SECONDS: Record<string, number> = {
  '2027-02-06': 471, '2027-08-02': 383, '2028-01-26': 627, '2028-07-22': 310, '2030-06-01': 321,
  '2030-11-25': 224, '2031-05-21': 326, '2031-11-14': 68, '2032-05-09': 22, '2033-03-30': 157,
  '2034-03-20': 249, '2034-09-12': 178,
};

/**
 * What one particular solar eclipse (given by its time of greatest eclipse) looks like from a place, or
 * null if it cannot be seen there (outside the shadow, or the Sun is down throughout).
 */
export function solarEclipseAt(globalPeak: Date, lat: number, lon: number): LocalSolarEclipse | null {
  const obs = new A.Observer(lat, lon, 0);
  const e = A.SearchLocalSolarEclipse(new Date(globalPeak.getTime() - 86_400_000), obs);
  // The local peak is within a few hours of the global one when the place is in the shadow at all.
  if (Math.abs(e.peak.time.date.getTime() - globalPeak.getTime()) > 6 * 3_600_000) return null;
  const alts = [e.partial_begin.altitude, e.peak.altitude, e.partial_end.altitude];
  const up = alts.filter((a) => a > 0).length;
  if (up === 0) return null;
  return {
    kind: kindOf(e.kind) as LocalSolarEclipse['kind'],
    obscuration: e.obscuration,
    start: ev(e.partial_begin),
    peak: ev(e.peak),
    end: ev(e.partial_end),
    central: e.total_begin && e.total_end ? { start: e.total_begin.time.date, end: e.total_end.time.date } : null,
    visibility: up === alts.length ? 'all' : 'part',
  };
}

/** The solar or lunar eclipse whose greatest eclipse falls on this UTC date (slug), if any. */
export function eclipseOnDate(
  slug: string,
): { body: 'solar'; eclipse: SolarEclipse } | { body: 'lunar'; eclipse: LunarEclipse } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(slug)) return null;
  const day = new Date(`${slug}T00:00:00Z`);
  if (Number.isNaN(day.getTime())) return null;
  const solar = upcomingSolarEclipses(day, 1)[0]!;
  if (eclipseSlug(solar.peak) === slug) return { body: 'solar', eclipse: solar };
  const lunar = upcomingLunarEclipses(day, 1)[0]!;
  if (eclipseSlug(lunar.peak) === slug) return { body: 'lunar', eclipse: lunar };
  return null;
}

/** Cities used for eclipse time tables: big cities on every continent, plus ones near the 2027 and 2028 paths. */
export const ECLIPSE_CITIES: { name: string; country: string; lat: number; lon: number; tz: string }[] = [
  { name: 'New York', country: 'United States', lat: 40.7128, lon: -74.006, tz: 'America/New_York' },
  { name: 'Chicago', country: 'United States', lat: 41.8781, lon: -87.6298, tz: 'America/Chicago' },
  { name: 'Los Angeles', country: 'United States', lat: 34.0522, lon: -118.2437, tz: 'America/Los_Angeles' },
  { name: 'Mexico City', country: 'Mexico', lat: 19.4326, lon: -99.1332, tz: 'America/Mexico_City' },
  { name: 'Toronto', country: 'Canada', lat: 43.6532, lon: -79.3832, tz: 'America/Toronto' },
  { name: 'Bogotá', country: 'Colombia', lat: 4.711, lon: -74.0721, tz: 'America/Bogota' },
  { name: 'Lima', country: 'Peru', lat: -12.0464, lon: -77.0428, tz: 'America/Lima' },
  { name: 'Santiago', country: 'Chile', lat: -33.4489, lon: -70.6693, tz: 'America/Santiago' },
  { name: 'Buenos Aires', country: 'Argentina', lat: -34.6037, lon: -58.3816, tz: 'America/Argentina/Buenos_Aires' },
  { name: 'São Paulo', country: 'Brazil', lat: -23.5505, lon: -46.6333, tz: 'America/Sao_Paulo' },
  { name: 'Rio de Janeiro', country: 'Brazil', lat: -22.9068, lon: -43.1729, tz: 'America/Sao_Paulo' },
  { name: 'Porto Alegre', country: 'Brazil', lat: -30.0346, lon: -51.2177, tz: 'America/Sao_Paulo' },
  { name: 'Montevideo', country: 'Uruguay', lat: -34.9011, lon: -56.1645, tz: 'America/Montevideo' },
  { name: 'Reykjavík', country: 'Iceland', lat: 64.1466, lon: -21.9426, tz: 'Atlantic/Reykjavik' },
  { name: 'London', country: 'United Kingdom', lat: 51.5074, lon: -0.1278, tz: 'Europe/London' },
  { name: 'Lisbon', country: 'Portugal', lat: 38.7223, lon: -9.1393, tz: 'Europe/Lisbon' },
  { name: 'Madrid', country: 'Spain', lat: 40.4168, lon: -3.7038, tz: 'Europe/Madrid' },
  { name: 'Seville', country: 'Spain', lat: 37.3891, lon: -5.9845, tz: 'Europe/Madrid' },
  { name: 'Cádiz', country: 'Spain', lat: 36.527, lon: -6.2886, tz: 'Europe/Madrid' },
  { name: 'Málaga', country: 'Spain', lat: 36.7213, lon: -4.4214, tz: 'Europe/Madrid' },
  { name: 'Paris', country: 'France', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris' },
  { name: 'Rome', country: 'Italy', lat: 41.9028, lon: 12.4964, tz: 'Europe/Rome' },
  { name: 'Berlin', country: 'Germany', lat: 52.52, lon: 13.405, tz: 'Europe/Berlin' },
  { name: 'Munich', country: 'Germany', lat: 48.1372, lon: 11.5756, tz: 'Europe/Berlin' },
  { name: 'Vienna', country: 'Austria', lat: 48.2082, lon: 16.3738, tz: 'Europe/Vienna' },
  { name: 'Athens', country: 'Greece', lat: 37.9838, lon: 23.7275, tz: 'Europe/Athens' },
  { name: 'Istanbul', country: 'Türkiye', lat: 41.0082, lon: 28.9784, tz: 'Europe/Istanbul' },
  { name: 'Moscow', country: 'Russia', lat: 55.7558, lon: 37.6173, tz: 'Europe/Moscow' },
  { name: 'Tangier', country: 'Morocco', lat: 35.7595, lon: -5.834, tz: 'Africa/Casablanca' },
  { name: 'Casablanca', country: 'Morocco', lat: 33.5731, lon: -7.5898, tz: 'Africa/Casablanca' },
  { name: 'Algiers', country: 'Algeria', lat: 36.7538, lon: 3.0588, tz: 'Africa/Algiers' },
  { name: 'Tunis', country: 'Tunisia', lat: 36.8065, lon: 10.1815, tz: 'Africa/Tunis' },
  { name: 'Benghazi', country: 'Libya', lat: 32.1167, lon: 20.0667, tz: 'Africa/Tripoli' },
  { name: 'Cairo', country: 'Egypt', lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo' },
  { name: 'Luxor', country: 'Egypt', lat: 25.6872, lon: 32.6396, tz: 'Africa/Cairo' },
  { name: 'Abidjan', country: "Côte d'Ivoire", lat: 5.36, lon: -4.0083, tz: 'Africa/Abidjan' },
  { name: 'Lomé', country: 'Togo', lat: 6.1319, lon: 1.2228, tz: 'Africa/Lome' },
  { name: 'Lagos', country: 'Nigeria', lat: 6.5244, lon: 3.3792, tz: 'Africa/Lagos' },
  { name: 'Nairobi', country: 'Kenya', lat: -1.2921, lon: 36.8219, tz: 'Africa/Nairobi' },
  { name: 'Johannesburg', country: 'South Africa', lat: -26.2041, lon: 28.0473, tz: 'Africa/Johannesburg' },
  { name: 'Jeddah', country: 'Saudi Arabia', lat: 21.4858, lon: 39.1925, tz: 'Asia/Riyadh' },
  { name: 'Dubai', country: 'United Arab Emirates', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai' },
  { name: 'Mumbai', country: 'India', lat: 19.076, lon: 72.8777, tz: 'Asia/Kolkata' },
  { name: 'Singapore', country: 'Singapore', lat: 1.3521, lon: 103.8198, tz: 'Asia/Singapore' },
  { name: 'Beijing', country: 'China', lat: 39.9042, lon: 116.4074, tz: 'Asia/Shanghai' },
  { name: 'Tokyo', country: 'Japan', lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo' },
  { name: 'Perth', country: 'Australia', lat: -31.9505, lon: 115.8605, tz: 'Australia/Perth' },
  { name: 'Alice Springs', country: 'Australia', lat: -23.698, lon: 133.8807, tz: 'Australia/Darwin' },
  { name: 'Sydney', country: 'Australia', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney' },
  { name: 'Auckland', country: 'New Zealand', lat: -36.8485, lon: 174.7633, tz: 'Pacific/Auckland' },
  { name: 'Dunedin', country: 'New Zealand', lat: -45.8788, lon: 170.5028, tz: 'Pacific/Auckland' },
  { name: 'Honolulu', country: 'United States', lat: 21.3069, lon: -157.8583, tz: 'Pacific/Honolulu' },
];
