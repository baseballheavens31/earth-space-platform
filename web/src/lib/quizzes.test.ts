import { describe, expect, it } from 'vitest';
import { QUIZZES } from '../data/quizzes';
import { STATIC_ROUTES } from './allRoutes';
import { routeMetaFor } from './routeMeta';

const HELD = new Set(['/tide-times', '/coverage', '/my-places']);

describe('quizzes', () => {
  const paths = new Set(STATIC_ROUTES.map((r) => r.path));
  it('covers the site’s main subjects with enough questions to be worth a visit', () => {
    expect(QUIZZES.length).toBeGreaterThanOrEqual(12);
    expect(QUIZZES.reduce((n, q) => n + q.questions.length, 0)).toBeGreaterThanOrEqual(120);
    expect(new Set(QUIZZES.map((q) => q.id)).size).toBe(QUIZZES.length);
    // The search title and description give the counts.
    const meta = routeMetaFor('/learn')!;
    const promised = Number(/(\d+)\+ questions/.exec(meta.title)![1]);
    const total = QUIZZES.reduce((n, q) => n + q.questions.length, 0);
    expect(total >= promised && total < promised + 20).toBe(true);
    expect(meta.description.startsWith(`${QUIZZES.length} free quizzes`)).toBe(true);
  });
  for (const quiz of QUIZZES) {
    it(`${quiz.id} is well formed`, () => {
      expect(quiz.questions.length).toBeGreaterThanOrEqual(10);
      expect(new Set(quiz.questions.map((q) => q.q)).size).toBe(quiz.questions.length);
      for (const q of quiz.questions) {
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.why.length).toBeGreaterThan(60);
        if (q.more) {
          expect(paths.has(q.more.to), q.more.to).toBe(true);
          expect(HELD.has(q.more.to), q.more.to).toBe(false);
        }
      }
    });
  }
  it('spreads the right answers over the options (not always the second one)', () => {
    const all = QUIZZES.flatMap((q) => q.questions);
    const counts = [0, 1, 2, 3].map((k) => all.filter((q) => q.answer === k).length);
    expect(Math.max(...counts) / all.length).toBeLessThan(0.6);
  });
});
