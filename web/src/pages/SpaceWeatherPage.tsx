import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { GLOSSARY, fetchKp, fetchKpForecast, fetchSolarWind, gScale } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { AuroraCard } from '../components/AuroraCard';
import { usePlace } from '../components/PlacePicker';
import { DataFreshness } from '../components/DataFreshness';
import { KpChart } from '../components/KpChart';
import { SolarWindChart } from '../components/SolarWindChart';
import { SolarFlares } from '../components/SolarFlares';
import { SunImage } from '../components/SunImage';
import { KpGauge } from '../components/KpGauge';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { SWPC_BASE, SWPC_REFRESH_MS } from '../lib/config';
import { activityWord, forecastPeak, kpThirds, latestKp, latestWind, meanSpeed, mergeKp } from '../lib/spaceWeather';
import { formatRelative, formatUtc } from '../lib/format';

const SOURCE = 'NOAA Space Weather Prediction Center';

export default function SpaceWeatherPage() {
  usePageTitle('Space weather now');
  const nowMs = useNow(60_000);
  const { place } = usePlace();
  const kp = usePolled(
    useCallback((signal: AbortSignal) => fetchKp({ baseUrl: SWPC_BASE, signal }), []),
    SWPC_REFRESH_MS,
    'the Kp index',
  );
  const fc = usePolled(
    useCallback((signal: AbortSignal) => fetchKpForecast({ baseUrl: SWPC_BASE, signal }), []),
    SWPC_REFRESH_MS,
    'the Kp forecast',
  );
  const wind = usePolled(
    useCallback((signal: AbortSignal) => fetchSolarWind({ baseUrl: SWPC_BASE, signal }), []),
    SWPC_REFRESH_MS,
    'solar wind data',
  );

  const series = useMemo(() => mergeKp(kp.data?.points ?? null, fc.data?.points ?? null).slice(-80), [kp.data, fc.data]);
  const now = latestKp(series, nowMs);
  const peak = forecastPeak(series, nowMs);
  const windNow = wind.data ? latestWind(wind.data.points) : null;
  const windHour = wind.data ? meanSpeed(wind.data.points, 60, Date.parse(wind.data.points.at(-1)?.time ?? '') || nowMs) : null;
  const terms = GLOSSARY.filter((g) => g.topic === 'space-weather');
  const kpLoading = kp.loading && fc.loading;
  const kpFailed = !kp.data && !fc.data && !kpLoading;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Space weather' }]}
        title="Space weather now"
        lede="How disturbed Earth's magnetic field is, what NOAA forecasts for the next three days, and what the solar wind is doing upstream of Earth."
      />

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)]">
        <section aria-labelledby="now-heading" className="border-l-4 border-trace-soft pl-6">
          <h2 id="now-heading" className="sr-only">
            Current conditions
          </h2>
          {kpLoading && <LoadingBlock label="Loading space weather from NOAA…" />}
          {kpFailed && (
            <ErrorState
              title="Geomagnetic data is unavailable"
              message={(kp.error ?? fc.error)?.message ?? 'Unknown error.'}
              onRetry={() => {
                kp.refresh();
                fc.refresh();
              }}
            />
          )}
          {now && (
            <p className="font-display text-2xl leading-snug sm:text-4xl" style={{ fontWeight: 420 }}>
              Earth's magnetic field is {activityWord(now.kp)}. The latest Kp is {kpThirds(now.kp)}
              {peak ? (
                <>
                  , and NOAA's forecast peaks at Kp {kpThirds(peak.kp)}
                  {gScale(peak.kp).level >= 1 ? ` (${gScale(peak.kp).label})` : ''} in the next three days.
                </>
              ) : (
                '.'
              )}
            </p>
          )}
          {now && (
            <p className="mt-3 text-muted">
              Latest value for the 3 hours starting {formatUtc(now.time)} ({now.kind === 'observed' ? 'observed' : 'NOAA estimate'}). Kp
              runs from 0 to 9; storms start at 5.
            </p>
          )}
          {now && (
            <div className="mt-4 text-text">
              <KpGauge kp={now.kp} size={180} />
            </div>
          )}
        </section>
        <SunImage nowMs={nowMs} className="mx-auto w-full max-w-xs" />
      </div>

      <section aria-labelledby="kp-heading" className="mt-14">
        <h2 id="kp-heading" className="text-3xl">
          Geomagnetic activity, past week and next three days
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          Each bar is one 3-hour period. Bars that reach the red line are geomagnetic storms on NOAA's G scale. Hatched bars are NOAA's
          official forecast, not measurements.
        </p>
        <div className="mt-3 space-y-2">
          {(kp.data ?? fc.data) && (
            <DataFreshness
              fetchedAt={(kp.data ?? fc.data)!.fetchedAt}
              generatedAt={null}
              sourceName={SOURCE}
              refreshing={kp.refreshing || fc.refreshing}
              onRefresh={() => {
                kp.refresh();
                fc.refresh();
              }}
            />
          )}
          {kp.error && fc.data && (
            <p role="alert" className="text-sm text-warn">
              Past values could not be loaded ({kp.error.message}) The chart shows only the forecast product.
            </p>
          )}
          {fc.error && kp.data && (
            <p role="alert" className="text-sm text-warn">
              The forecast could not be loaded ({fc.error.message}) The chart shows past values only.
            </p>
          )}
        </div>
        {series.length > 0 && (
          <div className="mt-6">
            <KpChart points={series} nowMs={nowMs} />
            <details className="mt-4">
              <summary className="cursor-pointer text-accent">Show the values as a table</summary>
              <div
                className="mt-3 max-h-80 overflow-auto rounded-md border border-border"
                role="region"
                aria-label="Kp values table, scrollable"
                tabIndex={0}
              >
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">Planetary K index by 3-hour period, UTC</caption>
                  <thead className="sticky top-0 bg-surface-2 text-muted">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-medium">
                        Period start (UTC)
                      </th>
                      <th scope="col" className="px-3 py-2 font-medium">
                        Kp
                      </th>
                      <th scope="col" className="px-3 py-2 font-medium">
                        Type
                      </th>
                      <th scope="col" className="px-3 py-2 font-medium">
                        NOAA scale
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...series].reverse().map((p) => (
                      <tr key={p.time} className="border-t border-border">
                        <td className="px-3 py-1.5 tabular-nums">{p.time.slice(0, 16).replace('T', ' ')}</td>
                        <td className="px-3 py-1.5 tabular-nums">
                          {kpThirds(p.kp)} <span className="text-muted">({p.kp.toFixed(2)})</span>
                        </td>
                        <td className="px-3 py-1.5">
                          {p.kind === 'predicted'
                            ? 'Forecast'
                            : p.kind === 'observed'
                              ? 'Observed'
                              : Date.parse(p.time) > nowMs
                                ? 'Estimate for a period not yet started'
                                : 'Estimate'}
                        </td>
                        <td className="px-3 py-1.5">{gScale(p.kp).level >= 1 ? `G${gScale(p.kp).level}` : 'Below storm level'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>
        )}
      </section>

      <section aria-labelledby="aurora-heading" className="mt-16">
        <h2 id="aurora-heading" className="text-3xl">
          Aurora where you are
        </h2>
        <p className="mb-5 mt-2 max-w-3xl text-muted">
          NOAA's OVATION model turns the solar wind measured upstream of Earth into the chance of seeing aurora in the next hour or so.
        </p>
        <AuroraCard place={place} showChangeLink />
      </section>

      <section aria-labelledby="flares-heading" className="mt-16">
        <h2 id="flares-heading" className="text-3xl">
          Solar flares
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          A flare is a sudden burst of X-rays from the Sun. The light arrives in about eight minutes, and strong flares (class M and X) can
          black out high-frequency radio on the sunlit side of Earth for minutes to hours. Flares do not cause aurora on their own.
        </p>
        <SolarFlares nowMs={nowMs} />
      </section>

      <section aria-labelledby="wind-heading" className="mt-16">
        <h2 id="wind-heading" className="text-3xl">
          Solar wind upstream of Earth
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          Measured by a spacecraft about 1.5 million km sunward of Earth, so changes here usually reach Earth within about an hour. Faster,
          denser wind tends to disturb the magnetic field more.
        </p>
        {wind.loading && <LoadingBlock className="mt-4" label="Loading solar wind data…" />}
        {!wind.data && wind.error && !wind.loading && (
          <div className="mt-4">
            <ErrorState title="Solar wind data is unavailable" message={wind.error.message} onRetry={wind.refresh} />
          </div>
        )}
        {wind.data && (
          <>
            <div className="mt-3">
              <DataFreshness
                fetchedAt={wind.data.fetchedAt}
                generatedAt={null}
                sourceName={SOURCE}
                refreshing={wind.refreshing}
                onRefresh={wind.refresh}
              />
            </div>
            {windNow ? (
              <p className="mt-6 max-w-3xl text-lg">
                Latest speed <strong className="font-display text-2xl">{Math.round(windNow.speedKmS as number)} km/s</strong>
                {windNow.densityPerCm3 !== null && (
                  <>
                    , density <strong className="font-display text-2xl">{windNow.densityPerCm3.toFixed(1)}</strong> protons per cm³
                  </>
                )}
                , measured {formatRelative(windNow.time, nowMs)}.
                {windHour !== null && <> The past hour averaged {Math.round(windHour)} km/s.</>}
              </p>
            ) : (
              <p className="mt-6 text-muted">The latest file had no usable speed readings.</p>
            )}
            <div className="mt-6 grid gap-8 lg:grid-cols-2">
              <SolarWindChart points={wind.data.points} value={(p) => p.speedKmS} min={200} max={900} unit="km/s" label="Speed" />
              <SolarWindChart
                points={wind.data.points}
                value={(p) => p.densityPerCm3}
                min={0}
                max={40}
                unit="per cm³"
                label="Proton density"
              />
            </div>
            <p className="mt-3 text-sm text-muted">
              Values outside the plotted range are drawn at its edge. Breaks in a line are gaps in the data.
            </p>
          </>
        )}
      </section>

      <section aria-labelledby="sw-terms" className="mt-16">
        <h2 id="sw-terms" className="text-3xl">
          How to read this page
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {terms.map((g) => (
            <div key={g.slug} id={g.slug} className="scroll-mt-24 border-t border-border pt-4">
              <dt className="font-display text-xl">{g.term}</dt>
              <dd className="mt-1">{g.quick}</dd>
              <dd className="mt-2 text-sm text-muted">{g.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Space weather data:{' '}
        <a href="https://www.swpc.noaa.gov/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
          NOAA Space Weather Prediction Center <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        . Kp here is NOAA's near-real-time estimate; the definitive index is published later. This site is not a warning service: for
        alerts, watches and warnings use NOAA SWPC directly. See <Link to="/methodology">sources and methodology</Link>.
      </p>
    </div>
  );
}
