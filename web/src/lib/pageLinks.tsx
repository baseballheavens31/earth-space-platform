/**
 * Links every search-visible page carries (owner's linking rules): one to its parent, high on the page,
 * and one to its language's homepage, near the end. Built by tools/build-page-links.ts into
 * src/data/page-links/<lang>.json; checked after every build by tools/check-internal-links.mjs.
 */
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { localeOfPath, type Locale } from '../i18n/locales';

type PageLink = [href: string, before: string, anchor: string, after: string];
type Entry = { p?: PageLink; h: PageLink };
type Table = Record<string, Entry>;

// The build-time renderer has every table at hand; browsers load only their language's table.
const eager = (import.meta.env.SSR ? import.meta.glob('../data/page-links/*.json', { eager: true, import: 'default' }) : {}) as Record<
  string,
  Table
>;
const lazyTables = import.meta.glob('../data/page-links/*.json', { import: 'default' }) as Record<string, () => Promise<Table>>;
const cache = new Map<Locale, Table>();
const key = (l: Locale) => `../data/page-links/${l}.json`;

function useEntry(path: string): Entry | undefined {
  const locale = localeOfPath(path);
  const initial = import.meta.env.SSR ? eager[key(locale)] : cache.get(locale);
  const [table, setTable] = useState<Table | undefined>(initial);
  useEffect(() => {
    if (table && cache.get(locale) === table) return;
    let live = true;
    const hit = cache.get(locale);
    if (hit) return setTable(hit);
    lazyTables[key(locale)]?.().then((t) => {
      cache.set(locale, t);
      if (live) setTable(t);
    });
    return () => {
      live = false;
    };
  }, [locale, table]);
  return table?.[path.replace(/\/+$/, '') || '/'];
}

function Sentence({ link, kind, className }: { link: PageLink; kind: 'parent' | 'home'; className: string }) {
  const [href, before, anchor, after] = link;
  return (
    <p className={className}>
      {before}
      <Link to={href} data-link={kind}>
        {anchor}
      </Link>
      {after}
    </p>
  );
}

/** The parent link, shown under the page introduction. */
export function ParentLink() {
  const { pathname } = useLocation();
  const e = useEntry(pathname);
  return e?.p ? <Sentence link={e.p} kind="parent" className="mt-3 max-w-prose text-sm print:hidden" /> : null;
}

/** The homepage link, shown at the end of the page. */
export function HomeLink() {
  const { pathname } = useLocation();
  const e = useEntry(pathname);
  return e ? <Sentence link={e.h} kind="home" className="mt-12 max-w-prose text-sm text-muted print:hidden" /> : null;
}
