import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { hpaToInHg, loadNwsLocal, pressureWord, tendency } from '../lib/batch7';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { parsePressureSeries, pressureOutlook, type PressurePoint } from '../lib/pressureOutlook';

/** Past two days and the next three, one line, with now marked. */
function OutlookChart({ s, nowMs, tz }: { s: PressurePoint[]; nowMs: number; tz: string | null }) {
  const W = 640,
    H = 170;
  const t0 = nowMs - 48 * 3_600_000,
    t1 = nowMs + 72 * 3_600_000;
  const pts = s.filter((p) => p.t >= t0 && p.t <= t1);
  if (pts.length < 10) return null;
  const lo = Math.min(...pts.map((p) => p.hpa), 1000),
    hi = Math.max(...pts.map((p) => p.hpa), 1025);
  const x = (t: number) => ((t - t0) / (t1 - t0)) * W;
  const y = (v: number) => H - 10 - ((v - lo) / (hi - lo)) * (H - 20);
  const day = (t: number) => new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: tz ?? undefined }).format(new Date(t));
  const ticks = [0, 24, 48, 72, 96, 120].map((h) => t0 + h * 3_600_000);
  const lowest = pts.filter((p) => p.t >= nowMs).reduce((a, b) => (b.hpa < a.hpa ? b : a), pts[pts.length - 1]!);
  return (
    <svg
      viewBox={`0 0 ${W} ${H + 24}`}
      className="w-full max-w-3xl"
      role="img"
      aria-label={`Sea-level pressure from two days ago to three days ahead; lowest ahead ${Math.round(lowest.hpa)} hPa on ${day(lowest.t)}.`}
    >
      {[1000, 1010, 1020, 1030]
        .filter((v) => v >= lo && v <= hi)
        .map((v) => (
          <g key={v}>
            <line x1="0" x2={W} y1={y(v)} y2={y(v)} className="stroke-border" strokeDasharray="3 4" />
            <text x="4" y={y(v) - 3} className="fill-muted text-[11px]">
              {v} hPa
            </text>
          </g>
        ))}
      <polyline
        points={pts
          .filter((p) => p.t <= nowMs)
          .map((p) => `${x(p.t).toFixed(1)},${y(p.hpa).toFixed(1)}`)
          .join(' ')}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      <polyline
        points={pts
          .filter((p) => p.t >= nowMs)
          .map((p) => `${x(p.t).toFixed(1)},${y(p.hpa).toFixed(1)}`)
          .join(' ')}
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="2.5"
        strokeDasharray="6 4"
      />
      <line x1={x(nowMs)} x2={x(nowMs)} y1="0" y2={H} stroke="currentColor" strokeOpacity="0.4" />
      <text x={x(nowMs) + 4} y="12" className="fill-current text-[11px]">
        now
      </text>
      {ticks.map((t, i) => (
        <text key={t} x={x(t)} y={H + 18} textAnchor={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'} className="fill-muted text-[11px]">
          {day(t)}
        </text>
      ))}
    </svg>
  );
}

