import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { inNwsCoverage, ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { EmptyState, ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { monthDay, parseNormals, type NormalsRow } from '../lib/batch1';
import { callRpc } from '../lib/cache';
import { NCEI_BASE } from '../lib/config';
import { FrostDatesGlobal } from './FrostDatesGlobalPage';

type Station = { id: string; name: string; state: string | null; km: number };
const TYPES = ['10', '50', '90']
  .flatMap((p) => [`ANN-TMIN-PRBLST-T32FP${p}`, `ANN-TMIN-PRBFST-T32FP${p}`])
  .concat(['ANN-TMIN-PRBGSL-T32FP50', 'ANN-TMIN-PRBLST-T28FP50', 'ANN-TMIN-PRBFST-T28FP50']);

export default function FrostDatesPage() {
  usePageTitle('Frost dates near me');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const covered = inNwsCoverage(place.lat, place.lon);
  const q = usePolled(
    useCallback(
      async (signal: AbortSignal) => {
        if (!covered) return null;
        const near = await callRpc<Station[]>('normals_stations_near', { p_lat: place.lat, p_lon: place.lon, p_n: 12 }, signal);
        if (!near.length) return { rows: [] as (NormalsRow & { km: number })[] };
        let res: Response;
        try {
          res = await fetch(
            `${NCEI_BASE}?dataset=normals-annualseasonal-1991-2020&stations=${near.map((s) => s.id).join(',')}&dataTypes=${TYPES.join(',')}&format=json&includeStationName=true`,
            { signal },
          );
        } catch {
          throw new ProviderError('network', 'Could not reach NOAA climate normals.');
        }
        if (!res.ok) throw new ProviderError('http', `NOAA climate normals responded with an error (HTTP ${res.status}).`, res.status);
        const km = new Map(near.map((s) => [s.id, s.km]));
        const rows = parseNormals(await res.json())
          .filter((r) => r.lastSpring.p50 || r.firstFall.p50)
          .map((r) => ({ ...r, km: km.get(r.station) ?? 0 }))
          .sort((a, b) => a.km - b.km);
        return { rows };
      },
      [place.lat, place.lon, covered],
    ),
    7 * 86_400_000,
    'frost dates',
    `${place.lat},${place.lon}`,
  );
  const rows = q.data?.rows ?? [];
  const best = rows[0];
  const mi = (k: number) => Math.round(k * 0.621);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Climate', to: '/climate' }, { label: 'Frost dates' }]}
        title="Frost dates near me"
        lede="When to expect the last spring frost and the first fall frost where you live, and how long your growing season is, from NOAA’s 1991–2020 climate normals."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!covered && (
        <>
          <p className="mt-8 text-muted">
            NOAA’s station normals cover the US. For this place, the dates below come from 30 years of reanalysis data instead.
          </p>
          <FrostDatesGlobal embedded />
        </>
      )}
      {covered && q.loading && !q.data && <LoadingBlock label="Finding the nearest weather stations…" />}
      {covered && q.error && !q.data && <ErrorState title="Frost dates are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {covered && q.data && rows.length === 0 && (
        <div className="mt-8">
          <EmptyState title={`No frost records near ${place.name}`}>
            Some places, like southern Florida and Hawaii, almost never see frost, or have no long-term station nearby.
          </EmptyState>
        </div>
      )}

      {best && (
        <>
          <section aria-labelledby="frost-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="frost-heading" className="text-sm font-medium text-muted">
              Nearest station with frost records: {best.name}, {mi(best.km)} miles away
            </h2>
            <div className="mt-2 grid gap-6 sm:grid-cols-3">
              <div>
                <p className="text-sm text-muted">Average last spring frost</p>
                <p className="font-display text-3xl">{monthDay(best.lastSpring.p50) ?? 'None'}</p>
                {best.lastSpring.p10 && (
                  <p className="text-sm">
                    Safe to plant after about {monthDay(best.lastSpring.p10)} (only a 1 in 10 chance of a later frost)
                  </p>
                )}
              </div>
              <div>
                <p className="text-sm text-muted">Average first fall frost</p>
                <p className="font-display text-3xl">{monthDay(best.firstFall.p50) ?? 'None'}</p>
                {best.firstFall.p90 && (
                  <p className="text-sm">Plan for frost by {monthDay(best.firstFall.p90)} (a 1 in 10 chance of one earlier)</p>
                )}
              </div>
              <div>
                <p className="text-sm text-muted">Typical growing season</p>
                <p className="font-display text-3xl">{best.seasonDays ? `${Math.round(best.seasonDays)} days` : '—'}</p>
                <p className="text-sm">between frosts in a typical year</p>
              </div>
            </div>
            {(best.lastHard || best.firstHard) && (
              <p className="mt-4 text-sm">
                Hard freezes (28°F, which kills most tender plants): last around {monthDay(best.lastHard) ?? '—'}, first around{' '}
                {monthDay(best.firstHard) ?? '—'}.
              </p>
            )}
          </section>

          {rows.length > 1 && (
            <section aria-labelledby="others-heading" className="mt-10">
              <h2 id="others-heading" className="text-2xl">
                Other stations nearby
              </h2>
              <p className="mt-1 text-sm text-muted">
                Frost dates can differ by weeks over short distances: valleys and open country frost earlier than cities and coasts.
              </p>
              <div
                className="mt-3 overflow-x-auto"
                tabIndex={0}
                role="region"
                aria-label="Frost dates at nearby stations, scrolls sideways"
              >
                <table className="w-full min-w-[30rem] text-left text-sm">
                  <thead className="text-muted">
                    <tr className="border-b border-border">
                      <th scope="col" className="py-2 pr-3 font-normal">
                        Station
                      </th>
                      <th scope="col" className="py-2 pr-3 font-normal">
                        Last spring frost
                      </th>
                      <th scope="col" className="py-2 pr-3 font-normal">
                        First fall frost
                      </th>
                      <th scope="col" className="py-2 font-normal">
                        Season
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(1, 8).map((r) => (
                      <tr key={r.station} className="border-b border-border/60">
                        <th scope="row" className="py-2 pr-3 text-left font-normal">
                          {r.name} <span className="text-muted">· {mi(r.km)} mi</span>
                        </th>
                        <td className="py-2 pr-3">{monthDay(r.lastSpring.p50) ?? '—'}</td>
                        <td className="py-2 pr-3">{monthDay(r.firstFall.p50) ?? '—'}</td>
                        <td className="py-2 tabular-nums">{r.seasonDays ? `${Math.round(r.seasonDays)} days` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Using frost dates</h2>
        <p className="mt-3">
          The average last frost is the date with a 50% chance of a later one, so planting on it is a coin flip. Most gardeners wait for the
          date with a 10% chance, shown as the safe date. A frost here means a night at or below 32°F at the station; on clear, still
          nights, low spots in a garden can frost when the station doesn’t.
        </p>
        <p className="mt-3">
          Pair this with your <Link to="/hardiness-zone">plant hardiness zone</Link> and the 7-day <Link to="/weather">forecast</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Source: NOAA National Centers for Environmental Information, US Climate Normals 1991–2020 (freeze probabilities).
        </p>
      </section>
    </div>
  );
}
