import { useCallback, useEffect, useMemo, useState } from 'react';
import { DROUGHT_LEVELS, parseDrought, worstLevel, yearEarlier, type DroughtWeek } from '@esi/core';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { StateTileMap } from '../components/StateTileMap';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';

/** The Drought Monitor's own colours, so the chart matches its maps. */
const COLORS = { d0: '#ffff00', d1: '#fcd37f', d2: '#ffaa00', d3: '#e60000', d4: '#730000' } as const;
const pct = (v: number) => (v >= 10 ? `${Math.round(v)}%` : `${v.toFixed(1)}%`);
const fmtDate = (d: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(`${d}T12:00:00Z`));
const shortDate = (d: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', year: 'numeric' }).format(new Date(`${d}T12:00:00Z`));

function change(now: number, then: number) {
  const d = now - then;
  if (Math.abs(d) < 0.5) return 'about the same as';
  return d > 0 ? `up from ${pct(then)}` : `down from ${pct(then)}`;
}

function TrendChart({ weeks }: { weeks: DroughtWeek[] }) {
  const W = 720;
  const H = 220;
  const pad = { l: 36, r: 8, t: 8, b: 24 };
  const max = Math.max(60, Math.ceil(Math.max(...weeks.map((w) => w.d0)) / 10) * 10);
  const x = (i: number) => pad.l + (i / Math.max(1, weeks.length - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const area = (key: keyof typeof COLORS) =>
    `M${x(0)},${y(0)} ` +
    weeks.map((w, i) => `L${x(i).toFixed(1)},${y(w[key]).toFixed(1)}`).join(' ') +
    ` L${x(weeks.length - 1)},${y(0)} Z`;
  const first = weeks[0]!;
  const last = weeks[weeks.length - 1]!;
  const peak = weeks.reduce((a, b) => (b.d1 > a.d1 ? b : a));
  const ticks = [0, max / 2, max];
  const yearStarts = weeks.map((w, i) => ({ i, w })).filter(({ w, i }) => i > 0 && w.date.slice(0, 4) !== weeks[i - 1]!.date.slice(0, 4));
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="mt-4 w-full max-w-3xl"
      role="img"
      aria-label={`Share of the US in drought (D1 or worse), weekly from ${fmtDate(first.date)} (${pct(first.d1)}) to ${fmtDate(last.date)} (${pct(last.d1)}); highest ${pct(peak.d1)} on ${fmtDate(peak.date)}. Coloured bands show abnormally dry through exceptional drought.`}
    >
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="currentColor" strokeOpacity={0.15} />
          <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" fontSize={11} fill="currentColor" opacity={0.7}>
            {t}%
          </text>
        </g>
      ))}
      {(['d0', 'd1', 'd2', 'd3', 'd4'] as const).map((k) => (
        <path key={k} d={area(k)} fill={COLORS[k]} stroke={k === 'd0' ? '#b8a800' : 'none'} strokeWidth={0.5} />
      ))}
      {yearStarts.map(({ i, w }) => (
        <g key={w.date}>
          <line x1={x(i)} x2={x(i)} y1={pad.t} y2={H - pad.b} stroke="currentColor" strokeOpacity={0.3} strokeDasharray="2 3" />
          <text x={x(i)} y={H - 6} textAnchor="middle" fontSize={11} fill="currentColor" opacity={0.7}>
            {w.date.slice(0, 4)}
          </text>
        </g>
      ))}
      <text x={pad.l} y={H - 6} fontSize={11} fill="currentColor" opacity={0.7}>
        {shortDate(first.date)}
      </text>
    </svg>
  );
}

