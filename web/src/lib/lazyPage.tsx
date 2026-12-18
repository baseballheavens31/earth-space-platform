import { lazy, Suspense, useState, type ComponentType } from 'react';
import { LoadingBlock } from '../components/States';
import { isChunkLoadError, reloadForNewVersion } from './staleBuild';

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
  const attempt = () =>
    load().catch(async (err: unknown) => {
      if (!isChunkLoadError(err)) throw err;
      // One quick retry covers a dropped connection; if the file is really gone, the site was updated.
      await new Promise((r) => setTimeout(r, 400));
      return load().catch((again: unknown) => {
        if (isChunkLoadError(again) && reloadForNewVersion()) return new Promise<never>(() => {});
        throw again;
      });
    });
  const preload = () =>
    (pending ??= attempt().then(
      (m) => void (loaded = m.default),
      (err: unknown) => {
        pending = null; // allow a later try
        throw err;
      },
    ));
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
