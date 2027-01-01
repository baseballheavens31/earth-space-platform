import { offsetName, type ZoneGuess } from './tzFromCoords';

/** A short list of places with their time zones, so times can be shown in the place's own local time. */
export interface Place {
  id: string;
  name: string;
  lat: number;
  lon: number;
  /**
   * IANA time zone (or Etc/GMT±N at sea). For custom coordinates it is guessed from the coordinates
   * (`zoneGuess` says how, see tzFromCoords.ts); null only until that guess has loaded, when the viewer's zone is used.
   */
  tz: string | null;
  /** Set when `tz` was guessed from coordinates rather than known. */
  zoneGuess?: ZoneGuess;
}

export const PLACES: Place[] = [
  { id: 'new-york', name: 'New York', lat: 40.7128, lon: -74.006, tz: 'America/New_York' },
  { id: 'chicago', name: 'Chicago', lat: 41.8781, lon: -87.6298, tz: 'America/Chicago' },
  { id: 'denver', name: 'Denver', lat: 39.7392, lon: -104.9903, tz: 'America/Denver' },
  { id: 'los-angeles', name: 'Los Angeles', lat: 34.0522, lon: -118.2437, tz: 'America/Los_Angeles' },
  { id: 'anchorage', name: 'Anchorage', lat: 61.2181, lon: -149.9003, tz: 'America/Anchorage' },
  { id: 'honolulu', name: 'Honolulu', lat: 21.3069, lon: -157.8583, tz: 'Pacific/Honolulu' },
  { id: 'toronto', name: 'Toronto', lat: 43.6532, lon: -79.3832, tz: 'America/Toronto' },
  { id: 'montreal', name: 'Montreal', lat: 45.5019, lon: -73.5674, tz: 'America/Toronto' },
  { id: 'mexico-city', name: 'Mexico City', lat: 19.4326, lon: -99.1332, tz: 'America/Mexico_City' },
  { id: 'sao-paulo', name: 'São Paulo', lat: -23.5505, lon: -46.6333, tz: 'America/Sao_Paulo' },
  { id: 'rio-de-janeiro', name: 'Rio de Janeiro', lat: -22.9068, lon: -43.1729, tz: 'America/Sao_Paulo' },
  { id: 'buenos-aires', name: 'Buenos Aires', lat: -34.6037, lon: -58.3816, tz: 'America/Argentina/Buenos_Aires' },
  { id: 'santiago', name: 'Santiago', lat: -33.4489, lon: -70.6693, tz: 'America/Santiago' },
  { id: 'bogota', name: 'Bogotá', lat: 4.711, lon: -74.0721, tz: 'America/Bogota' },
  { id: 'lima', name: 'Lima', lat: -12.0464, lon: -77.0428, tz: 'America/Lima' },
  { id: 'london', name: 'London', lat: 51.5074, lon: -0.1278, tz: 'Europe/London' },
  { id: 'madrid', name: 'Madrid', lat: 40.4168, lon: -3.7038, tz: 'Europe/Madrid' },
  { id: 'lisbon', name: 'Lisbon', lat: 38.7223, lon: -9.1393, tz: 'Europe/Lisbon' },
  { id: 'paris', name: 'Paris', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris' },
  { id: 'brussels', name: 'Brussels', lat: 50.8503, lon: 4.3517, tz: 'Europe/Brussels' },
  { id: 'berlin', name: 'Berlin', lat: 52.52, lon: 13.405, tz: 'Europe/Berlin' },
  { id: 'vienna', name: 'Vienna', lat: 48.2082, lon: 16.3738, tz: 'Europe/Vienna' },
  { id: 'zurich', name: 'Zurich', lat: 47.3769, lon: 8.5417, tz: 'Europe/Zurich' },
  { id: 'reykjavik', name: 'Reykjavík', lat: 64.1466, lon: -21.9426, tz: 'Atlantic/Reykjavik' },
  { id: 'cairo', name: 'Cairo', lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo' },
  { id: 'nairobi', name: 'Nairobi', lat: -1.2921, lon: 36.8219, tz: 'Africa/Nairobi' },
  { id: 'mumbai', name: 'Mumbai', lat: 19.076, lon: 72.8777, tz: 'Asia/Kolkata' },
  { id: 'singapore', name: 'Singapore', lat: 1.3521, lon: 103.8198, tz: 'Asia/Singapore' },
  { id: 'tokyo', name: 'Tokyo', lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo' },
  { id: 'sydney', name: 'Sydney', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney' },
  { id: 'auckland', name: 'Auckland', lat: -36.8485, lon: 174.7633, tz: 'Pacific/Auckland' },
  { id: 'tromso', name: 'Tromsø', lat: 69.6492, lon: 18.9553, tz: 'Europe/Oslo' },
];

/** The preset whose time zone matches the viewer's, if any: a reasonable default without asking for location. */
export function placeForTimeZone(tz: string | undefined): Place | null {
  return PLACES.find((p) => p.tz === tz) ?? null;
}

/** Start of the local calendar day containing `at`, in time zone `tz` (or the viewer's zone). */
export function startOfLocalDay(at: Date, tz: string | null): Date {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz ?? undefined,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const secondsIntoDay = get('hour') * 3600 + get('minute') * 60 + get('second');
  return new Date(Math.floor(at.getTime() / 1000) * 1000 - secondsIntoDay * 1000);
}

export function formatClock(d: Date | null, tz: string | null): string {
  if (!d) return 'none';
  return new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' }).format(d);
}

export function formatDayTime(d: Date, tz: string | null): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: tz ?? undefined,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(d);
}

export function zoneLabel(tz: string | null, at: Date): string {
  // A longitude zone guessed at sea (tzFromCoords.ts): "UTC−2", not the reversed Etc/GMT+2 or "GMT-2".
  if (tz?.startsWith('Etc/GMT')) return offsetName(tz);
  const name = new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, timeZoneName: 'short' })
    .formatToParts(at)
    .find((p) => p.type === 'timeZoneName')?.value;
  return name ?? 'local time';
}

/** Query string that selects this place on any page (?place=id, or ?lat=&lon=&name=). */
export function placeQuery(p: Place): string {
  const q = new URLSearchParams();
  if (p.id !== 'custom') q.set('place', p.id);
  else {
    q.set('lat', String(p.lat));
    q.set('lon', String(p.lon));
    if (p.name) q.set('name', p.name);
  }
  return q.toString();
}
