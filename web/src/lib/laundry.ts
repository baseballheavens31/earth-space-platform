/**
 * Laundry drying forecast. Drying power comes from how thirsty the air is (vapour pressure deficit)
 * and how much wind moves it; any rain in the window ends the chance.
 */
export type DryLevel = 'none' | 'poor' | 'fair' | 'good' | 'great';

export interface DryHourly {
  time: string[];
  temperature_2m: (number | null)[];
  relative_humidity_2m: (number | null)[];
  vapour_pressure_deficit: (number | null)[];
  wind_speed_10m: (number | null)[];
  precipitation: (number | null)[];
  precipitation_probability: (number | null)[];
  is_day: (number | null)[];
}

export interface DryDay {
  date: string;
  level: DryLevel;
  /** Best dry daytime window, local hours [start, end). Null when it rains all day. */
  window: [number, number] | null;
  temp: number | null;
  humidity: number | null;
  wind: number | null;
  vpd: number | null;
  /** Local hour when rain is likely to start right after the window, if it ends because of rain. */
  rainFrom: number | null;
  /** Rough drying times in hours for light items (shirts) and heavy ones (jeans, towels); null when no window. */
  dryHours: { light: number; heavy: number } | null;
  /** Wind strong enough to pull washing off the line (average 35 km/h or more in the window). */
  windy: boolean;
}

const FIRST = 8;
const LAST = 19;
const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);

/** Score: VPD in kPa, raised by wind (20 km/h doubles it). */
export function dryLevel(vpd: number, wind: number, hours: number): DryLevel {
  if (hours < 3) return 'none';
  const score = vpd * (1 + Math.min(wind, 40) / 20);
  if (score >= 1.2 && hours >= 5) return 'great';
  if (score >= 0.6 && hours >= 4) return 'good';
  if (score >= 0.3) return 'fair';
  return 'poor';
}

/**
 * Rough hours to dry outdoors: a load that needs `k` "score-hours" (score = VPD × wind factor, as in dryLevel).
 * Tuned so a good day (score 1) dries shirts in about an hour and a quarter and towels in about three;
 * rounded to the half hour and capped at 10. A guide only: fabric, load and sun change it a lot.
 */
export const dryTime = (k: number, score: number) => Math.min(10, Math.max(0.5, Math.round((k / score) * 2) / 2));

const ORDER: DryLevel[] = ['none', 'poor', 'fair', 'good', 'great'];
/** The best day by level, then by drying power; null when no day is better than poor. */
export const bestDryDay = (days: DryDay[]): DryDay | null => {
  const best = days.reduce<DryDay | null>((a, d) => {
    if (!a) return d;
    const byLevel = ORDER.indexOf(d.level) - ORDER.indexOf(a.level);
    return byLevel > 0 || (byLevel === 0 && (d.vpd ?? 0) > (a.vpd ?? 0)) ? d : a;
  }, null);
  return best && ORDER.indexOf(best.level) >= ORDER.indexOf('fair') ? best : null;
};

export function dryingDays(h: DryHourly): DryDay[] {
  const byDay = new Map<string, number[]>();
  h.time.forEach((t, i) => {
    const hour = Number(t.slice(11, 13));
    if (hour < FIRST || hour >= LAST || h.is_day[i] !== 1) return;
    const d = t.slice(0, 10);
    byDay.set(d, [...(byDay.get(d) ?? []), i]);
  });
  const out: DryDay[] = [];
  for (const [date, idx] of byDay) {
    const dry = (i: number) => (h.precipitation[i] ?? 0) < 0.1 && (h.precipitation_probability[i] ?? 0) < 50;
    // Longest run of dry hours; ties go to the one with more drying power.
    let best: number[] = [];
    let run: number[] = [];
    const power = (r: number[]) => r.reduce((s, i) => s + (h.vapour_pressure_deficit[i] ?? 0), 0);
    for (const i of idx) {
      if (dry(i)) run.push(i);
      else run = [];
      if (run.length > best.length || (run.length === best.length && power(run) > power(best))) best = [...run];
    }
    const val = (a: (number | null)[]) => mean(best.map((i) => a[i]).filter((v): v is number => v != null));
    const vpd = val(h.vapour_pressure_deficit);
    const wind = val(h.wind_speed_10m);
    const level = best.length && vpd != null ? dryLevel(vpd, wind ?? 0, best.length) : 'none';
    const startHour = best.length ? Number(h.time[best[0]!]!.slice(11, 13)) : 0;
    const after = best.length ? idx[idx.indexOf(best[best.length - 1]!) + 1] : undefined;
    const rainFrom = after != null && !dry(after) ? Number(h.time[after]!.slice(11, 13)) : null;
    const score = vpd != null ? vpd * (1 + Math.min(wind ?? 0, 40) / 20) : 0;
    out.push({
      date,
      level,
      window: level === 'none' ? null : [startHour, startHour + best.length],
      temp: val(h.temperature_2m),
      humidity: val(h.relative_humidity_2m),
      wind,
      vpd,
      rainFrom: level === 'none' ? null : rainFrom,
      dryHours: level === 'none' || score <= 0 ? null : { light: dryTime(1.2, score), heavy: dryTime(3, score) },
      windy: (wind ?? 0) >= 35,
    });
  }
  return out;
}