export default function DroughtPage() {
  usePageTitle('Drought across the US now');
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const q = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const c = await fetchCached('usdm-drought', signal);
      return { fetchedAt: c.fetchedAt, ...parseDrought(c.body) };
    }, []),
    6 * 60 * 60_000,
    'drought statistics',
  );
  const [filter, setFilter] = useState('');
  const latest = q.data?.us.at(-1);
  const monthAgo = useMemo(() => {
    if (!q.data || !latest) return null;
    const t = Date.parse(latest.date) - 28 * 86_400_000;
    return q.data.us.find((w) => Date.parse(w.date) === t) ?? null;
  }, [q.data, latest]);
  const yearAgo = q.data ? yearEarlier(q.data.us) : null;
  const states = (q.data?.states ?? []).filter(
    (s) => !filter || s.name.toLowerCase().includes(filter.toLowerCase()) || s.state.toLowerCase() === filter.toLowerCase(),
  );

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Drought' }]}
        title="Drought across the US"
        lede="How much of the country and each state is dry or in drought this week, how that has changed, and what each level means on the ground."
      />
      {q.loading && <LoadingBlock className="mt-8" label="Loading drought statistics…" />}
      {!q.data && q.error && !q.loading && (
        <div className="mt-8">
          <ErrorState title="Drought statistics are unavailable" message={q.error.message} onRetry={q.refresh} />
        </div>
      )}
      {q.data && latest && mounted && (
        <>
          <DataFreshness
            fetchedAt={q.data.fetchedAt}
            generatedAt={null}
            sourceName="U.S. Drought Monitor (copied daily; new maps on Thursdays)" copyStaleAfterMinutes={3000}
            refreshing={q.refreshing}
            onRefresh={q.refresh}
          />
          <p
            className="mt-6 max-w-3xl border-l-4 border-trace-soft pl-5 font-display text-2xl leading-snug sm:text-3xl"
            style={{ fontWeight: 420 }}
          >
            {pct(latest.d1)} of the US is in drought as of {fmtDate(latest.date)}
            {monthAgo ? `, ${change(latest.d1, monthAgo.d1)} four weeks earlier` : ''}. {pct(latest.d3)} is in extreme or exceptional
            drought.
          </p>
          {yearAgo && <p className="mt-3 text-muted">A year earlier, {pct(yearAgo.d1)} was in drought.</p>}

          <section aria-labelledby="trend-heading" className="mt-12">
            <h2 id="trend-heading" className="text-3xl">
              The last two years
            </h2>
            <TrendChart weeks={q.data.us} />
            <ul className="mt-3 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-sm" aria-label="Chart colours">
              {DROUGHT_LEVELS.map((l) => (
                <li key={l.code} className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block h-3 w-3 rounded-sm border border-border"
                    style={{ background: COLORS[l.key] }}
                    aria-hidden="true"
                  />
                  {l.code} {l.name.toLowerCase()}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="states-heading" className="mt-14">
            <h2 id="states-heading" className="text-3xl">
              By state
            </h2>
            <p className="mt-2 max-w-3xl text-muted">
              Each square is a state, coloured by its worst drought level this week, with the share in drought (D1 or worse). Choose one to
              see it in the table.
            </p>
            <div className="mt-5">
              <StateTileMap
                selected={q.data.states.find((s) => s.state.toLowerCase() === filter.toLowerCase())?.state}
                onSelect={(code) => setFilter((f) => (f.toLowerCase() === code.toLowerCase() ? '' : code))}
                tiles={q.data.states.map((s) => {
                  const worst = worstLevel(s.latest);
                  return {
                    code: s.state,
                    name: s.name,
                    color: worst ? COLORS[worst.key] : '#e5e7eb',
                    darkFill: worst?.key === 'd3' || worst?.key === 'd4',
                    value: pct(s.latest.d1),
                    label: `, ${s.name}, in drought${worst ? `, worst level ${worst.code} ${worst.name.toLowerCase()}` : ', no part even abnormally dry'}`,
                  };
                })}
              />
              <p className="mt-2 text-sm text-muted">Grey: no part of the state is even abnormally dry.</p>
            </div>
            <label className="mt-6 block max-w-xs text-sm">
              <span className="text-muted">Find a state</span>
              <input
                id="state-filter"
                type="search"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="mt-1 block w-full rounded-md border border-border bg-surface px-3 py-2"
                autoComplete="off"
              />
            </label>
            <div
              className="mt-4 overflow-x-auto"
              tabIndex={0}
              role="region"
              aria-label="State drought table (scrolls sideways on small screens)"
            >
              <table className="w-full min-w-[34rem] text-left">
                <caption className="sr-only">Share of each state in drought, worst first, as of {fmtDate(latest.date)}</caption>
                <thead className="text-sm text-muted">
                  <tr>
                    <th scope="col" className="py-2 pr-4 font-medium">
                      State
                    </th>
                    <th scope="col" className="py-2 pr-4 font-medium">
                      In drought
                    </th>
                    <th scope="col" className="py-2 pr-4 font-medium">
                      Four weeks earlier
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Worst level
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {states.map((s) => {
                    const worst = worstLevel(s.latest);
                    return (
                      <tr key={s.state} className="border-t border-border">
                        <th scope="row" className="py-2 pr-4 font-normal">
                          {s.name}
                        </th>
                        <td className="py-2 pr-4 tabular-nums">{pct(s.latest.d1)}</td>
                        <td className="py-2 pr-4 tabular-nums text-muted">{s.earlier ? pct(s.earlier.d1) : 'Not available'}</td>
                        <td className="py-2">
                          {worst ? (
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                className="inline-block h-3 w-3 rounded-sm border border-border"
                                style={{ background: COLORS[worst.key] }}
                                aria-hidden="true"
                              />
                              {worst.code} {worst.name.toLowerCase()}
                            </span>
                          ) : (
                            <span className="text-muted">None</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {states.length === 0 && <p className="mt-3 text-muted">No state matches “{filter}”.</p>}
            </div>
            <p className="mt-3 text-sm text-muted">
              “In drought” means D1 or worse. The worst level is the most severe one covering at least 1% of the state.
            </p>
          </section>
        </>
      )}

      <section aria-labelledby="levels-heading" className="mt-16">
        <h2 id="levels-heading" className="text-3xl">
          What the levels mean
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {DROUGHT_LEVELS.map((l) => (
            <div key={l.code} className="border-t border-border pt-4">
              <dt className="flex items-center gap-2 font-display text-xl">
                <span
                  className="inline-block h-4 w-4 rounded-sm border border-border"
                  style={{ background: COLORS[l.key] }}
                  aria-hidden="true"
                />
                {l.code}: {l.name}
              </dt>
              <dd className="mt-1 text-muted">{l.note}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 max-w-3xl text-sm text-muted">
          The U.S. Drought Monitor is jointly produced by the National Drought Mitigation Center at the University of Nebraska-Lincoln, the
          United States Department of Agriculture, and the National Oceanic and Atmospheric Administration. Each weekly map reflects
          conditions as of the Tuesday before release, judged by experts from rainfall, soil moisture, streamflow and reports from the
          ground.
        </p>
      </section>
    </div>
  );
}
