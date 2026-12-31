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
import { openForHouseholds, perDecade } from '../lib/stormRecord';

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
  const [kind, setKind] = useState('');
  const q = usePolled(useCallback((s: AbortSignal) => loadCounty(place.lat, place.lon, s), [place.lat, place.lon]), 24 * 3_600_000, 'disaster declarations', `${place.lat},${place.lon}`);
  const d = q.data;
  const allKinds = d ? tally(d.list, (x) => x.incident) : [];
  const kinds = allKinds.slice(0, 8);
  // Today's date at the place (FEMA deadlines are calendar dates).
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: place.tz ?? undefined, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  const open = d ? openForHouseholds(d.list, today) : [];
  const majors = d ? d.list.filter((x) => x.type === 'DR').length : 0;
  const emergencies = d ? d.list.filter((x) => x.type === 'EM').length : 0;
  const decades = d ? perDecade(d.list.filter((x) => x.date).map((x) => Number(x.date.slice(0, 4))), Number(today.slice(0, 4))) : [];
  const maxDecade = Math.max(1, ...decades.map((x) => x.count));
  const filtered = d ? (kind ? d.list.filter((x) => x.incident === kind) : d.list) : [];
  const period = (b: string | null, e: string | null) => (!b ? '' : !e ? `incident from ${fmt(b)}, still open` : b === e ? `incident on ${fmt(b)}` : `incident ${fmt(b)} to ${fmt(e)}`);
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
                {` ${majors} ${majors === 1 ? 'was a major disaster' : 'were major disasters'} and ${emergencies} ${emergencies === 1 ? 'an emergency' : 'emergencies'}`}
                {d.list.length - majors - emergencies > 0 ? `; ${d.list.length - majors - emergencies} were fire management assistance grants.` : '.'}
              </p>
            )}
          </section>

          <section aria-labelledby="apply-heading" className="mt-8 max-w-3xl">
            <h2 id="apply-heading" className="text-2xl">Can people in {d.county} still apply for FEMA help?</h2>
            <div aria-live="polite">
              {open.length === 0 ? (
                <p className="mt-2">
                  Not under any declaration on record: none that covers {d.county} with help for households is still taking applications today.
                  If a disaster has just happened, a declaration may come days or weeks later; check DisasterAssistance.gov.
                </p>
              ) : (
                <ul className="mt-2 list-none p-0">
                  {open.map((o) => (
                    <li key={o.number} className="border-l-4 border-accent bg-surface px-4 py-3">
                      <span className="font-medium">{sentence(o.title)}</span>:{' '}
                      {o.deadline
                        ? `households can apply until ${fmt(o.deadline)} (${o.daysLeft === 1 ? 'today is the last day' : `${o.daysLeft} days including today`}).`
                        : 'help for households was approved recently and FEMA has not listed a last day yet; the first window is usually 60 days from the declaration.'}{' '}
                      <a href={`https://www.fema.gov/disaster/${o.number}`} rel="noopener">FEMA page</a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="mt-2 text-sm text-muted">From each declaration’s last filing date in FEMA’s records. FEMA sometimes extends deadlines; its own page for the disaster has the final word. Apply at DisasterAssistance.gov or call 1-800-621-3362.</p>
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

          {decades.length > 1 && (
            <section aria-labelledby="dec-heading" className="mt-10 max-w-xl">
              <h2 id="dec-heading" className="text-2xl">By decade</h2>
              <ol className="mt-3 list-none space-y-1.5 p-0">
                {decades.map((x) => (
                  <li key={x.decade} className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-2 text-sm">
                    <span>{x.decade}s</span>
                    <span className="h-3 rounded bg-trace" style={{ width: `${(x.count / maxDecade) * 100}%`, minWidth: x.count ? '2px' : 0 }} aria-hidden="true" />
                    <span className="text-right tabular-nums">{x.count}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-sm text-muted">Declarations have risen nationwide since the 1990s, with more requests and more people and property in harm’s way, so decades are not a like-for-like comparison.</p>
            </section>
          )}

          {d.list.length > 0 && (
            <section aria-labelledby="list-heading" className="mt-10">
              <h2 id="list-heading" className="text-2xl">Every declaration, newest first</h2>
              {allKinds.length > 1 && (
                <div className="mt-3">
                  <label htmlFor="decl-kind" className="block text-sm font-medium">Type of event</label>
                  <select id="decl-kind" value={kind} onChange={(e) => { setKind(e.target.value); setAll(false); }} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
                    <option value="">All types ({d.list.length})</option>
                    {allKinds.map(([k, n]) => <option key={k} value={k}>{k} ({n})</option>)}
                  </select>
                </div>
              )}
              <ul className="mt-3 max-w-3xl list-none p-0" aria-live="polite">
                {(all ? filtered : filtered.slice(0, 15)).map((x) => (
                  <li key={x.number} className="border-t border-border py-3">
                    <span className="font-medium">{sentence(x.title)}</span>
                    <span className="block text-sm text-muted">
                      {fmt(x.date)}; {DECL_TYPE[x.type] ?? x.type}, {x.incident.toLowerCase()}
                      {x.programs.length ? `; ${x.programs.join(', ').toLowerCase()}` : ''}
                      {period(x.begin, x.end) ? `; ${period(x.begin, x.end)}` : ''}.{' '}
                      <a href={`https://www.fema.gov/disaster/${x.number}`} rel="noopener">FEMA page</a>
                    </span>
                  </li>
                ))}
              </ul>
              {!all && filtered.length > 15 && (
                <button type="button" onClick={() => setAll(true)} className="mt-3 rounded-lg border border-border px-4 py-2 hover:border-accent">
                  Show all {filtered.length}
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
