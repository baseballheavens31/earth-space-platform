import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchGaugeWeek, fetchUsgsGaugesNear, inNwsCoverage, type NearbyGauge } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { EmptyState, ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { USGS_STAT_BASE, USGS_WATER_BASE } from '../lib/config';
import { classifyFlow, parseDayStats, statsUrl, type FlowClass } from '../lib/flowStats';

const RADIUS_KM = 50;
const ago = (iso: string, now: number) => {
  const m = Math.round((now - Date.parse(iso)) / 60_000);
  return m < 60 ? `${m} min ago` : m < 48 * 60 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`;
};
const flow = (v: number) => `${v >= 100 ? Math.round(v).toLocaleString('en-US') : v.toFixed(1)} cubic feet per second`;

function WeekChart({ id, name }: { id: string; name: string }) {
  const q = usePolled(
    useCallback((s: AbortSignal) => fetchGaugeWeek(id, '00060', { baseUrl: USGS_WATER_BASE, signal: s }), [id]),
    30 * 60_000,
    'the last week',
    id,
  );
  const pts = q.data ?? [];
  if (q.loading && !q.data) return <p className="mt-3 text-sm text-muted">Loading the last 7 days…</p>;
  if (pts.length < 2) return <p className="mt-3 text-sm text-muted">No flow record for the last 7 days at this gauge.</p>;
  const W = 600;
  const H = 120;
  const t0 = pts[0]!.t;
  const t1 = pts[pts.length - 1]!.t;
  const lo = Math.min(...pts.map((p) => p.v));
  const hi = Math.max(...pts.map((p) => p.v));
  const x = (t: number) => ((t - t0) / Math.max(1, t1 - t0)) * W;
  const y = (v: number) => H - 6 - ((v - lo) / Math.max(1e-9, hi - lo)) * (H - 12);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`).join('');
  const last = pts[pts.length - 1]!.v;
  const first = pts[0]!.v;
  const change = first > 0 ? ((last - first) / first) * 100 : 0;
  return (
    <figure className="mt-3">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={`Flow at ${name} over the last 7 days, from ${flow(lo)} to ${flow(hi)}; now ${flow(last)}.`}
      >
        <path d={d} fill="none" stroke="#3a86ff" strokeWidth="2" />
      </svg>
      <figcaption className="text-sm text-muted">
        Last 7 days: {flow(lo)} to {flow(hi)}.{' '}
        {Math.abs(change) < 10
          ? 'About steady over the week.'
          : `${change > 0 ? 'Up' : 'Down'} ${Math.round(Math.abs(change))}% since a week ago.`}
      </figcaption>
    </figure>
  );
}

