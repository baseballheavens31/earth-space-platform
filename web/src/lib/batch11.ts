import * as A from 'astronomy-engine';

// ---------- Satellite catalogue (CelesTrak SATCAT) ----------

export interface SatRecord {
  name: string;
  id: string;
  norad: number;
  type: 'Payload' | 'Rocket body' | 'Debris' | 'Unknown';
  active: boolean | null;
  owner: string;
  launch: string | null;
  decay: string | null;
  periodMin: number | null;
  inclination: number | null;
  apogeeKm: number | null;
  perigeeKm: number | null;
}

const TYPE: Record<string, SatRecord['type']> = { PAY: 'Payload', 'R/B': 'Rocket body', DEB: 'Debris', UNK: 'Unknown' };

/** CelesTrak owner codes for the most common owners; others are shown as given. */
export const OWNERS: Record<string, string> = {
  US: 'United States',
  PRC: 'China',
  CIS: 'Russia / former Soviet Union',
  UK: 'United Kingdom',
  FR: 'France',
  JPN: 'Japan',
  IND: 'India',
  ESA: 'European Space Agency',
  ISS: 'International Space Station partners',
  GER: 'Germany',
  CA: 'Canada',
  IT: 'Italy',
  SKOR: 'South Korea',
  ISRA: 'Israel',
  BRAZ: 'Brazil',
  AUS: 'Australia',
  LUXE: 'Luxembourg',
  SES: 'SES (Luxembourg)',
  ITSO: 'Intelsat',
  NZ: 'New Zealand',
  UAE: 'United Arab Emirates',
};

export function parseSatcat(body: unknown): SatRecord[] {
  if (!Array.isArray(body)) return [];
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  const s = (v: unknown) => (typeof v === 'string' && v ? v : null);
  return (body as Record<string, unknown>[])
    .filter((r) => typeof r.OBJECT_NAME === 'string' && typeof r.NORAD_CAT_ID === 'number')
    .map((r) => ({
      name: r.OBJECT_NAME as string,
      id: s(r.OBJECT_ID) ?? '',
      norad: r.NORAD_CAT_ID as number,
      type: TYPE[String(r.OBJECT_TYPE)] ?? 'Unknown',
      active:
        r.OPS_STATUS_CODE === '+' ||
        r.OPS_STATUS_CODE === 'P' ||
        r.OPS_STATUS_CODE === 'B' ||
        r.OPS_STATUS_CODE === 'S' ||
        r.OPS_STATUS_CODE === 'X'
          ? true
          : s(r.OPS_STATUS_CODE)
            ? false
            : null,
      owner: s(r.OWNER) ?? '',
      launch: s(r.LAUNCH_DATE),
      decay: s(r.DECAY_DATE),
      periodMin: n(r.PERIOD),
      inclination: n(r.INCLINATION),
      apogeeKm: n(r.APOGEE),
      perigeeKm: n(r.PERIGEE),
    }));
}

/** Everyday names for objects the catalog lists under official ones. */
const NICKNAMES: Record<string, string> = {
  hubble: 'HST',
  'hubble space telescope': 'HST',
  'space station': 'ISS (ZARYA)',
  'international space station': 'ISS (ZARYA)',
  tiangong: 'CSS (TIANHE)',
  'chinese space station': 'CSS (TIANHE)',
  sputnik: 'SPUTNIK 1',
  webb: 'JWST',
  'james webb': 'JWST',
};

/** Turn what someone typed into a CelesTrak SATCAT query parameter. */
export function satQuery(q: string): string | null {
  const t = NICKNAMES[q.trim().toLowerCase()] ?? q.trim();
  if (!t) return null;
  if (/^\d{1,6}$/.test(t)) return `CATNR=${t}`;
  if (/^\d{4}-\d{3}[A-Z]{0,3}$/i.test(t)) return `INTDES=${encodeURIComponent(t.toUpperCase())}`;
  if (t.length < 3) return null;
  return `NAME=${encodeURIComponent(t.toUpperCase())}`;
}

