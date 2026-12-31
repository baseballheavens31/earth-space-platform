import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Mounts its children only once the placeholder comes near the screen, so heavy parts (maps) don't slow the first paint.
 * `prefetch` (optional) starts loading the children's code once the browser is idle, so they appear quickly when scrolled to.
 */
export function WhenVisible({
  children,
  placeholder,
  margin = '300px',
  prefetch,
}: {
  children: ReactNode;
  placeholder: ReactNode;
  margin?: string;
  prefetch?: () => unknown;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || show) return;
    if (!('IntersectionObserver' in window)) {
      setShow(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [show, margin]);
  const prefetchRef = useRef(prefetch);
  useEffect(() => {
    const load = prefetchRef.current;
    if (!load || show) return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => void load(), { timeout: 4000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => void load(), 2000);
    return () => window.clearTimeout(id);
  }, [show]);
  return <div ref={ref}>{show ? children : placeholder}</div>;
}
