import { StrictMode, startTransition } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App, { preloadRoute } from './App';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/atkinson-hyperlegible-next';
import './index.css';
import { reloadForNewVersion } from './lib/staleBuild';

// Vite reports code files (maps, charts) that fail to load after a new version is published; reload once.
// The service worker only shows push notifications (no caching); registering it everywhere lets browsers
// offer to install the site as an app.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => null));
}

// Chrome and Edge say once, early, that the site can be installed; keep that for the install button.
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  (window as Window & { __installEvent?: Event }).__installEvent = e;
});

window.addEventListener('vite:preloadError', (event) => {
  if (reloadForNewVersion()) event.preventDefault();
});

// Fetch the code for the page being opened before the first render, so the prerendered page is
// replaced by the same page rather than a loading block. If the download fails, render anyway: the
// page then shows its loading state and retries through React.lazy.
// The render runs as a transition: React works in short slices and keeps the prerendered page on screen
// until the new one is ready, instead of blocking the phone's main thread for a second or more (TBT, INP).
// Hydration (hydrateRoot) would be cheaper still, but tools/check-hydration.mjs shows it would keep stale,
// build-time attributes on time-dependent pages (see docs/STATUS.md, round 78), so it waits for a later pass.
const start = () => {
  const root = createRoot(document.getElementById('root') as HTMLElement);
  startTransition(() =>
    root.render(
      <StrictMode>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </StrictMode>,
    ),
  );
};
preloadRoute(window.location.pathname).then(start, start);
