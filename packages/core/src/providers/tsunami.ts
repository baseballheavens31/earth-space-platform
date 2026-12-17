/** Latest US Tsunami Warning Center bulletins, read from the copy our database refreshes every 5 minutes. */
export type TsunamiLevel = 'warning' | 'advisory' | 'watch' | 'threat' | 'information' | 'cancellation' | 'other';
export interface TsunamiBulletin {
  center: string;
  region: string;
  issued: string;
  lat: number | null;
  lon: number | null;
  category: string;
  level: TsunamiLevel;
  magnitude: number | null;
  note: string | null;
  bulletinUrl: string | null;
}

export function tsunamiLevel(category: string): TsunamiLevel {
  const c = category.toLowerCase();
  if (c.includes('cancel')) return 'cancellation';
  for (const l of ['warning', 'advisory', 'watch', 'threat', 'information'] as const) if (c.includes(l)) return l;
  return 'other';
}

/** "CHIAPAS MEXICO" -> "Chiapas Mexico"; mixed-case names are kept. */
export function tidyRegion(s: string): string {
  const t = s.replace(/\s+/g, ' ').trim();
  if (t !== t.toUpperCase()) return t;
  const small = new Set(['of', 'the', 'and', 'near', 'to', 'in', 'off']);
  return t
    .toLowerCase()
    .split(' ')
    .map((w, i) => (i > 0 && small.has(w) ? w : w.replace(/(^|-)\p{L}/gu, (m) => m.toUpperCase())))
    .join(' ');
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
export function parseTsunamiBulletins(body: unknown): TsunamiBulletin[] {
  const list = (body as { bulletins?: unknown })?.bulletins;
  if (!Array.isArray(list)) throw new Error('Unexpected tsunami data');
  const out: TsunamiBulletin[] = [];
  for (const b of list as Record<string, unknown>[]) {
    if (typeof b.issued !== 'string' || Number.isNaN(Date.parse(b.issued)) || typeof b.category !== 'string') continue;
    out.push({
      center: typeof b.center === 'string' ? b.center : 'Tsunami Warning Center',
      region: typeof b.region === 'string' ? tidyRegion(b.region) : 'Unknown region',
      issued: new Date(b.issued).toISOString(),
      lat: num(b.lat),
      lon: num(b.lon),
      category: b.category,
      level: tsunamiLevel(b.category),
      magnitude: num(b.magnitude),
      note: typeof b.note === 'string' ? b.note : null,
      bulletinUrl: typeof b.bulletinUrl === 'string' && b.bulletinUrl.startsWith('https://www.tsunami.gov/') ? b.bulletinUrl : null,
    });
  }
  return out.sort((a, b) => b.issued.localeCompare(a.issued));
}

export const TSUNAMI_EVENTS = ['Tsunami Warning', 'Tsunami Advisory', 'Tsunami Watch'] as const;
