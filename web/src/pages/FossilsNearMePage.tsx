import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { ageText, parseFossils, tally } from '../lib/batch6';
import { PBDB_BASE } from '../lib/config';
import { countByPeriod } from '../lib/deepTime';

const PAD = 0.5; // degrees: about 35 miles north–south

async function loadFossils(lat: number, lon: number, signal: AbortSignal) {
  const p = new URLSearchParams({
    lngmin: (lon - PAD).toFixed(3),
    lngmax: (lon + PAD).toFixed(3),
    latmin: (lat - PAD).toFixed(3),
    latmax: (lat + PAD).toFixed(3),
    show: 'class,coords',
    limit: '2000',
  });
  let r: Response;
  try {
    r = await fetch(`${PBDB_BASE}/occs/list.json?${p.toString()}`, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the Paleobiology Database.');
  }
  if (!r.ok) throw new ProviderError('http', `The Paleobiology Database responded with an error (HTTP ${r.status}).`, r.status);
  return parseFossils(await r.json(), lat, lon);
}

const PLAIN: Record<string, string> = {
  Mollusca: 'molluscs (clams, snails, ammonites)',
  Brachiopoda: 'brachiopods (lamp shells)',
  Arthropoda: 'arthropods (trilobites, crabs, insects)',
  Chordata: 'vertebrates (fish, reptiles, mammals)',
  Echinodermata: 'echinoderms (crinoids, sea urchins)',
  Cnidaria: 'corals and relatives',
  Bryozoa: 'bryozoans (moss animals)',
  Foraminifera: 'forams (tiny shelled plankton)',
  Tracheophyta: 'land plants',
  Porifera: 'sponges',
};

export default function FossilsNearMePage() {
  usePageTitle('Fossils found near me');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(useCallback((s: AbortSignal) => loadFossils(place.lat, place.lon, s), [place.lat, place.lon]), 24 * 3_600_000, 'fossil records', `${place.lat},${place.lon}`);
  const fossils = q.data ?? [];
  const groups = tally(fossils, (f) => f.phylum).slice(0, 8);
  const ages = tally(fossils, (f) => f.interval).slice(0, 6);
  const nearest = [...fossils].sort((a, b) => a.km - b.km).filter((f, i, arr) => arr.findIndex((x) => x.taxon === f.taxon) === i).slice(0, 12);
  const periods = countByPeriod(fossils);
  const maxPeriod = Math.max(1, ...periods.map((p) => p.n));
  const oldest = fossils.reduce<(typeof fossils)[number] | null>((a, f) => (f.earlyMa !== null && (!a || f.earlyMa > (a.earlyMa ?? 0)) ? f : a), null);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Rocks under me', to: '/rocks-under-me' }, { label: 'Fossils near me' }]}
        title="Fossils found near me"
        lede="Fossils scientists have found and recorded within about 35 miles of you, from the Paleobiology Database: what kinds of life, how old, and the nearest finds."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Searching fossil records…" />}
      {q.error && !q.data && <ErrorState title="Fossil records are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {q.data && fossils.length === 0 && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">No fossils are recorded within about 35 miles of {place.name}. That usually means no one has published finds here, not that there are none.</p>
      )}

      {fossils.length > 0 && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {fossils.length >= 2000 ? 'Over 2,000' : fossils.length.toLocaleString('en-US')} fossil records within about 35 miles
            </h2>
            {oldest && <p className="mt-2">The oldest: {oldest.taxon}, {ageText(oldest.earlyMa)}{oldest.interval ? ` (${oldest.interval})` : ''}.</p>}
          </section>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <section aria-labelledby="groups-heading">
              <h2 id="groups-heading" className="text-2xl">What lived here</h2>
              <ul className="mt-3 list-none p-0">
                {groups.map(([g, n]) => (
                  <li key={g} className="flex justify-between gap-3 border-t border-border py-2">
                    <span>{PLAIN[g] ?? g}</span>
                    <span className="tabular-nums text-muted">{n}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="ages-heading">
              <h2 id="ages-heading" className="text-2xl">From which ages</h2>
              <ul className="mt-3 list-none p-0">
                {ages.map(([g, n]) => (
                  <li key={g} className="flex justify-between gap-3 border-t border-border py-2">
                    <span>{g}</span>
                    <span className="tabular-nums text-muted">{n}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {periods.length > 0 && (
            <section aria-labelledby="time-heading" className="mt-10">
              <h2 id="time-heading" className="text-2xl">Through time: what the world was like</h2>
              <p className="mt-1 text-sm text-muted">Records by geologic period, youngest at the top.</p>
              <ul id="periods" className="mt-3 max-w-3xl list-none p-0">
                {periods.map((p) => (
                  <li key={p.name} className="border-t border-border py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-medium">{p.name}</span>
                      <span className="tabular-nums text-muted">{p.n.toLocaleString('en-US')} {p.n === 1 ? 'record' : 'records'}</span>
                    </div>
                    <div className="mt-1 h-2 rounded bg-trace" style={{ width: `${Math.max(2, (p.n / maxPeriod) * 100)}%` }} aria-hidden="true" />
                    <p className="mt-1 text-sm text-muted">{p.life}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="near-heading" className="mt-10">
            <h2 id="near-heading" className="text-2xl">Nearest finds</h2>
            <ul className="mt-3 max-w-3xl list-none p-0">
              {nearest.map((f) => (
                <li key={`${f.taxon}-${f.lat}`} className="border-t border-border py-2">
                  <span className="font-medium italic">{f.taxon}</span>
                  <span className="block text-sm text-muted">
                    {[f.cls, f.interval, `${Math.round(f.km * 0.621371)} miles away`].filter(Boolean).join('; ')}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      <section aria-labelledby="rules-heading" className="mt-12 max-w-prose">
        <h2 id="rules-heading" className="text-2xl">Can I collect fossils? The rules in the US</h2>
        <ul className="mt-3 list-none p-0">
          <li className="border-t border-border py-2">
            <span className="font-medium">National parks and monuments:</span> no collecting at all; look, photograph and leave them.
          </li>
          <li className="border-t border-border py-2">
            <span className="font-medium">Bureau of Land Management land and national forests:</span> you may usually pick up a reasonable amount of common invertebrate
            fossils (shells, trilobites) and plant fossils for your own collection without a permit. Bones, teeth and other vertebrate fossils need a research permit.
          </li>
          <li className="border-t border-border py-2">
            <span className="font-medium">State parks and state land:</span> rules differ by state, and many ban collecting.
          </li>
          <li className="border-t border-border py-2">
            <span className="font-medium">Private land:</span> only with the owner’s permission; fossils belong to the landowner.
          </li>
        </ul>
        <p className="mt-2 text-sm text-muted">Federal rules come from the Paleontological Resources Preservation Act of 2009. Outside the US, ask the local geological survey or landowner.</p>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About these records</h2>
        <p className="mt-3">
          Each record is a fossil reported in a scientific paper and entered by researchers. Many come from road cuts, quarries and stream banks rather than places you
          can visit, and collecting is restricted on most public land, so check the rules before you dig. Exact sites are often rounded to protect them.
        </p>
        <p className="mt-3">
          See the rock layers they come from on <Link to="/rocks-under-me">rocks under me</Link>, and where they sit in Earth’s history on the <Link to="/cosmic-timeline">cosmic timeline</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Data: the Paleobiology Database (CC BY 4.0), occurrences within ±0.5° of latitude and longitude.</p>
      </section>
    </div>
  );
}
