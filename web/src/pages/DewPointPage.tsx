import { useCallback, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { cToF, dewComfort, hourly, loadNwsLocal } from '../lib/batch7';
import { COMFORT_BANDS, dewPointC } from '../lib/dewCalc';

function DewCalculator() {
  const id = useId();
  const [unit, setUnit] = useState<'F' | 'C'>('F');
  const [temp, setTemp] = useState('72');
  const [rh, setRh] = useState('50');
  const t = Number(temp), h = Number(rh);
  const ok = temp.trim() !== '' && rh.trim() !== '' && Number.isFinite(t) && Number.isFinite(h) && h > 0 && h <= 100 && (unit === 'F' ? t > -60 && t < 140 : t > -50 && t < 60);
  const tc = unit === 'F' ? ((t - 32) * 5) / 9 : t;
  const dc = ok ? dewPointC(tc, h) : null;
  const switchUnit = (u: 'F' | 'C') => {
    if (u === unit) return;
    if (Number.isFinite(t) && temp.trim() !== '') setTemp(String(Math.round(u === 'C' ? ((t - 32) * 5) / 9 : (t * 9) / 5 + 32)));
    setUnit(u);
  };
  return (
    <section aria-labelledby={`${id}-h`} className="mt-12 max-w-prose">
      <h2 id={`${id}-h`} className="text-2xl">Dew point calculator</h2>
      <p className="mt-2 text-muted">Enter the air temperature and relative humidity, from a thermostat or hygrometer for indoors.</p>
      <div role="group" aria-label="Temperature unit" className="mt-3 flex gap-2">
        {(['F', 'C'] as const).map((u) => (
          <button key={u} type="button" aria-pressed={unit === u} onClick={() => switchUnit(u)} className={`rounded-lg border px-3 py-1.5 ${unit === u ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
            °{u}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-4">
        <label className="flex flex-col text-sm">
          Air temperature (°{unit})
          <input id="dew-temp" inputMode="decimal" value={temp} onChange={(e) => setTemp(e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-bg px-3 py-2 text-base" />
        </label>
        <label className="flex flex-col text-sm">
          Relative humidity (%)
          <input id="dew-rh" inputMode="decimal" value={rh} onChange={(e) => setRh(e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-bg px-3 py-2 text-base" />
        </label>
      </div>
      <p id="dew-result" className="mt-4 text-lg" aria-live="polite">
        {dc === null ? (
          'Enter a temperature and a humidity between 1 and 100%.'
        ) : (
          <>
            Dew point: <strong>{Math.round(unit === 'F' ? cToF(dc) : dc)}°{unit}</strong>
            {unit === 'F' ? ` (${Math.round(dc)}°C)` : ` (${Math.round(cToF(dc))}°F)`}, {dewComfort(cToF(dc)).label.toLowerCase()}. Surfaces colder than that, such as a window or a cold pipe,
            get wet.
          </>
        )}
      </p>
    </section>
  );
}

function ComfortChart() {
  const c = (f: number) => Math.round(((f - 32) * 5) / 9);
  let lo: number | null = null;
  return (
    <section aria-labelledby="comfort-chart-h" className="mt-12 max-w-prose">
      <h2 id="comfort-chart-h" className="text-2xl">Dew point comfort chart</h2>
      <table className="mt-3 w-full text-left">
        <thead>
          <tr className="text-sm text-muted">
            <th scope="col" className="py-1 pr-4 font-normal">Dew point</th>
            <th scope="col" className="py-1 font-normal">How it feels</th>
          </tr>
        </thead>
        <tbody>
          {COMFORT_BANDS.map((b) => {
            const from = lo;
            lo = b.below;
            const range =
              from === null ? `Below ${b.below}°F (${c(b.below!)}°C)` : b.below === null ? `${from}°F (${c(from)}°C) and above` : `${from} to ${b.below - 1}°F (${c(from)} to ${c(b.below) - 1}°C)`;
            return (
              <tr key={b.label} className="border-t border-border">
                <td className="py-2 pr-4 tabular-nums">{range}</td>
                <td className="py-2">
                  <span aria-hidden="true" className="mr-2 inline-block h-3 w-3 rounded-full" style={{ background: dewComfort(b.below === null ? 80 : b.below - 1).tone }} />
                  {b.label}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-2 text-sm text-muted">The same dew point feels the same whatever the temperature: 60°F is about 43% humidity on an 85°F afternoon and 71% in a 70°F room, sticky in both.</p>
    </section>
  );
}

export default function DewPointPage() {
  usePageTitle('Humidity and dew point near me: how muggy will it feel?');
  const nowMs = useNow(15 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(useCallback((s: AbortSignal) => loadNwsLocal(place.lat, place.lon, s), [place.lat, place.lon]), 30 * 60_000, 'humidity', `${place.lat},${place.lon}`);
  const last = q.data ? [...q.data.obs].reverse().find((o) => o.dewC !== null) : undefined;
  const dews = q.data ? hourly(q.data.grid.dewpoint ?? [], nowMs, 48) : [];
  const rhs = q.data ? hourly(q.data.grid.relativeHumidity ?? [], nowMs, 48) : [];
  const days = useMemo(() => {
    const out: { label: string; max: number; min: number }[] = [];
    for (let d = 0; d < 2; d++) {
      const vs = dews.slice(d * 24, d * 24 + 24).map((x) => x.v).filter((v): v is number => v !== null).map(cToF);
      if (vs.length) out.push({ label: d === 0 ? 'Next 24 hours' : 'The 24 hours after', max: Math.max(...vs), min: Math.min(...vs) });
    }
    return out;
  }, [dews]);
  const fmt = (t: number) => new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: 'numeric', timeZone: place.tz ?? undefined }).format(new Date(t));
  const dewF = last ? cToF(last.dewC!) : null;
  const c = dewF !== null ? dewComfort(dewF) : null;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Humidity and dew point' }]}
        title="How humid is it? Dew point and comfort"
        lede="The dew point is the best measure of how muggy it feels. Here it is now for any place (from the nearest weather station in the US), with relative humidity and the comfort forecast for the next two days."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Measuring the humidity…" />}
      {q.error && !q.data && <ErrorState title="Humidity data is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && q.data === null && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">These readings cover the United States. There is no National Weather Service data for {place.name}.</p>
      )}

      {q.data && dewF !== null && c && (
        <section aria-labelledby="sum-heading" className="mt-8 border-l-4 bg-surface px-5 py-5" style={{ borderColor: c.tone }}>
          <h2 id="sum-heading" className="text-2xl">
            Dew point {Math.round(dewF)}°F: {c.label.toLowerCase()}
          </h2>
          <p className="mt-2">
            {last!.tempC !== null ? `Temperature ${Math.round(cToF(last!.tempC))}°F. ` : ''}
            {last!.rh !== null ? `Relative humidity ${Math.round(last!.rh)}%. ` : ''}
            {q.data.source === 'model' ? `Model value for ${fmt(last!.t)}.` : `Reading at ${fmt(last!.t)}${q.data.station ? `, ${q.data.station.name}` : ''}.`}
          </p>
        </section>
      )}

      {days.length > 0 && (
        <section aria-labelledby="fc-heading" className="mt-10">
          <h2 id="fc-heading" className="text-2xl">Coming up</h2>
          <ul className="mt-3 max-w-2xl list-none p-0">
            {days.map((d) => (
              <li key={d.label} className="flex flex-wrap justify-between gap-2 border-t border-border py-3">
                <span>{d.label}</span>
                <span>
                  Dew point {Math.round(d.min)}–{Math.round(d.max)}°F, <strong>{dewComfort(d.max).label.toLowerCase()}</strong> at worst
                </span>
              </li>
            ))}
          </ul>
          {rhs.some((r) => r.v !== null) && (
            <p className="mt-2 text-sm text-muted">Relative humidity will range from {Math.round(Math.min(...rhs.map((r) => r.v ?? 100)))}% to {Math.round(Math.max(...rhs.map((r) => r.v ?? 0)))}% over the next two days.</p>
          )}
        </section>
      )}

      <DewCalculator />
      <ComfortChart />

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why dew point beats relative humidity</h2>
        <p className="mt-3">
          Relative humidity compares the moisture in the air with the most it could hold at the current temperature, so it changes all day as the air warms and cools:
          a cool morning can show 90% and still feel crisp. The dew point is the actual amount of moisture, so it tells you how sticky it feels. Below 55°F is
          comfortable for most people, 60s feel sticky to muggy, and 70 or more is oppressive.
        </p>
        <p className="mt-3">
          The dew point is also the temperature the air would need to cool to for dew or fog to form. See <Link to="/fog-visibility">fog and visibility</Link>, <Link to="/heat-risk">heat risk</Link> and the <Link to="/weather">forecast</Link>.
        </p>
        {q.data?.source === 'model' ? <p className="mt-3 text-sm text-muted">Outside the US: hourly values from the Open-Meteo weather model (CC BY 4.0) for this spot, not a station reading.</p> : <p className="mt-3 text-sm text-muted">Data: National Weather Service station observations and forecast grid. Comfort scale as used in NWS outreach; people feel humidity differently.</p>}
      </section>
    </div>
  );
}