export default function BarometerPage() {
  usePageTitle('Barometric pressure near me: now and the last two days');
  const nowMs = useNow(10 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(
    useCallback((s: AbortSignal) => loadNwsLocal(place.lat, place.lon, s), [place.lat, place.lon]),
    20 * 60_000,
    'pressure readings',
    `${place.lat},${place.lon}`,
  );
  const obs = useMemo(() => (q.data?.obs ?? []).filter((o) => o.pressHpa !== null && nowMs - o.t < 48 * 3_600_000), [q.data, nowMs]);
  const last = obs[obs.length - 1];
  const tend = q.data ? tendency(q.data.obs) : null;
  const fc = usePolled(
    useCallback(
      async (sig: AbortSignal) => {
        const r = await fetch(
          `${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&hourly=pressure_msl&past_days=2&forecast_days=4&timezone=GMT`,
          { signal: sig },
        );
        if (!r.ok) throw new Error(`Pressure forecast unavailable (HTTP ${r.status})`);
        return parsePressureSeries(await r.json());
      },
      [place.lat, place.lon],
    ),
    60 * 60_000,
    'pressure forecast',
    `fc:${place.lat},${place.lon}`,
  );
  const outlook = fc.data ? pressureOutlook(fc.data, nowMs) : null;
  const when = (t: number) =>
    new Intl.DateTimeFormat('en-US', { weekday: 'long', hour: 'numeric', timeZone: place.tz ?? undefined }).format(new Date(t));
  const fmt = (t: number) =>
    new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: 'numeric', timeZone: place.tz ?? undefined }).format(new Date(t));
  const W = 640,
    H = 180;
  const ps = obs.map((o) => hpaToInHg(o.pressHpa!));
  const lo = Math.min(...ps, 29.7),
    hi = Math.max(...ps, 30.3);
  const x = (t: number) => ((t - (nowMs - 48 * 3_600_000)) / (48 * 3_600_000)) * W;
  const y = (v: number) => H - 10 - ((v - lo) / (hi - lo)) * (H - 20);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Barometer' }]}
        title="Barometric pressure near me"
        lede="Air pressure now at the nearest National Weather Service station and where it is heading over the next three days, for any place, whether it is rising or falling, with what the changes usually mean for the weather."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Reading the barometer…" />}
      {q.error && !q.data && <ErrorState title="Pressure readings are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && (q.data === null || (q.data && !last)) && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">
          No US weather station is reporting pressure near {place.name}; the forecast below covers every place. Station readings cover the
          United States.
        </p>
      )}

      {q.data && last && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {hpaToInHg(last.pressHpa!).toFixed(2)} inHg{tend ? `, ${tend.word}` : ''}
            </h2>
            <p className="mt-1 text-muted">{last.pressHpa!.toFixed(1)} hPa (millibars), adjusted to sea level</p>
            <p className="mt-3">
              {pressureWord(hpaToInHg(last.pressHpa!))}.{' '}
              {tend && tend.word.includes('falling')
                ? 'Falling pressure often means clouds, wind and rain on the way.'
                : tend && tend.word.includes('rising')
                  ? 'Rising pressure usually brings clearing and calmer weather.'
                  : 'Steady pressure usually means the current weather will hold for a while.'}
            </p>
            {q.data.station && (
              <p className="mt-2 text-sm text-muted">
                {q.data.station.name} ({q.data.station.id}), {Math.round(q.data.station.km * 0.621371)} miles away; reading at {fmt(last.t)}
                .
              </p>
            )}
          </section>

          <figure className="mt-8">
            <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full max-w-3xl" role="img" aria-label="Pressure over the last 48 hours.">
              {[29.7, 29.9, 30.1, 30.3]
                .filter((v) => v >= lo && v <= hi)
                .map((v) => (
                  <g key={v}>
                    <line x1="0" x2={W} y1={y(v)} y2={y(v)} className="stroke-border" strokeDasharray="3 4" />
                    <text x="4" y={y(v) - 3} className="fill-muted text-[11px]">
                      {v.toFixed(1)}
                    </text>
                  </g>
                ))}
              <polyline
                points={obs.map((o) => `${x(o.t).toFixed(1)},${y(hpaToInHg(o.pressHpa!)).toFixed(1)}`).join(' ')}
                fill="none"
                stroke="#1f6fb2"
                strokeWidth="2.5"
              />
              <text x="0" y={H + 18} className="fill-muted text-[12px]">
                48 hours ago
              </text>
              <text x={W} y={H + 18} textAnchor="end" className="fill-muted text-[12px]">
                now
              </text>
            </svg>
            <figcaption className="text-sm text-muted">Sea-level pressure in inches of mercury, from hourly readings.</figcaption>
          </figure>
        </>
      )}

      {outlook && fc.data && (
        <section aria-labelledby="ahead-heading" className="mt-12" id="pressure-ahead">
          <h2 id="ahead-heading" className="text-3xl">
            The next three days
          </h2>
          <p className="mt-3 max-w-prose text-lg" id="pressure-outlook">
            Pressure is {outlook.word} ({outlook.change24 >= 0 ? '+' : '−'}
            {Math.abs(outlook.change24).toFixed(0)} hPa, {Math.abs(hpaToInHg(1013 + outlook.change24) - hpaToInHg(1013)).toFixed(2)} inHg).
            {outlook.sharpDrop
              ? ` Watch for a sharp drop of ${outlook.sharpDrop.drop.toFixed(0)} hPa in three hours from about ${when(outlook.sharpDrop.at)}, the sign of a storm or strong front.`
              : ''}
          </p>
          <figure className="mt-4">
            <OutlookChart s={fc.data} nowMs={nowMs} tz={place.tz ?? null} />
            <figcaption className="text-sm text-muted">
              Sea-level pressure in hectopascals: the past two days (solid) and the forecast (dashed), from the Open-Meteo weather model for{' '}
              {place.name}.
            </figcaption>
          </figure>
        </section>
      )}
      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">How to read a barometer</h2>
        <p className="mt-3">
          Normal sea-level pressure is about 29.92 inches (1013 hPa). Highs above about 30.2 inches bring sinking air and fair weather; lows
          below about 29.8 bring rising air, clouds and rain. The trend matters more than the number: a fall of more than 0.06 inches (2
          hPa) in three hours often means a storm is approaching. Readings are adjusted to sea level so places at different heights can be
          compared.
        </p>
        <p className="mt-3">
          Some people with migraines or arthritis say they feel big pressure drops. See the <Link to="/weather">forecast</Link> and{' '}
          <Link to="/wind-forecast">wind forecast</Link> for what comes next.
        </p>
        <p className="mt-3 text-sm text-muted">
          {q.data?.source === 'model'
            ? 'Data: the Open-Meteo weather model (CC BY 4.0) for this spot, past and forecast hours; outside the US there are no NWS station readings.'
            : 'Data: National Weather Service station observations (api.weather.gov), readings preliminary; the three-day outlook from the Open-Meteo weather model (CC BY 4.0).'}
        </p>
      </section>
    </div>
  );
}
