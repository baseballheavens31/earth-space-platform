import { useId, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Search as SearchIcon } from 'lucide-react';
import { parseMagnitudeIntent, searchDocs, type SearchDoc } from '@esi/core';
import { lazyValue } from '../lib/lazyValue';
import { getEventsSnapshot, subscribeEvents } from '../lib/eventStore';
import { formatMag, formatRelative } from '../lib/format';
import { quakeLinkForMinMagnitude } from '../lib/feeds';
import { quakeHref } from '../lib/quakeSlug';

type Row =
  | { type: 'link'; id: string; label: string; sub?: string; tag: string; href: string }
  | { type: 'fill'; id: string; label: string; tag: string; text: string };

const RECENT_KEY = 'esi.recentSearches';

// The index holds every page's title and description (in five languages, through simpleRoutes), about
// 2 MB of code: it is fetched the first time someone reaches for the search box, not on every page load.
const searchIndex = lazyValue(
  () => import('../lib/searchIndex'),
  (m) => ({ docs: m.STATIC_SEARCH_DOCS, labels: m.KIND_LABEL }),
);
const getIndex = () => searchIndex.get();
const loadIndex = () => void searchIndex.load().catch(() => null);

function loadRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const arr: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string').slice(0, 5) : [];
  } catch {
    return [];
  }
}

function saveRecent(q: string): void {
  try {
    const next = [q, ...loadRecent().filter((x) => x !== q)].slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* storage can be unavailable; recent searches are a convenience only */
  }
}

const SUGGESTIONS: Row[] = [
  { type: 'link', id: 's1', label: 'Latest earthquakes', sub: 'Live map and list', tag: 'Try', href: '/earthquakes' },
  { type: 'link', id: 's2', label: 'What is earthquake magnitude?', sub: 'Quick answer and scale', tag: 'Try', href: '/learn/magnitude' },
  {
    type: 'link',
    id: 's3',
    label: 'Compare two earthquakes',
    sub: 'Energy and ground motion calculator',
    tag: 'Try',
    href: '/learn/magnitude#calculator',
  },
];

export function SearchBox({ large = false, placeholder }: { large?: boolean; placeholder?: string }) {
  const navigate = useNavigate();
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const events = useSyncExternalStore(subscribeEvents, getEventsSnapshot, getEventsSnapshot);
  const index = useSyncExternalStore(searchIndex.subscribe, getIndex, getIndex);

  const trimmed = q.trim();

  const rows = useMemo<Row[]>(() => {
    if (!trimmed) {
      const recent: Row[] = loadRecent().map((text, i) => ({ type: 'fill', id: `r${i}`, label: text, tag: 'Recent', text }));
      return [...recent, ...SUGGESTIONS];
    }
    const out: Row[] = [];
    const intent = parseMagnitudeIntent(trimmed);
    if (intent) {
      out.push({
        type: 'link',
        id: 'intent',
        label: `Earthquakes of magnitude ${intent.minMagnitude}+ in the past 7 days`,
        sub: 'Opens the live monitor with this filter applied',
        tag: 'Filter',
        href: quakeLinkForMinMagnitude(intent.minMagnitude, 'week'),
      });
    }
    const eventDocs: SearchDoc[] = events.map((e) => ({
      id: `event:${e.providerEventId}`,
      kind: 'event',
      title: e.place ? `M${formatMag(e.ext.magnitude)} ${e.place}` : e.title,
      subtitle: formatRelative(e.occurredAt),
      href: quakeHref(e),
    }));
    const hits = searchDocs(trimmed, [...(index?.docs ?? []), ...eventDocs], 8);
    for (const h of hits) {
      out.push({ type: 'link', id: h.doc.id, label: h.doc.title, sub: h.doc.subtitle, tag: index?.labels[h.doc.kind] ?? 'Earthquake', href: h.doc.href });
    }
    return out;
  }, [trimmed, events, index]);

  const activeIndex = Math.min(active, Math.max(rows.length - 1, 0));

  function choose(row: Row | undefined) {
    if (!row) return;
    if (row.type === 'fill') {
      setQ(row.text);
      setActive(0);
      inputRef.current?.focus();
      return;
    }
    if (trimmed) saveRecent(trimmed);
    setOpen(false);
    setQ('');
    inputRef.current?.blur();
    navigate(row.href);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (rows.length ? (i + 1) % rows.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (rows.length ? (i - 1 + rows.length) % rows.length : 0));
    } else if (e.key === 'Enter') {
      if (open && rows[activeIndex]) {
        e.preventDefault();
        choose(rows[activeIndex]);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  // Until the index has arrived (a moment after the first tap), an empty list is not yet "no match".
  const showEmpty = open && trimmed.length > 0 && rows.length === 0 && index !== null;
  const showLoading = open && trimmed.length > 0 && rows.length === 0 && index === null;

  return (
    <div
      ref={wrapRef}
      className="relative w-full"
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <label htmlFor={`${listId}-input`} className="sr-only">
        Search earthquakes, concepts and tools
      </label>
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          ref={inputRef}
          id={`${listId}-input`}
          data-global-search
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${listId}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && rows[activeIndex] ? `${listId}-opt-${activeIndex}` : undefined}
          autoComplete="off"
          spellCheck={false}
          value={q}
          placeholder={placeholder ?? 'Search earthquakes and concepts'}
          onPointerDown={loadIndex}
          onChange={(e) => {
            loadIndex();
            setQ(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => {
            loadIndex();
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          className={`w-full rounded-xl border border-border bg-surface pl-10 pr-4 text-text placeholder:text-muted focus:border-accent ${
            large ? 'py-3.5 text-lg' : 'py-2 text-base'
          }`}
        />
      </div>

      {open && (rows.length > 0 || showEmpty || showLoading) && (
        <div className="absolute left-0 right-0 z-50 mt-2 max-h-[70vh] overflow-auto rounded-xl border border-border bg-surface-2 shadow-2xl">
          {rows.length > 0 && (
            <ul id={`${listId}-list`} role="listbox" aria-label="Search results" className="py-1">
              {rows.map((r, i) => (
                <li
                  key={r.id}
                  id={`${listId}-opt-${i}`}
                  role="option"
                  aria-selected={i === activeIndex}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(r)}
                  className={`flex cursor-pointer items-start gap-3 px-3 py-2.5 ${i === activeIndex ? 'bg-surface' : ''}`}
                >
                  {r.type === 'fill' ? (
                    <Clock className="mt-1 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                  ) : (
                    <SearchIcon className="mt-1 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{r.label}</span>
                    {r.type === 'link' && r.sub && <span className="block truncate text-sm text-muted">{r.sub}</span>}
                  </span>
                  <span className="shrink-0 rounded-md border border-border px-1.5 py-0.5 text-xs text-muted">{r.tag}</span>
                </li>
              ))}
            </ul>
          )}
          {showLoading && (
            <div role="status" className="p-4 text-sm text-muted">
              Searching…
            </div>
          )}
          {showEmpty && (
            <div role="status" className="p-4 text-sm text-muted">
              <p className="font-medium text-text">No match for “{trimmed}”.</p>
              <p className="mt-1">
                Right now the platform covers live earthquakes and earthquake science. Try “earthquake”, “magnitude 6” or a place name from
                the current list, or{' '}
                <a
                  href="/coverage"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    e.preventDefault();
                    setOpen(false);
                    navigate('/coverage');
                  }}
                >
                  see everything that is covered
                </a>
                .
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
