/**
 * US Drought Monitor statistics, read from the copy our database refreshes daily (the data service
 * sends no CORS headers). Percentages are cumulative: d1 is the share of land in D1 or worse.
 */
export interface DroughtWeek {
  date: string;
  d0: number;
  d1: number;
  d2: number;
  d3: number;
  d4: number;
}
export interface StateDrought {
  state: string;
  name: string;
  latest: DroughtWeek;
  /** The same state four weeks earlier, when available. */
  earlier: DroughtWeek | null;
}

export const DROUGHT_LEVELS = [
  {
    key: 'd0',
    code: 'D0',
    name: 'Abnormally dry',
    note: 'Going into or coming out of drought: short-term dryness slows planting and growth.',
  },
  {
    key: 'd1',
    code: 'D1',
    name: 'Moderate drought',
    note: 'Some damage to crops and pastures; streams, reservoirs or wells low; voluntary water-use restrictions.',
  },
  { key: 'd2', code: 'D2', name: 'Severe drought', note: 'Crop or pasture losses likely; water shortages common; restrictions imposed.' },
  { key: 'd3', code: 'D3', name: 'Extreme drought', note: 'Major crop and pasture losses; widespread water shortages or restrictions.' },
  { key: 'd4', code: 'D4', name: 'Exceptional drought', note: 'Exceptional and widespread crop and pasture losses; water emergencies.' },
] as const;

export const STATE_NAMES: Record<string, string> = {
  AL: 'Alabama',
  AK: 'Alaska',
  AZ: 'Arizona',
  AR: 'Arkansas',
  CA: 'California',
  CO: 'Colorado',
  CT: 'Connecticut',
  DE: 'Delaware',
  DC: 'District of Columbia',
  FL: 'Florida',
  GA: 'Georgia',
  HI: 'Hawaii',
  ID: 'Idaho',
  IL: 'Illinois',
  IN: 'Indiana',
  IA: 'Iowa',
  KS: 'Kansas',
  KY: 'Kentucky',
  LA: 'Louisiana',
  ME: 'Maine',
  MD: 'Maryland',
  MA: 'Massachusetts',
  MI: 'Michigan',
  MN: 'Minnesota',
  MS: 'Mississippi',
  MO: 'Missouri',
  MT: 'Montana',
  NE: 'Nebraska',
  NV: 'Nevada',
  NH: 'New Hampshire',
  NJ: 'New Jersey',
  NM: 'New Mexico',
  NY: 'New York',
  NC: 'North Carolina',
  ND: 'North Dakota',
  OH: 'Ohio',
  OK: 'Oklahoma',
  OR: 'Oregon',
  PA: 'Pennsylvania',
  RI: 'Rhode Island',
  SC: 'South Carolina',
  SD: 'South Dakota',
  TN: 'Tennessee',
  TX: 'Texas',
  UT: 'Utah',
  VT: 'Vermont',
  VA: 'Virginia',
  WA: 'Washington',
  WV: 'West Virginia',
  WI: 'Wisconsin',
  WY: 'Wyoming',
  PR: 'Puerto Rico',
};

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100 ? v : null);
function row(r: unknown): (DroughtWeek & { area: string }) | null {
  if (!Array.isArray(r) || typeof r[0] !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r[0]) || typeof r[1] !== 'string') return null;
  const v = r.slice(2, 7).map(num);
  if (v.some((x) => x === null)) return null;
  const [d0, d1, d2, d3, d4] = v as number[];
  return { date: r[0], area: r[1], d0: d0!, d1: d1!, d2: d2!, d3: d3!, d4: d4! };
}

export function parseDrought(body: unknown): { us: DroughtWeek[]; states: StateDrought[] } {
  const b = body as { us?: unknown; states?: unknown };
  if (!Array.isArray(b?.us) || !Array.isArray(b?.states)) throw new Error('Unexpected drought data');
  const strip = ({ area: _a, ...w }: DroughtWeek & { area: string }): DroughtWeek => w;
  const us = (b.us as unknown[])
    .map(row)
    .filter((r): r is DroughtWeek & { area: string } => r !== null)
    .map(strip);
  us.sort((a, c) => a.date.localeCompare(c.date));
  const byState = new Map<string, DroughtWeek[]>();
  for (const r of (b.states as unknown[]).map(row)) {
    if (!r || !STATE_NAMES[r.area]) continue;
    const list = byState.get(r.area) ?? [];
    list.push(strip(r));
    byState.set(r.area, list);
  }
  const states: StateDrought[] = [];
  for (const [state, weeks] of byState) {
    weeks.sort((a, c) => a.date.localeCompare(c.date));
    const latest = weeks[weeks.length - 1]!;
    const target = Date.parse(latest.date) - 28 * 86_400_000;
    const earlier = weeks.find((w) => Date.parse(w.date) === target) ?? null;
    states.push({ state, name: STATE_NAMES[state]!, latest, earlier });
  }
  states.sort((a, c) => c.latest.d1 - a.latest.d1 || c.latest.d0 - a.latest.d0 || a.name.localeCompare(c.name));
  return { us, states };
}

/** The worst category covering at least `minPct` of the area (default 1%), or null if none of D0–D4 does. */
export function worstLevel(w: DroughtWeek, minPct = 1): (typeof DROUGHT_LEVELS)[number] | null {
  for (let i = DROUGHT_LEVELS.length - 1; i >= 0; i -= 1) {
    const l = DROUGHT_LEVELS[i]!;
    if (w[l.key] >= minPct) return l;
  }
  return null;
}

/** The week one year (52 weeks) before the latest, when the series reaches that far. */
export function yearEarlier(us: DroughtWeek[]): DroughtWeek | null {
  const last = us[us.length - 1];
  if (!last) return null;
  const t = Date.parse(last.date) - 364 * 86_400_000;
  return us.find((w) => Date.parse(w.date) === t) ?? null;
}
