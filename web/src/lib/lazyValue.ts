/**
 * A value that lives in its own code file and is fetched only when first wanted (for example the site
 * search index, which reads every page's title in five languages and would otherwise be parsed on
 * every page load). `get()` is null until `load()` has finished; `subscribe` fits useSyncExternalStore.
 * A failed load can be tried again.
 */
export interface LazyValue<T> {
  get: () => T | null;
  load: () => Promise<T>;
  subscribe: (cb: () => void) => () => void;
}

export function lazyValue<M, T>(importer: () => Promise<M>, pick: (m: M) => T): LazyValue<T> {
  let value: T | null = null;
  let pending: Promise<T> | null = null;
  const subs = new Set<() => void>();
  return {
    get: () => value,
    load: () =>
      (pending ??= importer().then(
        (m) => {
          value = pick(m);
          for (const cb of [...subs]) cb();
          return value;
        },
        (err: unknown) => {
          pending = null;
          throw err;
        },
      )),
    subscribe: (cb) => {
      subs.add(cb);
      return () => void subs.delete(cb);
    },
  };
}

/** Run `fn` when the browser is idle (or after `timeout` ms at most); falls back to a timer. Returns a cancel function. */
export function whenIdle(fn: () => void, timeout = 3000): () => void {
  const w = globalThis as typeof globalThis & {
    requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (w.requestIdleCallback && w.cancelIdleCallback) {
    const id = w.requestIdleCallback(fn, { timeout });
    return () => w.cancelIdleCallback!(id);
  }
  const t = setTimeout(fn, Math.min(timeout, 1500));
  return () => clearTimeout(t);
}
