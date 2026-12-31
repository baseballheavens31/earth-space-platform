import { useEffect, useId, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { orbitClass, OWNERS, parseSatcat, satQuery, type SatRecord } from '../lib/batch11';
import { CELESTRAK_BASE } from '../lib/config';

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
  const list = state.list ?? [];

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
          <input id={id} value={text} onChange={(e) => setText(e.target.value)} placeholder="for example Hubble, 25544 or 1998-067A" className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2" maxLength={40} />
        </div>
        <button type="submit" className="rounded-lg border border-border px-4 py-2 hover:border-accent">Search</button>
      </form>
      {q && !satQuery(q) && <p className="mt-3">Type at least three letters, a catalog number, or an ID like 1998-067A.</p>}

      {state.loading && <LoadingBlock label="Searching the catalog…" />}
      {state.error && <ErrorState title="The catalog is unavailable" message={state.error} />}
      {state.list && (
        <section aria-labelledby="res-heading" className="mt-8">
          <h2 id="res-heading" className="text-2xl">
            {list.length === 0 ? `Nothing found for “${q}”` : `${list.length >= 500 ? 'Over 500' : list.length} result${list.length === 1 ? '' : 's'} for “${q}”`}
          </h2>
          <ul className="mt-3 max-w-4xl list-none p-0">
            {list.slice(0, 100).map((s) => (
              <li key={s.norad} className="border-t border-border py-3">
                <span className="font-medium">{s.name}</span>{' '}
                <span className="text-sm text-muted">#{s.norad} · {s.id}</span>
                <span className="block text-sm">
                  {s.type}
                  {s.type === 'Payload' && s.active !== null && !s.decay ? (s.active ? ', working' : ', not working') : ''} · {OWNERS[s.owner] ?? s.owner} · launched {fmt(s.launch)}
                  {s.decay ? ` · came down ${fmt(s.decay)}` : ` · ${orbitClass(s.apogeeKm, s.perigeeKm)}${s.perigeeKm !== null && s.apogeeKm !== null ? `, ${Math.round(s.perigeeKm * 0.621371).toLocaleString('en-US')}–${Math.round(s.apogeeKm * 0.621371).toLocaleString('en-US')} miles up` : ''}${s.periodMin ? `, one orbit every ${s.periodMin < 120 ? `${Math.round(s.periodMin)} minutes` : `${(s.periodMin / 60).toFixed(1)} hours`}` : ''}`}
                </span>
              </li>
            ))}
          </ul>
          {list.length > 100 && <p className="mt-2 text-sm text-muted">Showing the first 100; try a more specific name.</p>}
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About the catalog</h2>
        <p className="mt-3">
          The US Space Force tracks every object in orbit bigger than about a softball and gives each a catalog number, starting with Sputnik’s rocket stage as
          number 1. Objects include working satellites, spent rocket stages and debris from collisions and explosions. Some military satellites are left out.
        </p>
        <p className="mt-3">
          See which satellites you can spot tonight on <Link to="/bright-satellites">bright satellites</Link> and the space station on the <Link to="/iss-tracker">ISS tracker</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Data: CelesTrak SATCAT, from US Space Force public data.</p>
      </section>
    </div>
  );
}
