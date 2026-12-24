import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { hpaToInHg, loadNwsLocal, pressureWord, tendency } from '../lib/batch7';

export default function BarometerPage() {
  usePageTitle('Barometric pressure near me: now and the last two days');
  const nowMs = useNow(10 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(useCallback((s: AbortSignal) => loadNwsLocal(place.lat, place.lon, s), [place.lat, place.lon]), 20 * 60_000, 'pressure readings', `${place.lat},${place.lon}`);
  const obs = useMemo(() => (q.data?.obs ?? []).filter((o) => o.pressHpa !== null && nowMs - o.t < 48 * 3_600_000), [q.data, nowMs]);
  const last = obs[obs.length - 1];
  const tend = q.data ? tendency(q.data.obs) : null;
  const fmt = (t: number) => new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: 'numeric', timeZone: place.tz ?? undefined }).format(new Date(t));
  const W = 640, H = 180;
  const ps = obs.map((o) => hpaToInHg(o.pressHpa!));
  const lo = Math.min(...ps, 29.7), hi = Math.max(...ps, 30.3);
  const x = (t: number) => ((t - (nowMs - 48 * 3_600_000)) / (48 * 3_600_000)) * W;
  const y = (v: number) => H - 10 - ((v - lo) / (hi - lo)) * (H - 20);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Barometer' }]}
        title="Barometric pressure near me"
        lede="Air pressure now at the nearest National Weather Service station, whether it is rising or falling, and the last two days on a chart, with what the changes usually mean for the weather."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Reading the barometer…" />}
      {q.error && !q.data && <ErrorState title="Pressure readings are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && (q.data === null || (q.data && !last)) && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">No US weather station is reporting pressure near {place.name}. These readings cover the United States.</p>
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
              {tend && tend.word.includes('falling') ? 'Falling pressure often means clouds, wind and rain on the way.' : tend && tend.word.includes('rising') ? 'Rising pressure usually brings clearing and calmer weather.' : 'Steady pressure usually means the current weather will hold for a while.'}
            </p>
            {q.data.station && <p className="mt-2 text-sm text-muted">{q.data.station.name} ({q.data.station.id}), {Math.round(q.data.station.km * 0.621371)} miles away; reading at {fmt(last.t)}.</p>}
          </section>

          <figure className="mt-8">
            <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full max-w-3xl" role="img" aria-label="Pressure over the last 48 hours.">
              {[29.7, 29.9, 30.1, 30.3].filter((v) => v >= lo && v <= hi).map((v) => (
                <g key={v}>
                  <line x1="0" x2={W} y1={y(v)} y2={y(v)} className="stroke-border" strokeDasharray="3 4" />
                  <text x="4" y={y(v) - 3} className="fill-muted text-[11px]">{v.toFixed(1)}</text>
                </g>
              ))}
              <polyline points={obs.map((o) => `${x(o.t).toFixed(1)},${y(hpaToInHg(o.pressHpa!)).toFixed(1)}`).join(' ')} fill="none" stroke="#1f6fb2" strokeWidth="2.5" />
              <text x="0" y={H + 18} className="fill-muted text-[12px]">48 hours ago</text>
              <text x={W} y={H + 18} textAnchor="end" className="fill-muted text-[12px]">now</text>
            </svg>
            <figcaption className="text-sm text-muted">Sea-level pressure in inches of mercury, from hourly readings.</figcaption>
          </figure>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">How to read a barometer</h2>
        <p className="mt-3">
          Normal sea-level pressure is about 29.92 inches (1013 hPa). Highs above about 30.2 inches bring sinking air and fair weather; lows below about 29.8 bring
          rising air, clouds and rain. The trend matters more than the number: a fall of more than 0.06 inches (2 hPa) in three hours often means a storm is
          approaching. Readings are adjusted to sea level so places at different heights can be compared.
        </p>
        <p className="mt-3">
          Some people with migraines or arthritis say they feel big pressure drops. See the <Link to="/weather">forecast</Link> and <Link to="/wind-forecast">wind forecast</Link> for what comes next.
        </p>
        <p className="mt-3 text-sm text-muted">Data: National Weather Service station observations (api.weather.gov). Readings are preliminary.</p>
      </section>
    </div>
  );
}
