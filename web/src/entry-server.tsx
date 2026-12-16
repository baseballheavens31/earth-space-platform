/** Build-time render of static routes to HTML (scripts/prerender.mjs). Not used at runtime. */
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App, { preloadRoute } from './App';

export { STATIC_ROUTES, SITE_NAME } from './lib/routeMeta';

/** Loads the page's code first, so code-split pages render in full rather than as a loading block. */
export async function render(url: string): Promise<string> {
  await preloadRoute(url);
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  );
}
