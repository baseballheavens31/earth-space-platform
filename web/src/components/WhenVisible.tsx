import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Mounts its children only once the placeholder comes near the screen, so heavy parts (maps) don't slow the first paint. */
export function WhenVisible({ children, placeholder, margin = '300px' }: { children: ReactNode; placeholder: ReactNode; margin?: string }) {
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
  return <div ref={ref}>{show ? children : placeholder}</div>;
}
