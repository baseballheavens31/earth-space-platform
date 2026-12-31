import * as A from 'astronomy-engine';

/** Magnitude of two or more stars seen as one point of light. */
export function combinedMagnitude(mags: number[]): number {
  return -2.5 * Math.log10(mags.reduce((s, m) => s + 10 ** (-0.4 * m), 0));
}

export type Reach = 'never' | 'always' | 'rises';

/**
 * Whether a star at declination `dec` ever rises from latitude `lat`, and how high it gets when it crosses the
 * meridian. Refraction (about half a degree at the horizon) is ignored.
 */
export function skyReach(dec: number, lat: number): { reach: Reach; maxAlt: number } {
  const maxAlt = 90 - Math.abs(lat - dec);
  const minAlt = Math.abs(lat + dec) - 90;
  if (maxAlt < 0) return { reach: 'never', maxAlt };
  // Circumpolar: the lowest point, on the meridian below the pole, is still above the horizon.
  if (minAlt > 0 && Math.sign(dec) === Math.sign(lat)) return { reach: 'always', maxAlt };
  return { reach: 'rises', maxAlt };
}

export interface StarTonight {
  /** Altitude and compass bearing at `at`, degrees. */
  alt: number;
  az: number;
  /** If below the horizon at `at`: when it rises before the next sunrise, else null. */
  rises: Date | null;
}

/** Where a star (J2000 RA in degrees, Dec in degrees) is at `at`, and whether it comes up later that night. */
export function starTonight(raDeg: number, dec: number, lat: number, lon: number, at: Date): StarTonight {
  const obs = new A.Observer(lat, lon, 0);
  const h = A.Horizon(at, obs, raDeg / 15, dec, 'normal');
  let rises: Date | null = null;
  if (h.altitude <= 0) {
    A.DefineStar(A.Body.Star2, raDeg / 15, dec, 1000);
    const r = A.SearchRiseSet(A.Body.Star2, obs, +1, at, 1);
    const sunrise = A.SearchRiseSet(A.Body.Sun, obs, +1, at, 1);
    if (r && (!sunrise || r.date < sunrise.date)) rises = r.date;
  }
  return { alt: h.altitude, az: h.azimuth, rises };
}

export type CatalogueStar = [number, number, number, number, string?];

export interface BrightStar {
  name: string;
  /** Name used for the distance table and the "how to find" notes. */
  key: string;
  ra: number;
  dec: number;
  mag: number;
  bv: number;
}

/**
 * The brightest named stars, brightest first. Alpha Centauri's two bright stars (Rigil Kentaurus and Toliman) are
 * too close together to split by eye, so they count once, with their combined light, as star lists usually do.
 */
export function brightestStars(stars: CatalogueStar[], n = 25): BrightStar[] {
  const named = stars.filter((s): s is [number, number, number, number, string] => Boolean(s[4]));
  const toliman = named.find((s) => s[4] === 'Toliman');
  return named
    .filter((s) => s[4] !== 'Toliman')
    .map((s) => {
      if (s[4] === 'Rigil Kentaurus' && toliman)
        return { name: 'Alpha Centauri', key: s[4], ra: s[0], dec: s[1], mag: combinedMagnitude([s[2], toliman[2]]), bv: s[3] };
      return { name: s[4], key: s[4], ra: s[0], dec: s[1], mag: s[2], bv: s[3] };
    })
    .sort((a, b) => a.mag - b.mag)
    .slice(0, n);
}
