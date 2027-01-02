import { describe, expect, it } from 'vitest';
import { STATIC_ROUTES } from './allRoutes';
import { PAGE_GUIDES } from './pageGuides';

const routes = new Set(STATIC_ROUTES.map((r) => r.path));
describe('page guides', () => {
  for (const [path, g] of Object.entries(PAGE_GUIDES)) {
    it(`${path}: a real page, enough substance, working links`, () => {
      expect(routes.has(path)).toBe(true);
      expect(g.body.split(/\s+/).length).toBeGreaterThanOrEqual(120);
      for (const m of g.body.matchAll(/\]\((\/[^)\s#]*)/g)) expect(routes.has(m[1]!), m[1]).toBe(true);
    });
  }
});