/** Rough orbit class from altitude. */
export function orbitClass(apogee: number | null, perigee: number | null): string {
  if (apogee === null || perigee === null) return 'unknown orbit';
  const mean = (apogee + perigee) / 2;
  if (apogee - perigee > 10_000) return 'highly elliptical orbit';
  if (mean < 2_000) return 'low Earth orbit';
  if (Math.abs(mean - 35_786) < 600) return 'geostationary orbit';
  return 'medium Earth orbit';
}

// ---------- Mars rover images ----------

export interface RoverImage {
  rover: 'Perseverance' | 'Curiosity';
  sol: number;
  camera: string;
  taken: string;
  thumb: string;
  large: string;
  link: string | null;
}

/** Only links on NASA's Mars site (or, in tests, the configured stand-in origin) are shown. */
const allowedLink = (u: unknown, origin: string): string | null =>
  typeof u === 'string' && (u.startsWith('https://mars.nasa.gov/') || u.startsWith(`${origin}/`)) ? u : null;
const CAMS: [RegExp, string][] = [
  [/^(NAVCAM|NAV)$/, 'Navigation camera'],
  [/^(FRONT_HAZCAM|FHAZ)$/, 'Front hazard camera'],
  [/^(REAR_HAZCAM|RHAZ)$/, 'Rear hazard camera'],
  [/^MCZ$/, 'Mastcam-Z'],
  [/^MAST$/, 'Mastcam'],
  [/^(SUPERCAM|CHEMCAM)$/, ''],
  [/^SHERLOC$/, 'SHERLOC'],
];
/** Readable camera name from a rover instrument code such as NAV_RIGHT_B or FRONT_HAZCAM_LEFT_A. */
export function tidyCam(code: string): string {
  const parts = code
    .toUpperCase()
    .split('_')
    .filter((x) => x && !/^[AB]$/.test(x)); // A/B = which rover computer
  const side = parts.find((x) => x === 'LEFT' || x === 'RIGHT');
  const rest = parts.filter((x) => x !== 'LEFT' && x !== 'RIGHT');
  for (let n = rest.length; n > 0; n--) {
    const key = rest.slice(0, n).join('_');
    const hit = CAMS.find(([re]) => re.test(key));
    if (hit) {
      const name = hit[1] || (rest[0] === 'SUPERCAM' ? 'SuperCam' : 'ChemCam');
      return side ? `${name}, ${side.toLowerCase()}` : name;
    }
  }
  const plain = parts.join(' ').toLowerCase();
  return plain ? plain.charAt(0).toUpperCase() + plain.slice(1) : 'Camera';
}

export function parsePerseverance(body: unknown, origin = 'https://mars.nasa.gov'): RoverImage[] {
  const httpsOnly = (u: unknown) => allowedLink(u, origin);
  const imgs = (body as { images?: unknown })?.images;
  if (!Array.isArray(imgs)) return [];
  const out: RoverImage[] = [];
  for (const i of imgs as Record<string, unknown>[]) {
    const f = (i.image_files ?? {}) as Record<string, unknown>;
    const thumb = httpsOnly(f.small) ?? httpsOnly(f.medium),
      large = httpsOnly(f.large) ?? httpsOnly(f.medium);
    if (!thumb || !large || typeof i.sol !== 'number') continue;
    out.push({
      rover: 'Perseverance',
      sol: i.sol,
      camera: tidyCam(String((i.camera as { instrument?: unknown })?.instrument ?? 'Camera')),
      taken: String(i.date_taken_utc ?? ''),
      thumb,
      large,
      link: httpsOnly(i.link),
    });
  }
  return out;
}

