/** FEMA National Risk Index (census tracts): parse one tract's ratings and scores. */
export const HAZARDS = [
  'AVLN',
  'CFLD',
  'CWAV',
  'DRGT',
  'ERQK',
  'HAIL',
  'HWAV',
  'HRCN',
  'ISTM',
  'IFLD',
  'LNDS',
  'LTNG',
  'SWND',
  'TRND',
  'TSUN',
  'VLCN',
  'WFIR',
  'WNTW',
] as const;
export type Hazard = (typeof HAZARDS)[number];
export type Rating = 'veryHigh' | 'relHigh' | 'relModerate' | 'relLow' | 'veryLow' | 'none' | 'na' | 'insufficient';

export const NRI_FIELDS = [
  'STATE',
  'STATEABBRV',
  'COUNTY',
  'TRACTFIPS',
  'NRI_VER',
  'RISK_RATNG',
  'RISK_SCORE',
  ...HAZARDS.flatMap((h) => [`${h}_RISKR`, `${h}_RISKS`]),
].join(',');

const RATINGS: Record<string, Rating> = {
  'very high': 'veryHigh',
  'relatively high': 'relHigh',
  'relatively moderate': 'relModerate',
  'relatively low': 'relLow',
  'very low': 'veryLow',
  'no rating': 'none',
  'no expected annual losses': 'none',
  'not applicable': 'na',
  'insufficient data': 'insufficient',
};
export const toRating = (s: unknown): Rating =>
  RATINGS[
    String(s ?? '')
      .trim()
      .toLowerCase()
  ] ?? 'insufficient';
/** Rated levels, highest first. */
export const RATED: Rating[] = ['veryHigh', 'relHigh', 'relModerate', 'relLow', 'veryLow'];

export interface HazardRow {
  hazard: Hazard;
  rating: Rating;
  /** Percentile among all US census tracts, 0-100. */
  score: number | null;
}
export interface TractRisk {
  state: string;
  stateAbbr: string;
  county: string;
  tract: string;
  version: string;
  overall: { rating: Rating; score: number | null };
  /** Rated hazards, highest score first. */
  rated: HazardRow[];
  /** Hazards with no rating, not applicable here, or without enough data. */
  unrated: HazardRow[];
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

export function parseTract(a: Record<string, unknown> | undefined): TractRisk | null {
  if (!a || typeof a.TRACTFIPS !== 'string') return null;
  const rows: HazardRow[] = HAZARDS.map((h) => ({ hazard: h, rating: toRating(a[`${h}_RISKR`]), score: num(a[`${h}_RISKS`]) }));
  const rated = rows.filter((r) => RATED.includes(r.rating)).sort((x, y) => (y.score ?? 0) - (x.score ?? 0));
  const unrated = rows.filter((r) => !RATED.includes(r.rating));
  return {
    state: String(a.STATE ?? ''),
    stateAbbr: String(a.STATEABBRV ?? ''),
    county: String(a.COUNTY ?? ''),
    tract: a.TRACTFIPS,
    version: String(a.NRI_VER ?? ''),
    overall: { rating: toRating(a.RISK_RATNG), score: num(a.RISK_SCORE) },
    rated,
    unrated,
  };
}
