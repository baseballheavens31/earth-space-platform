/** Build-time render of static routes to HTML (scripts/prerender.mjs). Not used at runtime. */
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App, { preloadRoute } from './App';

import { STATIC_ROUTES } from './lib/allRoutes';
import { prerendering } from './lib/prerender';

export { STATIC_ROUTES };
export { SITE_NAME, titleForRoute } from './lib/routeMeta';
export { alternates } from './i18n/twins';
export { LOCALES, localeOfPath } from './i18n/locales';

/** Loads the page's code first, so code-split pages render in full rather than as a loading block. */
export async function render(url: string): Promise<string> {
  await preloadRoute(url);
  // Pages that compute for a place render their answer for New York (or the address's place): lib/prerender.ts.
  return prerendering(() =>
    renderToString(
      <StaticRouter location={url}>
        <App />
      </StaticRouter>,
    ),
  );
}
