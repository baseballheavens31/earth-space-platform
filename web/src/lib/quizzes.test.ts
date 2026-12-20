import { describe, expect, it } from 'vitest';
import { QUIZZES } from '../data/quizzes';
import { STATIC_ROUTES } from './routeMeta';

describe('quizzes', () => {
  const paths = new Set(STATIC_ROUTES.map((r) => r.path));
  for (const quiz of QUIZZES) {
    it(`${quiz.id} is well formed`, () => {
      expect(quiz.questions.length).toBeGreaterThanOrEqual(5);
      for (const q of quiz.questions) {
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
        expect(new Set(q.options).size).toBe(q.options.length);
        if (q.more) expect(paths.has(q.more.to)).toBe(true);
      }
    });
  }
});
