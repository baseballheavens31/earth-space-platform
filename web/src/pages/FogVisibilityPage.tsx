import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { cToF, hourly, loadNwsLocal, visWord } from '../lib/batch7';

const miles = (m: number) => {
  const mi = m / 1609.344;
  return mi < 1 ? `${mi < 0.13 ? 'under 1/8' : mi < 0.38 ? '1/4' : mi < 0.63 ? '1/2' : '3/4'} mile` : `${Math.round(mi)} mile${Math.round(mi) === 1 ? "" : "s"}`;
};

export default function FogVisibilityPage() {
  usePageTitle('Fog and visibility near me: now and the next two days');
  const nowMs = useNow(15 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(useCallback((s: AbortSignal) => loadNwsLocal(place.lat, place.lon, s), [place.lat, place.lon]), 30 * 60_000, 'visibility', `${place.lat},${place.lon}`);
  const last = q.data ? [...q.data.obs].reverse().find((o) => o.visM !== null) : undefined;
  const fc = q.data ? hourly(q.data.grid.visibility ?? [], nowMs, 48) : [];
  const foggy = fc.filter((h) => h.v !== null && h.v < 1609.344);
  const fmt = (t: number) => new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: 'numeric', timeZone: place.tz ?? undefined }).format(new Date(t));
  const spread = last && last.tempC !== null && last.dewC !== null ? cToF(last.tempC) - cToF(last.dewC) : null;
  // Group consecutive foggy hours into spells.
  const spells = useMemo(() => {
    const out: { start: number; end: number; minM: number }[] = [];
    for (const h of foggy) {
      const prev = out[out.length - 1];
      if (prev && h.t - prev.end <= 3_600_000) { prev.end = h.t; prev.minM = Math.min(prev.minM, h.v!); }
      else out.push({ start: h.t, end: h.t, minM: h.v! });
    }
    return out;
  }, [foggy]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Fog and visibility' }]}
        title="Fog and visibility near me"
        lede="How far you can see right now and when fog is expected over the next two days, anywhere: from the nearest weather station and the National Weather Service in the US, and a global weather model elsewhere."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Checking visibility…" />}
      {q.error && !q.data && <ErrorState title="Visibility data is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && q.data === null && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">These readings cover the United States. There is no National Weather Service data for {place.name}.</p>
      )}

      {q.data && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {last ? `${visWord(last.visM!)}: visibility ${miles(last.visM!)}` : 'No visibility reading right now'}
            </h2>
            {last && (
              <p className="mt-2">
                {spread !== null ? `The air is ${Math.round(spread)}°F above its dew point${spread <= 3 ? ', close enough for fog to form if it cools a little more' : ''}. ` : ''}
                {q.data.source === 'model' ? `Model value for ${fmt(last.t)}.` : `Reading at ${fmt(last.t)}${q.data.station ? `, ${q.data.station.name}` : ''}.`}
              </p>
            )}
          </section>

          <section aria-labelledby="fc-heading" className="mt-10 max-w-2xl">
            <h2 id="fc-heading" className="text-2xl">Fog in the forecast</h2>
            {spells.length === 0 ? (
              <p className="mt-2">{fc.some((h) => h.v !== null) ? 'No fog is expected in the next two days.' : 'The visibility forecast is not available here.'}</p>
            ) : (
              <ul className="mt-3 list-none p-0">
                {spells.map((s) => (
                  <li key={s.start} className="border-t border-border py-3">
                    <span className="font-medium">{fmt(s.start)}{s.end > s.start ? ` to ${fmt(s.end + 3_600_000)}` : ''}</span>: {visWord(s.minM).toLowerCase()}, down to {miles(s.minM)}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">About fog</h2>
        <p className="mt-3">
          Fog is a cloud at ground level. It forms when air cools to its dew point, most often on clear, calm nights, in valleys and near water. The National Weather
          Service issues a dense fog advisory when visibility falls to a quarter of a mile or less across a wide area.
        </p>
        <p className="mt-3">
          Driving in fog: use low beams (high beams reflect back), slow down, leave extra room, and never stop in a travel lane. See <Link to="/dew-point">humidity and dew point</Link> and <Link to="/alerts">weather alerts</Link>.
        </p>
        {q.data?.source === 'model' ? <p className="mt-3 text-sm text-muted">Outside the US: hourly values from the Open-Meteo weather model (CC BY 4.0) for this spot, not a station reading.</p> : <p className="mt-3 text-sm text-muted">Data: National Weather Service station observations and the forecast grid’s visibility layer.</p>}
      </section>
    </div>
  );
}
