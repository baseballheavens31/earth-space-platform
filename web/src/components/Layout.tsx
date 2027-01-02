import { useEffect, useRef, useState } from 'react';
import { HomeLink } from '../lib/pageLinks';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { PageFaq } from './PageFaq';
import { FromTheBlog } from './blog/FromTheBlog';
import { PageGuide } from './PageGuide';
import { InstallButton } from './InstallButton';
import { PageErrorBoundary } from './PageErrorBoundary';
import { Menu, X } from 'lucide-react';
import { LogoMark } from './LogoMark';
import { ThemeChoice, ThemeToggle } from './ThemeControls';
import { EARTH_LINKS, NavMenu, SPACE_LINKS } from './NavMenu';
import { SearchBox } from './SearchBox';
import { IS_NON_PRODUCTION_SOURCE, TIP_URL } from '../lib/config';
import { LanguageSwitch } from '../i18n/LanguageSwitch';
import { LOCALES } from '../i18n/locales';
import { TWINS } from '../i18n/twins';
import { useDocumentLang, useI18n } from '../i18n/useLocale';
import { LEGAL_MESSAGES } from '../i18n/messages/legal';
import { SUPPORT_MESSAGES } from '../i18n/messages/support';

const NAV = [{ to: '/place', label: 'Your place' }];

