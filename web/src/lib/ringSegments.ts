import { RING_OF_FIRE_LINE, RING_OF_FIRE_KM } from '@esi/core/ring-of-fire';

/**
 * The Ring of Fire split into the arcs people name, each a run of points on the traced line in
 * @esi/core/ring-of-fire (indices are inclusive). Countries and volcanoes are well-known facts written
 * for this site; earthquake counts and the largest quake per arc are worked out live from the USGS.
 */
export interface RingSegment {
  id: string;
  name: string;
  /** Runs of [first, last] indices into RING_OF_FIRE_LINE. */
  runs: [number, number][];
  countries: string;
  volcanoes: string;
}

export const RING_SEGMENTS: RingSegment[] = [
  {
    id: 'andes',
    name: 'Andes (South America)',
    runs: [[0, 9]],
    countries: 'Chile, Argentina, Bolivia, Peru, Ecuador, Colombia',
    volcanoes: 'Villarrica, Cotopaxi, Nevado del Ruiz',
  },
  {
    id: 'central-america',
    name: 'Central America and Mexico',
    runs: [[9, 18]],
    countries: 'Panama, Costa Rica, Nicaragua, Honduras, El Salvador, Guatemala, Mexico',
    volcanoes: 'Popocatépetl, Fuego, Arenal',
  },
  {
    id: 'north-america',
    name: 'West coast of the US and Canada',
    runs: [[18, 27]],
    countries: 'United States (California, Oregon, Washington), Canada',
    volcanoes: 'Mount St. Helens, Mount Rainier, Lassen Peak',
  },
  {
    id: 'alaska',
    name: 'Alaska and the Aleutians',
    runs: [[27, 34]],
    countries: 'United States (Alaska)',
    volcanoes: 'Redoubt, Shishaldin, Pavlof',
  },
  {
    id: 'kamchatka',
    name: 'Kamchatka and the Kuril Islands',
    runs: [[34, 41]],
    countries: 'Russia',
    volcanoes: 'Klyuchevskoy, Shiveluch, Bezymianny',
  },
  {
    id: 'japan',
    name: 'Japan, the Ryukyus and Taiwan',
    runs: [
      [41, 46],
      [51, 55],
    ],
    countries: 'Japan, Taiwan',
    volcanoes: 'Fuji, Sakurajima, Aso',
  },
  {
    id: 'mariana',
    name: 'Izu, Bonin and Mariana islands',
    runs: [[46, 50]],
    countries: 'Japan (Izu and Bonin islands), Northern Mariana Islands and Guam (United States)',
    volcanoes: 'Nishinoshima, Anatahan, Pagan',
  },
  {
    id: 'philippines',
    name: 'Philippines',
    runs: [[55, 60]],
    countries: 'Philippines',
    volcanoes: 'Pinatubo, Mayon, Taal',
  },
  {
    id: 'indonesia',
    name: 'Indonesia',
    runs: [[61, 72]],
    countries: 'Indonesia, Timor-Leste',
    volcanoes: 'Krakatau, Merapi, Tambora',
  },
  {
    id: 'new-guinea',
    name: 'New Guinea and the Solomon Islands',
    runs: [[72, 80]],
    countries: 'Papua New Guinea, Indonesia (Papua), Solomon Islands',
    volcanoes: 'Rabaul, Manam, Ulawun',
  },
  {
    id: 'tonga',
    name: 'Vanuatu, Fiji, Tonga and Kermadec',
    runs: [[80, 89]],
    countries: 'Vanuatu, New Caledonia (France), Fiji, Tonga, New Zealand (Kermadec Islands)',
    volcanoes: 'Yasur, Ambrym, Hunga Tonga–Hunga Haʻapai',
  },
  {
    id: 'new-zealand',
    name: 'New Zealand',
    runs: [[89, 94]],
    countries: 'New Zealand',
    volcanoes: 'Ruapehu, Taupō, Whakaari / White Island',
  },
];

const R_KM = 6371;
const toRad = (d: number) => (d * Math.PI) / 180;
function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const a = Math.sin(toRad(lat2 - lat1) / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lon2 - lon1) / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

// Sample points along each arc every ~50 km, once, with the same "no jumps over 1,500 km" rule as the core line.
const SAMPLES: { id: string; pts: [number, number][] }[] = RING_SEGMENTS.map((s) => {
  const pts: [number, number][] = [];
  for (const [first, last] of s.runs) {
    for (let i = first; i < last; i += 1) {
      const [lon1, lat1] = RING_OF_FIRE_LINE[i]!;
      let [lon2, lat2] = RING_OF_FIRE_LINE[i + 1]!;
      const segKm = haversineKm(lat1, lon1, lat2, lon2);
      if (segKm > 1500) continue;
      if (lon2 - lon1 > 180) lon2 -= 360;
      if (lon1 - lon2 > 180) lon2 += 360;
      const steps = Math.max(1, Math.ceil(segKm / 50));
      for (let k = 0; k <= steps; k += 1) {
        const f = k / steps;
        pts.push([lat1 + (lat2 - lat1) * f, lon1 + (lon2 - lon1) * f]);
      }
    }
  }
  return { id: s.id, pts };
});

/** The arc of the ring a point belongs to (nearest arc, within the ring's 400 km band), or null if it is off the ring. */
export function ringSegmentOf(lat: number, lon: number): RingSegment | null {
  let best = Infinity;
  let bestId: string | null = null;
  for (const s of SAMPLES) {
    for (const [la, lo] of s.pts) {
      const d = haversineKm(lat, lon, la, lo);
      if (d < best) {
        best = d;
        bestId = s.id;
      }
    }
  }
  if (best > RING_OF_FIRE_KM) return null;
  return RING_SEGMENTS.find((s) => s.id === bestId) ?? null;
}

export interface SegmentTally<Q> {
  segment: RingSegment;
  count: number;
  largest: Q | null;
}

/** Count items per arc, keeping the largest by magnitude. Items off the ring are ignored. */
export function tallyBySegment<Q extends { lat: number; lon: number; mag: number }>(items: Q[]): SegmentTally<Q>[] {
  const out = new Map<string, SegmentTally<Q>>(RING_SEGMENTS.map((s) => [s.id, { segment: s, count: 0, largest: null }]));
  for (const q of items) {
    const seg = ringSegmentOf(q.lat, q.lon);
    if (!seg) continue;
    const t = out.get(seg.id)!;
    t.count += 1;
    if (!t.largest || q.mag > t.largest.mag) t.largest = q;
  }
  return [...out.values()];
}
