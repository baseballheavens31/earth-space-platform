// Volcanic Explosivity Index helpers (Newhall and Self, 1982; levels as used by the Smithsonian Global Volcanism Program).

/** Smallest bulk volume of rock and ash (m³) for each VEI from 1 to 8. VEI 0 is anything below 10,000 m³. */
const THRESHOLD_M3 = [0, 1e4, 1e6, 1e7, 1e8, 1e9, 1e10, 1e11, 1e12];

/** The VEI for an erupted bulk volume in cubic metres. */
export function veiFromVolume(m3: number): number | null {
  if (!Number.isFinite(m3) || m3 < 0) return null;
  for (let v = 8; v >= 1; v--) if (m3 >= THRESHOLD_M3[v]!) return v;
  return 0;
}

export type VolumeUnit = 'm3' | 'km3' | 'mi3';
const TO_M3: Record<VolumeUnit, number> = { m3: 1, km3: 1e9, mi3: 4.168181825e9 };
export const toCubicMetres = (value: number, unit: VolumeUnit) => value * TO_M3[unit];

/** How many times more material the smallest eruption of level `b` throws out than the smallest of level `a` (both 1 to 8). */
export function sizeRatio(a: number, b: number): number {
  return THRESHOLD_M3[b]! / THRESHOLD_M3[a]!;
}

/** Roughly how often an eruption of each size happens somewhere in the world (recurrence as summarised in the Wikipedia VEI article). */
export const VEI_HOW_OFTEN = [
  'All the time',
  'Every day',
  'About every two weeks',
  'About every three months',
  'About every 18 months',
  'About every 12 years',
  'Every 50 to 100 years',
  'Every 500 to 1,000 years',
  'Less than once in 50,000 years',
];

export interface FamousEruption {
  id: string;
  name: string;
  when: string;
  /** Years before 2000 for sorting (negative = after 2000). */
  age: number;
  vei: number;
  note: string;
}

/** Well-known eruptions with the VEI they are usually given (Smithsonian GVP ratings, as cited on Wikipedia). */
export const FAMOUS: FamousEruption[] = [
  { id: 'kilauea', name: 'Kīlauea, Hawaii', when: 'ongoing lava flows', age: 0, vei: 0, note: 'Lava pours out rather than blasting; the 2018 eruption destroyed hundreds of homes without a big explosion.' },
  { id: 'ruiz', name: 'Nevado del Ruiz, Colombia', when: '1985', age: 15, vei: 3, note: 'A small eruption that melted summit ice; the mudflows that followed buried the town of Armero.' },
  { id: 'eyjafjallajokull', name: 'Eyjafjallajökull, Iceland', when: '2010', age: -10, vei: 4, note: 'Its ash cloud closed much of Europe’s airspace for about a week.' },
  { id: 'vesuvius', name: 'Vesuvius, Italy', when: '79 AD', age: 1921, vei: 5, note: 'Buried Pompeii and Herculaneum.' },
  { id: 'st-helens', name: 'Mount St. Helens, USA', when: '1980', age: 20, vei: 5, note: 'A sideways blast after the north face collapsed in a landslide.' },
  { id: 'hunga-tonga', name: 'Hunga Tonga–Hunga Haʻapai, Tonga', when: '2022', age: -22, vei: 5, note: 'An underwater blast whose pressure wave circled the globe several times and set off a Pacific-wide tsunami.' },
  { id: 'krakatoa', name: 'Krakatoa, Indonesia', when: '1883', age: 117, vei: 6, note: 'Heard thousands of kilometres away; its tsunamis caused most of the deaths.' },
  { id: 'novarupta', name: 'Novarupta, Alaska', when: '1912', age: 88, vei: 6, note: 'The largest eruption of the 20th century by volume, in a remote valley.' },
  { id: 'pinatubo', name: 'Pinatubo, Philippines', when: '1991', age: 9, vei: 6, note: 'Cooled the planet by about half a degree Celsius in 1992.' },
  { id: 'huaynaputina', name: 'Huaynaputina, Peru', when: '1600', age: 400, vei: 6, note: 'The largest eruption in South America’s recorded history.' },
  { id: 'tambora', name: 'Tambora, Indonesia', when: '1815', age: 185, vei: 7, note: 'The largest in recorded history; 1816 became the “year without a summer”.' },
  { id: 'samalas', name: 'Samalas, Indonesia', when: '1257', age: 743, vei: 7, note: 'Found from sulfur in polar ice cores before the volcano itself was identified.' },
  { id: 'taupo-232', name: 'Taupō, New Zealand', when: 'about 232 AD', age: 1768, vei: 7, note: 'Flattened forests across much of the North Island, before people lived there.' },
  { id: 'santorini', name: 'Santorini (Thera), Greece', when: 'about 1600 BC', age: 3600, vei: 7, note: 'Buried the Bronze Age town of Akrotiri.' },
  { id: 'oruanui', name: 'Oruanui (Taupō), New Zealand', when: 'about 26,500 years ago', age: 26_500, vei: 8, note: 'The most recent VEI 8 eruption.' },
  { id: 'toba', name: 'Toba, Indonesia', when: 'about 74,000 years ago', age: 74_000, vei: 8, note: 'Left Lake Toba, a crater lake about 100 km long.' },
  { id: 'yellowstone', name: 'Yellowstone, USA', when: 'about 2.1 million years ago', age: 2_100_000, vei: 8, note: 'The Huckleberry Ridge eruption, the largest of Yellowstone’s three caldera eruptions.' },
];

/** A sentence comparing two eruptions by VEI. */
export function compareEruptions(a: FamousEruption, b: FamousEruption): string {
  if (a.vei === b.vei) return `${a.name} (${a.when}) and ${b.name} (${b.when}) are both VEI ${a.vei}: the same order of size, though either could be up to about ten times the other within one level.`;
  const [small, big] = a.vei < b.vei ? [a, b] : [b, a];
  if (small.vei === 0) return `${big.name} (${big.when}, VEI ${big.vei}) was an explosive eruption; ${small.name} (VEI 0) is mostly lava flowing out, under 10,000 m³ of ash, so they are not really comparable in size.`;
  const r = sizeRatio(small.vei, big.vei);
  return `${big.name} (${big.when}, VEI ${big.vei}) threw out roughly ${r.toLocaleString('en-US')} times as much rock and ash as ${small.name} (${small.when}, VEI ${small.vei}), comparing the smallest eruption at each level.`;
}
