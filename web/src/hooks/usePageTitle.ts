import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { documentTitle, routeMetaFor, SITE_NAME, titleForRoute } from '../lib/routeMeta';

/**
 * Sets the browser tab title. Prerendered pages always use their search title from routeMeta, so the tab
 * matches the HTML search engines saw; other pages (event pages, not found) use the title given here.
 */
export function usePageTitle(title: string | null): void {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = routeMetaFor(pathname);
    document.title = meta ? titleForRoute(meta) : title ? documentTitle(title) : SITE_NAME;
  }, [title, pathname]);
}
