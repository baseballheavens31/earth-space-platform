/**
 * A simple, transparent test for "is this on the Ring of Fire": within 400 km of a line traced along the
 * plate boundaries around the Pacific (trenches and the main boundary faults), from southern Chile north to
 * Alaska, west along the Aleutians, south through Kamchatka, Japan, the Marianas, the Philippines,
 * Indonesia, New Guinea, Vanuatu, Tonga and New Zealand. Coarse by design: good for "how many of this month's
 * earthquakes were on the ring", not for scientific classification.
 */
export const RING_OF_FIRE_LINE: [number, number][] = [
  // [lon, lat], south to north up the Americas
  [-74, -52], [-74.5, -45], [-73.5, -38], [-72, -30], [-71, -23], [-71.5, -18], [-76, -14], [-80, -7], [-81, -2], [-79.5, 3],
  [-78, 7], [-84, 9], [-88, 12.5], [-92, 14.5], [-97, 15.5], [-103, 18.5], [-106, 22], [-110, 26], [-114.5, 30.5], [-116, 33],
  [-119, 35], [-122, 37.5], [-124, 40.5], [-125, 44], [-126, 48], [-129, 51.5], [-134, 56], [-140, 59.5], [-147, 60], [-152, 57.5],
  // Aleutians, west
  [-158, 55], [-165, 53.5], [-172, 52], [-178, 51.3], [175, 51.5], [168, 53.5], [164, 55],
  // Kamchatka, Kurils, Japan
  [162, 55], [160, 52], [156, 49], [151, 46], [147, 44], [144, 41], [143, 38], [142, 35.5], [141, 33], [138, 32],
  // Izu-Bonin-Mariana, and the Ryukyus to Taiwan
  [142, 27], [143.5, 20], [144, 14], [142, 11], [135, 32], [131, 31], [128, 28], [124, 24], [121.5, 22],
  // Philippines
  [121, 18], [122, 14], [125, 10], [126.5, 7], [126.5, 3],
  // Indonesia (Sunda arc and Banda), New Guinea
  [96, 3], [97, 0], [100, -3.5], [103.5, -7], [108, -9.5], [113, -10.5], [118, -11], [123, -10.5], [128, -8], [130, -6],
  [128, -3], [126, 1.5], [134, -3], [138, -4], [143, -5], [147, -7], [151, -6.5], [154, -6.5],
  // Solomons, Vanuatu, Fiji, Tonga, Kermadec, New Zealand
  [158, -9], [162, -11], [166.5, -15], [168, -19], [170, -22], [177, -17.5], [-174, -18], [-173.5, -21], [-175, -25],
  [-177, -30], [-178.5, -35], [178, -38], [175.5, -41.5], [172, -43.5], [167, -46], [164, -49],
];

const R_KM = 6371;
const toRad = (d: number) => (d * Math.PI) / 180;

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Distance (km) from a point to the traced line, sampling each segment every ~50 km. */
export function distanceToRingKm(lat: number, lon: number): number {
  let best = Infinity;
  for (let i = 0; i < RING_OF_FIRE_LINE.length - 1; i += 1) {
    const [lon1, lat1] = RING_OF_FIRE_LINE[i]!;
    let [lon2, lat2] = RING_OF_FIRE_LINE[i + 1]!;
    // Segments that jump between separate arcs (more than 1500 km) are not boundaries.
    const segKm = haversineKm(lat1, lon1, lat2, lon2);
    if (segKm > 1500) continue;
    if (lon2 - lon1 > 180) lon2 -= 360;
    if (lon1 - lon2 > 180) lon2 += 360;
    const steps = Math.max(1, Math.ceil(segKm / 50));
    for (let s = 0; s <= steps; s += 1) {
      const f = s / steps;
      best = Math.min(best, haversineKm(lat, lon, lat1 + (lat2 - lat1) * f, lon1 + (lon2 - lon1) * f));
    }
  }
  return best;
}

export const RING_OF_FIRE_KM = 400;
export const onRingOfFire = (lat: number, lon: number) => distanceToRingKm(lat, lon) <= RING_OF_FIRE_KM;
