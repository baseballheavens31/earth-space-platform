import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { parseUsgsFeed, ProviderError, type EarthquakeEvent } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { intensity } from '../lib/batch2';
import { parseNehrp, pgaToMmi, SDC } from '../lib/batch7';
import { USGS_BASE } from '../lib/config';
import { formatMag, formatRelative } from '../lib/format';
import { chanceInYears, oddsWords, yearsBetween } from '../lib/quakeOdds';

async function getJson(url: string, signal: AbortSignal): Promise<unknown> {
  let r: Response;
  try {
    r = await fetch(url, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the USGS.');
  }
  if (!r.ok) throw new ProviderError('http', `The USGS responded with an error (HTTP ${r.status}).`, r.status);
  return r.json();
}

const YEARS_M5 = new Date().getUTCFullYear() - 1973 + new Date().getUTCMonth() / 12;
const YEARS_M6 = new Date().getUTCFullYear() - 1900 + new Date().getUTCMonth() / 12;

async function loadRisk(lat: number, lon: number, signal: AbortSignal) {
  const usLike = lat > 17 && lat < 72 && lon > -180 && lon < -64;
  const near = `latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&maxradiuskm=160`;
  const count = (q: string) =>
    getJson(`${USGS_BASE}/fdsnws/event/1/count?format=geojson&${near}&${q}`, signal)
      .then((j) => (typeof (j as { count?: unknown })?.count === 'number' ? (j as { count: number }).count : null))
      .catch(() => null);
  const since30 = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 19);
  const [design, past, m5, m6, recent] = await Promise.all([
    usLike
      ? getJson(
          `${USGS_BASE}/ws/designmaps/nehrp-2020.json?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&riskCategory=II&siteClass=Default&title=esi`,
          signal,
        ).catch(() => null)
      : null,
    getJson(
      `${USGS_BASE}/fdsnws/event/1/query?format=geojson&latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&maxradiuskm=160&minmagnitude=4.5&starttime=1900-01-01&orderby=magnitude&limit=200`,
      signal,
    ),
    count('minmagnitude=5&starttime=1973-01-01'),
    count('minmagnitude=6&starttime=1900-01-01'),
    getJson(
      `${USGS_BASE}/fdsnws/event/1/query?format=geojson&${near}&minmagnitude=2.5&starttime=${since30}&orderby=time&limit=50`,
      signal,
    ).catch(() => null),
  ]);
  const events: EarthquakeEvent[] = parseUsgsFeed(past, { fetchedAt: new Date().toISOString(), sourceUrl: 'usgs' }).events;
  const recentEvents: EarthquakeEvent[] = recent
    ? parseUsgsFeed(recent, { fetchedAt: new Date().toISOString(), sourceUrl: 'usgs' }).events
    : [];
  return { design: parseNehrp(design), events, m5, m6, recent: recentEvents };
}

