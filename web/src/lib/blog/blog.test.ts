import { describe, expect, it } from 'vitest';
import { STATIC_ROUTES } from '../allRoutes';
import { parseBody } from '../../components/blog/BlogBody';
import { BLOG_FAQS, POSTS, postBySlug, postPath } from '.';

const routes = new Set(STATIC_ROUTES.map((r) => r.path));
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

describe('blog posts', () => {
  it('have unique, permanent-style addresses', () => {
    const slugs = POSTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
  for (const p of POSTS) {
    it(`${p.slug}: real content, sources, links that exist`, () => {
      expect(routes.has(postPath(p))).toBe(true);
      expect(p.title.length).toBeLessThanOrEqual(65);
      expect(p.description.length).toBeGreaterThanOrEqual(110);
      expect(p.description.length).toBeLessThanOrEqual(170);
      expect(words(p.answer)).toBeGreaterThanOrEqual(20);
      expect(words(p.body)).toBeGreaterThanOrEqual(400);
      expect(parseBody(p.body).filter((b) => b.kind === 'h2').length).toBeGreaterThanOrEqual(4);
      expect(p.faq.length).toBeGreaterThanOrEqual(3);
      expect(BLOG_FAQS[postPath(p)]).toBe(p.faq);
      expect(p.sources.length).toBeGreaterThanOrEqual(2);
      for (const s of p.sources) expect(s.url).toMatch(/^https:\/\//);
      expect(p.tools.length).toBeGreaterThanOrEqual(2);
      for (const t of p.tools) expect(routes.has(t.to), `${t.to} is a page`).toBe(true);
      for (const r of p.related) expect(postBySlug(r), `related ${r}`).toBeDefined();
      for (const m of p.body.matchAll(/\]\((\/[^)\s#]*)/g)) expect(routes.has(m[1]!), `body link ${m[1]}`).toBe(true);
      expect(p.checked >= p.published).toBe(true);
    });
  }
});
