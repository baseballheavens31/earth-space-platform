/** Sea-level pressure ahead, from an hourly forecast series (hPa). */
export interface PressurePoint {
  t: number;
  hpa: number;
}

export function parsePressureSeries(body: unknown): PressurePoint[] {
  const h = (body as { hourly?: { time?: string[]; pressure_msl?: (number | null)[] } })?.hourly;
  if (!h?.time || !h.pressure_msl) return [];
  return h.time
    .map((t, i) => ({ t: Date.parse(`${t}:00Z`), hpa: h.pressure_msl![i] }))
    .filter((p): p is PressurePoint => Number.isFinite(p.t) && typeof p.hpa === 'number');
}

const at = (s: PressurePoint[], t: number) => {
  let best: PressurePoint | null = null;
  for (const p of s) if (!best || Math.abs(p.t - t) < Math.abs(best.t - t)) best = p;
  return best && Math.abs(best.t - t) <= 90 * 60_000 ? best : null;
};

export interface Outlook {
  now: number;
  change24: number;
  word: string;
  sharpDrop: { at: number; drop: number } | null;
}

/** Plain words for the next day, and the first sharp fall (3 hPa or more within 3 hours) in what follows. */
export function pressureOutlook(s: PressurePoint[], nowMs: number): Outlook | null {
  const now = at(s, nowMs);
  const later = at(s, nowMs + 24 * 3_600_000);
  if (!now || !later) return null;
  const change24 = later.hpa - now.hpa;
  const word =
    change24 <= -6
      ? 'falling fast over the next day: wind and rain are likely'
      : change24 <= -2
        ? 'falling over the next day: the weather is likely to turn more unsettled'
        : change24 >= 6
          ? 'rising fast over the next day: clearing, often breezy at first'
          : change24 >= 2
            ? 'rising over the next day: settling down'
            : 'steady over the next day: little change in the weather';
  let sharpDrop: Outlook['sharpDrop'] = null;
  const ahead = s.filter((p) => p.t >= nowMs && p.t <= nowMs + 72 * 3_600_000);
  for (const p of ahead) {
    const q = at(s, p.t + 3 * 3_600_000);
    if (q && p.hpa - q.hpa >= 3) {
      sharpDrop = { at: p.t, drop: p.hpa - q.hpa };
      break;
    }
  }
  return { now: now.hpa, change24, word, sharpDrop };
}
