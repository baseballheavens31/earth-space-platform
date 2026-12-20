/**
 * Each night's astronomical darkness (Sun more than 18° below the horizon) and how much moonlight falls in it,
 * sampled every 10 minutes from noon to noon. Used for the stargazing score.
 */
import * as A from 'astronomy-engine';

export interface NightSky {
  /** Noon that starts this night (UTC instant). */
  noon: Date;
  darkStart: Date | null;
  darkEnd: Date | null;
  darkHours: number;
  /** Moon's lit fraction at the middle of the darkness, and the share of dark time it is above the horizon. */
  moonLit: number;
  moonUpShare: number;
}

const altitude = (body: A.Body, t: Date, obs: A.Observer) => {
  const eq = A.Equator(body, t, obs, true, true);
  return A.Horizon(t, obs, eq.ra, eq.dec, 'normal').altitude;
};

/** Nights starting at the given local noons (pass noons in the place's time zone). */
export function nightSky(lat: number, lon: number, noon: Date): NightSky {
  const obs = new A.Observer(lat, lon, 0);
  const step = 10 * 60_000;
  let darkStart: Date | null = null;
  let darkEnd: Date | null = null;
  let dark = 0;
  let moonUp = 0;
  for (let t = noon.getTime(); t < noon.getTime() + 24 * 3_600_000; t += step) {
    const d = new Date(t);
    if (altitude(A.Body.Sun, d, obs) < -18) {
      darkStart ??= d;
      darkEnd = new Date(t + step);
      dark += 1;
      if (altitude(A.Body.Moon, d, obs) > 0) moonUp += 1;
    }
  }
  const mid = darkStart && darkEnd ? new Date((darkStart.getTime() + darkEnd.getTime()) / 2) : new Date(noon.getTime() + 12 * 3_600_000);
  return {
    noon,
    darkStart,
    darkEnd,
    darkHours: (dark * step) / 3_600_000,
    moonLit: A.Illumination(A.Body.Moon, mid).phase_fraction,
    moonUpShare: dark ? moonUp / dark : 0,
  };
}
