import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { aboveFloodStage, countFloods, parseFloodGauges, STATE_NAMES, type FloodGauge, type FloodStatus } from '@esi/core';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { NWPS_BASE } from '../lib/config';
import { crestOf, forecastUrl, parseForecast, type Crest, type CrestLevel, type GaugeForecast } from '../lib/crestForecast';
import { floodsNear } from '../lib/floodsNear';
import { formatLocal, formatRelative } from '../lib/format';

const StormMap = lazy(() => import('../components/StormMap'));
/** The National Water Prediction Service's own category colours. */
const COLORS: Record<FloodStatus, string> = { major: '#cc33ff', moderate: '#ff0000', minor: '#ff9900', action: '#ffff00' };
const LABEL: Record<FloodStatus, string> = {
  major: 'Major flooding',
  moderate: 'Moderate flooding',
  minor: 'Minor flooding',
  action: 'Near flood stage',
};
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const ft = (v: number, units: string) => `${Number(v.toFixed(2))} ${units}`;

const CREST_WORDS: Record<CrestLevel, string> = {
  major: 'major flooding',
  moderate: 'moderate flooding',
  minor: 'minor flooding',
  action: 'near flood stage',
  none: 'below flood stage',
  unknown: '',
};

/** One gauge's official NWS forecast; null where the gauge has none (many gauges are observed only). */
async function loadForecast(lid: string, signal: AbortSignal): Promise<GaugeForecast | null> {
  const r = await fetch(forecastUrl(NWPS_BASE, lid), { signal });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return parseForecast(await r.json());
}

/** "Forecast crest 27.2 ft (moderate flooding) around Jan 2, 6:00 AM EST, back below flood stage by …". */
function crestSentence(c: Crest, units: string): string {
  const v = `${Number(c.peak.value.toFixed(2))} ${units}`;
  const lvl = CREST_WORDS[c.level] ? ` (${CREST_WORDS[c.level]})` : '';
  const back = c.belowFloodAt ? `, back below flood stage around ${formatLocal(c.belowFloodAt)}` : '';
  if (c.shape === 'steady') return `NWS forecast: holding near ${v}${lvl}.`;
  if (c.shape === 'falling') return `NWS forecast: falling from ${v}${lvl}${back}.`;
  if (c.shape === 'rising')
    return `NWS forecast: still rising at the end of the forecast, ${v}${lvl} by ${formatLocal(c.peak.time)}.`;
  return `NWS forecast: crest of ${v}${lvl} around ${formatLocal(c.peak.time)}${back}.`;
}

const NEAR_KM = 250;
const mi = (km: number) => Math.round(km * 0.621371);

