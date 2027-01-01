import { describe, expect, it } from 'vitest';
import { LOCALE_LIST } from '../locales';
import { BATCH_PATHS } from './batchPaths';
import { T04_MESSAGES } from './t04Messages';
import { T09_MESSAGES } from './t09Messages';
import { T10_PAGES } from './t10Messages';
import { T04_TWINS } from './t04';
import { T09_TWINS } from './t09';
import { T10_TWINS } from './t10';

const pathsOf = (m: Record<string, unknown>) =>
  Object.fromEntries(LOCALE_LIST.map((l) => [l, (m[l] as { path: string }).path]));

describe('batch addresses written out in batchPaths.ts', () => {
  const written = Object.values(BATCH_PATHS) as Record<string, string>[];

  it('match every message file of batches t04, t09 and t10, in order', () => {
    const fromMessages = [...Object.values(T04_MESSAGES), ...T09_MESSAGES.map(([, m]) => m), ...T10_PAGES].map((m) =>
      pathsOf(m as Record<string, unknown>),
    );
    expect(written.length).toBe(fromMessages.length);
    for (const p of fromMessages) expect(written).toContainEqual(p);
    expect(T04_TWINS).toEqual(Object.values(T04_MESSAGES).map((m) => pathsOf(m as Record<string, unknown>)));
    expect(T09_TWINS).toEqual(T09_MESSAGES.map(([, m]) => pathsOf(m as Record<string, unknown>)));
    expect(T10_TWINS).toEqual(T10_PAGES.map((m) => pathsOf(m)));
  });

  it('are unique', () => {
    const all = written.flatMap((p) => Object.values(p));
    expect(new Set(all).size).toBe(all.length);
  });
});
