import { moonState } from '@esi/core/sky';
import { nearTerminator } from './batch11';

const DAY = 86_400_000;

/** 9 pm on a calendar day (YYYY-MM-DD) in the visitor's own time zone, or null for a bad or out-of-range date. */
export function eveningOf(ymd: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  if (!m) return null;
  const [y, mo, d] = m.slice(1).map(Number) as [number, number, number];
  if (y < 1900 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const t = new Date(y, mo - 1, d, 21, 0);
  return t.getDate() === d ? t : null;
}

export interface MoonNight {
  time: Date;
  phaseName: string;
  lit: number;
  waxing: boolean;
  /** Craters on the sunrise or sunset line that evening. */
  craters: { name: string; edge: 'sunrise' | 'sunset' }[];
}

/** The Moon on `count` evenings from `first` (one day apart): phase and the craters along the terminator. */
export function terminatorNights(first: Date, count: number): MoonNight[] {
  return Array.from({ length: count }, (_, i) => {
    const time = new Date(first.getTime() + i * DAY);
    const s = moonState(time);
    return {
      time,
      phaseName: s.phaseName,
      lit: s.illuminatedFraction,
      waxing: s.waxing,
      craters: nearTerminator(time).map(({ name, edge }) => ({ name, edge })),
    };
  });
}

/** Turn the map for the southern hemisphere, where the Moon appears upside down compared with northern views. */
export const flip = (p: { x: number; y: number }, south: boolean) => (south ? { x: -p.x, y: -p.y } : p);