export function parseCuriosity(body: unknown, origin = 'https://mars.nasa.gov'): RoverImage[] {
  const httpsOnly = (u: unknown) => allowedLink(u, origin);
  const items = (body as { items?: unknown })?.items;
  if (!Array.isArray(items)) return [];
  const out: RoverImage[] = [];
  for (const i of items as Record<string, unknown>[]) {
    const url = httpsOnly(i.https_url);
    if (!url || typeof i.sol !== 'number') continue;
    out.push({
      rover: 'Curiosity',
      sol: i.sol,
      camera: tidyCam(String(i.instrument ?? 'Camera')),
      taken: String(i.date_taken ?? ''),
      thumb: url,
      large: url,
      link: typeof i.link === 'string' && /^\/raw_images\/\d+$/.test(i.link) ? `https://mars.nasa.gov${i.link}` : httpsOnly(i.link),
    });
  }
  return out;
}

// ---------- The Moon tonight ----------

/** Craters, mountains and seas with IAU selenographic coordinates (rounded); east is positive. */
export const MOON_FEATURES: { name: string; kind: 'crater' | 'sea'; lat: number; lon: number }[] = [
  { name: 'Copernicus', kind: 'crater', lat: 9.6, lon: -20.1 },
  { name: 'Tycho', kind: 'crater', lat: -43.3, lon: -11.4 },
  { name: 'Plato', kind: 'crater', lat: 51.6, lon: -9.4 },
  { name: 'Clavius', kind: 'crater', lat: -58.4, lon: -14.4 },
  { name: 'Kepler', kind: 'crater', lat: 8.1, lon: -38.0 },
  { name: 'Aristarchus', kind: 'crater', lat: 23.7, lon: -47.4 },
  { name: 'Theophilus', kind: 'crater', lat: -11.4, lon: 26.4 },
  { name: 'Ptolemaeus', kind: 'crater', lat: -9.3, lon: -1.9 },
  { name: 'Archimedes', kind: 'crater', lat: 29.7, lon: -4.0 },
  { name: 'Grimaldi', kind: 'crater', lat: -5.2, lon: -68.6 },
  { name: 'Gassendi', kind: 'crater', lat: -17.6, lon: -40.1 },
  { name: 'Langrenus', kind: 'crater', lat: -8.9, lon: 61.1 },
  { name: 'Petavius', kind: 'crater', lat: -25.3, lon: 60.4 },
  { name: 'Posidonius', kind: 'crater', lat: 31.8, lon: 29.9 },
  { name: 'Eratosthenes', kind: 'crater', lat: 14.5, lon: -11.3 },
  { name: 'Alphonsus', kind: 'crater', lat: -13.4, lon: -2.8 },
  { name: 'Maurolycus', kind: 'crater', lat: -41.8, lon: 14.0 },
  { name: 'Proclus', kind: 'crater', lat: 16.1, lon: 46.8 },
  { name: 'Sea of Tranquility', kind: 'sea', lat: 8.5, lon: 31.4 },
  { name: 'Sea of Serenity', kind: 'sea', lat: 28.0, lon: 17.5 },
  { name: 'Sea of Rains', kind: 'sea', lat: 32.8, lon: -15.6 },
  { name: 'Sea of Crises', kind: 'sea', lat: 17.0, lon: 59.1 },
  { name: 'Sea of Fertility', kind: 'sea', lat: -7.8, lon: 51.3 },
  { name: 'Sea of Nectar', kind: 'sea', lat: -15.2, lon: 35.5 },
  { name: 'Sea of Clouds', kind: 'sea', lat: -21.3, lon: -16.6 },
  { name: 'Ocean of Storms', kind: 'sea', lat: 18.4, lon: -57.4 },
  { name: 'Sea of Cold', kind: 'sea', lat: 56.0, lon: 1.4 },
  { name: 'Sea of Moisture', kind: 'sea', lat: -24.4, lon: -38.6 },
];

/**
 * The Sun's selenographic longitude (degrees, east positive), from the Moon's phase angle: 180° at new Moon, 90° at first
 * quarter, 0° at full, −90° at last quarter. Ignores libration and the Sun's small latitude.
 */
