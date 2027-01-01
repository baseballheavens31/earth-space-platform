import { describe, expect, it } from 'vitest';
import { METEOR_SHOWERS } from '@esi/core/meteors';
import { METEOR_SHOWER_MESSAGES } from './meteorShower';
import { storyLead } from '../../lib/constellationStories';

describe('meteor shower outlook and hemisphere lines', () => {
  it('Perseids: radiant at +58°, so it never rises south of about 32° S', () => {
    const per = METEOR_SHOWERS.find((s) => s.code === 'PER')!;
    const limit = Math.round(90 - Math.abs(per.decDeg));
    expect(limit).toBe(32);
    expect(METEOR_SHOWER_MESSAGES.en.hemisphere(per.decDeg, limit)).toMatch(/best from the northern hemisphere; south of about 32° S/);
  });
  it('Eta Aquariids, near the celestial equator, are seen from both hemispheres', () => {
    expect(METEOR_SHOWER_MESSAGES.en.hemisphere(-1, 89)).toMatch(/both hemispheres.*southern one/);
  });
  it('a bright Moon makes a poor year and names a darker one; every language has both lines', () => {
    expect(METEOR_SHOWER_MESSAGES.en.outlook(2027, '86%', 0.86, 2029, '10%')).toBe(
      'In 2027 the Moon is 86% lit at the peak, so its glare hides all but the brightest meteors. Of the next five years, 2029 has the darkest sky at the peak (Moon 10% lit).',
    );
    for (const m of Object.values(METEOR_SHOWER_MESSAGES)) {
      expect(m.outlook(2028, '10%', 0.1, null, '')).toContain('2028');
      expect(m.hemisphere(58, 32)).toContain('32°');
    }
  });
});

describe('constellation name answers', () => {
  it('uses the first sentence of the story', () => {
    expect(storyLead('orion', 'en')).toBe('Orion is named after a giant hunter of Greek myth, son of the sea god Poseidon, who could walk across the waves. ');
    expect(storyLead('no-such', 'en')).toBe('');
  });
});
