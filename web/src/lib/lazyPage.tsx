import { lazy, Suspense, useState, type ComponentType } from 'react';
import { LoadingBlock } from '../components/States';

export interface LazyPage {
  (): JSX.Element;
  /** Load the page's code now; resolves once a first render will not need to wait. */
  preload: () => Promise<void>;
}

/**
 * A code-split page. If its code was preloaded before the page first renders (main.tsx does this for
 * the address being opened, and the build-time renderer waits for it), the page renders straight
 * away with no loading flash. Otherwise it shows a loading block while its code downloads. The
 * choice is fixed for each mount, so the page never remounts and loses state.
 */
export function lazyPage(load: () => Promise<{ default: ComponentType }>, label = 'Loading…'): LazyPage {
  let loaded: ComponentType | null = null;
  let pending: Promise<void> | null = null;
  const preload = () => (pending ??= load().then((m) => void (loaded = m.default)));
  const Lazy = lazy(() => preload().then(() => ({ default: loaded! })));
  const Page = (() => {
    const [Ready] = useState(() => loaded);
    if (Ready) return <Ready />;
    return (
      <Suspense fallback={<LoadingBlock className="mt-6" label={label} />}>
        <Lazy />
      </Suspense>
    );
  }) as LazyPage;
  Page.preload = preload;
  return Page;
}
