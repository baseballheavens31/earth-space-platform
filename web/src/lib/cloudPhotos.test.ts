import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CLOUDS } from './batch9';
import { CLOUD_PHOTOS, LICENSE_URLS } from './cloudPhotos';

describe('cloud photos', () => {
  const ids = new Set(CLOUDS.map((c) => c.id));
  it('every one of the ten cloud types has a photo', () => {
    expect(CLOUDS.filter((c) => !CLOUD_PHOTOS[c.id]).map((c) => c.id)).toEqual([]);
  });
  for (const [id, p] of Object.entries(CLOUD_PHOTOS)) {
    it(`${id}: real cloud type, file present, licence allows commercial use, credit and alt text`, () => {
      expect(ids.has(id)).toBe(true);
      expect(existsSync(resolve(__dirname, '../../public', p!.src.slice(1)))).toBe(true);
      expect(p!.license in LICENSE_URLS).toBe(true);
      expect(p!.license).not.toMatch(/NC|ND/);
      expect(p!.author.length).toBeGreaterThan(1);
      expect(p!.file).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      for (const a of Object.values(p!.alt)) expect(a.length).toBeGreaterThan(20);
    });
  }
});