export function Layout() {
  const { pathname, hash } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const isHome = pathname === '/';
  const { locale, common } = useI18n();
  useDocumentLang(locale);
  // Translated pages get a menu of the pages that exist in their language, plus a link to the full English site.
  const translated = locale !== 'en';
  const localNav = TWINS.flatMap((t) =>
    t[locale] && common.chrome.nav[t[locale]!] ? [{ to: t[locale]!, label: common.chrome.nav[t[locale]!]! }] : [],
  );

  // Route changes: reset scroll, move focus to the page (keyboard and screen-reader users), honour #anchors.
  useEffect(() => {
    setMenuOpen(false);
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ block: 'start' });
        return;
      }
    }
    window.scrollTo(0, 0);
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname, hash]);

  // "/" focuses search, as on most documentation and map sites.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
        // Header search is rendered twice (desktop and mobile); focus whichever one is visible.
        const input = Array.from(document.querySelectorAll<HTMLInputElement>('input[data-global-search]')).find(
          (i) => i.offsetParent !== null,
        );
        if (input) {
          e.preventDefault();
          input.focus();
        }
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link whitespace-nowrap px-2.5 py-2 text-[0.95rem] no-underline ${isActive ? 'text-text' : 'text-muted hover:text-text'}`;

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-[100] rounded-lg bg-accent px-4 py-2 font-semibold text-on-accent focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        {common.skip}
      </a>

      {IS_NON_PRODUCTION_SOURCE && (
        <div role="alert" className="border-b border-warn bg-[#3a2a08] light:bg-[#fff3d6] px-4 py-2 text-center text-sm text-warn">
          Test mode: this build reads synthetic data from a local test server, not from USGS or NOAA. Do not treat anything shown as real.
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
          <Link to={LOCALES[locale].prefix || '/'} className="flex shrink-0 items-center gap-2 text-text no-underline hover:text-text">
            <LogoMark className="h-8 w-8" />
            <span className="font-display text-lg leading-tight" style={{ fontVariationSettings: "'opsz' 36", fontWeight: 600 }}>
              Planetary Now
            </span>
          </Link>

          {translated ? (
            <nav aria-label={common.chrome.primaryNav} className="ml-2 hidden items-center gap-0.5 xl:flex">
              {localNav.slice(0, 5).map((n) => (
                <NavLink key={n.to} to={n.to} end className={navLinkClass}>
                  {n.label}
                </NavLink>
              ))}
              {localNav.length > 5 && (
                <details className="relative">
                  <summary className="nav-link cursor-pointer list-none whitespace-nowrap px-2.5 py-2 text-[0.95rem] text-muted hover:text-text">
                    {common.chrome.more} <span aria-hidden="true">▾</span>
                  </summary>
                  <ul className="absolute left-0 top-full z-30 mt-1 max-h-[70vh] min-w-[14rem] overflow-y-auto rounded-lg border border-border bg-surface p-1 shadow-lg">
                    {localNav.slice(5).map((n) => (
                      <li key={n.to}>
                        <NavLink
                          to={n.to}
                          end
                          onClick={(e) => (e.currentTarget.closest('details') as HTMLDetailsElement | null)?.removeAttribute('open')}
                          className={({ isActive }) =>
                            `block rounded-md px-3 py-2 no-underline ${isActive ? 'bg-surface-2 text-text' : 'text-text hover:bg-surface-2'}`
                          }
                        >
                          {n.label}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </nav>
          ) : (
            <nav aria-label="Primary" className="ml-2 hidden items-center gap-1 lg:flex">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} className={navLinkClass}>
                  {n.label}
                </NavLink>
              ))}
              <NavMenu label="Earth" links={EARTH_LINKS} linkClass="nav-link whitespace-nowrap px-2.5 py-2 text-[0.95rem]" />
              <NavMenu label="Space" links={SPACE_LINKS} linkClass="nav-link whitespace-nowrap px-2.5 py-2 text-[0.95rem]" />
              <NavLink to="/coverage" className={navLinkClass}>
                Coverage
              </NavLink>
            </nav>
          )}

          <div className="ml-auto flex min-w-0 items-center justify-end gap-2 xl:flex-1">
            <div className="hidden w-full max-w-xs xl:block">{!isHome && !translated && <SearchBox />}</div>
            <LanguageSwitch className="hidden sm:flex" />
            <ThemeToggle />
            <button
              type="button"
              className={`inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm ${translated ? 'xl:hidden' : 'lg:hidden'}`}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
              {common.chrome.menu}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            id="mobile-menu"
            aria-label={translated ? common.chrome.primaryNav : 'Primary'}
            className={`border-t border-border px-4 pb-3 ${translated ? 'xl:hidden' : 'lg:hidden'}`}
          >
            <LanguageSwitch className="pt-2 sm:hidden" />
            {translated ? (
              <ul className="flex flex-col py-2">
                {localNav.map((n) => (
                  <li key={n.to}>
                    <NavLink to={n.to} end className={({ isActive }) => `block rounded-lg px-3 py-3 ${isActive ? 'bg-surface-2' : ''}`}>
                      {n.label}
                    </NavLink>
                  </li>
                ))}
                <li>
                  <Link to="/" hrefLang="en" lang="en" className="block rounded-lg px-3 py-3">
                    {common.chrome.fullSite}
                  </Link>
                </li>
                {TIP_URL && (
                  <li>
                    <Link to={SUPPORT_MESSAGES[locale].path}>{SUPPORT_MESSAGES[locale].footer}</Link>
                  </li>
                )}
                {(['privacy', 'terms', 'about'] as const).map((k) => (
                  <li key={k}>
                    <Link to={LEGAL_MESSAGES[locale][k].path}>{LEGAL_MESSAGES[locale][k].crumb}</Link>
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <ul className="flex flex-col py-2">
                  {NAV.map((n) => (
                    <li key={n.to}>
                      <NavLink to={n.to} className={({ isActive }) => `block rounded-lg px-3 py-3 ${isActive ? 'bg-surface-2' : ''}`}>
                        {n.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
                {[
                  ['Earth', EARTH_LINKS],
                  ['Space', SPACE_LINKS],
                ].map(([group, links]) => (
                  <div key={group as string} className="border-t border-border py-2">
                    <p className="px-3 pt-1 text-sm font-medium text-muted">{group as string}</p>
                    <ul className="flex flex-col">
                      {(links as typeof EARTH_LINKS).map((n) => (
                        <li key={n.to}>
                          <NavLink to={n.to} className={({ isActive }) => `block rounded-lg px-3 py-3 ${isActive ? 'bg-surface-2' : ''}`}>
                            {n.label}
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <ul className="flex flex-col border-t border-border py-2">
                  <li>
                    <NavLink to="/coverage" className={({ isActive }) => `block rounded-lg px-3 py-3 ${isActive ? 'bg-surface-2' : ''}`}>
                      Coverage
                    </NavLink>
                  </li>
                </ul>
              </>
            )}
          </nav>
        )}
        {!isHome && !translated && (
          <div className="px-4 pb-3 xl:hidden">
            <SearchBox />
          </div>
        )}
      </header>

      <main id="main" ref={mainRef} tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 outline-none">
        <PageErrorBoundary resetKey={pathname}>
          <Outlet />
          <PageGuide path={pathname} />
          <FromTheBlog path={pathname} />
          <PageFaq path={pathname} />
        </PageErrorBoundary>
        <HomeLink />
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 text-sm text-muted md:grid-cols-3">
          <div>
            <p className="flex items-center gap-2 font-display text-lg text-text">
              <LogoMark className="h-6 w-6" /> Planetary Now
            </p>
            <p className="mt-1">{common.chrome.disclaimer}</p>
            <ThemeChoice />
          </div>
          {translated ? (
            <nav aria-label={common.chrome.footerNav}>
              <p className="font-semibold text-text">{common.chrome.pagesHeading}</p>
              <ul className="mt-1 space-y-1">
                {localNav.map((n) => (
                  <li key={n.to}>
                    <Link to={n.to}>{n.label}</Link>
                  </li>
                ))}
                <li>
                  <Link to="/" hrefLang="en" lang="en">
                    {common.chrome.fullSite}
                  </Link>
                </li>
                {TIP_URL && (
                  <li>
                    <Link to={SUPPORT_MESSAGES[locale].path}>{SUPPORT_MESSAGES[locale].footer}</Link>
                  </li>
                )}
                {(['privacy', 'terms', 'about'] as const).map((k) => (
                  <li key={k}>
                    <Link to={LEGAL_MESSAGES[locale][k].path}>{LEGAL_MESSAGES[locale][k].crumb}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : (
            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-4">
              {[
                { title: 'Earth', links: [{ to: '/place', label: 'Your place, now' }, { to: '/my-places', label: 'My saved places' }, ...EARTH_LINKS] },
                {
                  title: 'Space',
                  links: [
                    ...SPACE_LINKS,
                    { to: '/learn/magnitude', label: 'Magnitude explained' },
                    { to: '/coverage', label: 'What is covered' },
                    { to: '/methodology', label: 'Sources and methodology' },
                  ],
                },
                {
                  title: 'This site',
                  links: [
                    { to: '/about', label: 'About' },
                    { to: '/blog', label: 'Blog' },
                    { to: '/for-teachers', label: 'For teachers' },
                    ...(TIP_URL ? [{ to: '/support', label: 'Support the site' }] : []),
                    { to: '/privacy', label: 'Privacy' },
                    { to: '/terms', label: 'Terms of use' },
                  ],
                },
              ].map((col) => (
                <div key={col.title}>
                  <p className="font-semibold text-text">{col.title}</p>
                  <ul className="mt-1 space-y-1">
                    {col.links.map((l) => (
                      <li key={l.to}>
                        <Link to={l.to}>{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          )}
          <div>
            <p className="font-semibold text-text">{common.chrome.dataCredit}</p>
            {common.chrome.dataCreditNote && <p className="mt-1">{common.chrome.dataCreditNote}</p>}
            <p className="mt-1" lang={translated ? 'en' : undefined}>
              Earthquake data from the{' '}
              <a href="https://earthquake.usgs.gov/" target="_blank" rel="noreferrer">
                U.S. Geological Survey
              </a>
              . Space weather data from the{' '}
              <a href="https://www.swpc.noaa.gov/" target="_blank" rel="noreferrer">
                NOAA Space Weather Prediction Center
              </a>
              . Asteroid data from{' '}
              <a href="https://cneos.jpl.nasa.gov/" target="_blank" rel="noreferrer">
                NASA/JPL CNEOS
              </a>
              . Volcano alert levels from the{' '}
              <a href="https://www.usgs.gov/programs/VHP" target="_blank" rel="noreferrer">
                USGS Volcano Hazards Program
              </a>
              . Sea ice from{' '}
              <a href="https://nsidc.org/data/g02135" target="_blank" rel="noreferrer">
                NSIDC
              </a>
              . Climate records from{' '}
              <a href="https://gml.noaa.gov/ccgg/trends/" target="_blank" rel="noreferrer">
                NOAA GML
              </a>{' '}
              and{' '}
              <a href="https://www.ncei.noaa.gov/" target="_blank" rel="noreferrer">
                NOAA NCEI
              </a>
              . Natural events from{' '}
              <a href="https://eonet.gsfc.nasa.gov/" target="_blank" rel="noreferrer">
                NASA EONET
              </a>
              . Orbital elements from{' '}
              <a href="https://celestrak.org/" target="_blank" rel="noreferrer">
                CelesTrak
              </a>
              . Forecasts, alerts and storm reports from the{' '}
              <a href="https://www.weather.gov/" target="_blank" rel="noreferrer">
                National Weather Service
              </a>{' '}
              and its Storm Prediction Center, National Hurricane Center and Tsunami Warning Centers. Buoys from the{' '}
              <a href="https://www.ndbc.noaa.gov/" target="_blank" rel="noreferrer">
                NOAA National Data Buoy Center
              </a>
              ; tides from{' '}
              <a href="https://tidesandcurrents.noaa.gov/" target="_blank" rel="noreferrer">
                NOAA CO-OPS
              </a>
              . Drought from the{' '}
              <a href="https://droughtmonitor.unl.edu/" target="_blank" rel="noreferrer">
                U.S. Drought Monitor
              </a>{' '}
              (NDMC, USDA, NOAA). Satellite imagery from{' '}
              <a href="https://earthdata.nasa.gov/gibs" target="_blank" rel="noreferrer">
                NASA GIBS
              </a>
              . Wildlife records from{' '}
              <a href="https://www.gbif.org/" target="_blank" rel="noreferrer">
                GBIF
              </a>
              . Launches from Launch Library 2 by The Space Devs. Wildfires from NIFC. Photos of the whole Earth from NASA's EPIC camera on
              NOAA's DSCOVR; Sun images from NOAA's GOES SUVI. Map data from OpenStreetMap contributors via the basemap provider shown on
              the map. Comets from the NASA/JPL Small-Body Database; tides from NOAA Tides and Currents; El Niño data from the NOAA Climate
              Prediction Center; city locations from{' '}
              <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">
                GeoNames
              </a>{' '}
              (CC BY 4.0).{' '}
              {!translated && (
                <>
                  <Link to="/cities">Sun and Moon by city</Link> · <Link to="/widgets">Widgets for your site</Link> ·{' '}
                  <Link to="/es" hrefLang="es" lang="es">
                    En español
                  </Link>
                  .
                </>
              )}
            </p>
            <p className="mt-3">
              <InstallButton />
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
