/**
 * NASA's EPIC camera on NOAA's DSCOVR spacecraft photographs the whole sunlit Earth about every two hours from
 * about 1.5 million km away (the Sun-Earth L1 point). Images appear a day or two after they are taken.
 */
import { EPIC_DEFAULT_BASE_URL } from '../endpoints';
import { ProviderError } from '../types';

export interface EpicImage {
  id: string;
  /** UTC time the photo was taken. */
  taken: string;
  /** Point on Earth at the centre of the disc. */
  centreLat: number;
  centreLon: number;
  /** About 2048 px, ~250 kB JPEG. */
  imageUrl: string;
  /** About 120 px, for a blurred placeholder. */
  thumbUrl: string;
}

export function parseEpic(body: unknown, base = EPIC_DEFAULT_BASE_URL): EpicImage[] {
  if (!Array.isArray(body)) throw new Error('Unexpected EPIC list');
  const out: EpicImage[] = [];
  for (const e of body as Record<string, unknown>[]) {
    const image = typeof e.image === 'string' && /^[a-z0-9_]+$/i.test(e.image) ? e.image : null;
    const date = typeof e.date === 'string' ? /^(\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2}:\d{2})$/.exec(e.date) : null;
    const c = e.centroid_coordinates as { lat?: unknown; lon?: unknown } | undefined;
    if (!image || !date || typeof c?.lat !== 'number' || typeof c?.lon !== 'number') continue;
    const [, y, m, d, t] = date;
    const dir = `${base}/archive/natural/${y}/${m}/${d}`;
    out.push({
      id: image,
      taken: new Date(`${y}-${m}-${d}T${t}Z`).toISOString(),
      centreLat: c.lat,
      centreLon: c.lon,
      imageUrl: `${dir}/jpg/${image}.jpg`,
      thumbUrl: `${dir}/thumbs/${image}.jpg`,
    });
  }
  return out.sort((a, b) => a.taken.localeCompare(b.taken));
}

/** Shortest distance between two longitudes, in degrees (0-180). */
export function lonGap(a: number, b: number): number {
  const d = Math.abs(((((a - b) % 360) + 540) % 360) - 180);
  return d;
}

/** The photo whose centre is closest in longitude to `lon`: the one showing that side of the planet. */
export function epicFacing(images: EpicImage[], lon: number): EpicImage | null {
  let best: EpicImage | null = null;
  for (const i of images) if (!best || lonGap(i.centreLon, lon) < lonGap(best.centreLon, lon)) best = i;
  return best;
}

/** A rough home longitude from the device's UTC offset (15° per hour), used when no place is known. */
export function lonFromUtcOffset(offsetMinutesEastOfUtc: number): number {
  return Math.max(-180, Math.min(180, (offsetMinutesEastOfUtc / 60) * 15));
}

/** Broad region at the centre of an EPIC photo, for its caption. */
export function epicRegion(lon: number): string {
  const l = ((((lon + 180) % 360) + 360) % 360) - 180;
  if (l >= -170 && l < -100) return 'the eastern Pacific';
  if (l >= -100 && l < -30) return 'the Americas and the Atlantic';
  if (l >= -30 && l < 60) return 'Africa and Europe';
  if (l >= 60 && l < 100) return 'the Indian Ocean and Asia';
  if (l >= 100 && l < 150) return 'Asia and Australia';
  return 'the Pacific';
}

export async function fetchEpic(signal?: AbortSignal, base = EPIC_DEFAULT_BASE_URL): Promise<EpicImage[]> {
  let res: Response;
  try {
    res = await fetch(`${base}/api/natural`, { signal });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach NASA EPIC.');
  }
  if (!res.ok) throw new ProviderError('http', `NASA EPIC responded with an error (HTTP ${res.status}).`, res.status);
  return parseEpic(await res.json(), base);
}
