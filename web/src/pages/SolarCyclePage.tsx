import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { cycleSummary, CYCLE25_START, parseObservedCycle, parsePredictedCycle, type CycleMonth, type CyclePrediction } from '../lib/batch4';
import { SWPC_BASE } from '../lib/config';

async function getJson(path: string, signal: AbortSignal): Promise<unknown> {
  let r: Response;
  try {
    r = await fetch(`${SWPC_BASE}${path}`, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the NOAA Space Weather Prediction Center.');
  }
  if (!r.ok) throw new ProviderError('http', `NOAA SWPC responded with an error (HTTP ${r.status}).`, r.status);
  return r.json();
}

const monthName = (ym: string) => new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ym}-15T00:00:00Z`));

function Chart({ obs, pred }: { obs: CycleMonth[]; pred: CyclePrediction[] }) {
  const from = '2008-01';
  const o = obs.filter((m) => m.month >= from);
  const months = [...o.map((m) => m.month), ...pred.map((p) => p.month).filter((m) => !o.some((x) => x.month === m))];
  const W = 800, H = 260;
  const max = Math.max(50, ...o.map((m) => m.ssn ?? 0), ...pred.map((p) => p.high));
  const x = (m: string) => (months.indexOf(m) / Math.max(1, months.length - 1)) * W;
  const y = (v: number) => H - (v / max) * (H - 10);
  const line = (pts: [string, number | null][]) => pts.filter((p) => p[1] !== null).map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(1)},${y(p[1]!).toFixed(1)}`).join('');
  const band = pred.length ? `M${pred.map((p) => `${x(p.month).toFixed(1)},${y(p.high).toFixed(1)}`).join('L')}L${[...pred].reverse().map((p) => `${x(p.month).toFixed(1)},${y(p.low).toFixed(1)}`).join('L')}Z` : '';
  const years = months.filter((m) => m.endsWith('-01') && Number(m.slice(0, 4)) % 4 === 0);
  return (
    <figure className="mt-4">
      <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full" role="img" aria-label="Monthly sunspot number since 2008 with the smoothed curve and NOAA's prediction.">
        <path d={line(o.map((m) => [m.month, m.ssn]))} fill="none" stroke="#e0a63a" strokeOpacity="0.55" strokeWidth="1.5" />
        <path d={line(o.map((m) => [m.month, m.smoothed]))} fill="none" stroke="#c0271a" strokeWidth="3" />
        {band && <path d={band} fill="#c0271a" fillOpacity="0.15" />}
        <path d={line(pred.map((p) => [p.month, p.predicted]))} fill="none" stroke="#c0271a" strokeDasharray="6 5" strokeWidth="2" />
        <line x1="0" x2={W} y1={H} y2={H} className="stroke-border" />
        {years.map((m) => (
          <text key={m} x={x(m)} y={H + 18} textAnchor={x(m) < 30 ? 'start' : x(m) > W - 30 ? 'end' : 'middle'} className="fill-muted text-[13px]">{m.slice(0, 4)}</text>
        ))}
      </svg>
      <figcaption className="text-sm text-muted">
        Monthly sunspot number (thin), the 13-month smoothed number that defines the cycle (thick) and NOAA’s forecast with its likely range (dashed and shaded).
      </figcaption>
    </figure>
  );
}

export default function SolarCyclePage() {
  usePageTitle('Solar cycle 25 tracker: sunspots now and the forecast');
  const q = usePolled(
    useCallback(async (s: AbortSignal) => {
      const [o, p] = await Promise.all([getJson('/json/solar-cycle/observed-solar-cycle-indices.json', s), getJson('/json/solar-cycle/predicted-solar-cycle.json', s).catch(() => [])]);
      return { obs: parseObservedCycle(o), pred: parsePredictedCycle(p) };
    }, []),
    12 * 3_600_000,
    'solar cycle',
  );
  const sum = useMemo(() => (q.data ? cycleSummary(q.data.obs) : null), [q.data]);
  const lastPredHigh = q.data?.pred.length ? q.data.pred[q.data.pred.length - 1] : null;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Aurora and space weather', to: '/space-weather' }, { label: 'Solar cycle' }]}
        title="Solar cycle 25 tracker"
        lede="The Sun’s activity rises and falls over about 11 years. Here is this month’s sunspot number, where Solar Cycle 25 stands against its peak, and NOAA’s forecast for the years ahead."
      />

      {q.loading && !q.data && <LoadingBlock label="Counting sunspots…" />}
      {q.error && !q.data && <ErrorState title="Solar cycle data is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {q.data && sum && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {sum.latest ? `Sunspot number for ${monthName(sum.latest.month)}: ${Math.round(sum.latest.ssn!)}` : 'Sunspot number'}
            </h2>
            <ul className="mt-3 list-disc pl-5">
              {sum.peak && (
                <li>
                  Cycle 25’s highest smoothed sunspot number so far: <strong>{sum.peak.smoothed!.toFixed(1)}</strong> in {monthName(sum.peak.month)}
                </li>
              )}
              {sum.latestSmoothed && (
                <li>
                  Latest smoothed value: {sum.latestSmoothed.smoothed!.toFixed(1)} ({monthName(sum.latestSmoothed.month)}; smoothing needs six months either side, so it lags)
                </li>
              )}
              <li>{(sum.monthsIn / 12).toFixed(1)} years since the cycle began in December 2019</li>
              {lastPredHigh && (
                <li>
                  NOAA expects about {Math.round(lastPredHigh.predicted)} by {monthName(lastPredHigh.month)} as the cycle winds down
                </li>
              )}
            </ul>
          </section>
          <Chart obs={q.data.obs} pred={q.data.pred} />
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What the solar cycle is</h2>
        <p className="mt-3">
          The Sun’s magnetic field gets tangled and flips about every 11 years. Near solar maximum there are many sunspots, more solar flares and more
          eruptions that can trigger auroras and disturb radio and GPS. Near solar minimum the Sun can go weeks without a spot. Cycles are counted from 1755;
          Cycle 25 began at the minimum of December 2019.
        </p>
        <p className="mt-3">
          The peak of a cycle is only known for sure months later, once the smoothed number has clearly turned down. Big storms often come in the years just after
          the peak, so auroras can stay frequent for a while.
        </p>
        <p className="mt-3">
          See today’s Sun on <Link to="/sun-today">The Sun today</Link> and the aurora forecast on <Link to="/space-weather">aurora and space weather</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Data: NOAA SWPC observed solar cycle indices (international sunspot number from SILSO, Royal Observatory of Belgium) and the NOAA prediction. Cycle 25 start from {CYCLE25_START.replace('-', ' ')} per NASA and NOAA.</p>
      </section>
    </div>
  );
}