function GaugeItem({ g, nowMs, km, showStatus, forecast }: { g: FloodGauge; nowMs: number; km?: number; showStatus?: boolean; forecast?: GaugeForecast | null | 'loading' }) {
  const crest = forecast && forecast !== 'loading' ? crestOf(forecast, g.thresholds, nowMs) : null;
  const above = aboveFloodStage(g);
  return (
    <li className="border-t border-border pt-3">
      {showStatus && (
        <p className="text-sm font-medium">
          <span className="mr-2 inline-block h-3 w-3 rounded-full border border-border align-middle" style={{ background: COLORS[g.status] }} aria-hidden="true" />
          {LABEL[g.status]}
        </p>
      )}
      <p className="font-medium">
        <a href={g.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
          {g.name}
          {g.state ? `, ${g.state}` : ''} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">(NOAA gauge page with forecast, opens in a new tab)</span>
        </a>
      </p>
      <p className="text-sm">
        {km !== undefined && <span className="text-muted">{mi(km)} mi away. </span>}
        {g.observed !== null && <>Level {ft(g.observed, g.units)}</>}
        {above !== null &&
          (above >= 0
            ? `, ${ft(Math.abs(Number(above.toFixed(2))), g.units)} above flood stage`
            : `, ${ft(Math.abs(Number(above.toFixed(2))), g.units)} below flood stage`)}
        {g.thresholds?.flood != null &&
          ` (flood stage ${ft(g.thresholds.flood, g.units)}${g.thresholds.major != null ? `, major ${ft(g.thresholds.major, g.units)}` : ''})`}
        {g.observed !== null && '. '}
        {g.time && <span className="text-muted">Read {formatRelative(g.time, nowMs)}.</span>}
      </p>
      {forecast === 'loading' && <p className="text-sm text-muted">Loading the NWS forecast…</p>}
      {crest && (
        <p className="text-sm">
          {crestSentence(crest, forecast && forecast !== 'loading' ? forecast.units : g.units)}
          {forecast && forecast !== 'loading' && forecast.issued && <span className="text-muted"> Issued {formatRelative(forecast.issued, nowMs)}.</span>}
        </p>
      )}
      {forecast === null && <p className="text-sm text-muted">No NWS forecast is issued for this gauge.</p>}
    </li>
  );
}

export default function FloodsPage() {
  usePageTitle('Rivers in flood across the US now');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const q = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const c = await fetchCached('nwps-floods-now', signal);
      return { fetchedAt: c.fetchedAt, gauges: parseFloodGauges(c.body) };
    }, []),
    15 * 60_000,
    'river gauges',
  );
  const [state, setState] = useState('');
  const gauges = useMemo(() => (q.data?.gauges ?? []).filter((g) => !state || g.state === state), [q.data, state]);
  const counts = countFloods(gauges);
  const states = useMemo(() => [...new Set((q.data?.gauges ?? []).map((g) => g.state).filter((s): s is string => !!s))].sort(), [q.data]);
  const flooding = counts.major + counts.moderate + counts.minor;
  const nearAll = useMemo(() => floodsNear(q.data?.gauges ?? [], place.lat, place.lon, NEAR_KM, Infinity), [q.data, place.lat, place.lon]);
  const near = nearAll.slice(0, 12);
  const nearFlooding = nearAll.filter((g) => g.status !== 'action').length;
  const nearIds = near.map((g) => g.id).join(',');
  const fc = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const ids = nearIds ? nearIds.split(',') : [];
      const res = await Promise.allSettled(ids.map((id) => loadForecast(id, signal)));
      if (ids.length > 0 && res.every((r) => r.status === 'rejected')) throw new Error('forecasts unavailable');
      return Object.fromEntries(ids.map((id, k) => [id, res[k]!.status === 'fulfilled' ? (res[k] as PromiseFulfilledResult<GaugeForecast | null>).value : undefined]));
    }, [nearIds]),
    60 * 60_000,
    'river forecasts',
    nearIds,
  );
  const forecastFor = (id: string): GaugeForecast | null | 'loading' | undefined => (fc.loading && !fc.data ? 'loading' : fc.data?.[id]);
  const where = state ? ` in ${STATE_NAMES[state] ?? state}` : ' across the US';

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'River floods' }]}
        title="Rivers in flood"
        lede="Every river, lake and coastal gauge in the US that is flooding or close to it right now, worst first, with how high the water is."
      />
      <p className="max-w-3xl border-l-4 border-trace-soft pl-5 text-muted">
        Turn around, don't drown: just 6 inches of moving water can knock you down, and 12 inches can carry away a car. Follow flood
        warnings from your local National Weather Service office and officials.
      </p>
      <PlacePicker place={place} setPlace={setPlace} now={now} />
      {q.loading && <LoadingBlock className="mt-8" label="Loading river gauges…" />}
      {!q.data && q.error && !q.loading && (
        <div className="mt-8">
          <ErrorState title="River gauges are unavailable" message={q.error.message} onRetry={q.refresh} />
        </div>
      )}
      {q.data && mounted && (
        <>
          <div className="mt-6">
            <DataFreshness
              fetchedAt={q.data.fetchedAt}
              generatedAt={null}
              sourceName="NOAA National Water Prediction Service (copied hourly)" copyStaleAfterMinutes={150}
              refreshing={q.refreshing}
              onRefresh={q.refresh}
            />
          </div>
          <section aria-labelledby="near-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="near-heading" className="text-2xl">
              Near {place.name}
            </h2>
            <p className="mt-2" aria-live="polite">
              {nearAll.length === 0
                ? `No river, lake or coastal gauge within ${mi(NEAR_KM)} miles of ${place.name} is flooding or near flood stage right now.`
                : nearFlooding === 0
                  ? `No gauge within ${mi(NEAR_KM)} miles is in flood, but ${plural(nearAll.length, 'is', 'are')} near flood stage. The closest is ${mi(near[0]!.km)} miles away.`
                  : `${plural(nearFlooding, 'gauge is', 'gauges are')} in flood within ${mi(NEAR_KM)} miles of ${place.name}${nearAll.length > nearFlooding ? `, and ${nearAll.length - nearFlooding} more near flood stage` : ''}.`}
              {nearAll.length > near.length && ` The ${near.length} worst are listed here.`}
            </p>
            {near.length > 0 && (
              <ul className="mt-3 list-none space-y-3 p-0">
                {near.map((g) => (
                  <GaugeItem key={g.id} g={g} nowMs={nowMs} km={g.km} showStatus forecast={forecastFor(g.id)} />
                ))}
              </ul>
            )}
            {near.length > 0 && fc.error && !fc.data && (
              <p className="mt-3 text-sm text-muted">
                The NWS river forecasts could not be loaded just now; each gauge’s NOAA page has them.{' '}
                <button type="button" onClick={fc.refresh} className="underline">
                  Try again
                </button>
              </p>
            )}
            {near.length > 0 && <p className="mt-3 text-sm text-muted">Forecasts: NOAA National Weather Service river forecast centers, via the National Water Prediction Service.</p>}
            <p className="mt-3 text-sm text-muted">
              Only gauges NOAA tracks for flooding are counted. Flash floods on small streams and streets can happen with no gauge nearby; heed flood warnings for your area.
            </p>
          </section>
          <label className="mt-6 block max-w-xs text-sm">
            <span className="text-muted">State</span>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="mt-1 block w-full rounded-md border border-border bg-surface px-3 py-2"
            >
              <option value="">All states</option>
              {states.map((s) => (
                <option key={s} value={s}>
                  {STATE_NAMES[s] ?? s}
                </option>
              ))}
            </select>
          </label>
          <p className="mt-6 max-w-3xl font-display text-2xl leading-snug sm:text-3xl" style={{ fontWeight: 420 }}>
            {flooding === 0
              ? `No gauges are in flood${where} right now.`
              : `${plural(flooding, 'gauge is', 'gauges are')} in flood${where}: ${counts.major} major, ${counts.moderate} moderate and ${counts.minor} minor.`}{' '}
            {counts.action > 0 && `${plural(counts.action, 'more is', 'more are')} near flood stage.`}
          </p>
          <p className="mt-1 flex flex-wrap gap-x-5 text-sm text-muted" aria-hidden="true">
            {(Object.keys(COLORS) as FloodStatus[]).map((k) => (
              <span key={k} className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-full border border-border" style={{ background: COLORS[k] }} /> {LABEL[k]}
              </span>
            ))}
          </p>
          <div className="mt-4">
            <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
              <StormMap
                reports={gauges.map((g) => ({ lat: g.lat, lon: g.lon, kind: g.status }))}
                colors={COLORS}
                large={['major', 'moderate']}
                ariaLabel={`Map of ${gauges.length} gauges flooding or near flood stage${where}. The lists below give every one.`}
              />
            </Suspense>
          </div>
          {(['major', 'moderate', 'minor', 'action'] as FloodStatus[]).map((s) => {
            const list = gauges.filter((g) => g.status === s);
            if (list.length === 0) return null;
            return (
              <section key={s} aria-labelledby={`h-${s}`} className="mt-10">
                <h2 id={`h-${s}`} className="flex items-center gap-2 text-2xl">
                  <span
                    className="inline-block h-4 w-4 rounded-full border border-border"
                    style={{ background: COLORS[s] }}
                    aria-hidden="true"
                  />
                  {LABEL[s]} ({list.length})
                </h2>
                <ul className="mt-3 list-none space-y-3 p-0">
                  {list.map((g) => (
                    <GaugeItem key={g.id} g={g} nowMs={nowMs} />
                  ))}
                </ul>
              </section>
            );
          })}
          <p className="mt-8 text-sm text-muted">
            For gauges near a particular place, with forecasts, see <Link to="/place">Your place</Link>. Drier conditions are on the{' '}
            <Link to="/drought">drought page</Link>.
          </p>
        </>
      )}

      <section aria-labelledby="cat-heading" className="mt-16">
        <h2 id="cat-heading" className="text-3xl">
          What the categories mean
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Near flood stage (action)</dt>
            <dd className="mt-1 text-muted">Water is high enough that the people who manage the river start preparing.</dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Minor flooding</dt>
            <dd className="mt-1 text-muted">Little or no property damage, but some public threat, such as flooded roads.</dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Moderate flooding</dt>
            <dd className="mt-1 text-muted">
              Some buildings near the water flood, and roads close. Some people may need to move to higher ground.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Major flooding</dt>
            <dd className="mt-1 text-muted">Extensive flooding of buildings and roads; significant evacuations may be needed.</dd>
          </div>
        </dl>
        <p className="mt-6 max-w-3xl text-sm text-muted">
          Each gauge has its own thresholds, set locally. Readings are observed levels. Near your place, each gauge also shows the official NWS forecast crest where one is issued; the gauge page has the full forecast.
        </p>
      </section>
    </div>
  );
}