export function subsolarSelenographic(t: Date): number {
  const elong = A.MoonPhase(t);
  return ((((180 - elong) % 360) + 540) % 360) - 180;
}

/** Features near the sunrise or sunset line on the Moon, where low sunlight throws long shadows. */
export function nearTerminator(t: Date, widthDeg = 14): { name: string; kind: 'crater' | 'sea'; edge: 'sunrise' | 'sunset' }[] {
  const ls = subsolarSelenographic(t);
  const out: { name: string; kind: 'crater' | 'sea'; edge: 'sunrise' | 'sunset' }[] = [];
  for (const f of MOON_FEATURES) {
    if (f.kind !== 'crater') continue;
    const d = ((((f.lon - ls) % 360) + 540) % 360) - 180; // longitude east of the subsolar point
    if (Math.abs(Math.abs(d) - 90) <= widthDeg / Math.max(0.3, Math.cos((f.lat * Math.PI) / 180)))
      out.push({ name: f.name, kind: f.kind, edge: d > 0 ? 'sunset' : 'sunrise' });
  }
  return out;
}

// ---------- Light pollution ----------

/** Web-Mercator tile and pixel for a point. */
export function tilePixel(lat: number, lon: number, z: number): { x: number; y: number; px: number; py: number } {
  const n = 2 ** z;
  const xf = ((lon + 180) / 360) * n;
  const r = (lat * Math.PI) / 180;
  const yf = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n;
  return { x: Math.floor(xf), y: Math.floor(yf), px: Math.floor((xf % 1) * 256), py: Math.floor((yf % 1) * 256) };
}

/**
 * Artificial light in a NASA Black Marble pixel: red minus half of blue. Lights are warm (red above blue); unlit land and sea carry a
 * bluish tint that this removes. Measured on real tiles: open sea 0, Nevada desert at most 2, lit suburbs 40 to 60, city cores 130 to 190.
 */
export const artificialLight = (r: number, _g: number, b: number) => Math.max(0, r - 0.5 * b);

/** A rough reading of that measure (0 to about 190) as a sky class. */
export function nightLightClass(v: number): { label: string; bortle: string; advice: string } {
  if (v < 6)
    return {
      label: 'Very dark',
      bortle: 'about Bortle 1 to 3',
      advice: 'The Milky Way should show structure; one of the best kinds of sky left.',
    };
  if (v < 25)
    return { label: 'Rural', bortle: 'about Bortle 3 to 4', advice: 'The Milky Way is visible; some glow from towns on the horizon.' };
  if (v < 60)
    return {
      label: 'Suburban',
      bortle: 'about Bortle 5 to 6',
      advice: 'The Milky Way is faint or invisible; bright stars and planets are fine.',
    };
  if (v < 110)
    return {
      label: 'Bright suburb or town',
      bortle: 'about Bortle 7',
      advice: 'Only the brighter stars show; drive away from town for dark skies.',
    };
  return { label: 'City', bortle: 'about Bortle 8 to 9', advice: 'Only the Moon, planets and a few dozen stars are visible.' };
}

// ---------- Radio blackouts ----------

/** NOAA radio blackout scale from GOES long-wave X-ray flux (W/m²). */
export function rScale(flux: number): { r: number; flare: string } {
  const cls =
    flux >= 1e-4
      ? `X${(flux / 1e-4).toFixed(1)}`
      : flux >= 1e-5
        ? `M${(flux / 1e-5).toFixed(1)}`
        : flux >= 1e-6
          ? `C${(flux / 1e-6).toFixed(1)}`
          : flux >= 1e-7
            ? `B${(flux / 1e-7).toFixed(1)}`
            : 'A';
  const r = flux >= 2e-3 ? 5 : flux >= 1e-3 ? 4 : flux >= 1e-4 ? 3 : flux >= 5e-5 ? 2 : flux >= 1e-5 ? 1 : 0;
  return { r, flare: cls };
}
