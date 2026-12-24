import * as A from 'astronomy-engine';

const D2R = Math.PI / 180;

// ---------- Day and night ----------

/** Where the Sun is straight overhead right now. */
export function subsolar(t: Date): { lat: number; lon: number } {
  const eq = A.Equator(A.Body.Sun, t, new A.Observer(0, 0, 0), true, true);
  const gast = A.SiderealTime(t);
  let lon = (eq.ra - gast) * 15;
  lon = ((((lon + 180) % 360) + 360) % 360) - 180;
  return { lat: eq.dec, lon };
}

/**
 * The night side as an SVG path in a 360 × 180 equirectangular box (x = lon + 180, y = 90 − lat). For each longitude the
 * terminator lies at latitude atan(−cos(h) / tan(δ)), with h the hour angle from the subsolar point and δ the Sun's
 * declination; night covers the pole tilted away from the Sun.
 */
export function nightPath(t: Date): string {
  const s = subsolar(t);
  const dec = Math.abs(s.lat) < 0.01 ? 0.01 : s.lat;
  const pts: string[] = [];
  for (let lon = -180; lon <= 180; lon += 2) {
    const h = (lon - s.lon) * D2R;
    const lat = Math.atan(-Math.cos(h) / Math.tan(dec * D2R)) / D2R;
    pts.push(`${(lon + 180).toFixed(1)},${(90 - lat).toFixed(2)}`);
  }
  const closeY = dec > 0 ? 180 : 0;
  return `M0,${closeY}L${pts.join('L')}L360,${closeY}Z`;
}

/** Solar altitude at a place and time, degrees. */
export function sunAltAt(lat: number, lon: number, t: Date): number {
  const obs = new A.Observer(lat, lon, 0);
  const eq = A.Equator(A.Body.Sun, t, obs, true, true);
  return A.Horizon(t, obs, eq.ra, eq.dec, 'normal').altitude;
}

// ---------- Solunar periods ----------

export interface Period {
  kind: 'major' | 'minor';
  why: string;
  start: Date;
  end: Date;
}

/** John Alden Knight's solunar periods: majors ±1 h around Moon overhead and underfoot, minors ±30 min around moonrise and moonset. */
export function solunar(lat: number, lon: number, dayStart: Date): Period[] {
  const obs = new A.Observer(lat, lon, 0);
  const end = dayStart.getTime() + 86_400_000;
  const out: Period[] = [];
  const add = (kind: 'major' | 'minor', why: string, t: Date | null | undefined) => {
    if (!t || t.getTime() < dayStart.getTime() || t.getTime() >= end) return;
    const w = kind === 'major' ? 3_600_000 : 1_800_000;
    out.push({ kind, why, start: new Date(t.getTime() - w), end: new Date(t.getTime() + w) });
  };
  for (const [ha, why] of [[0, 'Moon overhead'], [12, 'Moon underfoot']] as const) {
    const r = A.SearchHourAngle(A.Body.Moon, obs, ha, dayStart);
    add('major', why, r.time.date);
  }
  add('minor', 'Moonrise', A.SearchRiseSet(A.Body.Moon, obs, +1, dayStart, 1)?.date);
  add('minor', 'Moonset', A.SearchRiseSet(A.Body.Moon, obs, -1, dayStart, 1)?.date);
  return out.sort((a, b) => a.start.getTime() - b.start.getTime());
}

// ---------- Leap seconds ----------

/** Every leap second since 1972 (IERS); all positive. UTC − TAI has been −37 s since 1 January 2017. */
export const LEAP_SECONDS: string[] = [
  ...['1972', '1981', '1982', '1983', '1985', '1992', '1993', '1994', '1997', '2012', '2015'].map((y) => `${y}-06-30`),
  ...['1972', '1973', '1974', '1975', '1976', '1977', '1978', '1979', '1987', '1989', '1990', '1995', '1998', '2005', '2008', '2016'].map((y) => `${y}-12-31`),
].sort();

// ---------- Volcanic Explosivity Index ----------

export const VEI = [
  { vei: 0, ejecta: 'under 10,000 m³', column: 'under 100 m', word: 'Non-explosive', example: 'Kīlauea lava flows, Hawaii' },
  { vei: 1, ejecta: '10,000 m³ or more', column: '100 m to 1 km', word: 'Gentle', example: 'Stromboli, Italy (frequent small blasts)' },
  { vei: 2, ejecta: '1 million m³ or more', column: '1 to 5 km', word: 'Explosive', example: 'Sakurajima, Japan (typical eruptions)' },
  { vei: 3, ejecta: '10 million m³ or more', column: '3 to 15 km', word: 'Severe', example: 'Nevado del Ruiz, Colombia, 1985' },
  { vei: 4, ejecta: '0.1 km³ or more', column: '10 to 25 km', word: 'Cataclysmic', example: 'Eyjafjallajökull, Iceland, 2010' },
  { vei: 5, ejecta: '1 km³ or more', column: 'over 25 km', word: 'Paroxysmal', example: 'Mount St. Helens, USA, 1980' },
  { vei: 6, ejecta: '10 km³ or more', column: 'over 25 km', word: 'Colossal', example: 'Pinatubo, Philippines, 1991' },
  { vei: 7, ejecta: '100 km³ or more', column: 'over 25 km', word: 'Super-colossal', example: 'Tambora, Indonesia, 1815' },
  { vei: 8, ejecta: '1,000 km³ or more', column: 'over 25 km', word: 'Mega-colossal', example: 'Yellowstone, about 2.1 million years ago' },
];

