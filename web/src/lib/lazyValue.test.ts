import { describe, expect, it, vi } from 'vitest';
import { lazyValue, whenIdle } from './lazyValue';

describe('lazyValue', () => {
  it('is empty until loaded, imports once, then tells subscribers', async () => {
    const importer = vi.fn(async () => ({ docs: [1, 2, 3] }));
    const v = lazyValue(importer, (m) => m.docs);
    const seen: (number[] | null)[] = [];
    const off = v.subscribe(() => seen.push(v.get()));
    expect(v.get()).toBeNull();
    const [a, b] = await Promise.all([v.load(), v.load()]);
    expect(a).toEqual([1, 2, 3]);
    expect(b).toBe(a);
    expect(importer).toHaveBeenCalledTimes(1);
    expect(seen).toEqual([[1, 2, 3]]);
    off();
    await v.load();
    expect(importer).toHaveBeenCalledTimes(1);
  });

  it('can retry after a failed download', async () => {
    let calls = 0;
    const v = lazyValue(
      async () => {
        calls++;
        if (calls === 1) throw new Error('offline');
        return { x: 7 };
      },
      (m) => m.x,
    );
    await expect(v.load()).rejects.toThrow('offline');
    expect(v.get()).toBeNull();
    await expect(v.load()).resolves.toBe(7);
    expect(v.get()).toBe(7);
  });

  it('the real search index loads through it', async () => {
    const v = lazyValue(() => import('./searchIndex'), (m) => m.STATIC_SEARCH_DOCS);
    const docs = await v.load();
    expect(docs.some((d) => d.href === '/feels-like-temperature')).toBe(true);
  });
});

describe('whenIdle', () => {
  it('runs later, and not at all once cancelled', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    whenIdle(fn, 1000);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(fn).toHaveBeenCalledTimes(1);
    const g = vi.fn();
    const cancel = whenIdle(g, 1000);
    cancel();
    vi.advanceTimersByTime(2000);
    expect(g).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});
