/**
 * Long in-browser searches (satellite passes, transits) split into small jobs and run a few at a time between
 * frames, so the page stays responsive and can show progress. Returns a function that cancels the run.
 */
export function runChunked<T>(
  jobs: (() => T[])[],
  onDone: (all: T[]) => void,
  onProgress?: (done: number, total: number) => void,
  budgetMs = 30,
): () => void {
  const out: T[] = [];
  let i = 0;
  let cancelled = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const tick = () => {
    if (cancelled) return;
    const t0 = Date.now();
    // At least one job per tick, then more while the time budget lasts.
    while (i < jobs.length) {
      out.push(...jobs[i++]!());
      if (Date.now() - t0 >= budgetMs) break;
    }
    if (i < jobs.length) {
      onProgress?.(i, jobs.length);
      timer = setTimeout(tick, 0);
    } else onDone(out);
  };
  timer = setTimeout(tick, 0);
  return () => {
    cancelled = true;
    if (timer !== null) clearTimeout(timer);
  };
}
