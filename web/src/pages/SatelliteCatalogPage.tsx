import { useEffect, useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { orbitClass, OWNERS, parseSatcat, satQuery, type SatRecord } from '../lib/batch11';
import { CELESTRAK_BASE } from '../lib/config';
import { filterSats, meanAltitudeKm, sortSats, summarize, yearsUp, type KindFilter, type SatSort, type StatusFilter } from '../lib/satcatView';

const EXAMPLES: [string, string][] = [
  ['Hubble', 'Hubble'],
  ['ISS', '25544'],
  ['Sputnik 1', 'Sputnik'],
  ['Webb', 'Webb'],
  ['Every piece of the ISS’s first launch', '1998-067'],
  ['Tiangong', 'Tiangong'],
];
const KINDS: [KindFilter, string][] = [
  ['all', 'Everything'],
  ['no-debris', 'No debris'],
  ['payloads', 'Satellites only'],
];
const STATUSES: [StatusFilter, string][] = [
  ['any', 'In orbit or down'],
  ['up', 'Still in orbit'],
  ['down', 'Came down'],
];

const fmt = (iso: string | null) => (iso ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`)) : '—');

export default function SatelliteCatalogPage() {
  usePageTitle('Satellite catalog search: look up any object in orbit');
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') ?? '';
  const [text, setText] = useState(q);
  const [state, setState] = useState<{ loading: boolean; error: string | null; list: SatRecord[] | null }>({ loading: false, error: null, list: null });
  const id = useId();
  useEffect(() => {
    const param = satQuery(q);
    if (!param) {
      setState({ loading: false, error: null, list: null });
      return;
    }
    const ac = new AbortController();
    setState({ loading: true, error: null, list: null });
    fetch(`${CELESTRAK_BASE}/satcat/records.php?${param}&FORMAT=json`, { signal: ac.signal })
      .then(async (r) => {
        if (!r.ok) throw new ProviderError('http', `CelesTrak responded with an error (HTTP ${r.status}).`, r.status);
        const t = await r.text();
        // CelesTrak answers "No SATCAT records found" as plain text.
        return t.trim().startsWith('[') ? parseSatcat(JSON.parse(t)) : [];
      })
      .then((list) => setState({ loading: false, error: null, list }))
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setState({ loading: false, error: e instanceof ProviderError ? e.message : 'Could not reach CelesTrak.', list: null });
      });
    return () => ac.abort();
  }, [q]);
  const [kind, setKind] = useState<KindFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('any');
  const [sort, setSort] = useState<SatSort>('number');
  const found = state.list ?? [];
  const sum = useMemo(() => summarize(found), [found]);
  const list = useMemo(() => sortSats(filterSats(found, kind, status), sort), [found, kind, status, sort]);
  const today = new Date();
  const km = (v: number) => `${Math.round(v).toLocaleString('en-US')} km`;
  const mi = (v: number) => `${Math.round(v * 0.621371).toLocaleString('en-US')} mi`;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Spaceflight', to: '/iss-tracker' }, { label: 'Satellite catalog' }]}
        title="Satellite catalog search"
        lede="Look up any of the tens of thousands of objects ever tracked in orbit, from Sputnik to last week’s launches: who owns it, when it launched, its orbit, and whether it has come back down."
      />

      <form
        className="mt-6 flex flex-wrap items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setSp(text.trim() ? { q: text.trim() } : {}, { replace: false });
        }}
      >
        <div className="min-w-[16rem] flex-1">
          <label htmlFor={id} className="block text-sm font-medium">Name, catalog number or launch ID</label>
          <input id={id} value={text} onChange={(e) => setText(e.target.value)} placeholder="for example Hubble, 25544 or 1998-067" className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2" maxLength={40} />
        </div>
        <button type="submit" className="rounded-lg border border-border px-4 py-2 hover:border-accent">Search</button>
      </form>
      <p className="mt-2 text-sm text-muted">
        A launch ID without the last letters (like 1998-067) lists every object from that launch: the satellites, rocket stages and any debris.
      </p>
      {!q && (
        <div className="mt-4">
          <h2 className="text-sm font-medium">Try</h2>
          <ul className="mt-1 flex list-none flex-wrap gap-2 p-0">
            {EXAMPLES.map(([label, v]) => (
              <li key={v}>
                <Link to={`?q=${encodeURIComponent(v)}`} onClick={() => setText(v)} className="inline-block rounded-full border border-border px-3 py-1 text-sm no-underline hover:border-accent">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {q && !satQuery(q) && <p className="mt-3">Type at least three letters, a catalog number, or an ID like 1998-067A.</p>}

      {state.loading && <LoadingBlock label="Searching the catalog…" />}
      {state.error && <ErrorState title="The catalog is unavailable" message={state.error} />}
      {state.list && (
        <section aria-labelledby="res-heading" className="mt-8">
          <h2 id="res-heading" className="text-2xl">
            {found.length === 0 ? `Nothing found for “${q}”` : `${found.length >= 500 ? 'Over 500' : found.length} result${found.length === 1 ? '' : 's'} for “${q}”`}
          </h2>
          {found.length > 1 && (
            <>
              <p className="mt-2 text-sm" data-testid="satcat-summary">
                {sum.inOrbit.toLocaleString('en-US')} still in orbit, {sum.down.toLocaleString('en-US')} came down. {sum.payloads.toLocaleString('en-US')} satellite
                {sum.payloads === 1 ? '' : 's'} ({sum.working.toLocaleString('en-US')} working), {sum.rocketBodies.toLocaleString('en-US')} rocket bod
                {sum.rocketBodies === 1 ? 'y' : 'ies'}, {sum.debris.toLocaleString('en-US')} piece{sum.debris === 1 ? '' : 's'} of debris.
              </p>
              <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-3">
                <div role="group" aria-label="Kind of object" className="flex flex-wrap gap-2">
                  {KINDS.map(([k, label]) => (
                    <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={`rounded-full border px-3 py-1 text-sm ${kind === k ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
                      {label}
                    </button>
                  ))}
                </div>
                <div role="group" aria-label="In orbit or not" className="flex flex-wrap gap-2">
                  {STATUSES.map(([k, label]) => (
                    <button key={k} type="button" aria-pressed={status === k} onClick={() => setStatus(k)} className={`rounded-full border px-3 py-1 text-sm ${status === k ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
                      {label}
                    </button>
                  ))}
                </div>
                <div>
                  <label htmlFor={`${id}-sort`} className="block text-sm font-medium">Sort by</label>
                  <select id={`${id}-sort`} value={sort} onChange={(e) => setSort(e.target.value as SatSort)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-1.5 text-sm">
                    <option value="number">Catalog number</option>
                    <option value="newest">Newest launch first</option>
                    <option value="oldest">Oldest launch first</option>
                    <option value="name">Name</option>
                  </select>
                </div>
              </div>
              <p className="mt-3 text-sm text-muted" aria-live="polite">
                {list.length !== found.length ? `Showing ${list.length.toLocaleString('en-US')} of ${found.length.toLocaleString('en-US')}.` : ''}
              </p>
            </>
          )}
          <ul className="mt-3 max-w-4xl list-none p-0">
            {list.slice(0, 100).map((s) => {
              const alt = meanAltitudeKm(s);
              const yrs = yearsUp(s, today);
              return (
                <li key={s.norad} className="border-t border-border py-3">
                  <span className="font-medium">{s.name}</span>{' '}
                  <span className="text-sm text-muted">#{s.norad} · {s.id}</span>
                  <span className="block text-sm">
                    {s.type}
                    {s.type === 'Payload' && s.active !== null && !s.decay ? (s.active ? ', working' : ', not working') : ''} · {OWNERS[s.owner] ?? s.owner} · launched {fmt(s.launch)}
                    {s.decay
                      ? ` · came down ${fmt(s.decay)}${yrs !== null ? ` after ${yrs < 1 ? 'less than a year' : `${yrs} year${yrs === 1 ? '' : 's'}`}` : ''}`
                      : `${yrs !== null ? ` · ${yrs < 1 ? 'under a year' : `${yrs} year${yrs === 1 ? '' : 's'}`} in orbit` : ''}`}
                  </span>
                  {!s.decay && (
                    <span className="block text-sm text-muted">
                      {orbitClass(s.apogeeKm, s.perigeeKm)}
                      {s.perigeeKm !== null && s.apogeeKm !== null
                        ? `, ${alt !== null && s.apogeeKm - s.perigeeKm < 50 ? `about ${km(alt)} (${mi(alt)}) up` : `${km(s.perigeeKm)} to ${km(s.apogeeKm)} up (${mi(s.perigeeKm)} to ${mi(s.apogeeKm)})`}`
                        : ''}
                      {s.periodMin ? `, one orbit every ${s.periodMin < 120 ? `${Math.round(s.periodMin)} minutes` : `${(s.periodMin / 60).toFixed(1)} hours`}` : ''}
                      {s.inclination !== null ? `, tilted ${s.inclination.toFixed(1)}° to the equator` : ''}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {list.length > 100 && <p className="mt-2 text-sm text-muted">Showing the first 100; try a more specific name or a filter.</p>}
          {found.length > 0 && list.length === 0 && <p className="mt-3">None of the results match these filters.</p>}
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About the catalog</h2>
        <p className="mt-3">
          The US Space Force tracks every object in orbit bigger than about a softball and gives each a catalog number, starting with Sputnik’s rocket stage as
          number 1. Objects include working satellites, spent rocket stages and debris from collisions and explosions. Some military satellites are left out.
        </p>
        <p className="mt-3">
          Each object also has an international designator, or COSPAR ID: the launch year, the number of that year’s launch, and letters for each piece, so
          1998-067A is the first piece of the 67th launch of 1998, the ISS’s Zarya module. The tilt of an orbit to the equator, its inclination, sets how far
          north and south a satellite passes: the ISS, at 51.6°, flies over every place between 51.6° N and 51.6° S.
        </p>
        <p className="mt-3">
          See which satellites you can spot tonight on <Link to="/bright-satellites">bright satellites</Link>, the space station on the <Link to="/iss-tracker">ISS tracker</Link>,
          how much junk is up there on <Link to="/space-junk">space junk</Link> and recent launches on <Link to="/launch-history">launch history</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Data: CelesTrak SATCAT, from US Space Force public data.</p>
      </section>
    </div>
  );
}
