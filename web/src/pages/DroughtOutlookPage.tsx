import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { inNwsCoverage, ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { loadStationClimate } from '../lib/acis';
import { OUTLOOK_WORDS, parseDroughtOutlook, pctOfNormal, tidyAcisName, windowTotal, type OutlookAt } from '../lib/batch3';
import { NOAA_MAPS_BASE } from '../lib/config';
import { nextMonthlyOutlook, nextSeasonalOutlook } from '../lib/droughtSchedule';

async function loadOutlook(lat: number, lon: number, signal: AbortSignal): Promise<OutlookAt[]> {
  const p = new URLSearchParams({
    geometry: `${lon},${lat}`,
    geometryType: 'esriGeometryPoint',
    sr: '4326',
    layers: 'all',
    tolerance: '0',
    mapExtent: `${lon - 1},${lat - 1},${lon + 1},${lat + 1}`,
    imageDisplay: '400,400,96',
    returnGeometry: 'false',
    f: 'json',
  });
  let r: Response;
  try {
    r = await fetch(`${NOAA_MAPS_BASE}/vector/rest/services/outlooks/cpc_drought_outlk/MapServer/identify?${p.toString()}`, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the NOAA drought outlook service.');
  }
  if (!r.ok) throw new ProviderError('http', `The drought outlook service responded with an error (HTTP ${r.status}).`, r.status);
  return parseDroughtOutlook(await r.json());
}

const longDate = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));

const TONE = { good: '#2e9d4f', neutral: '#b38600', bad: '#b8461b' } as const;

