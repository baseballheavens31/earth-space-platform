import { describe, expect, it } from 'vitest';
import { RING_OF_FIRE_LINE } from '@esi/core/ring-of-fire';
import { RING_SEGMENTS, ringSegmentOf, tallyBySegment } from './ringSegments';

// Epicentres and summits from the USGS catalogue and the Smithsonian Global Volcanism Program.
const places: [string, number, number, string][] = [
  ['1960 Valdivia quake', -38.14, -73.41, 'andes'],
  ['Cotopaxi', -0.68, -78.44, 'andes'],
  ['2017 Chiapas quake', 15.02, -93.9, 'central-america'],
  ['Popocatépetl', 19.02, -98.62, 'central-america'],
  ['Mount St. Helens', 46.2, -122.18, 'north-america'],
  ['1949 Haida Gwaii quake', 53.62, -133.27, 'north-america'],
  ['1964 Alaska quake', 60.91, -147.34, 'alaska'],
  ['Shishaldin', 54.76, -163.97, 'alaska'],
  ['1952 Kamchatka quake', 52.62, 159.78, 'kamchatka'],
  ['Klyuchevskoy', 56.06, 160.64, 'kamchatka'],
  ['2011 Tohoku quake', 38.3, 142.37, 'japan'],
  ['Sakurajima', 31.59, 130.66, 'japan'],
  ['1999 Chi-Chi quake, Taiwan', 23.77, 120.98, 'japan'],
  ['Anatahan', 16.35, 145.67, 'mariana'],
  ['Pinatubo', 15.13, 120.35, 'philippines'],
  ['Mayon', 13.26, 123.69, 'philippines'],
  ['Krakatau', -6.1, 105.42, 'indonesia'],
  ['2004 Sumatra quake', 3.3, 95.98, 'indonesia'],
  ['Rabaul', -4.27, 152.2, 'new-guinea'],
  ['Yasur', -19.53, 169.45, 'tonga'],
  ['Hunga Tonga', -20.55, -175.39, 'tonga'],
  ['Ruapehu', -39.28, 175.57, 'new-zealand'],
  ['2011 Christchurch quake', -43.58, 172.68, 'new-zealand'],
];

describe('Ring of Fire arcs', () => {
  it.each(places)('puts %s on the right arc', (_name, lat, lon, id) => {
    expect(ringSegmentOf(lat, lon)?.id).toBe(id);
  });

  it('leaves places off the ring unassigned', () => {
    expect(ringSegmentOf(19.42, -155.29)).toBeNull(); // Kilauea, a hotspot
    expect(ringSegmentOf(63.63, -19.05)).toBeNull(); // Iceland
    expect(ringSegmentOf(37.75, 14.99)).toBeNull(); // Etna
    expect(ringSegmentOf(40.71, -74.01)).toBeNull(); // New York
  });

  it('covers every point of the traced line', () => {
    const used = new Set<number>();
    for (const s of RING_SEGMENTS) for (const [a, b] of s.runs) for (let i = a; i <= b; i++) used.add(i);
    expect(used.size).toBe(RING_OF_FIRE_LINE.length);
  });

  it('counts per arc and keeps the largest', () => {
    const t = tallyBySegment([
      { lat: 38.3, lon: 142.37, mag: 9.1 },
      { lat: 36, lon: 141, mag: 6 },
      { lat: -38.14, lon: -73.41, mag: 9.5 },
      { lat: 19.42, lon: -155.29, mag: 7.7 },
    ]);
    const japan = t.find((x) => x.segment.id === 'japan')!;
    expect(japan.count).toBe(2);
    expect(japan.largest?.mag).toBe(9.1);
    expect(t.find((x) => x.segment.id === 'andes')!.count).toBe(1);
    expect(t.reduce((n, x) => n + x.count, 0)).toBe(3);
  });
});
