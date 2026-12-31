import * as A from 'astronomy-engine';

export interface StarSystem {
  name: string;
  /** Distance in light years. */
  ly: number;
  /** J2000 right ascension (hours) and declination (degrees) of the brightest member. */
  ra: number;
  dec: number;
  /** Apparent visual magnitude of the brightest member; null for brown dwarfs seen only in infrared. */
  mag: number | null;
  kind: string;
}

/**
 * Every star system within 13 light years of the Sun, nearest first. Distances from the RECONS and Gaia catalogues
 * as summarised on Wikipedia's list of nearest stars (checked 31 December 2026), Sirius from Hipparcos.
 */
export const SYSTEMS: StarSystem[] = [
  { name: 'Alpha Centauri (incl. Proxima)', ly: 4.25, ra: 14.5, dec: -60.8, mag: 0.01, kind: 'Three stars: two Sun-like plus the red dwarf Proxima, which has at least one planet' },
  { name: 'Barnard’s Star', ly: 5.96, ra: 17.96, dec: 4.7, mag: 9.53, kind: 'Red dwarf; moves across the sky faster than any other star' },
  { name: 'Luhman 16', ly: 6.51, ra: 10.82, dec: -53.3, mag: null, kind: 'A pair of brown dwarfs, found in 2013' },
  { name: 'WISE 0855−0714', ly: 7.43, ra: 8.92, dec: -7.2, mag: null, kind: 'The coldest brown dwarf known, about as cold as the North Pole' },
  { name: 'Wolf 359', ly: 7.86, ra: 10.94, dec: 7.0, mag: 13.44, kind: 'Red dwarf' },
  { name: 'Lalande 21185', ly: 8.3, ra: 11.06, dec: 35.97, mag: 7.47, kind: 'Red dwarf with at least one planet' },
  { name: 'Sirius', ly: 8.6, ra: 6.75, dec: -16.7, mag: -1.46, kind: 'The brightest star in the night sky, with a white dwarf companion' },
  { name: 'Luyten 726-8', ly: 8.77, ra: 1.65, dec: -17.95, mag: 12.54, kind: 'A pair of flaring red dwarfs (UV Ceti and BL Ceti)' },
  { name: 'Ross 154', ly: 9.71, ra: 18.83, dec: -23.8, mag: 10.43, kind: 'Red dwarf' },
  { name: 'Ross 248', ly: 10.31, ra: 23.7, dec: 44.2, mag: 12.29, kind: 'Red dwarf; in about 36,000 years it will be the nearest star' },
  { name: 'Epsilon Eridani', ly: 10.47, ra: 3.55, dec: -9.46, mag: 3.73, kind: 'Young orange star with a dusty disc and probably a planet' },
  { name: 'Lacaille 9352', ly: 10.72, ra: 23.1, dec: -35.85, mag: 7.34, kind: 'Red dwarf' },
  { name: 'Ross 128', ly: 11.01, ra: 11.79, dec: 0.8, mag: 11.13, kind: 'Quiet red dwarf with an Earth-sized planet' },
  { name: 'EZ Aquarii', ly: 11.11, ra: 22.64, dec: -15.3, mag: 13.27, kind: 'Three red dwarfs' },
  { name: '61 Cygni', ly: 11.4, ra: 21.1, dec: 38.7, mag: 5.21, kind: 'Two orange stars; the first star whose distance was measured, in 1838' },
  { name: 'Procyon', ly: 11.46, ra: 7.66, dec: 5.2, mag: 0.38, kind: 'Bright white star with a white dwarf companion' },
  { name: 'Struve 2398', ly: 11.49, ra: 18.71, dec: 59.6, mag: 8.9, kind: 'Two red dwarfs' },
  { name: 'Groombridge 34', ly: 11.62, ra: 0.31, dec: 44.0, mag: 8.08, kind: 'Two red dwarfs' },
  { name: 'DX Cancri', ly: 11.68, ra: 8.5, dec: 26.78, mag: 14.78, kind: 'A small, faint red dwarf that flares' },
  { name: 'Epsilon Indi', ly: 11.87, ra: 22.06, dec: -56.8, mag: 4.69, kind: 'Orange star with two brown dwarf companions and a giant planet' },
  { name: 'Tau Ceti', ly: 11.91, ra: 1.73, dec: -15.9, mag: 3.49, kind: 'Sun-like star with several possible planets' },
  { name: 'GJ 1061', ly: 11.98, ra: 3.6, dec: -44.51, mag: 13.09, kind: 'Red dwarf with three planets found in 2019' },
  { name: 'YZ Ceti', ly: 12.12, ra: 1.21, dec: -17.0, mag: 12.02, kind: 'Red dwarf with three small planets' },
  { name: 'Luyten’s Star', ly: 12.35, ra: 7.46, dec: 5.23, mag: 9.86, kind: 'Red dwarf with planets, one in the zone where water could be liquid' },
  { name: 'Teegarden’s Star', ly: 12.5, ra: 2.88, dec: 16.88, mag: 15.14, kind: 'Very faint red dwarf, only found in 2003, with Earth-mass planets' },
  { name: 'Kapteyn’s Star', ly: 12.83, ra: 5.19, dec: -45.02, mag: 8.84, kind: 'An old red subdwarf passing through from the galaxy’s halo, moving very fast' },
  { name: 'Lacaille 8760', ly: 12.95, ra: 21.29, dec: -38.87, mag: 6.67, kind: 'The brightest red dwarf in our sky, at the limit of what the eye can see under perfect skies' },
];

/** Faintest magnitude counted as visible to the eye from a dark site. */
export const EYE_LIMIT = 6;
export const seenByEye = (s: StarSystem) => s.mag !== null && s.mag <= EYE_LIMIT;

/** IAU abbreviation of the constellation a system appears in. */
export const constellationOf = (s: StarSystem) => A.Constellation(s.ra, s.dec).symbol;

/** Distance in light years as trillions of miles (one light year is about 5.879 trillion miles). */
export const trillionMiles = (ly: number) => Math.round(ly * 5.879);
