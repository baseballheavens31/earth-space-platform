/**
 * Small, dependency-free search used by the universal search box (spec §7, §14).
 *
 * Principles:
 *  - Every query word must match somewhere (AND). A result that merely shares
 *    one keyword with the query is noise and is dropped.
 *  - Synonyms let people search without knowing the scientific term.
 *  - Ranking favours titles over keywords over descriptions, and stable pages
 *    over individual dated events.
 *
 * This is the in-browser foundation. Server-side search over the full event
 * archive (Postgres full-text + trigram + geo filters) replaces it in Phase 3.
 */

export type SearchKind = 'page' | 'tool' | 'concept' | 'division' | 'event';

export interface SearchDoc {
  id: string;
  kind: SearchKind;
  title: string;
  subtitle?: string;
  keywords?: string[];
  href: string;
}

export interface SearchHit {
  doc: SearchDoc;
  score: number;
}

const SYNONYMS: Record<string, string[]> = {
  quake: ['earthquake'],
  quakes: ['earthquakes'],
  temblor: ['earthquake'],
  tremor: ['earthquake'],
  seismic: ['earthquake'],
  shaking: ['earthquake', 'intensity'],
  richter: ['magnitude'],
  energy: ['magnitude'],
  bigger: ['magnitude'],
  compare: ['calculator', 'magnitude'],
  calc: ['calculator'],
  rocket: ['launch'],
  rockets: ['launches'],
  compass: ['declination'],
  fire: ['wildfire'],
  fires: ['wildfires'],
  flooding: ['flood'],
  tide: ['tides'],
  bird: ['birds'],
  animal: ['wildlife'],
  animals: ['wildlife'],
  rainbows: ['rainbow'],
  shooting: ['meteor'],
  aurora: ['aurora'],
  iss: ['iss'],
};

export function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\p{L}\p{N}.+\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(query: string): string[] {
  const n = normalize(query);
  return n ? n.split(' ').filter(Boolean) : [];
}

function words(text: string): string[] {
  return normalize(text).split(' ').filter(Boolean);
}

function stem(w: string): string {
  return w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w;
}

function alternatives(token: string): string[] {
  const out = new Set<string>([token, stem(token)]);
  for (const s of SYNONYMS[token] ?? []) out.add(s);
  return [...out];
}

function scoreToken(token: string, doc: SearchDoc): number {
  const titleWords = words(doc.title).map(stem);
  const keywordWords = (doc.keywords ?? []).flatMap(words).map(stem);
  const subtitleWords = doc.subtitle ? words(doc.subtitle).map(stem) : [];
  let best = 0;
  for (const alt of alternatives(token)) {
    const a = stem(alt);
    if (titleWords.includes(a)) best = Math.max(best, 12);
    else if (titleWords.some((w) => w.startsWith(a))) best = Math.max(best, 8);
    if (keywordWords.includes(a)) best = Math.max(best, 7);
    else if (keywordWords.some((w) => w.startsWith(a))) best = Math.max(best, 5);
    if (subtitleWords.includes(a)) best = Math.max(best, 3);
    else if (a.length >= 3 && subtitleWords.some((w) => w.startsWith(a))) best = Math.max(best, 2);
  }
  return best;
}

const KIND_BONUS: Record<SearchKind, number> = {
  tool: 3,
  page: 3,
  concept: 2,
  division: 2,
  event: 0,
};

export function searchDocs(query: string, docs: SearchDoc[], limit = 8): SearchHit[] {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];
  const full = normalize(query);
  const hits: SearchHit[] = [];

  for (const doc of docs) {
    let total = 0;
    let allMatched = true;
    for (const t of tokens) {
      const s = scoreToken(t, doc);
      if (s === 0) {
        allMatched = false;
        break;
      }
      total += s;
    }
    if (!allMatched) continue;
    const title = normalize(doc.title);
    if (title === full) total += 40;
    else if (title.startsWith(full)) total += 20;
    hits.push({ doc, score: total + KIND_BONUS[doc.kind] });
  }

  hits.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title));
  return hits.slice(0, limit);
}

/**
 * Detects "m5", "M 6.5+", "magnitude 6 or more". Returns the lower bound only;
 * we never guess an upper bound.
 */
export function parseMagnitudeIntent(query: string): { minMagnitude: number } | null {
  const m = /(?:^|\s)m(?:ag(?:nitude)?)?\s*(\d{1,2}(?:\.\d)?)\s*(?:\+|plus|or\s+(?:more|greater|higher|above))?(?=\s|$)/i.exec(query);
  if (!m) return null;
  const value = Number(m[1]);
  if (!Number.isFinite(value) || value < 0 || value > 10) return null;
  return { minMagnitude: value };
}
