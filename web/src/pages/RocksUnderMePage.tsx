import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { ageText, parseRocks } from '../lib/batch6';
import { MACROSTRAT_BASE } from '../lib/config';
import { ageContext, KIND_TEXT, MILESTONES, rockKind } from '../lib/deepTime';

async function loadRocks(lat: number, lon: number, signal: AbortSignal) {
  let r: Response;
  try {
    r = await fetch(`${MACROSTRAT_BASE}/geologic_units/map?lat=${lat.toFixed(4)}&lng=${lon.toFixed(4)}&response=long`, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the Macrostrat geologic map service.');
  }
  if (!r.ok) throw new ProviderError('http', `Macrostrat responded with an error (HTTP ${r.status}).`, r.status);
  return parseRocks(await r.json());
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function RocksUnderMePage() {
  usePageTitle('What rocks are under me? Geology at your location');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(useCallback((s: AbortSignal) => loadRocks(place.lat, place.lon, s), [place.lat, place.lon]), 24 * 3_600_000, 'geologic map', `${place.lat},${place.lon}`);
  const units = q.data ?? [];
  const top = units[0];
  const kind = top ? rockKind(`${top.lith} ${top.name}`) : null;
  const kindText = kind ? KIND_TEXT[kind] : null;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Tectonic plates', to: '/tectonic-plates' }, { label: 'Rocks under me' }]}
        title="What rocks are under me?"
        lede="The bedrock beneath your feet, what it is made of and how old it is, from geologic maps compiled by the Macrostrat project at the University of Wisconsin–Madison."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Reading the geologic map…" />}
      {q.error && !q.data && <ErrorState title="The geologic map is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {q.data && units.length === 0 && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">There is no mapped rock unit at {place.name}; it may be over water or outside the maps Macrostrat holds.</p>
      )}

      {top && (
        <section aria-labelledby="top-heading" className="mt-8 border-l-4 bg-surface px-5 py-5" style={{ borderColor: top.color ?? undefined }}>
          <h2 id="top-heading" className="text-2xl">
            {top.name}
          </h2>
          <p className="mt-2 text-lg">
            {top.lith ? `${cap(top.lith)}, ` : ''}
            {top.ageBottomMa !== null ? ageText(top.ageBottomMa) : 'age unknown'}
            {top.ageTopMa !== null && top.ageBottomMa !== null && Math.round(top.ageTopMa) !== Math.round(top.ageBottomMa) ? ` to ${ageText(top.ageTopMa).replace('about ', '')}` : ''}
            {top.period ? ` (${top.period})` : ''}.
          </p>
          {top.descrip && <p className="mt-3 max-w-prose text-sm text-muted">From the map’s notes: {top.descrip.length > 400 ? `${top.descrip.slice(0, 400)}…` : top.descrip}</p>}
        </section>
      )}

      {top && (kindText || top.ageBottomMa !== null) && (
        <section aria-labelledby="kind-heading" className="mt-8 grid gap-8 md:grid-cols-2">
          {kindText && (
            <div>
              <h2 id="kind-heading" className="text-2xl">{kindText.title}</h2>
              <p className="mt-2">{kindText.how}</p>
              <p className="mt-2">
                <span className="font-medium">Fossils?</span> {kindText.fossils}{' '}
                {kind === 'sedimentary' || kind === 'sediment' ? <Link to="/fossils-near-me">See fossils recorded near you.</Link> : null}
              </p>
            </div>
          )}
          {top.ageBottomMa !== null && (
            <div>
              <h2 id={kindText ? 'age-heading' : 'kind-heading'} className="text-2xl">How old, in Earth’s story</h2>
              <p className="mt-2">{ageContext(top.ageBottomMa)}</p>
              <div className="mt-4">
                <div className="relative h-3 rounded bg-border" role="img" aria-label={`Timeline of Earth’s 4.5 billion years, from its formation on the left to today on the right, with this rock’s age, ${ageText(top.ageBottomMa)}, marked.`}>
                  <span
                    className="absolute top-[-4px] h-5 w-1.5 rounded bg-accent"
                    style={{ right: `${Math.min(100, (top.ageBottomMa / 4540) * 100)}%` }}
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-1 flex justify-between text-xs text-muted" aria-hidden="true">
                  <span>Earth forms</span>
                  <span>Today</span>
                </div>
                <ul className="mt-3 list-none p-0 text-sm text-muted" aria-label="Milestones for comparison">
                  {MILESTONES.map((m) => (
                    <li key={m.ma} className="flex justify-between border-t border-border py-0.5">
                      <span>{m.text.replace(/^./, (c) => c.toUpperCase())}</span>
                      <span className="tabular-nums">{m.ma >= 1000 ? `${(m.ma / 1000).toFixed(2)} billion` : m.ma < 1 ? (m.ma * 1e6).toLocaleString('en-US') : `${m.ma.toLocaleString('en-US')} million`} years ago</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      )}

      {units.length > 1 && (
        <section aria-labelledby="more-heading" className="mt-10">
          <h2 id="more-heading" className="text-2xl">
            On other maps of this spot
          </h2>
          <p className="mt-1 text-sm text-muted">Broader-scale maps group rocks differently, so the same spot can carry several names.</p>
          <ul className="mt-3 max-w-3xl list-none p-0">
            {units.slice(1, 6).map((u) => (
              <li key={u.name} className="flex gap-3 border-t border-border py-3">
                <span className="mt-1 inline-block h-4 w-4 shrink-0 rounded" style={{ background: u.color ?? '#999' }} aria-hidden="true" />
                <span>
                  <span className="font-medium">{u.name}</span>
                  <span className="block text-sm text-muted">
                    {u.lith ? `${cap(u.lith)}; ` : ''}
                    {ageText(u.ageBottomMa)}
                    {u.period ? ` (${u.period})` : ''}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading rock names</h2>
        <p className="mt-3">
          Geologists name rock units after places where they were first described, like the Manhattan Formation. Igneous rocks such as granite and basalt cooled from
          molten rock; sedimentary rocks like sandstone, shale and limestone built up in layers from sand, mud and shells; metamorphic rocks such as schist, gneiss and
          marble were cooked and squeezed deep underground.
        </p>
        <p className="mt-3">
          In much of the northern US the bedrock is buried under loose sand and gravel left by ice-age glaciers, so it may be many feet down. What you dig up in your
          garden can differ from the map. For the big picture see <Link to="/tectonic-plates">tectonic plates</Link>, and for the life these rocks hold <Link to="/fossils-near-me">fossils near you</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Data: Macrostrat geologic map (CC BY 4.0), compiled from state, national and global geologic maps. Ages are the map unit’s range.</p>
      </section>
    </div>
  );
}
