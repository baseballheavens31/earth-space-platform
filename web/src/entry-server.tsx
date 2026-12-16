/** Build-time render of static routes to HTML (tools/prerender.ts). Not used at runtime. */
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';

export { STATIC_ROUTES, SITE_NAME } from './lib/routeMeta';

export function render(url: string): string {
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  );
}
