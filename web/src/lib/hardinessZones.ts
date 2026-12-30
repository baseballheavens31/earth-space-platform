/** USDA-style hardiness zones: 10 °F bands of the average coldest night, zone 1a from −60 °F, each split into a and b. */
export function zoneFromF(f: number): string {
  const n = Math.floor((f + 60) / 10) + 1;
  if (n < 1) return '1a';
  if (n > 13) return '13b';
  return `${n}${(f + 60) % 10 < 5 ? 'a' : 'b'}`;
}
export const cToF = (c: number) => (c * 9) / 5 + 32;

/** All 26 half zones with their °F range, for the scale. */
export const ZONE_TABLE = Array.from({ length: 26 }, (_, i) => {
  const lo = -60 + i * 5;
  return { zone: `${Math.floor(i / 2) + 1}${i % 2 ? 'b' : 'a'}`, loF: lo, hiF: lo + 5 };
});

/**
 * Average of each calendar year's coldest daily minimum (°C) over the years with near-complete data, the
 * quantity behind the USDA map. Years with fewer than 330 days are skipped.
 */
export function meanAnnualExtremeMin(dates: string[], tmin: (number | null)[]): { c: number; years: number } | null {
  const byYear = new Map<string, { min: number; n: number }>();
  dates.forEach((d, i) => {
    const v = tmin[i];
    if (v === null || v === undefined) return;
    const y = d.slice(0, 4);
    const cur = byYear.get(y) ?? { min: Infinity, n: 0 };
    byYear.set(y, { min: Math.min(cur.min, v), n: cur.n + 1 });
  });
  const mins = [...byYear.values()].filter((x) => x.n >= 330).map((x) => x.min);
  if (mins.length < 5) return null;
  return { c: mins.reduce((a, b) => a + b, 0) / mins.length, years: mins.length };
}

export const zoneNumber = (z: string) => Number(z.replace(/[ab]$/, ''));

/** Common garden plants and the USDA zones they are usually grown in (general nursery ranges). */
export const PLANTS: { name: string; kind: 'Tree' | 'Shrub' | 'Perennial' | 'Fruit' | 'Bulb'; min: number; max: number }[] = [
  { name: 'Sugar maple', kind: 'Tree', min: 3, max: 8 },
  { name: 'Japanese maple', kind: 'Tree', min: 5, max: 8 },
  { name: 'Southern magnolia', kind: 'Tree', min: 7, max: 10 },
  { name: 'Eastern redbud', kind: 'Tree', min: 4, max: 9 },
  { name: 'Crepe myrtle', kind: 'Tree', min: 7, max: 10 },
  { name: 'Windmill palm', kind: 'Tree', min: 7, max: 11 },
  { name: 'Lilac', kind: 'Shrub', min: 3, max: 7 },
  { name: 'Bigleaf hydrangea', kind: 'Shrub', min: 5, max: 9 },
  { name: 'Panicle hydrangea', kind: 'Shrub', min: 3, max: 8 },
  { name: 'Rhododendron', kind: 'Shrub', min: 4, max: 8 },
  { name: 'Boxwood', kind: 'Shrub', min: 5, max: 9 },
  { name: 'Gardenia', kind: 'Shrub', min: 8, max: 11 },
  { name: 'Bougainvillea', kind: 'Shrub', min: 9, max: 11 },
  { name: 'Lavender (English)', kind: 'Perennial', min: 5, max: 9 },
  { name: 'Rosemary', kind: 'Perennial', min: 7, max: 10 },
  { name: 'Hosta', kind: 'Perennial', min: 3, max: 9 },
  { name: 'Peony', kind: 'Perennial', min: 3, max: 8 },
  { name: 'Coneflower', kind: 'Perennial', min: 3, max: 9 },
  { name: 'Agapanthus', kind: 'Perennial', min: 8, max: 11 },
  { name: 'Tulip', kind: 'Bulb', min: 3, max: 8 },
  { name: 'Daffodil', kind: 'Bulb', min: 3, max: 9 },
  { name: 'Apple', kind: 'Fruit', min: 3, max: 8 },
  { name: 'Peach', kind: 'Fruit', min: 5, max: 8 },
  { name: 'Fig', kind: 'Fruit', min: 7, max: 10 },
  { name: 'Blueberry (highbush)', kind: 'Fruit', min: 4, max: 7 },
  { name: 'Lemon', kind: 'Fruit', min: 9, max: 11 },
  { name: 'Avocado', kind: 'Fruit', min: 9, max: 11 },
  { name: 'Olive', kind: 'Fruit', min: 8, max: 11 },
];

/** Plants usually grown in a zone, and those it is too cold or too warm for. */
export function plantsFor(zone: string) {
  const n = zoneNumber(zone);
  return {
    good: PLANTS.filter((p) => n >= p.min && n <= p.max),
    tooCold: PLANTS.filter((p) => n < p.min),
    tooWarm: PLANTS.filter((p) => n > p.max),
  };
}
