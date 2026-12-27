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
    out.push({
      date,
      level,
      window: level === 'none' ? null : [startHour, startHour + best.length],
      temp: val(h.temperature_2m),
      humidity: val(h.relative_humidity_2m),
      wind,
      vpd,
    });
  }
  return out;
}