export default function DroughtOutlookPage() {
  usePageTitle('Drought outlook near me');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(useCallback((s: AbortSignal) => loadOutlook(place.lat, place.lon, s), [place.lat, place.lon]), 12 * 3_600_000, 'drought outlook', `${place.lat},${place.lon}`);
  const list = q.data ?? [];
  // Rain over the last one to three months at the nearest station: the dryness (or wetness) the outlook starts from.
  const rain = usePolled(
    useCallback(
      async (s: AbortSignal) => (inNwsCoverage(place.lat, place.lon) ? loadStationClimate(place.lat, place.lon, new Date(Date.now() - 95 * 86_400_000), s) : null),
      [place.lat, place.lon],
    ),
    6 * 3_600_000,
    'recent rain',
    `${place.lat},${place.lon}`,
  );
  const windows = rain.data
    ? ([30, 60, 90] as const).map((n) => {
        const t = windowTotal(rain.data!.rows, 'pcpn', n);
        return { n, t, p: pctOfNormal(t) };
      })
    : [];
  // CPC is in Maryland, so its calendar day is Eastern time.
  const todayEt = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(now);
  const nextMonthly = nextMonthlyOutlook(todayEt);
  const nextSeasonal = nextSeasonalOutlook(todayEt);
  const when = (d: string) => (d === todayEt ? `today, ${longDate(d)} (it may already be out)` : longDate(d));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Drought', to: '/drought' }, { label: 'Drought outlook' }]}
        title="Drought outlook near me"
        lede="Whether drought is expected to start, continue, ease or end where you are, over the next month and the next three months, from NOAA’s Climate Prediction Center, with how much rain has fallen lately against normal and when the next outlooks come out."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Checking the drought outlook…" />}
      {q.error && !q.data && <ErrorState title="The drought outlook is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {q.data && list.length === 0 && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">The outlook covers the United States, Puerto Rico and the US Virgin Islands. There is none for {place.name}.</p>
      )}

      {list.length > 0 && (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {list.map((o) => {
            const w = OUTLOOK_WORDS[o.outlook] ?? { label: o.outlook.replace(/_/g, ' '), meaning: '', tone: 'neutral' as const };
            return (
              <section key={o.kind} aria-labelledby={`${o.kind}-h`} className="border-t-4 bg-surface px-5 py-5" style={{ borderColor: TONE[w.tone] }}>
                <h2 id={`${o.kind}-h`} className="text-lg text-muted">
                  {o.kind === 'monthly' ? 'This month' : 'Next three months'}
                  {o.target ? ` (to ${o.target})` : ''}
                </h2>
                <p className="mt-2 font-display text-3xl">{w.label}</p>
                {w.meaning && <p className="mt-2">{w.meaning}</p>}
                {o.issued && <p className="mt-3 text-sm text-muted">Issued {o.issued}.</p>}
              </section>
            );
          })}
        </div>
      )}

      {rain.data && windows.some((w) => w.t) && (
        <section aria-labelledby="rain-heading" className="mt-10 max-w-2xl">
          <h2 id="rain-heading" className="text-2xl">
            Rain lately compared with normal
          </h2>
          <p className="mt-2 text-muted">
            At {tidyAcisName(rain.data.station.name)}, {Math.round(rain.data.station.km * 0.621371)} miles from {place.name}. A long run below normal is how drought
            builds; a wet spell is what eases it.
          </p>
          <table className="mt-3 w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border text-sm text-muted">
                <th scope="col" className="py-2 font-medium">
                  Period
                </th>
                <th scope="col" className="py-2 font-medium">
                  Rain (in)
                </th>
                <th scope="col" className="py-2 font-medium">
                  Normal (in)
                </th>
                <th scope="col" className="py-2 font-medium">
                  % of normal
                </th>
              </tr>
            </thead>
            <tbody>
              {windows.map(({ n, t, p }) => (
                <tr key={n} className="border-b border-border tabular-nums">
                  <th scope="row" className="py-2 pr-3 font-normal">
                    Last {n} days
                  </th>
                  <td className="py-2">
                    {t ? t.total.toFixed(2) : '—'}
                    {t && t.reported < t.days ? '*' : ''}
                  </td>
                  <td className="py-2">{t?.normal != null ? t.normal.toFixed(2) : '—'}</td>
                  <td className="py-2">{p === null ? '—' : `${p}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {windows.some(({ t }) => t && t.reported < t.days) && <p className="mt-2 text-sm text-muted">* The station missed some days, so the total may be low.</p>}
          <p className="mt-3 text-sm">
            More on <Link to="/rainfall-totals">rainfall totals</Link>, with other gauges nearby and month by month.
          </p>
        </section>
      )}

      <section aria-labelledby="next-heading" className="mt-10 max-w-prose">
        <h2 id="next-heading" className="text-2xl">
          Next updates
        </h2>
        <ul className="mt-3 list-disc pl-5">
          <li>Monthly outlook: {when(nextMonthly)}</li>
          <li>Seasonal outlook: {when(nextSeasonal)}</li>
        </ul>
        <p className="mt-2 text-sm text-muted">Usual release days; a holiday can move one by a day. The weekly Drought Monitor map comes out every Thursday.</p>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">How to read the outlook</h2>
        <p className="mt-3">
          The outlook starts from today’s US Drought Monitor map and says what forecasters expect to change. “Persist” means drought is likely to continue;
          “ease” means it stays but gets less severe; “end” means it is likely to be removed; “develop” means new drought is likely where there is none now.
        </p>
        <p className="mt-3">
          The monthly outlook is issued on the last day of each month and the seasonal one on the third Thursday. They are odds-based forecasts, not guarantees: one
          big storm or a dry spell can change the picture quickly.
        </p>
        <p className="mt-3">
          See how dry it is now on the <Link to="/drought">drought monitor</Link>, and how much rain has fallen on <Link to="/rainfall-totals">rainfall totals</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Data: NOAA Climate Prediction Center monthly and seasonal drought outlooks, via NOAA map services. Rain: NOAA Regional Climate Centers (ACIS), daily station
          observations and 1991–2020 normals, recent days preliminary.
        </p>
      </section>
    </div>
  );
}
