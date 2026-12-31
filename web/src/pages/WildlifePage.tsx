import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { fetchWildlifeNear } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { SpeciesPhoto } from '../components/SpeciesPhoto';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { GBIF_BASE } from '../lib/config';
import { fetchWildlifeInMonth } from '../lib/wildlifeSeason';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const n = (x: number) => x.toLocaleString('en-US');

export default function WildlifePage() {
  usePageTitle('Wildlife near you: what people have recorded');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [sp, setSp] = useSearchParams();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // "This time of year": the current calendar month at the place, in each of the last five years.
  const seasonal = sp.get('when') === 'month';
  const month = Number(new Intl.DateTimeFormat('en-US', { timeZone: place.tz ?? undefined, month: 'numeric' }).format(now));
  const setSeasonal = (on: boolean) => {
    const next = new URLSearchParams(sp);
    if (on) next.set('when', 'month');
    else next.delete('when');
    setSp(next, { replace: true });
  };
  const q = usePolled(
    useCallback(
      (signal: AbortSignal) =>
        seasonal
          ? fetchWildlifeInMonth(place.lat, place.lon, new Date(), month, { signal, base: GBIF_BASE })
          : fetchWildlifeNear(place.lat, place.lon, new Date(), { signal, base: GBIF_BASE }),
      [place.lat, place.lon, seasonal, month],
    ),
    24 * 3_600_000,
    'wildlife records',
    `${place.lat},${place.lon},${seasonal ? month : 'all'}`,
  );
  const span = q.data ? (seasonal ? `in ${MONTHS[month - 1]} of the last five years (${q.data.years[0]} to ${q.data.years[1]})` : `in ${q.data.years[0]} and ${q.data.years[1]}`) : '';
  const top = q.data?.groups[0];
  const share = top && q.data!.totalRecords > 0 ? Math.round((top.records / q.data!.totalRecords) * 100) : 0;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Wildlife near you' }]}
        title="Wildlife near you"
        lede="The birds, plants, insects and other life people have recorded within about 20 km of your place in the last two years, or only at this time of year, from the Global Biodiversity Information Facility."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <fieldset className="mt-6">
        <legend className="text-sm text-muted">Which records</legend>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {[
            { on: false, label: 'All year, last two years' },
            { on: true, label: mounted ? `This time of year: ${MONTHS[month - 1]}, last five years` : 'This time of year, last five years' },
          ].map((o) => (
            <button
              key={String(o.on)}
              type="button"
              aria-pressed={seasonal === o.on}
              onClick={() => setSeasonal(o.on)}
              className={`rounded-md border px-2.5 py-1.5 text-sm ${seasonal === o.on ? 'border-trace bg-surface-2 font-medium' : 'border-border'}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </fieldset>

      {q.loading && <LoadingBlock className="mt-8" label="Collecting records from GBIF…" />}
      {!q.data && q.error && !q.loading && (
        <div className="mt-8">
          <ErrorState title="Wildlife records are unavailable" message={q.error.message} onRetry={q.refresh} />
        </div>
      )}
      {q.data && (
        <>
          <p
            aria-live="polite"
            className="mt-10 max-w-3xl border-l-4 border-trace-soft pl-5 font-display text-2xl leading-snug sm:text-3xl"
            style={{ fontWeight: 420 }}
          >
            {q.data.totalRecords === 0
              ? `No openly licensed records within about 20 km of ${place.name} ${span}.`
              : `${n(q.data.totalRecords)} records within about 20 km of ${place.name} ${span}${
                  top ? `, ${share}% of them ${top.name.toLowerCase()}` : ''
                }.`}
          </p>

          <section aria-labelledby="groups-heading" className="mt-12">
            <h2 id="groups-heading" className="text-3xl">
              Most recorded, by group
            </h2>
            <div className="mt-6 grid gap-10 md:grid-cols-2">
              {q.data.groups.map((g) => (
                <div key={g.classKey}>
                  <h3 className="font-display text-xl">
                    {g.name} <span className="text-base font-normal text-muted">({n(g.records)} records)</span>
                  </h3>
                  {g.species[0] && (
                    <SpeciesPhoto
                      speciesKey={g.species[0].key}
                      name={g.species[0].commonName ?? g.species[0].scientificName}
                      lat={place.lat}
                      lon={place.lon}
                    />
                  )}
                  <ol className="mt-3 list-none space-y-2 p-0">
                    {g.species.map((s) => (
                      <li key={s.key} className="flex items-baseline justify-between gap-4 border-t border-border pt-2">
                        <span>
                          <a href={`https://www.gbif.org/species/${s.key}`} target="_blank" rel="noreferrer">
                            {s.commonName ?? <i>{s.scientificName}</i>}
                          </a>
                          <span className="sr-only"> (opens in a new tab)</span>
                          {s.commonName && <i className="ml-2 text-sm text-muted">{s.scientificName}</i>}
                        </span>
                        <span className="text-sm tabular-nums text-muted">{n(s.records)}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="read-heading" className="mt-16">
            <h2 id="read-heading" className="text-3xl">
              How to read this
            </h2>
            <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
              <div className="border-t border-border pt-4">
                <dt className="font-display text-xl">Records, not populations</dt>
                <dd className="mt-1 text-muted">
                  The counts show where people looked and what they reported, not how many animals or plants live there. Birds lead because
                  millions of birdwatchers log checklists; insects and fungi are under-recorded.
                </dd>
              </div>
              <div className="border-t border-border pt-4">
                <dt className="font-display text-xl">This time of year</dt>
                <dd className="mt-1 text-muted">
                  Migrant birds, insects and flowers come and go with the seasons. The month view counts only records from this calendar
                  month, over five years so that quiet months still have enough, to show what people usually find now.
                </dd>
              </div>
              <div className="border-t border-border pt-4">
                <dt className="font-display text-xl">Where the records come from</dt>
                <dd className="mt-1 text-muted">
                  GBIF gathers records from projects such as eBird and iNaturalist, museums, herbaria and surveys. Each record keeps its
                  source; the link below lists them.
                </dd>
              </div>
              <div className="border-t border-border pt-4">
                <dt className="font-display text-xl">Only openly licensed records</dt>
                <dd className="mt-1 text-muted">
                  This page counts only records their owners released as CC0 or CC BY, which anyone may reuse with credit. Records under
                  non-commercial licences are left out, so GBIF itself shows more.
                </dd>
              </div>
              <div className="border-t border-border pt-4">
                <dt className="font-display text-xl">Add your own</dt>
                <dd className="mt-1 text-muted">
                  Photos and checklists you share through community science apps can reach GBIF and help researchers track how species are
                  doing.
                </dd>
              </div>
            </dl>
          </section>

          <p className="mt-12 max-w-3xl text-sm text-muted">
            Data: GBIF.org, occurrence records from many datasets.{' '}
            <a href={q.data.gbifUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
              See every record behind these counts and its source on GBIF.org <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            . Common names from the GBIF Backbone Taxonomy. Read directly from GBIF in your browser.
          </p>
        </>
      )}
    </div>
  );
}
