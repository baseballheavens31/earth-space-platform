import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { tally } from '../lib/batch6';
import { DECL_TYPE, parseDeclarations, sentence } from '../lib/batch7';
import { FEMA_BASE, TIGERWEB_BASE } from '../lib/config';

async function getJson(url: string, signal: AbortSignal, who: string): Promise<unknown> {
  let r: Response;
  try {
    r = await fetch(url, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', `Could not reach ${who}.`);
  }
  if (!r.ok) throw new ProviderError('http', `${who} responded with an error (HTTP ${r.status}).`, r.status);
  return r.json();
}

async function loadCounty(lat: number, lon: number, signal: AbortSignal) {
  const c = (await getJson(
    `${TIGERWEB_BASE}/TIGERweb/State_County/MapServer/1/query?geometry=${lon.toFixed(4)},${lat.toFixed(4)}&geometryType=esriGeometryPoint&inSR=4326&outFields=GEOID,NAME&returnGeometry=false&f=json`,
    signal,
    'the Census county lookup',
  )) as { features?: { attributes?: { GEOID?: string; NAME?: string } }[] };
  const a = c.features?.[0]?.attributes;
  if (!a?.GEOID || !/^\d{5}$/.test(a.GEOID)) return null;
  const st = a.GEOID.slice(0, 2), co = a.GEOID.slice(2);
  // Statewide declarations are listed with county code 000, so include those too.
  const filter = `fipsStateCode eq '${st}' and (fipsCountyCode eq '${co}' or fipsCountyCode eq '000')`;
  const body = await getJson(`${FEMA_BASE}/api/open/v2/DisasterDeclarationsSummaries?$filter=${encodeURIComponent(filter)}&$top=1000&$orderby=declarationDate%20desc`, signal, 'OpenFEMA');
  return { county: a.NAME ?? 'your county', list: parseDeclarations(body) };
}

export default function DisasterDeclarationsPage() {
  usePageTitle('Disasters declared in my county');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [all, setAll] = useState(false);
  const q = usePolled(useCallback((s: AbortSignal) => loadCounty(place.lat, place.lon, s), [place.lat, place.lon]), 24 * 3_600_000, 'disaster declarations', `${place.lat},${place.lon}`);
  const d = q.data;
  const kinds = d ? tally(d.list, (x) => x.incident).slice(0, 8) : [];
  const since = d?.list.length ? d.list[d.list.length - 1]!.date.slice(0, 4) : null;
  const fmt = (iso: string) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Alerts', to: '/alerts' }, { label: 'Disasters declared' }]}
        title="Disasters declared in my county"
        lede="Every federal disaster and emergency declaration that has covered your county since 1953, from FEMA’s records: what happened, when, and what kind of help was approved."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Looking up your county’s declarations…" />}
      {q.error && !q.data && <ErrorState title="Declarations are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && d === null && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">This covers US counties. {place.name} is not in one.</p>
      )}

      {d && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {d.list.length} federal declarations for {d.county}
            </h2>
            {d.list[0] && (
              <p className="mt-2">
                Most recent: {sentence(d.list[0].title)} ({fmt(d.list[0].date)}).{since ? ` Records start in ${since}.` : ''}
              </p>
            )}
          </section>

          {kinds.length > 0 && (
            <section aria-labelledby="kind-heading" className="mt-10 max-w-xl">
              <h2 id="kind-heading" className="text-2xl">By type of event</h2>
              <ul className="mt-3 list-none p-0">
                {kinds.map(([k, n]) => (
                  <li key={k} className="flex justify-between gap-3 border-t border-border py-2">
                    <span>{k}</span>
                    <span className="tabular-nums text-muted">{n}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {d.list.length > 0 && (
            <section aria-labelledby="list-heading" className="mt-10">
              <h2 id="list-heading" className="text-2xl">Every declaration, newest first</h2>
              <ul className="mt-3 max-w-3xl list-none p-0">
                {(all ? d.list : d.list.slice(0, 15)).map((x) => (
                  <li key={x.number} className="border-t border-border py-3">
                    <span className="font-medium">{sentence(x.title)}</span>
                    <span className="block text-sm text-muted">
                      {fmt(x.date)}; {DECL_TYPE[x.type] ?? x.type}, {x.incident.toLowerCase()}
                      {x.programs.length ? `; ${x.programs.join(', ').toLowerCase()}` : ''}.{' '}
                      <a href={`https://www.fema.gov/disaster/${x.number}`} rel="noopener">FEMA page</a>
                    </span>
                  </li>
                ))}
              </ul>
              {!all && d.list.length > 15 && (
                <button type="button" onClick={() => setAll(true)} className="mt-3 rounded-lg border border-border px-4 py-2 hover:border-accent">
                  Show all {d.list.length}
                </button>
              )}
            </section>
          )}
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What a declaration means</h2>
        <p className="mt-3">
          When a disaster is beyond what a state can handle, the governor asks the President for a declaration. A major disaster declaration can unlock help for
          households (grants for repairs and temporary housing), money to repair public roads and buildings, and funds to reduce future risk. Emergency declarations
          are narrower, often for evacuations or protective measures. Statewide declarations, such as those for COVID-19 in 2020, are included here.
        </p>
        <p className="mt-3">
          If you were affected by a current disaster, apply at DisasterAssistance.gov or call FEMA at 1-800-621-3362. See live <Link to="/alerts">weather alerts</Link> and your <Link to="/earthquake-risk">earthquake risk</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Data: OpenFEMA Disaster Declarations Summaries; county from the US Census Bureau’s TIGERweb. This product uses the FEMA OpenFEMA API but is not endorsed by FEMA.</p>
      </section>
    </div>
  );
}
