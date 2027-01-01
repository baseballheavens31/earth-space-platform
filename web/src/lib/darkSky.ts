/** Tonight's viewing window: when it is dark, how cloudy those hours are, and how bright the Moon is. */
import { moonState, sunDay } from '@esi/core/sky';
import { localMidnight } from './localDate';

export interface DarkWindow {
  /** 'astro' when the sky gets fully dark, 'nautical' when only nautical darkness is reached, 'none' when it stays light. */
  kind: 'astro' | 'nautical' | 'none';
  from: Date | null;
  to: Date | null;
}

/** From dusk on `todayStart`'s day to dawn on the next day. */
export function darkWindow(lat: number, lon: number, todayStart: Date, tomorrowStart: Date): DarkWindow {
  const a = sunDay(lat, lon, todayStart),
    b = sunDay(lat, lon, tomorrowStart);
  if (a.astronomicalDusk && b.astronomicalDawn) return { kind: 'astro', from: a.astronomicalDusk, to: b.astronomicalDawn };
  if (a.nauticalDusk && b.nauticalDawn) return { kind: 'nautical', from: a.nauticalDusk, to: b.nauticalDawn };
  // Polar night: dark all day.
  if (a.regime === 'polar-night') return { kind: 'astro', from: todayStart, to: tomorrowStart };
  return { kind: 'none', from: null, to: null };
}

/** Tonight's window at a place: before dawn, "tonight" is the night already under way. */
export function tonightWindow(lat: number, lon: number, tz: string | null, now: Date): DarkWindow {
  const [y, mo, d] = new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? 'UTC' }).format(now).split('-').map(Number) as [
    number,
    number,
    number,
  ];
  const today = darkWindow(lat, lon, localMidnight(y, mo, d, tz), localMidnight(y, mo, d + 1, tz));
  const yesterday = darkWindow(lat, lon, localMidnight(y, mo, d - 1, tz), localMidnight(y, mo, d, tz));
  return yesterday.to && yesterday.to > now ? yesterday : today;
}

export type CloudWord = 'clear' | 'partly' | 'mostly' | 'overcast';
export const cloudWord = (pct: number): CloudWord => (pct < 25 ? 'clear' : pct < 55 ? 'partly' : pct < 85 ? 'mostly' : 'overcast');

/** Mean cloud and clearest hour inside the window. `times` are instants (ms). */
export function cloudsIn(
  times: number[],
  cover: (number | null)[],
  w: DarkWindow,
): { mean: number; clearest: { at: number; pct: number } } | null {
  if (!w.from || !w.to) return null;
  const pts = times
    .map((t, i) => [t, cover[i]] as const)
    .filter((p): p is readonly [number, number] => p[1] != null && p[0] >= w.from!.getTime() && p[0] <= w.to!.getTime());
  if (!pts.length) return null;
  const clearest = pts.reduce((a, b) => (b[1] < a[1] ? b : a));
  return { mean: pts.reduce((s, p) => s + p[1], 0) / pts.length, clearest: { at: clearest[0], pct: clearest[1] } };
}

export const moonTonight = (w: DarkWindow) => {
  const mid = w.from && w.to ? new Date((w.from.getTime() + w.to.getTime()) / 2) : new Date();
  return moonState(mid).illuminatedFraction;
};