// ---------- Clouds ----------

export interface CloudType {
  id: string;
  name: string;
  level: 'Low' | 'Middle' | 'High' | 'Towering';
  height: string;
  looks: string;
  means: string;
}

/** The ten cloud genera of the WMO International Cloud Atlas. */
export const CLOUDS: CloudType[] = [
  { id: 'cirrus', name: 'Cirrus', level: 'High', height: 'above about 20,000 ft', looks: 'Thin white wisps and streaks, like brush strokes or horses’ tails.', means: 'Fair now; a thickening sheet can mean a warm front and rain in a day or so.' },
  { id: 'cirrocumulus', name: 'Cirrocumulus', level: 'High', height: 'above about 20,000 ft', looks: 'Rows of tiny white ripples or grains, the “mackerel sky”.', means: 'Usually fair, sometimes a sign of changing weather.' },
  { id: 'cirrostratus', name: 'Cirrostratus', level: 'High', height: 'above about 20,000 ft', looks: 'A thin milky veil; makes a halo ring around the Sun or Moon.', means: 'Often the first sign of an approaching warm front and rain.' },
  { id: 'altocumulus', name: 'Altocumulus', level: 'Middle', height: 'about 6,500 to 20,000 ft', looks: 'White or grey puffy patches in sheets or rows, bigger than cirrocumulus.', means: 'On a warm, humid morning, can signal afternoon thunderstorms.' },
  { id: 'altostratus', name: 'Altostratus', level: 'Middle', height: 'about 6,500 to 20,000 ft', looks: 'A grey or bluish sheet; the Sun looks like it is behind frosted glass, with no halo.', means: 'Steady rain or snow often follows.' },
  { id: 'nimbostratus', name: 'Nimbostratus', level: 'Low', height: 'base below 6,500 ft, very thick', looks: 'A dark grey, featureless layer that blots out the Sun.', means: 'Steady, long-lasting rain or snow.' },
  { id: 'stratocumulus', name: 'Stratocumulus', level: 'Low', height: 'below about 6,500 ft', looks: 'Lumpy grey and white patches or rolls, with gaps of blue.', means: 'Mostly dry; sometimes light drizzle.' },
  { id: 'stratus', name: 'Stratus', level: 'Low', height: 'below about 6,500 ft, often near the ground', looks: 'A flat grey blanket, like fog that has lifted.', means: 'Drizzle or mist; a dull, grey day.' },
  { id: 'cumulus', name: 'Cumulus', level: 'Low', height: 'base below about 6,500 ft', looks: 'Puffy cotton-ball clouds with flat bases and bright tops.', means: 'Fair weather, unless they keep growing taller through the day.' },
  { id: 'cumulonimbus', name: 'Cumulonimbus', level: 'Towering', height: 'from near the ground to 40,000 ft or more', looks: 'Huge towers, often with a flat, spreading anvil top.', means: 'Thunderstorms: lightning, heavy rain, hail, gusty winds, sometimes tornadoes.' },
];

// ---------- Earth's layers ----------

export const LAYERS = [
  { id: 'crust', name: 'Crust', depth: '0 to 5–70 km', thick: 'about 5 km under oceans, 30–70 km under continents', temp: 'up to about 900 °C at its base', made: 'Solid rock: granite-like continents, basalt ocean floor', fact: 'Less than 1% of Earth’s volume; every rock you have seen comes from here.', r0: 6371, r1: 6336 },
  { id: 'upper-mantle', name: 'Upper mantle', depth: 'to about 660 km', thick: 'about 600 km', temp: 'about 500 to 1,900 °C', made: 'Hot rock (peridotite) that creeps slowly; its top with the crust forms the tectonic plates', fact: 'The soft layer below the plates, the asthenosphere, lets them slide a few centimetres a year.', r0: 6336, r1: 5711 },
  { id: 'lower-mantle', name: 'Lower mantle', depth: '660 to 2,890 km', thick: 'about 2,200 km', temp: 'about 1,900 to 3,700 °C', made: 'Dense solid rock, mostly the mineral bridgmanite', fact: 'Bridgmanite is probably the most common mineral on Earth, yet it only survives at these pressures.', r0: 5711, r1: 3481 },
  { id: 'outer-core', name: 'Outer core', depth: '2,890 to 5,150 km', thick: 'about 2,260 km', temp: 'about 4,000 to 5,000 °C', made: 'Liquid iron and nickel', fact: 'Swirling molten metal here generates Earth’s magnetic field.', r0: 3481, r1: 1221 },
  { id: 'inner-core', name: 'Inner core', depth: '5,150 to 6,371 km', thick: 'radius about 1,220 km', temp: 'about 5,200 °C, close to the Sun’s surface', made: 'Solid iron and nickel, held solid by enormous pressure', fact: 'It grows by about a millimetre a year as the core slowly cools.', r0: 1221, r1: 0 },
];
