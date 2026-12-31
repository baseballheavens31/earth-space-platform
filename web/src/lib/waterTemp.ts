import { wetsuitFor, type Wetsuit } from './seaTemp';

/** One row of the wetsuit guide: water from `minC` (inclusive) up to `maxC`; null where the band is open-ended. */
export interface WetsuitBand {
  suit: Wetsuit;
  minC: number | null;
  maxC: number | null;
}

/**
 * The rows of the wetsuit guide, warmest first, read from `wetsuitFor` in seaTemp.ts so the sea temperature
 * page and the ocean pages always agree. Its limits are whole degrees, so stepping by one degree finds them all.
 */
export function wetsuitBands(): WetsuitBand[] {
  const out: WetsuitBand[] = [];
  for (let c = 40; c >= -5; c--) {
    const suit = wetsuitFor(c);
    const last = out[out.length - 1];
    if (last && last.suit === suit) last.minC = c;
    else {
      if (last) last.maxC = last.maxC ?? null;
      out.push({ suit, minC: c, maxC: last ? last.minC : null });
    }
  }
  out[out.length - 1]!.minC = null;
  return out;
}

const f = (c: number) => Math.round((c * 9) / 5 + 32);

/** "19 to 22°C (66 to 72°F)", "24°C (75°F) and up", "Below 10°C (50°F)". */
export function bandRange(b: WetsuitBand): string {
  if (b.maxC === null && b.minC !== null) return `${b.minC}°C (${f(b.minC)}°F) and up`;
  if (b.minC === null && b.maxC !== null) return `Below ${b.maxC}°C (${f(b.maxC)}°F)`;
  return `${b.minC} to ${b.maxC}°C (${f(b.minC!)} to ${f(b.maxC!)}°F)`;
}
