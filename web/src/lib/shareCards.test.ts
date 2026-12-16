import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STATIC_ROUTES } from './routeMeta';

describe('link-preview images', () => {
  it('exist for every prerendered route (regenerate with node tools/gen-share-cards.mjs)', () => {
    const missing = STATIC_ROUTES.map((r) => (r.path === '/' ? 'home' : r.path.slice(1).replace(/\//g, '-'))).filter(
      (slug) => !existsSync(resolve(__dirname, '../../public/share', `${slug}.png`)),
    );
    expect(missing).toEqual([]);
  });
});
