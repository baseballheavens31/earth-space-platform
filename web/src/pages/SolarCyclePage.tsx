import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { cycleSummary, CYCLE25_START, parseObservedCycle, parsePredictedCycle, type CycleMonth, type CyclePrediction } from '../lib/batch4';
import { SWPC_BASE } from '../lib/config';
import { compareCycles, peakStatus, type CycleCurve } from '../lib/cycleCompare';

const CYCLE_COLORS: Record<number, string> = { 21: '#9aa5b8', 22: '#6b8fbf', 23: '#2f6db3', 24: '#e0a63a', 25: '#c0271a' };

function CompareChart({ cycles }: { cycles: CycleCurve[] }) {
  const shown = cycles.filter((c) => c.points.length > 0);
  const W = 800;
  const H = 240;
  const K = 150;
  const max = Math.max(50, ...shown.flatMap((c) => c.points.map((p) => p.v)));
  const x = (k: number) => (k / K) * W;
  const y = (v: number) => H - (v / max) * (H - 10);
  return (
    <figure className="mt-4">
      <svg
        viewBox={`0 0 ${W} ${H + 24}`}
        className="w-full"
        role="img"
        aria-label={`Smoothed sunspot number by years since each cycle began, for cycles ${shown.map((c) => c.n).join(', ')}.`}
      >
        {shown.map((c) => (
          <path
            key={c.n}
            d={c.points
              .filter((p) => p.k <= K)
              .map((p, i) => `${i ? 'L' : 'M'}${x(p.k).toFixed(1)},${y(p.v).toFixed(1)}`)
              .join('')}
            fill="none"
            stroke={CYCLE_COLORS[c.n]}
            strokeWidth={c.n === 25 ? 3.5 : 2}
          />
        ))}
        <line x1="0" x2={W} y1={H} y2={H} className="stroke-border" />
        {[0, 2, 4, 6, 8, 10, 12].map((yr) => (
          <text key={yr} x={x(yr * 12)} y={H + 18} textAnchor={yr === 0 ? 'start' : 'middle'} className="fill-muted text-[13px]">
            {yr === 0 ? 'Start' : `${yr} yr`}
          </text>
        ))}
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        {shown.map((c) => (
          <span key={c.n} className="inline-flex items-center gap-1.5">
            <span className="inline-block h-1 w-5" style={{ background: CYCLE_COLORS[c.n] }} aria-hidden="true" /> Cycle {c.n}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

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

const monthName = (ym: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ym}-15T00:00:00Z`));

function Chart({ obs, pred }: { obs: CycleMonth[]; pred: CyclePrediction[] }) {
  const from = '2008-01';
  const o = obs.filter((m) => m.month >= from);
  const months = [...o.map((m) => m.month), ...pred.map((p) => p.month).filter((m) => !o.some((x) => x.month === m))];
  const W = 800,
    H = 260;
  const max = Math.max(50, ...o.map((m) => m.ssn ?? 0), ...pred.map((p) => p.high));
  const x = (m: string) => (months.indexOf(m) / Math.max(1, months.length - 1)) * W;
  const y = (v: number) => H - (v / max) * (H - 10);
  const line = (pts: [string, number | null][]) =>
    pts
      .filter((p) => p[1] !== null)
      .map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(1)},${y(p[1]!).toFixed(1)}`)
      .join('');
  const band = pred.length
    ? `M${pred.map((p) => `${x(p.month).toFixed(1)},${y(p.high).toFixed(1)}`).join('L')}L${[...pred]
        .reverse()
        .map((p) => `${x(p.month).toFixed(1)},${y(p.low).toFixed(1)}`)
        .join('L')}Z`
    : '';
  const years = months.filter((m) => m.endsWith('-01') && Number(m.slice(0, 4)) % 4 === 0);
  return (
    <figure className="mt-4">
      <svg
        viewBox={`0 0 ${W} ${H + 24}`}
        className="w-full"
        role="img"
        aria-label="Monthly sunspot number since 2008 with the smoothed curve and NOAA's prediction."
      >
        <path d={line(o.map((m) => [m.month, m.ssn]))} fill="none" stroke="#e0a63a" strokeOpacity="0.55" strokeWidth="1.5" />
        <path d={line(o.map((m) => [m.month, m.smoothed]))} fill="none" stroke="#c0271a" strokeWidth="3" />
        {band && <path d={band} fill="#c0271a" fillOpacity="0.15" />}
        <path d={line(pred.map((p) => [p.month, p.predicted]))} fill="none" stroke="#c0271a" strokeDasharray="6 5" strokeWidth="2" />
        <line x1="0" x2={W} y1={H} y2={H} className="stroke-border" />
        {years.map((m) => (
          <text
            key={m}
            x={x(m)}
            y={H + 18}
            textAnchor={x(m) < 30 ? 'start' : x(m) > W - 30 ? 'end' : 'middle'}
            className="fill-muted text-[13px]"
          >
            {m.slice(0, 4)}
          </text>
        ))}
      </svg>
      <figcaption className="text-sm text-muted">
        Monthly sunspot number (thin), the 13-month smoothed number that defines the cycle (thick) and NOAA’s forecast with its likely range
        (dashed and shaded).
      </figcaption>
    </figure>
  );
}

export default function SolarCyclePage() {
  usePageTitle('Solar cycle 25 tracker: sunspots now and the forecast');
  const q = usePolled(
    useCallback(async (s: AbortSignal) => {
      const [o, p] = await Promise.all([
        getJson('/json/solar-cycle/observed-solar-cycle-indices.json', s),
        getJson('/json/solar-cycle/predicted-solar-cycle.json', s).catch(() => []),
      ]);
      return { obs: parseObservedCycle(o), pred: parsePredictedCycle(p) };
    }, []),
    12 * 3_600_000,
    'solar cycle',
  );
  const sum = useMemo(() => (q.data ? cycleSummary(q.data.obs) : null), [q.data]);
  const lastPredHigh = q.data?.pred.length ? q.data.pred[q.data.pred.length - 1] : null;
  const cycles = useMemo(() => (q.data ? compareCycles(q.data.obs) : []), [q.data]);
  const c25 = cycles.find((c) => c.n === 25);
  const status = c25 ? peakStatus(c25) : null;
  const flux = q.data ? ([...q.data.obs].reverse().find((m) => m.flux != null) ?? null) : null;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Aurora and space weather', to: '/aurora-forecast' }, { label: 'Solar cycle' }]}
        title="Solar cycle 25 tracker"
        lede="The Sun’s activity rises and falls over about 11 years. Here is this month’s sunspot number, whether solar maximum has passed, how Cycle 25 compares with the cycles before it, and NOAA’s forecast for the years ahead."
      />

      {q.loading && !q.data && <LoadingBlock label="Counting sunspots…" />}
      {q.error && !q.data && <ErrorState title="Solar cycle data is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {q.data && sum && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {sum.latest ? `Sunspot number for ${monthName(sum.latest.month)}: ${Math.round(sum.latest.ssn!)}` : 'Sunspot number'}
            </h2>
            {status && c25?.peak && (
              <p className="mt-2 text-lg" id="cycle-verdict">
                {status.pastPeak
                  ? `Solar maximum is most likely behind us: the smoothed number peaked in ${monthName(c25.peak.month)} and has fallen ${Math.round(status.dropShare * 100)}% since. Big storms and auroras stay common for a year or two after the peak.`
                  : status.monthsSincePeak < 6
                    ? `The Sun is at or near solar maximum: the smoothed number is still close to its highest so far (${monthName(c25.peak.month)}).`
                    : `The smoothed number peaked in ${monthName(c25.peak.month)} but has barely fallen, so the maximum may not be over yet.`}
              </p>
            )}
            <ul className="mt-3 list-disc pl-5">
              {sum.peak && (
                <li>
                  Cycle 25’s highest smoothed sunspot number so far: <strong>{sum.peak.smoothed!.toFixed(1)}</strong> in{' '}
                  {monthName(sum.peak.month)}
                </li>
              )}
              {sum.latestSmoothed && (
                <li>
                  Latest smoothed value: {sum.latestSmoothed.smoothed!.toFixed(1)} ({monthName(sum.latestSmoothed.month)}; smoothing needs
                  six months either side, so it lags)
                </li>
              )}
              <li>{(sum.monthsIn / 12).toFixed(1)} years since the cycle began in December 2019</li>
              {flux && (
                <li>
                  Solar radio flux (10.7 cm) for {monthName(flux.month)}: {Math.round(flux.flux!)} sfu, a second measure of activity that
                  tracks the sunspot number
                </li>
              )}
              {lastPredHigh && (
                <li>
                  NOAA expects about {Math.round(lastPredHigh.predicted)} by {monthName(lastPredHigh.month)} as the cycle winds down
                </li>
              )}
            </ul>
          </section>
          <Chart obs={q.data.obs} pred={q.data.pred} />

          {cycles.some((c) => c.n < 25 && c.points.length > 0) && (
            <section aria-labelledby="compare-heading" className="mt-12">
              <h2 id="compare-heading" className="text-2xl">
                Cycle 25 against the cycles before it
              </h2>
              <p className="mt-1 max-w-3xl text-muted">
                Each curve starts at its cycle’s minimum, so you can see which cycle was stronger at the same age.
              </p>
              <CompareChart cycles={cycles} />
              <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Past solar cycles, scrolls sideways">
                <table className="w-full min-w-[30rem] text-left text-sm" id="cycle-table">
                  <thead className="text-muted">
                    <tr className="border-b border-border">
                      <th scope="col" className="py-2 pr-3 font-normal">
                        Cycle
                      </th>
                      <th scope="col" className="py-2 pr-3 font-normal">
                        Began
                      </th>
                      <th scope="col" className="py-2 pr-3 font-normal">
                        Peak (smoothed)
                      </th>
                      <th scope="col" className="py-2 pr-3 font-normal">
                        Years to peak
                      </th>
                      <th scope="col" className="py-2 font-normal">
                        Length
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {cycles
                      .filter((c) => c.points.length > 0)
                      .map((c) => (
                        <tr key={c.n} className="border-b border-border/60">
                          <th scope="row" className="py-2 pr-3 text-left font-medium">
                            {c.n}
                          </th>
                          <td className="py-2 pr-3">{monthName(c.start)}</td>
                          <td className="py-2 pr-3 tabular-nums">
                            {c.peak ? `${c.peak.v.toFixed(1)} in ${monthName(c.peak.month)}` : '—'}
                            {c.n === 25 && status && !status.pastPeak ? ' (so far)' : ''}
                          </td>
                          <td className="py-2 pr-3 tabular-nums">{c.peak ? (c.peak.k / 12).toFixed(1) : '—'}</td>
                          <td className="py-2 tabular-nums">{c.lengthMonths ? `${(c.lengthMonths / 12).toFixed(1)} years` : 'running'}</td>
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
        <h2 className="text-2xl">What the solar cycle is</h2>
        <p className="mt-3">
          The Sun’s magnetic field gets tangled and flips about every 11 years. Near solar maximum there are many sunspots, more solar
          flares and more eruptions that can trigger auroras and disturb radio and GPS. Near solar minimum the Sun can go weeks without a
          spot. Cycles are counted from 1755; Cycle 25 began at the minimum of December 2019.
        </p>
        <p className="mt-3">
          The peak of a cycle is only known for sure months later, once the smoothed number has clearly turned down. Big storms often come
          in the years just after the peak, so auroras can stay frequent for a while.
        </p>
        <p className="mt-3">
          See today’s Sun on <Link to="/sun-today">The Sun today</Link> and the aurora forecast on{' '}
          <Link to="/aurora-forecast">aurora and space weather</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Data: NOAA SWPC observed solar cycle indices (international sunspot number from SILSO, Royal Observatory of Belgium) and the NOAA
          prediction. Cycle 25 start from {CYCLE25_START.replace('-', ' ')} per NASA and NOAA.
        </p>
      </section>
    </div>
  );
}
