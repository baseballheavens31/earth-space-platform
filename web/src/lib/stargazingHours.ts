import * as A from 'astronomy-engine';

/** Hourly sky conditions for stargazing, from Open-Meteo (any place in the world). */
export const SKY_QUERY =
  'hourly=cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,relative_humidity_2m,temperature_2m,dew_point_2m,wind_speed_10m&forecast_days=8&timezone=GMT';

export interface SkyHour {
  t: number;
  cloud: number;
  low: number;
  mid: number;
  high: number;
  rh: number | null;
  temp: number | null;
  dew: number | null;
  wind: number | null;
}

type Col = (number | null)[] | undefined;
export function parseSkyHourly(j: { hourly?: Record<string, unknown> }): SkyHour[] {
  const h = j.hourly as Record<string, Col> & { time?: string[] };
  if (!h?.time || !h.cloud_cover) return [];
  const at = (c: Col, i: number) => (c && typeof c[i] === 'number' ? (c[i] as number) : null);
  return h.time.flatMap((time, i) => {
    const cloud = at(h.cloud_cover, i);
    if (cloud === null) return [];
    return [
      {
        t: Date.parse(`${time}:00Z`),
        cloud,
        low: at(h.cloud_cover_low, i) ?? cloud,
        mid: at(h.cloud_cover_mid, i) ?? 0,
        high: at(h.cloud_cover_high, i) ?? 0,
        rh: at(h.relative_humidity_2m, i),
        temp: at(h.temperature_2m, i),
        dew: at(h.dew_point_2m, i),
        wind: at(h.wind_speed_10m, i),
      },
    ];
  });
}

export const moonAltitude = (lat: number, lon: number, t: Date) => {
  const obs = new A.Observer(lat, lon, 0);
  const eq = A.Equator(A.Body.Moon, t, obs, true, true);
  return A.Horizon(t, obs, eq.ra, eq.dec, 'normal').altitude;
};

export interface DarkHour extends SkyHour {
  moonUp: boolean;
  /** Dew likely on optics: air within 2.5 °C of the dew point. */
  dewRisk: boolean;
}

/** The forecast hours that start inside the dark window, with Moon and dew flags. */
export function darkHours(hours: SkyHour[], start: Date, end: Date, moonUp: (t: Date) => boolean): DarkHour[] {
  return hours
    .filter((h) => h.t + 30 * 60_000 >= start.getTime() && h.t + 30 * 60_000 < end.getTime())
    .map((h) => ({
      ...h,
      moonUp: moonUp(new Date(h.t + 30 * 60_000)),
      dewRisk: h.temp !== null && h.dew !== null && h.temp - h.dew <= 2.5,
    }));
}

/** Mean cloud cover over the dark hours, or null without forecast hours. */
export const meanCloudOf = (rows: DarkHour[]) => (rows.length ? rows.reduce((a, r) => a + r.cloud, 0) / rows.length : null);

/**
 * The longest run of hours that are dark, mostly clear (under 30% cloud) and moonless: the best time to be out.
 * Returns its first and last hour, or null when no hour qualifies.
 */
export function bestStretch(rows: DarkHour[]): { from: number; to: number; hours: number } | null {
  let best: { from: number; to: number; hours: number } | null = null;
  let run: DarkHour[] = [];
  const close = () => {
    if (run.length && (!best || run.length > best.hours))
      best = { from: run[0]!.t, to: run[run.length - 1]!.t + 3_600_000, hours: run.length };
    run = [];
  };
  for (const r of rows) {
    const prev = run[run.length - 1];
    if (r.cloud < 30 && !r.moonUp && (!prev || r.t - prev.t === 3_600_000)) run.push(r);
    else {
      close();
      if (r.cloud < 30 && !r.moonUp) run.push(r);
    }
  }
  close();
  return best;
}
