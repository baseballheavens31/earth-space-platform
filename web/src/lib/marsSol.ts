/**
 * Mission sols (Mars days) for NASA's working rovers, from the Mars Sol Date of Allison & McEwen (2000), the clock
 * behind NASA GISS's Mars24. A rover's sol starts at local mean midnight at its site; landing day is sol 0.
 */

export type Rover = 'Perseverance' | 'Curiosity';

export const ROVER_SITES: Record<Rover, { landing: string; lonEast: number; site: string }> = {
  // Landing times (UTC) and planetocentric east longitudes from NASA/JPL mission pages.
  Curiosity: { landing: '2012-08-06T05:17:57Z', lonEast: 137.44, site: 'Gale Crater' },
  Perseverance: { landing: '2021-02-18T20:55:00Z', lonEast: 77.45, site: 'Jezero Crater' },
};

/** Length of a sol in Earth seconds. */
export const SOL_SECONDS = 88_775.244;

/** TT − UTC in seconds (32.184 + 37 leap seconds, unchanged since 2017). */
const TT_UTC = 69.184;

/** Mars Sol Date: sols since 29 Dec 1873 at the Martian prime meridian. */
export function marsSolDate(t: Date): number {
  const jdTT = t.getTime() / 86_400_000 + 2_440_587.5 + TT_UTC / 86_400;
  return (jdTT - 2_451_549.5) / 1.0274912517 + 44_796.0 - 0.0009626;
}

const localSols = (r: Rover, t: Date) => marsSolDate(t) + ROVER_SITES[r].lonEast / 360;
const landingSol = (r: Rover) => Math.floor(localSols(r, new Date(ROVER_SITES[r].landing)));

/** The mission sol at the rover's site at time t (0 on landing day). */
export function missionSol(r: Rover, t: Date): number {
  return Math.floor(localSols(r, t)) - landingSol(r);
}

/** Local mean solar time at the rover's site, as "HH:MM" on a 24-hour Mars clock. */
export function roverLocalTime(r: Rover, t: Date): string {
  const f = localSols(r, t) - Math.floor(localSols(r, t));
  const min = Math.floor(f * 1440);
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
}

/** When a mission sol begins and ends (UTC), for converting a sol on a picture into an Earth date. */
export function solSpan(r: Rover, sol: number): { start: Date; end: Date } {
  const target = landingSol(r) + sol - ROVER_SITES[r].lonEast / 360; // MSD at local midnight
  const toTime = (msd: number) => {
    const jdTT = (msd - 44_796.0 + 0.0009626) * 1.0274912517 + 2_451_549.5;
    return new Date((jdTT - 2_440_587.5 - TT_UTC / 86_400) * 86_400_000);
  };
  return { start: toTime(target), end: toTime(target + 1) };
}
