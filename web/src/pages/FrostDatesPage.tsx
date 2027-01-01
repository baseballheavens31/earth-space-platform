import { useCallback, useMemo, useState } from 'react';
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
import { useNwsWeather } from '../hooks/useNwsWeather';
import { chanceOfLaterFrost, doy, plantingDates } from '../lib/plantingCalendar';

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
  const wx = useNwsWeather(place.lat, place.lon);
  const frostNights = (wx.data?.periods ?? []).filter(
    (p) => !p.isDaytime && (p.temperatureUnit === 'F' ? p.temperature <= 34 : p.temperature <= 1),
  );
  const todayMd = new Intl.DateTimeFormat('en-US', { month: '2-digit', day: '2-digit', timeZone: place.tz ?? undefined })
    .format(now)
    .replace('-', '/');
  const [pick, setPick] = useState<string | null>(null);
  const pickMd =
    pick ??
    (best?.lastSpring.p50 && best.lastSpring.p90 && doy(todayMd) >= doy(best.lastSpring.p90) - 30 && doy(todayMd) <= 200
      ? todayMd
      : (best?.lastSpring.p50 ?? null));
  const chance = best && pickMd ? chanceOfLaterFrost(pickMd, best.lastSpring) : null;
  const calendar = best?.lastSpring.p50 ? plantingDates(best.lastSpring.p50, best.firstFall.p50) : [];
  const short = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(d);
  const daysToLast = best?.lastSpring.p50 ? doy(best.lastSpring.p50) - doy(todayMd) : null;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Climate', to: '/climate' }, { label: 'Frost dates' }]}
        title="Frost dates near me"
        lede="When to expect the last spring frost and the first fall frost where you live, the chance of frost after any date, when to plant common vegetables, and frost in this week’s forecast, from NOAA’s 1991–2020 climate normals."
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

          {daysToLast !== null && daysToLast > 0 && daysToLast < 150 && (
            <p className="mt-4 text-lg" id="frost-countdown">
              {daysToLast} days until the average last frost here.
            </p>
          )}
          {frostNights.length > 0 && (
            <p className="mt-4 border-l-4 border-[#2f6db3] bg-surface px-4 py-3" id="frost-forecast">
              Frost possible in the forecast:{' '}
              {frostNights
                .slice(0, 4)
                .map((p) => `${p.name} (low ${p.temperature}°)`)
                .join(', ')}
              . Cover or bring in tender plants. <Link to="/weather">Full forecast</Link>.
            </p>
          )}

          {best.lastSpring.p10 && best.lastSpring.p90 && (
            <section aria-labelledby="odds-heading" className="mt-10 max-w-3xl">
              <h2 id="odds-heading" className="text-2xl">
                Chance of frost after a date
              </h2>
              <label className="mt-3 flex flex-wrap items-center gap-3">
                <span>Planting on</span>
                <input
                  type="date"
                  className="rounded border border-border bg-surface px-2 py-1"
                  value={pickMd ? `2027-${pickMd.replace('/', '-')}` : ''}
                  onChange={(e) => setPick(e.target.value ? e.target.value.slice(5).replace('-', '/') : null)}
                  id="frost-date-pick"
                />
              </label>
              <p className="mt-3 font-display text-2xl" id="frost-chance">
                {chance === '>90'
                  ? 'More than a 9 in 10 chance of another frost after this date.'
                  : chance === '<10'
                    ? 'Less than a 1 in 10 chance of another frost after this date.'
                    : chance !== null
                      ? `About a ${chance}% chance of another frost after this date.`
                      : ''}
              </p>
              <p className="mt-1 text-sm text-muted">
                From the station’s 90%, 50% and 10% dates ({monthDay(best.lastSpring.p90)}, {monthDay(best.lastSpring.p50)} and{' '}
                {monthDay(best.lastSpring.p10)}), with straight lines between them.
              </p>
            </section>
          )}

          {calendar.length > 0 && (
            <section aria-labelledby="calendar-heading" className="mt-10">
              <h2 id="calendar-heading" className="text-2xl">
                When to plant
              </h2>
              <p className="mt-1 max-w-3xl text-sm text-muted">
                Worked out from the average last frost ({monthDay(best.lastSpring.p50)})
                {best.firstFall.p50 ? ` and first frost (${monthDay(best.firstFall.p50)})` : ''} with the usual rules of thumb. Frost-tender
                crops are timed after the last frost; check the forecast before setting them out.
              </p>
              <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Planting calendar, scrolls sideways">
                <table className="w-full min-w-[34rem] text-left text-sm" id="planting-table">
                  <thead className="text-muted">
                    <tr className="border-b border-border">
                      <th scope="col" className="py-2 pr-3 font-normal">
                        Crop
                      </th>
                      <th scope="col" className="py-2 pr-3 font-normal">
                        Start seeds indoors
                      </th>
                      <th scope="col" className="py-2 pr-3 font-normal">
                        Plant outside
                      </th>
                      <th scope="col" className="py-2 font-normal">
                        Sow again for fall by
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {calendar.map((r) => (
                      <tr key={r.crop.name} className="border-b border-border/60">
                        <th scope="row" className="py-2 pr-3 text-left font-normal">
                          {r.crop.name}
                          {r.crop.frostTender && <span className="text-muted"> · frost-tender</span>}
                        </th>
                        <td className="py-2 pr-3">{r.indoors ? `${short(r.indoors[0])} – ${short(r.indoors[1])}` : '—'}</td>
                        <td className="py-2 pr-3">
                          {short(r.outside[0])} – {short(r.outside[1])}{' '}
                          <span className="text-muted">
                            ({r.crop.how === 'transplant' ? 'transplants' : r.crop.how === 'sow' ? 'seed' : 'seed potatoes'})
                          </span>
                        </td>
                        <td className="py-2">{r.fallBy ? short(r.fallBy) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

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
          Pair this with your <Link to="/hardiness-zone">plant hardiness zone</Link> and the 7-day <Link to="/weather">forecast</Link>. Once planted, track
          the warmth your crop has had with <Link to="/growing-degree-days">growing degree days</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Source: NOAA National Centers for Environmental Information, US Climate Normals 1991–2020 (freeze probabilities).
        </p>
      </section>
    </div>
  );
}
