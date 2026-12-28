import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchTideCurve,
  fetchTidePredictions,
  parseTideStations,
  tideNow,
  type TideExtreme,
  type TidePoint,
  type TideStation,
} from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchTideStationsNear } from '../lib/cache';
import { COOPS_BASE } from '../lib/config';

const ft = (m: number) => `${(m * 3.28084).toFixed(1)} ft`;
const both = (m: number) => `${ft(m)} (${m.toFixed(2)} m)`;
const fmtTime = (iso: string | Date, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
const fmtDay = (iso: string | Date, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'long', month: 'short', day: 'numeric' }).format(new Date(iso));

const W = 1000;
const H = 260;

/** Water level over three days, with highs and lows marked and a line for now. */
function TideChart({ curve, extremes, nowMs, tz }: { curve: TidePoint[]; extremes: TideExtreme[]; nowMs: number; tz: string | null }) {
  const t0 = Date.parse(curve[0]!.time);
  const t1 = Date.parse(curve[curve.length - 1]!.time);
  const lo = Math.min(...curve.map((p) => p.heightM)) - 0.15;
  const hi = Math.max(...curve.map((p) => p.heightM)) + 0.25;
  const x = (ms: number) => ((ms - t0) / (t1 - t0)) * W;
  const y = (m: number) => H - ((m - lo) / (hi - lo)) * H;
  const line = curve.map((p, i) => `${i ? 'L' : 'M'}${x(Date.parse(p.time)).toFixed(1)},${y(p.heightM).toFixed(1)}`).join('');
  const area = `${line}L${W},${H}L0,${H}Z`;
  // Midnights in the place's time zone, for day labels.
  const days: { ms: number; label: string }[] = [];
  for (let ms = t0; ms <= t1; ms += 3_600_000) {
    const h = Number(
      new Intl.DateTimeFormat('en-GB', { timeZone: tz ?? undefined, hour: '2-digit', hourCycle: 'h23' }).format(new Date(ms)),
    );
    if (h === 0)
      days.push({ ms, label: new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'short' }).format(new Date(ms)) });
  }
  const shown = extremes.filter((e) => Date.parse(e.time) >= t0 && Date.parse(e.time) <= t1);
  return (
    <figure className="m-0">
      <div
        className="paper relative h-64 overflow-hidden"
        role="img"
        aria-label="Chart of predicted water level for three days; the table below lists every high and low tide."
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <path d={area} fill="#3b82c4" opacity="0.25" />
          <path d={line} fill="none" stroke="#1d5fa0" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          {days.map((d) => (
            <line
              key={d.ms}
              x1={x(d.ms)}
              x2={x(d.ms)}
              y1="0"
              y2={H}
              stroke="#0a1020"
              strokeOpacity="0.15"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <line x1={x(nowMs)} x2={x(nowMs)} y1="0" y2={H} stroke="var(--color-trace)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        {shown.map((e) => (
          <span
            key={e.time}
            className="absolute -translate-x-1/2 whitespace-nowrap text-[0.65rem] font-medium text-[#0a1020]"
            style={{
              left: `${(x(Date.parse(e.time)) / W) * 100}%`,
              top: `${(y(e.heightM) / H) * 100}%`,
              transform: `translate(-50%, ${e.type === 'high' ? '-130%' : '30%'})`,
            }}
            aria-hidden="true"
          >
            {e.type === 'high' ? 'H' : 'L'} {fmtTime(e.time, tz)}
          </span>
        ))}
        <span
          className="absolute top-1 -translate-x-1/2 rounded bg-trace px-1 text-[0.65rem] font-semibold text-white"
          style={{ left: `${(x(nowMs) / W) * 100}%` }}
          aria-hidden="true"
        >
          now
        </span>
      </div>
      <div className="relative mt-1 h-5 text-xs text-muted" aria-hidden="true">
        {days.map((d) => (
          <span key={d.ms} className="absolute" style={{ left: `calc(${(x(d.ms) / W) * 100}% + 4px)` }}>
            {d.label}
          </span>
        ))}
      </div>
    </figure>
  );
}

