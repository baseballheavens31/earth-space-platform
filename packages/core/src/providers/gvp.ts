/** Volcanoes in the latest Smithsonian / USGS Weekly Volcanic Activity Report (database copy). */
export interface WeeklyVolcano {
  name: string;
  country: string;
  period: string;
  isNew: boolean;
  lat: number;
  lon: number;
  published: string | null;
}

export function parseWeeklyVolcanoes(body: unknown): WeeklyVolcano[] {
  const list = (body as { volcanoes?: unknown })?.volcanoes;
  if (!Array.isArray(list)) throw new Error('Unexpected volcano report data');
  const out: WeeklyVolcano[] = [];
  for (const v of list as Record<string, unknown>[]) {
    if (
      typeof v.name !== 'string' ||
      typeof v.lat !== 'number' ||
      typeof v.lon !== 'number' ||
      !Number.isFinite(v.lat) ||
      !Number.isFinite(v.lon)
    )
      continue;
    const pub = typeof v.published === 'string' ? Date.parse(v.published) : NaN;
    out.push({
      name: v.name,
      country: typeof v.country === 'string' ? v.country : '',
      period: typeof v.period === 'string' ? v.period.replace(/-/g, '–') : '',
      isNew: typeof v.activity === 'string' && /^new/i.test(v.activity),
      lat: v.lat,
      lon: v.lon,
      published: Number.isNaN(pub) ? null : new Date(pub).toISOString(),
    });
  }
  return out.sort((a, b) => Number(b.isNew) - Number(a.isNew) || a.country.localeCompare(b.country) || a.name.localeCompare(b.name));
}