export default function EarthquakeRiskPage() {
  usePageTitle('Earthquake risk where I live');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(
    useCallback((s: AbortSignal) => loadRisk(place.lat, place.lon, s), [place.lat, place.lon]),
    24 * 3_600_000,
    'earthquake hazard',
    `${place.lat},${place.lon}`,
  );
  const d = q.data;
  const mmi = d?.design ? intensity(pgaToMmi(d.design.pgaG)) : null;
  const biggest = d?.events[0];
  const m6 = d?.events.filter((e) => (e.ext.magnitude ?? 0) >= 6).length ?? 0;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Earthquakes', to: '/earthquakes' }, { label: 'Earthquake risk' }]}
        title="Earthquake risk where I live"
        lede="How strong the ground could shake where you are, from the USGS seismic hazard model that US building codes use, how often big earthquakes have struck nearby and the chance of one in the next 30 years, the last month of activity, and the biggest since 1900."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Checking the hazard model…" />}
      {q.error && !q.data && <ErrorState title="Earthquake hazard is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {d && (
        <>
          {d.design && mmi ? (
            <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
              <h2 id="sum-heading" className="text-2xl">
                {d.design.sdc
                  ? `Seismic design category ${d.design.sdc}: ${SDC[d.design.sdc]?.split(':')[0]?.toLowerCase() ?? ''} hazard`
                  : 'Earthquake hazard'}
              </h2>
              <p className="mt-2">{d.design.sdc ? SDC[d.design.sdc] : ''}</p>
              <p className="mt-3">
                Buildings here are designed for ground shaking of about <strong>{Math.round(d.design.pgaG * 100)}% of gravity</strong>,
                roughly the strongest expected once in 2,500 years. That would feel like intensity <strong>{mmi.roman}</strong>:{' '}
                {mmi.words.toLowerCase()}.
              </p>
            </section>
          ) : (
            <p className="mt-8 max-w-prose border-l-4 border-border bg-surface px-5 py-4">
              The building-code hazard values cover the United States and its territories; below is the earthquake history near {place.name}
              .
            </p>
          )}

          {(d.m5 !== null || d.m6 !== null) && (
            <section aria-labelledby="odds-heading" className="mt-10 max-w-3xl">
              <h2 id="odds-heading" className="text-2xl">
                How often big earthquakes happen within 100 miles
              </h2>
              <ul className="mt-3 list-none space-y-3 p-0" id="quake-odds">
                {d.m5 !== null && (
                  <li>
                    <span className="font-medium">Magnitude 5 or more</span> (damage near the epicentre is possible):{' '}
                    {d.m5 === 0
                      ? `none recorded since 1973.`
                      : `${d.m5} since 1973, about one every ${Math.round(yearsBetween(d.m5, YEARS_M5)! * 10) / 10} years. The chance of at least one in the next 30 years: ${oddsWords(chanceInYears(d.m5, YEARS_M5, 30))}.`}
                  </li>
                )}
                {d.m6 !== null && (
                  <li>
                    <span className="font-medium">Magnitude 6 or more</span> (serious damage over a wide area is possible):{' '}
                    {d.m6 === 0
                      ? `none recorded since 1900.`
                      : `${d.m6} since 1900, about one every ${Math.round(yearsBetween(d.m6, YEARS_M6)!)} years. The chance of at least one in the next 30 years: ${oddsWords(chanceInYears(d.m6, YEARS_M6, 30))}.`}
                  </li>
                )}
              </ul>
              <p className="mt-2 text-sm text-muted">
                Worked out from the USGS catalogue as if earthquakes came at random times at the past rate. Aftershock sequences inflate
                counts, older records miss some quakes, and a region can be overdue without any recent history, so treat this as a rough
                guide beside the hazard model above, not a forecast.
              </p>
            </section>
          )}

          <section aria-labelledby="recent-heading" className="mt-10 max-w-3xl">
            <h2 id="recent-heading" className="text-2xl">
              The last 30 days within 100 miles
            </h2>
            {d.recent.length === 0 ? (
              <p className="mt-2">No earthquakes of magnitude 2.5 or more recorded.</p>
            ) : (
              <>
                <p className="mt-2">
                  {d.recent.length >= 50 ? 'At least 50' : d.recent.length} of magnitude 2.5 or more, the largest M{' '}
                  {formatMag(Math.max(...d.recent.map((e) => e.ext.magnitude ?? 0)))}.
                </p>
                <ul className="mt-2 list-none p-0" id="recent-quakes">
                  {d.recent.slice(0, 5).map((e) => (
                    <li key={e.id} className="border-t border-border py-2">
                      <Link to={`/earthquakes/${e.providerEventId}`}>
                        M {formatMag(e.ext.magnitude)} {e.place ?? 'earthquake'}
                      </Link>
                      <span className="text-sm text-muted">, {formatRelative(e.occurredAt, nowMs)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section aria-labelledby="hist-heading" className="mt-10">
            <h2 id="hist-heading" className="text-2xl">
              Earthquakes within 100 miles since 1900
            </h2>
            {d.events.length === 0 ? (
              <p className="mt-2">None of magnitude 4.5 or larger recorded. Smaller quakes may still be felt.</p>
            ) : (
              <>
                <p className="mt-2">
                  {d.events.length >= 200 ? 'At least 200' : d.events.length} of magnitude 4.5 or larger
                  {m6 ? `, ${m6} of them magnitude 6 or more` : ''}. The biggest: M {formatMag(biggest!.ext.magnitude)}{' '}
                  {biggest!.place ?? ''} in {new Date(biggest!.occurredAt).getUTCFullYear()}.
                </p>
                <ul className="mt-3 max-w-3xl list-none p-0">
                  {d.events.slice(0, 8).map((e) => (
                    <li key={e.id} className="border-t border-border py-2">
                      <Link to={`/earthquakes/${e.providerEventId}`}>
                        M {formatMag(e.ext.magnitude)} {e.place ?? 'earthquake'}
                      </Link>
                      <span className="text-sm text-muted">, {new Date(e.occurredAt).getUTCFullYear()}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What to do with this</h2>
        <p className="mt-3">
          Earthquakes cannot be predicted, but risk can be reduced. In categories D to F, strap water heaters and tall furniture, know how
          to shut off gas, and consider whether your home has been retrofitted. Everywhere, the advice when shaking starts is the same:
          drop, cover and hold on.
        </p>
        <p className="mt-3">
          The design shaking assumes typical firm soil; soft ground and landfill can shake more. See what people felt in recent quakes on{' '}
          <Link to="/did-you-feel-it">did you feel it?</Link>, and compare sizes with the{' '}
          <Link to="/earthquake-size-comparer">size comparer</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Data: USGS seismic design web service (NEHRP 2020 provisions, risk category II, default site class) and the USGS earthquake
          catalogue. Intensity from Worden et al. (2012). Not an engineering assessment.
        </p>
      </section>
    </div>
  );
}
