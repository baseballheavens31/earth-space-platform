import { describe, expect, it } from 'vitest';
import { parseStarlink, starlinkTrains } from '../src/astronomy/starlink';

// A real element set (the ISS on 18 Dec 2026) used as the template for a made-up batch of three satellites
// a few seconds apart in the same orbit, which should be seen as one train.
const base = {
  OBJECT_NAME: 'STARLINK-TEST', OBJECT_ID: '2026-300A', EPOCH: '2026-12-18T05:21:43.628832', MEAN_MOTION: 15.4991342,
  ECCENTRICITY: 0.00069578, INCLINATION: 51.6314, RA_OF_ASC_NODE: 109.237, ARG_OF_PERICENTER: 140.9633,
  MEAN_ANOMALY: 219.1859, EPHEMERIS_TYPE: 0, CLASSIFICATION_TYPE: 'U', NORAD_CAT_ID: 99001, ELEMENT_SET_NO: 999,
  REV_AT_EPOCH: 60028, BSTAR: 0.000072265182, MEAN_MOTION_DOT: 0.00003658, MEAN_MOTION_DDOT: 0,
};
const batch = [0, 0.5, 1].map((d, i) => ({ ...base, OBJECT_ID: `2026-300${'ABC'[i]}`, NORAD_CAT_ID: 99001 + i, MEAN_ANOMALY: base.MEAN_ANOMALY - d }));

describe('Starlink', () => {
  it('reads the cached summary and skips bad batches', () => {
    const s = parseStarlink({ total: 11141, batches: [{ launch: '2026-256', count: 25, altKm: 352, altMinKm: 340, epoch: 'x' }, { bad: 1 }], newest: batch });
    expect(s.total).toBe(11141);
    expect(s.batches).toHaveLength(1);
    expect(s.newest).toHaveLength(3);
  });
  it('groups a batch crossing the sky together into one train', () => {
    // London over 3 days: every visible pass of the batch should contain all three satellites.
    const trains = starlinkTrains(parseStarlink({ newest: batch }).newest, 51.5, -0.13, new Date('2026-12-18T12:00Z'), 72);
    expect(trains.length).toBeGreaterThan(3);
    // A pass at the edge of visibility can catch only some of them; most catch all three.
    expect(trains.filter((t) => t.count === 3).length).toBeGreaterThanOrEqual(trains.length - 1);
    for (const t of trains) {
      expect(t.launch).toBe('2026-300');
      expect(t.count).toBeGreaterThanOrEqual(1);
      expect(t.end.time.getTime()).toBeGreaterThan(t.start.time.getTime());
    }
  });
  it('copes with an empty cache', () => {
    expect(parseStarlink(null)).toEqual({ total: 0, batches: [], newest: [] });
  });
});
