import catalog from '../data/messier.json';
import type { DeepSky } from './batch5';

export interface Nebula extends DeepSky {
  /** Catalogue label for the table: "M57 · NGC 6720". */
  label: string;
  /** Rough distance in light-years (published estimates vary by tens of percent). */
  distanceLy: number;
  note: string;
}

const M = (catalog as { objects: DeepSky[] }).objects.filter((o) => o.type === 'Planetary nebula');
const fromM = (m: number, distanceLy: number, note: string): Nebula => {
  const o = M.find((x) => x.m === m)!;
  return { ...o, label: `M${o.m} · ${o.ngc?.replace(/^NGC0*/, 'NGC ')}`, distanceLy, note };
};

/**
 * The best-known planetary nebulae for backyard telescopes. Messier entries come from OpenNGC (messier.json);
 * the others use OpenNGC positions and commonly quoted visual magnitudes, rounded.
 */
export const NEBULAE: Nebula[] = [
  fromM(27, 1360, 'The brightest and biggest in the northern sky: a glowing apple-core shape, easy in binoculars from a dark site.'),
  fromM(57, 2570, 'A small smoke ring between two stars of Lyra; needs a telescope, any size shows the ring.'),
  { m: 0, ngc: 'NGC7293', name: 'Helix Nebula', type: 'Planetary nebula', ra: 337.411, dec: -20.837, mag: 7.6, const: 'Aqr', sizeArcmin: 16, label: 'NGC 7293', distanceLy: 650, note: 'The nearest bright one and huge, half the Moon’s width, but its light is spread thin: you need a dark sky and low power.' },
  { m: 0, ngc: 'NGC6543', name: "Cat's Eye Nebula", type: 'Planetary nebula', ra: 269.639, dec: 66.633, mag: 8.1, const: 'Dra', sizeArcmin: 0.4, label: 'NGC 6543', distanceLy: 3300, note: 'Tiny and bright blue-green near the north ecliptic pole; Hubble’s famous picture shows nested shells.' },
  { m: 0, ngc: 'NGC7009', name: 'Saturn Nebula', type: 'Planetary nebula', ra: 316.045, dec: -11.363, mag: 8.0, const: 'Aqr', sizeArcmin: 0.6, label: 'NGC 7009', distanceLy: 4000, note: 'A bright green oval; larger telescopes show the thin “rings” that gave it its name.' },
  { m: 0, ngc: 'NGC3242', name: 'Ghost of Jupiter', type: 'Planetary nebula', ra: 156.192, dec: -18.642, mag: 7.7, const: 'Hya', sizeArcmin: 0.7, label: 'NGC 3242', distanceLy: 4600, note: 'About the size of Jupiter in a telescope and nearly as bright-looking; best in late winter and spring.' },
  { m: 0, ngc: 'NGC7662', name: 'Blue Snowball', type: 'Planetary nebula', ra: 351.475, dec: 42.535, mag: 8.3, const: 'And', sizeArcmin: 0.5, label: 'NGC 7662', distanceLy: 5600, note: 'A small, clearly blue disc; one of the most colourful sights in a small telescope.' },
  { m: 0, ngc: 'NGC6826', name: 'Blinking Planetary', type: 'Planetary nebula', ra: 296.2, dec: 50.525, mag: 8.8, const: 'Cyg', sizeArcmin: 0.5, label: 'NGC 6826', distanceLy: 4200, note: 'Look straight at the central star and the nebula fades; look beside it and the nebula comes back.' },
  { m: 0, ngc: 'NGC2392', name: 'Eskimo Nebula', type: 'Planetary nebula', ra: 112.295, dec: 20.912, mag: 9.1, const: 'Gem', sizeArcmin: 0.8, label: 'NGC 2392', distanceLy: 6500, note: 'A bright central star in a fuzzy “hood”; best in winter evenings.' },
  { m: 0, ngc: 'NGC3132', name: 'Southern Ring Nebula', type: 'Planetary nebula', ra: 151.757, dec: -40.436, mag: 8.2, const: 'Vel', sizeArcmin: 1.4, label: 'NGC 3132', distanceLy: 2500, note: 'The southern sky’s Ring; one of the Webb telescope’s first pictures.' },
  fromM(97, 2030, 'A faint round glow with two dark “eyes” in bigger telescopes; near the Big Dipper’s bowl.'),
  fromM(76, 2500, 'The faintest Messier object: a small bar of light in Perseus, called the Little Dumbbell.'),
  { m: 0, ngc: 'NGC6302', name: 'Butterfly Nebula', type: 'Planetary nebula', ra: 258.434, dec: -37.104, mag: 9.6, const: 'Sco', sizeArcmin: 1.5, label: 'NGC 6302', distanceLy: 3400, note: 'A bright bar with wings, low for northern observers; its central star is one of the hottest known.' },
];

/** Month (0 = January) when an object is highest at midnight, from its right ascension (the Sun is opposite it then). */
export function bestMonth(raDeg: number): number {
  const sunRaThen = (raDeg + 180) % 360;
  return Math.floor(2.65 + sunRaThen / 30) % 12;
}

/** Can it ever be seen from this latitude, and how high does it get at best? */
export function maxAltitude(decDeg: number, lat: number): number {
  return 90 - Math.abs(lat - decDeg);
}
