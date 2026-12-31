import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { beaufort, compass16, hourly, kmhToMph, loadNwsLocal } from '../lib/batch7';

export default function WindForecastPage() {
  usePageTitle('Wind forecast near me: speed, gusts and direction by hour');
  const nowMs = useNow(15 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(useCallback((s: AbortSignal) => loadNwsLocal(place.lat, place.lon, s, false), [place.lat, place.lon]), 30 * 60_000, 'wind forecast', `${place.lat},${place.lon}`);
  const rows = useMemo(() => {
    if (!q.data) return [];
    const sp = hourly(q.data.grid.windSpeed ?? [], nowMs, 48), gu = hourly(q.data.grid.windGust ?? [], nowMs, 48), di = hourly(q.data.grid.windDirection ?? [], nowMs, 48);
    return sp.map((s, i) => ({ t: s.t, mph: s.v !== null ? kmhToMph(s.v) : null, gust: gu[i]!.v !== null ? kmhToMph(gu[i]!.v!) : null, dir: di[i]!.v }));
  }, [q.data, nowMs]);
  const valid = rows.filter((r) => r.mph !== null);
  const peak = valid.reduce<(typeof rows)[number] | null>((a, r) => ((r.gust ?? r.mph!) > (a ? a.gust ?? a.mph! : -1) ? r : a), null);
  const fmt = (t: number) => new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: 'numeric', timeZone: place.tz ?? undefined }).format(new Date(t));
  const maxV = Math.max(20, ...valid.map((r) => r.gust ?? r.mph!));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Wind forecast' }]}
        title="Wind forecast near me"
        lede="Hour-by-hour wind speed, gusts and direction for the next two days, anywhere (from the National Weather Service in the US and a global weather model elsewhere), with the windiest time and what each wind speed feels like."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Loading the wind forecast…" />}
      {q.error && !q.data && <ErrorState title="The wind forecast is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && (q.data === null || valid.length === 0) && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">The wind forecast covers the United States. There is none for {place.name}.</p>
      )}

      {peak && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              Windiest: {fmt(peak.t)}, {Math.round(peak.mph!)} mph{peak.gust ? ` gusting ${Math.round(peak.gust)}` : ''}
            </h2>
            <p className="mt-2">
              From the {peak.dir !== null ? compass16(peak.dir) : 'variable direction'}: {beaufort(peak.mph!).label.toLowerCase()} (Beaufort force {beaufort(peak.mph!).force}).
              {(peak.gust ?? 0) >= 45 ? ' Gusts this strong can bring down branches and cause power cuts.' : ''}
            </p>
          </section>

          <figure className="mt-8 overflow-x-auto" role="region" aria-label="Hourly wind chart, scrolls sideways on small screens" tabIndex={0}>
            <svg viewBox={`0 0 ${rows.length * 18} 200`} className="h-52 min-w-[48rem]" role="img" aria-label="Hourly wind speed and gusts for the next 48 hours.">
              {rows.map((r, i) => {
                if (r.mph === null) return null;
                const h = (v: number) => (v / maxV) * 150;
                return (
                  <g key={r.t} transform={`translate(${i * 18 + 9},0)`}>
                    {r.gust !== null && <rect x="-5" y={170 - h(r.gust)} width="10" height={h(r.gust)} fill="#1f6fb2" fillOpacity="0.25" />}
                    <rect x="-5" y={170 - h(r.mph)} width="10" height={h(r.mph)} fill="#1f6fb2" />
                    {r.dir !== null && i % 3 === 0 && (
                      <path d="M0,-6 L4,4 L0,1 L-4,4 Z" transform={`translate(0,${160 - h(r.gust ?? r.mph) - 8}) rotate(${r.dir + 180})`} className="fill-current" />
                    )}
                    {i % 6 === 0 && <text y="192" textAnchor="middle" className="fill-muted text-[11px]">{new Intl.DateTimeFormat('en-US', { hour: 'numeric', timeZone: place.tz ?? undefined }).format(new Date(r.t))}</text>}
                  </g>
                );
              })}
            </svg>
          </figure>
          <p className="text-sm text-muted">Solid bars: average wind; pale bars: gusts; arrows point where the wind is blowing to. Tallest bar {Math.round(maxV)} mph.</p>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What wind speeds feel like</h2>
        <ul className="mt-3 list-disc pl-5">
          <li>Under 8 mph: leaves rustle; you feel it on your face.</li>
          <li>13 to 18 mph: small branches move, dust and loose paper blow about.</li>
          <li>25 to 31 mph: large branches sway; umbrellas are hard to use.</li>
          <li>32 to 46 mph: whole trees move and walking is difficult.</li>
          <li>47 mph and up: branches break and some damage to roofs is possible.</li>
        </ul>
        <p className="mt-3">
          Wind direction is where the wind comes from: a north wind blows from the north. Gusts are short bursts, usually 30 to 50% stronger than the average. See
          also the <Link to="/barometric-pressure">barometer</Link> and <Link to="/alerts">weather alerts</Link> for wind advisories.
        </p>
        {q.data?.source === 'model' ? <p className="mt-3 text-sm text-muted">Outside the US: hourly values from the Open-Meteo weather model (CC BY 4.0) for this spot, not a station reading. Winds are for 10 m (33 ft) above open ground.</p> : <p className="mt-3 text-sm text-muted">Data: National Weather Service forecast grid (2.5 km), converted from km/h. Winds are for 10 m (33 ft) above open ground.</p>}
      </section>
    </div>
  );
}
