import { afterEach, describe, expect, it, vi } from 'vitest';
import { runChunked } from './chunked';

afterEach(() => vi.useRealTimers());

describe('runChunked', () => {
  it('runs every job in order and hands back all results', async () => {
    vi.useFakeTimers();
    const done = vi.fn();
    const progress = vi.fn();
    // Budget 0: one job per tick, so progress is reported between them.
    runChunked([() => [1], () => [2, 3], () => [], () => [4]], done, progress, 0);
    expect(done).not.toHaveBeenCalled();
    await vi.runAllTimersAsync();
    expect(done).toHaveBeenCalledWith([1, 2, 3, 4]);
    expect(progress.mock.calls).toEqual([[1, 4], [2, 4], [3, 4]]);
  });
  it('finishes at once with no jobs', async () => {
    vi.useFakeTimers();
    const done = vi.fn();
    runChunked([], done);
    await vi.runAllTimersAsync();
    expect(done).toHaveBeenCalledWith([]);
  });
  it('stops when cancelled', async () => {
    vi.useFakeTimers();
    const done = vi.fn();
    const job = vi.fn(() => [1]);
    const cancel = runChunked([job, job, job], done, undefined, 0);
    await vi.advanceTimersByTimeAsync(0);
    cancel();
    await vi.runAllTimersAsync();
    expect(job.mock.calls.length).toBeLessThan(3);
    expect(done).not.toHaveBeenCalled();
  });
});
