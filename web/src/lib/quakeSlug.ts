// Earthquake page addresses: /earthquakes/m5-2-near-tokyo-japan-us7000u9tn. The USGS event ID at the end is what
// the page loads; the words before it are for people reading or sharing the link. USGS IDs have no hyphens, so the
// ID is the last hyphen-separated part. Old addresses that are only the ID keep working, and the page swaps in
// the current words once it has the quake (USGS sometimes revises the place or magnitude in the first hours).

const WORDS_FORM = /^(?:m\d+(?:-\d+)?|earthquake)-.+-([A-Za-z0-9_]{3,40})$/;

function slugWords(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** "10 km NE of Tokyo, Japan" → "near-tokyo-japan"; "Fiji region" → "fiji-region". */
export function placeWords(place: string | null | undefined): string {
  if (!place) return '';
  const p = place.replace(/^\s*\d+(?:\.\d+)?\s*km\s+[NSEW]{1,3}\s+of\s+/i, 'near ');
  const w = slugWords(p);
  if (w.length <= 60) return w;
  return w.slice(0, 60).replace(/-[^-]*$/, '');
}

/** The address part after /earthquakes/ for a quake. */
export function quakeSlug(id: string, mag?: number | null, place?: string | null): string {
  if (!/^[A-Za-z0-9_]{3,40}$/.test(id)) return id;
  const words = placeWords(place);
  const m = typeof mag === 'number' && Number.isFinite(mag) && mag >= 0 ? `m${mag.toFixed(1).replace('.', '-')}` : 'earthquake';
  return words ? `${m}-${words}-${id}` : m === 'earthquake' ? id : `${m}-${id}`;
}

/** The USGS event ID in an address part, whether it is the new form or an old ID-only link. */
export function quakeIdFromSlug(slug: string): string {
  const m = WORDS_FORM.exec(slug) ?? /^m\d+(?:-\d+)?-([A-Za-z0-9_]{3,40})$/.exec(slug);
  return m ? m[1]! : slug;
}

interface QuakeLike {
  providerEventId: string;
  place?: string | null;
  ext?: { magnitude?: number | null } | null;
}

/** /earthquakes/<slug> for an event from the live feed. */
export function quakeHref(e: QuakeLike): string {
  return `/earthquakes/${quakeSlug(e.providerEventId, e.ext?.magnitude ?? null, e.place ?? null)}`;
}
