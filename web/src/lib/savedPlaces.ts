/**
 * Places the visitor saves, kept only in this browser (localStorage). The first one is the default: pages
 * with no place in their address open on it. Storage can be unavailable (private mode, blocked), so every
 * access is guarded and failure simply means nothing is saved.
 */
export interface SavedPlace {
  name: string;
  lat: number;
  lon: number;
  /** Preset id (e.g. "london") when it is one of the built-in cities; then its time zone is known. */
  id?: string;
}

const KEY = 'esi-saved-places';
export const MAX_SAVED = 8;
const EVENT = 'esi-saved-places-changed';

export function loadSaved(): SavedPlace[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown;
    if (!Array.isArray(v)) return [];
    return v
      .filter((p): p is SavedPlace => !!p && typeof p.name === 'string' && Number.isFinite(p.lat) && Number.isFinite(p.lon))
      .slice(0, MAX_SAVED);
  } catch {
    return [];
  }
}

export function storeSaved(list: SavedPlace[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX_SAVED)));
    window.dispatchEvent(new Event(EVENT));
  } catch {
    /* storage unavailable */
  }
}

export const samePlace = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) =>
  Math.abs(a.lat - b.lat) < 0.01 && Math.abs(a.lon - b.lon) < 0.01;

export function onSavedChange(fn: () => void): () => void {
  window.addEventListener(EVENT, fn);
  window.addEventListener('storage', fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener('storage', fn);
  };
}

/** URL parameters that select a saved place. */
export const savedToParams = (p: SavedPlace): Record<string, string> =>
  p.id ? { place: p.id } : { lat: String(p.lat), lon: String(p.lon), name: p.name };