export default function TidesPage() {
  usePageTitle('Tide times');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [chosen, setChosen] = useState<string | null>(null);
  useEffect(() => setChosen(null), [place.lat, place.lon]);

  const stations = usePolled(
    useCallback(
      async (signal: AbortSignal) => parseTideStations(await fetchTideStationsNear(place.lat, place.lon, signal, 150)),
      [place.lat, place.lon],
    ),
    24 * 3_600_000,
    'nearby tide stations',
    `${place.lat},${place.lon}`,
  );
  const list: TideStation[] = stations.data ?? [];
  const station = list.find((s) => s.id === chosen) ?? list[0] ?? null;

  const tides = usePolled(
    useCallback(
      async (signal: AbortSignal) => {
        if (!station) return null;
        const [extremes, curve] = await Promise.all([
          fetchTidePredictions(station.id, new Date(), signal, COOPS_BASE),
          fetchTideCurve(station.id, new Date(), signal, COOPS_BASE),
        ]);
        return { extremes, curve };
      },
      [station?.id],
    ),
    60 * 60_000,
    'tide predictions',
    station?.id ?? '',
  );
  const t = tides.data;
  const state = t ? tideNow(t.extremes, nowMs) : null;
  const byDay = useMemo(() => {
    if (!t) return [];
    const m = new Map<string, TideExtreme[]>();
    for (const e of t.extremes.filter((e) => Date.parse(e.time) > nowMs - 6 * 3_600_000)) {
      const k = fmtDay(e.time, place.tz);
      m.set(k, [...(m.get(k) ?? []), e]);
    }
    return [...m.entries()];
  }, [t, nowMs, place.tz]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Oceans', to: '/oceans' }, { label: 'Tides' }]}
        title="Tide times"
        lede="High and low tides for the next three days at the NOAA tide station nearest you, with the rise and fall of the water through each day."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {stations.error && !stations.data ? (
        <div className="mt-8">
          <ErrorState title="Tide stations are unavailable" message={stations.error.message} onRetry={stations.refresh} />
        </div>
      ) : !mounted || !stations.data ? (
        <LoadingBlock className="mt-8" label="Finding tide stations near you…" />
      ) : !station ? (
        <p className="mt-8 max-w-3xl font-display text-2xl leading-snug">
          No NOAA tide station within 150 km of {place.name}. NOAA predicts tides for US coasts, Hawaii, Alaska, Puerto Rico and US
          territories; choose a coastal place there. For other coasts, see the{' '}
          <Link
            to={`/world-tides${place.id === 'custom' ? `?lat=${place.lat}&lon=${place.lon}&name=${encodeURIComponent(place.name)}` : `?place=${encodeURIComponent(place.id)}`}`}
          >
            worldwide tide estimate
          </Link>
          .
        </p>
      ) : (
        <>
          {list.length > 1 && (
            <label className="mt-8 block max-w-md text-sm">
              <span className="text-muted">Tide station</span>
              <select
                className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base"
                value={station.id}
                onChange={(e) => setChosen(e.target.value)}
              >
                {list.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                    {s.state ? `, ${s.state}` : ''} ({Math.round(s.distanceKm)} km)
                  </option>
                ))}
              </select>
            </label>
          )}

          {tides.loading && !t ? (
            <LoadingBlock className="mt-6" label="Loading tide predictions…" />
          ) : tides.error && !t ? (
            <div className="mt-6">
              <ErrorState title="Tide predictions are unavailable" message={tides.error.message} onRetry={tides.refresh} />
            </div>
          ) : t && state ? (
            <>
              <section aria-labelledby="now-heading" className="mt-6 border-l-4 border-trace bg-surface px-5 py-5">
                <h2 id="now-heading" className="text-sm font-medium text-muted">
                  {station.name}
                  {station.state ? `, ${station.state}` : ''} right now
                </h2>
                <p className="mt-1 font-display text-3xl">
                  {state.rising === null ? 'Tide times' : state.rising ? 'Rising tide' : 'Falling tide'}
                </p>
                <p className="mt-2">
                  {state.nextHigh && `Next high ${fmtTime(state.nextHigh.time, place.tz)} (${both(state.nextHigh.heightM)})`}
                  {state.nextHigh && state.nextLow ? '; ' : ''}
                  {state.nextLow && `next low ${fmtTime(state.nextLow.time, place.tz)} (${both(state.nextLow.heightM)})`}.
                </p>
                <p className="mt-1 text-sm text-muted">
                  {Math.round(station.distanceKm)} km from {place.name}. Times in{' '}
                  {place.tz ? `${place.name}’s time zone` : 'your time zone'}.
                </p>
              </section>

              {t.curve.length > 10 && (
                <section aria-labelledby="chart-heading" className="mt-12">
                  <h2 id="chart-heading" className="text-3xl">
                    The next three days
                  </h2>
                  <div className="mt-5">
                    <TideChart curve={t.curve} extremes={t.extremes} nowMs={nowMs} tz={place.tz} />
                  </div>
                </section>
              )}

              <section aria-labelledby="table-heading" className="mt-12">
                <h2 id="table-heading" className="text-3xl">
                  High and low tides
                </h2>
                <div className="mt-5 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                  {byDay.map(([day, list]) => (
                    <div key={day}>
                      <h3 className="font-display text-xl">{day}</h3>
                      <ul className="mt-2 list-none p-0">
                        {list.map((e) => (
                          <li key={e.time} className="flex justify-between gap-3 border-t border-border py-1.5">
                            <span>
                              <strong className="font-medium">{e.type === 'high' ? 'High' : 'Low'}</strong> {fmtTime(e.time, place.tz)}
                            </span>
                            <span className="tabular-nums text-muted">{ft(e.heightM)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <p className="mt-4 max-w-3xl text-sm text-muted">
                  Heights are above mean lower low water (the average of each day’s lower low tide), the zero on US nautical charts. These
                  are astronomical predictions: wind and storms can push the water higher or lower.
                </p>
              </section>
            </>
          ) : null}
        </>
      )}

      <section aria-labelledby="why-heading" className="mt-16 max-w-3xl">
        <h2 id="why-heading" className="text-3xl">
          Why there are two tides a day
        </h2>
        <p className="mt-3">
          The Moon’s gravity pulls hardest on the side of the Earth facing it and least on the far side, stretching the oceans into two
          bulges. As the Earth turns, most coasts pass through both bulges each day, about 50 minutes later each day because the Moon moves
          along its orbit. The shape of each coast and sea floor changes the timing and size a lot: some places get one tide a day, and the
          Bay of Fundy’s range can exceed 15 m.
        </p>
        <h3 className="mt-8 font-display text-2xl">Spring and neap tides</h3>
        <p className="mt-3">
          Near full and new Moon, the Sun and Moon pull in line and tides are biggest (spring tides, nothing to do with the season). Near
          the quarter Moons they pull at right angles and tides are smallest (neap tides). The biggest of all come when a full or new Moon
          is also close to Earth. See <Link to="/sky">tonight’s Moon phase</Link> and <Link to="/full-moons">the full moon calendar</Link>.
        </p>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Predictions from{' '}
        <a href="https://tidesandcurrents.noaa.gov/" target="_blank" rel="noreferrer">
          NOAA Tides and Currents
        </a>
        . Not for navigation.
      </p>
    </div>
  );
}
