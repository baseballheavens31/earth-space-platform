/** Build-time render of static routes to HTML (scripts/prerender.mjs). Not used at runtime. */
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App, { preloadRoute } from './App';

import { STATIC_ROUTES as BASE_ROUTES } from './lib/routeMeta';
import { cityListRoute, cityRoutes, countryRoutes } from './lib/cityRoutes';
import { legalRoutes } from './lib/legalRoutes';
import { simpleRoutes } from './lib/simpleRoutes';
import { eclipseRoutes } from './lib/eclipseRoutes';
import { monthRoutes } from './lib/monthRoundup';
import { constellationListRoute, constellationRoutes } from './lib/constellationRoutes';

export { SITE_NAME, titleForRoute } from './lib/routeMeta';
/** Every page to prerender: the fixed pages plus one per eclipse in the next five years. */
export const STATIC_ROUTES = [
  ...BASE_ROUTES,
  ...eclipseRoutes(),
  ...eclipseRoutes(undefined, undefined, 'es'),
  ...eclipseRoutes(undefined, undefined, 'pt'),
  ...eclipseRoutes(undefined, undefined, 'de'),
  ...eclipseRoutes(undefined, undefined, 'fr'),
  ...monthRoutes(),
  ...monthRoutes(undefined, 'es'),
  ...monthRoutes(undefined, 'pt'),
  ...monthRoutes(undefined, 'de'),
  ...monthRoutes(undefined, 'fr'),
  ...cityRoutes(),
  ...countryRoutes(),
  ...simpleRoutes(),
  ...(['es', 'pt', 'de', 'fr'] as const).flatMap((l) => [cityListRoute(l), ...cityRoutes(l), ...countryRoutes(l), ...legalRoutes(l)]),
  ...constellationRoutes(),
  ...(['es', 'pt', 'de', 'fr'] as const).flatMap((l) => [constellationListRoute(l), ...constellationRoutes(l)]),
];
export { alternates } from './i18n/twins';
export { LOCALES, localeOfPath } from './i18n/locales';

/** Loads the page's code first, so code-split pages render in full rather than as a loading block. */
export async function render(url: string): Promise<string> {
  await preloadRoute(url);
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  );
}
