/**
 * UV forecast from Open-Meteo (ECMWF/CAMS-based, with clouds and ozone), and a rough time-to-burn guide.
 */
export const UV_QUERY = 'hourly=uv_index,uv_index_clear_sky&daily=uv_index_max&forecast_days=7&timezone=auto';

export interface UvForecast {
  /** Today's 24 hours, local "YYYY-MM-DDTHH:00". */
  today: { time: string; uvi: number; clear: number }[];
  days: { date: string; max: number }[];
}

export function parseUvForecast(j: {
  hourly?: { time: string[]; uv_index: (number | null)[]; uv_index_clear_sky?: (number | null)[] };
  daily?: { time: string[]; uv_index_max: (number | null)[] };
}): UvForecast | null {
  const h = j.hourly,
    d = j.daily;
  if (!h || !d || !d.time.length) return null;
  const day = d.time[0]!;
  const today = h.time
    .map((time, i) => ({ time, uvi: h.uv_index[i] ?? 0, clear: h.uv_index_clear_sky?.[i] ?? h.uv_index[i] ?? 0 }))
    .filter((x) => x.time.startsWith(day));
  return { today, days: d.time.map((date, i) => ({ date, max: d.uv_index_max[i] ?? 0 })) };
}

export type SkinType = 1 | 2 | 3 | 4 | 5 | 6;
/** Minimal erythemal dose by Fitzpatrick skin type, J/m² (commonly used values). */
const MED: Record<SkinType, number> = { 1: 200, 2: 250, 3: 300, 4: 450, 5: 600, 6: 1000 };

/**
 * Minutes of unprotected exposure before skin starts to redden at a steady UV index: one UV index unit is
 * 0.025 W/m² of erythemally weighted UV. A rough guide: sunscreen, shade, reflection and skin vary a lot.
 */
export function burnMinutes(uvi: number, skin: SkinType): number | null {
  if (uvi < 1) return null;
  return Math.round(MED[skin] / (uvi * 0.025 * 60));
}
