import { describe, expect, it } from 'vitest';
import { STATIC_ROUTES } from '../lib/allRoutes';
import { STATIC_ROUTES as META_ROUTES } from '../lib/routeMeta';
import { faqFor } from '../lib/faqs';
import { LESSONS, NGSS, subjectsOf } from './lessons';

// Pages kept out of search for now (HELD in tools/build-page-links.ts, which the type check cannot import).
const HELD = new Set(['/tide-times']);
const english = new Set(STATIC_ROUTES.filter((r) => !r.lang).map((r) => r.path));
// Codes checked on nextgenscience.org: grade or band, then the discipline, then the number.
const NGSS_CODE = /^(K|[1-5]|MS|HS)-(ESS|PS)[123]-\d$/;

describe('lessons for teachers', () => {
  it('has a dozen or so lessons (not many thin ones) with unique, hyphenated ids', () => {
    expect(LESSONS.length).toBeGreaterThanOrEqual(12);
    expect(LESSONS.length).toBeLessThanOrEqual(18);
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    for (const l of LESSONS) expect(l.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('links only to English pages that exist, and to none kept out of search', () => {
    const missing = LESSONS.flatMap((l) => l.pages.filter((p) => !english.has(p.path)).map((p) => `${l.id}: ${p.path}`));
    expect(missing).toEqual([]);
    const held = LESSONS.flatMap((l) => l.pages.filter((p) => HELD.has(p.path)).map((p) => `${l.id}: ${p.path}`));
    expect(held).toEqual([]);
  });

  it('gives every lesson its required parts', () => {
    for (const l of LESSONS) {
      expect(l.title.trim(), l.id).not.toBe('');
      expect(l.aim.trim(), l.id).not.toBe('');
      expect(l.subject.trim(), l.id).not.toBe('');
      expect(l.grades.length, l.id).toBeGreaterThan(0);
      expect(l.minutes, l.id).toBeGreaterThanOrEqual(10);
      expect(l.minutes, l.id).toBeLessThanOrEqual(90);
      expect(l.pages.length, l.id).toBeGreaterThanOrEqual(2);
      expect(l.steps.length, l.id).toBeGreaterThanOrEqual(3);
      expect(l.steps.length, l.id).toBeLessThanOrEqual(5);
      expect(l.questions.length, l.id).toBeGreaterThanOrEqual(3);
      expect(l.questions.length, l.id).toBeLessThanOrEqual(4);
      for (const q of l.questions) expect(q.trim().endsWith('?') || q.trim().endsWith('.') || q.trim().endsWith(')'), `${l.id}: ${q}`).toBe(true);
      if (l.outside) expect(l.outside.href, l.id).toMatch(/^https:\/\//);
    }
  });

  it('cites only checked NGSS codes, each with our own short paraphrase', () => {
    for (const code of Object.keys(NGSS)) expect(code).toMatch(NGSS_CODE);
    for (const l of LESSONS)
      for (const s of l.standards) {
        expect(NGSS[s.code], `${l.id}: ${s.code}`).toBeDefined();
        expect(s.gist).toBe(NGSS[s.code]);
      }
    // Codes are matched to the grade band: an elementary code needs a 3–5 lesson, MS needs 6–8, HS needs 9–12.
    for (const l of LESSONS)
      for (const s of l.standards) {
        const band = s.code.startsWith('MS') ? '6–8' : s.code.startsWith('HS') ? '9–12' : '3–5';
        expect(l.grades, `${l.id}: ${s.code}`).toContain(band);
      }
  });

  it('covers both Earth and space, with the subjects teachers look for', () => {
    expect(subjectsOf('earth')).toEqual(
      expect.arrayContaining(['Earthquakes and plate tectonics', 'Volcanoes', 'The water cycle', 'Weather and climate', 'Oceans and tides']),
    );
    expect(subjectsOf('space')).toEqual(
      expect.arrayContaining(['The Moon', 'Seasons, day and night', 'The planets', 'The night sky', 'The space station and satellites', 'Eclipses']),
    );
  });

  it('is a listed page with a FAQ', () => {
    expect(META_ROUTES.some((r) => r.path === '/for-teachers')).toBe(true);
    expect(faqFor('/for-teachers').length).toBeGreaterThan(0);
  });
});