export default function RiversPage() {
  usePageTitle('River levels near me');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const covered = inNwsCoverage(place.lat, place.lon);
  const [open, setOpen] = useState<string | null>(null);
  const q = usePolled(
    useCallback(
      (s: AbortSignal) =>
        covered
          ? fetchUsgsGaugesNear(place.lat, place.lon, RADIUS_KM, { baseUrl: USGS_WATER_BASE, signal: s })
          : Promise.resolve([] as NearbyGauge[]),
      [place.lat, place.lon, covered],
    ),
    15 * 60_000,
    'river gauges',
    `${place.lat},${place.lon}`,
  );
  const gauges = (q.data ?? []).slice(0, 12);
  const first = gauges.find((g) => g.flow);
  const shown = open ?? first?.id ?? null;
  const mi = (k: number) => Math.round(k * 0.621);
  // How each river compares with the same date in past years (USGS daily statistics).
  const flowIds = gauges.filter((g) => g.flow).map((g) => g.id);
  const md = useMemo(() => {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: place.tz ?? undefined, month: 'numeric', day: 'numeric' }).formatToParts(
      new Date(nowMs),
    );
    return { m: Number(p.find((x) => x.type === 'month')!.value), d: Number(p.find((x) => x.type === 'day')!.value) };
  }, [place.tz, Math.floor(nowMs / 3_600_000)]);
  const stats = usePolled(
    useCallback(
      async (sig: AbortSignal) => {
        if (!flowIds.length) return new Map();
        const r = await fetch(statsUrl(USGS_STAT_BASE, flowIds), { signal: sig });
        if (!r.ok) throw new Error(`Flow statistics unavailable (HTTP ${r.status})`);
        return parseDayStats(await r.text(), md.m, md.d);
      },
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [flowIds.join(','), md.m, md.d],
    ),
    6 * 3_600_000,
    'flow statistics',
    `st:${flowIds.join(',')}:${md.m}-${md.d}`,
  );
  const classOf = (g: NearbyGauge): FlowClass | null => {
    const s = g.flow ? stats.data?.get(g.id) : undefined;
    return s && g.flow ? classifyFlow(g.flow.value, s) : null;
  };
  const dateWord = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric' }).format(new Date(2001, md.m - 1, md.d));
  const classes = gauges.map(classOf).filter((c): c is FlowClass => c !== null);
  const tally = (pred: (c: FlowClass) => boolean) => classes.filter(pred).length;
  const COLOR: Record<FlowClass, string> = {
    'much below normal': 'var(--color-warn)',
    'below normal': 'var(--color-warn)',
    normal: 'var(--color-ok)',
    'above normal': 'var(--color-accent)',
    'much above normal': 'var(--color-accent)',
  };

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Floods', to: '/floods' }, { label: 'River levels' }]}
        title="River levels near me"
        lede="Live water levels and flow at the USGS stream gauges nearest you, whether each river is running high, normal or low for the date, and how it has changed over the past week."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!covered && <p className="mt-8 text-muted">USGS stream gauges cover the US. Choose a US place to see rivers near it.</p>}
      {covered && q.loading && !q.data && <LoadingBlock label="Finding river gauges near you…" />}
      {covered && q.error && !q.data && <ErrorState title="River gauges are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {covered && q.data && gauges.length === 0 && (
        <div className="mt-8">
          <EmptyState title={`No USGS stream gauges reporting within ${mi(RADIUS_KM)} miles of ${place.name}`}>
            Try a nearby town on a river.
          </EmptyState>
        </div>
      )}

      {gauges.length > 0 && classes.length > 0 && (
        <p className="mt-8 max-w-prose font-display text-2xl leading-snug" id="rivers-summary">
          {tally((c) => c === 'normal') === classes.length
            ? `All ${classes.length} rivers with a long record near ${place.name} are flowing normally for ${dateWord}.`
            : `Of ${classes.length} rivers with a long record near ${place.name}, ${[
                [tally((c) => c.includes('above')), 'running high'],
                [tally((c) => c === 'normal'), 'normal'],
                [tally((c) => c.includes('below')), 'running low'],
              ]
                .filter(([n]) => (n as number) > 0)
                .map(([n, w]) => `${n} ${w}`)
                .join(', ')} for ${dateWord}.`}
        </p>
      )}
      {gauges.length > 0 && (
        <ul className="mt-8 list-none p-0">
          {gauges.map((g) => (
            <li key={g.id} className="border-t border-border py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-xl">{g.name}</h2>
                <span className="text-sm text-muted">{mi(g.distanceKm)} miles away</span>
              </div>
              <p className="mt-1">
                {g.height && (
                  <>
                    Water level <span className="font-medium tabular-nums">{g.height.value.toFixed(2)} ft</span> on the gauge
                  </>
                )}
                {g.height && g.flow && ' · '}
                {g.flow && (
                  <>
                    Flow <span className="font-medium tabular-nums">{flow(g.flow.value)}</span>
                  </>
                )}
                <span className="text-sm text-muted"> · {ago((g.flow ?? g.height)!.time, nowMs)}</span>
              </p>
              {classOf(g) && (
                <p className="mt-1 text-sm">
                  <span className="font-medium" style={{ color: COLOR[classOf(g)!] }}>
                    {classOf(g)![0]!.toUpperCase() + classOf(g)!.slice(1)}
                  </span>{' '}
                  for {dateWord}: the usual flow on this date is {flow(stats.data!.get(g.id)!.p25!)} to {flow(stats.data!.get(g.id)!.p75!)},
                  from {stats.data!.get(g.id)!.years} years of records.
                </p>
              )}
              {g.flow && (
                <>
                  {shown === g.id ? (
                    <WeekChart id={g.id} name={g.name} />
                  ) : (
                    <button type="button" onClick={() => setOpen(g.id)} className="mt-2 text-sm underline underline-offset-4">
                      Show the last 7 days
                    </button>
                  )}
                </>
              )}
              <p className="mt-1 text-sm">
                <a
                  href={`https://waterdata.usgs.gov/monitoring-location/${g.id.replace(/^USGS-/, '')}/`}
                  rel="noopener"
                  className="underline underline-offset-4"
                >
                  This gauge on the USGS site
                </a>
              </p>
            </li>
          ))}
        </ul>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading a river gauge</h2>
        <p className="mt-3">
          The water level (gage height) is measured against a fixed point at each gauge, so 6 ft at one gauge and 6 ft at another mean
          different things. Flow is how much water passes each second; one cubic foot is about 7.5 gallons. A river can rise many feet after
          heavy rain upstream even where it is dry.
        </p>
        <p className="mt-3">
          For rivers above flood stage and official forecasts, see <Link to="/floods">river floods</Link>. Readings are provisional and can
          be revised.
        </p>
        <p className="mt-3 text-sm text-muted">Source: US Geological Survey, Water Data for the Nation (provisional data).</p>
      </section>
    </div>
  );
}
