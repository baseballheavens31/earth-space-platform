/**
 * Tide estimate from the Open-Meteo marine API's hourly sea level (tides plus surge, relative to mean
 * sea level). Highs and lows are found from the hourly curve, refined with a parabola through the
 * three hours around each turn.
 */
export interface TideTurn {
  /** Local time as milliseconds, read as if it were UTC (format with timeZone UTC). */
  at: number;
  height: number;
  kind: 'high' | 'low';
}

export function tideTurns(time: string[], level: (number | null)[]): TideTurn[] {
  const out: TideTurn[] = [];
  for (let i = 1; i < time.length - 1; i++) {
    const a = level[i - 1],
      b = level[i],
      c = level[i + 1];
    if (a == null || b == null || c == null) continue;
    const high = b > a && b >= c,
      low = b < a && b <= c;
    if (!high && !low) continue;
    const denom = a - 2 * b + c;
    const dx = denom === 0 ? 0 : (0.5 * (a - c)) / denom; // offset in hours, -0.5..0.5
    const h = b - 0.25 * (a - c) * dx;
    out.push({ at: Date.parse(`${time[i]}:00Z`) + dx * 3_600_000, height: h, kind: high ? 'high' : 'low' });
  }
  return out;
}

/** Biggest rise or fall between neighbouring turns; under 0.3 m the tide is too small to matter much. */
export const tidalRange = (turns: TideTurn[]) => turns.slice(1).reduce((m, t, i) => Math.max(m, Math.abs(t.height - turns[i]!.height)), 0);
