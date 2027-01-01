import { useCallback, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { hourly, loadNwsLocal } from '../lib/batch7';
import { cToF, fToC, pressureAtHpa, wetBulbBand, wetBulbC, wetBulbTableC, wetBulbTableF, WET_BULB_BANDS } from '../lib/wetBulb';

const both = (c: number, fFirst: boolean) => (fFirst ? `${Math.round(cToF(c))}°F (${Math.round(c)}°C)` : `${Math.round(c)}°C (${Math.round(cToF(c))}°F)`);

function Calculator() {
  const id = useId();
  const [unit, setUnit] = useState<'F' | 'C'>('F');
  const [temp, setTemp] = useState('95');
  const [rh, setRh] = useState('50');
  const [elev, setElev] = useState('0');
  const t = Number(temp), h = Number(rh), z = Number(elev || '0');
  const tc = unit === 'F' ? fToC(t) : t;
  const zm = unit === 'F' ? z * 0.3048 : z;
  const okElev = Number.isFinite(zm) && zm >= -400 && zm <= 6000;
  const w = temp.trim() !== '' && rh.trim() !== '' && okElev ? wetBulbC(tc, h, pressureAtHpa(zm)) : null;
  const band = w !== null ? wetBulbBand(w) : null;
  const switchUnit = (u: 'F' | 'C') => {
    if (u === unit) return;
    if (temp.trim() !== '' && Number.isFinite(t)) setTemp(String(Math.round(u === 'C' ? fToC(t) : cToF(t))));
    if (elev.trim() !== '' && Number.isFinite(z)) setElev(String(Math.round(u === 'C' ? z * 0.3048 : z / 0.3048)));
    setUnit(u);
  };
  const input = 'mt-1 w-32 rounded-lg border border-border bg-bg px-3 py-2 text-base';
  return (
    <section aria-labelledby={`${id}-h`} className="mt-8 max-w-prose border border-border bg-surface px-5 py-5">
      <h2 id={`${id}-h`} className="text-2xl">
        Wet bulb temperature calculator
      </h2>
      <p className="mt-2 text-muted">Enter the air temperature and relative humidity. Elevation is optional: thinner air gives a slightly lower wet bulb.</p>
      <div role="group" aria-label="Units" className="mt-3 flex gap-2">
        {(['F', 'C'] as const).map((u) => (
          <button key={u} type="button" aria-pressed={unit === u} onClick={() => switchUnit(u)} className={`rounded-lg border px-3 py-1.5 ${unit === u ? 'border-accent bg-bg font-medium' : 'border-border'}`}>
            °{u}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-4">
        <label className="flex flex-col text-sm">
          Air temperature (°{unit})
          <input id="wb-temp" inputMode="decimal" value={temp} onChange={(e) => setTemp(e.target.value)} className={input} />
        </label>
        <label className="flex flex-col text-sm">
          Relative humidity (%)
          <input id="wb-rh" inputMode="decimal" value={rh} onChange={(e) => setRh(e.target.value)} className={input} />
        </label>
        <label className="flex flex-col text-sm">
          Elevation ({unit === 'F' ? 'feet' : 'metres'})
          <input id="wb-elev" inputMode="decimal" value={elev} onChange={(e) => setElev(e.target.value)} className={input} />
        </label>
      </div>
      <p id="wb-result" className="mt-4 text-lg" aria-live="polite">
        {w === null || !band ? (
          'Enter a temperature from −58 to 140 °F (−50 to 60 °C), a humidity from 1 to 100% and an elevation under 20,000 ft (6,000 m).'
        ) : (
          <>
            Wet bulb temperature: <strong>{both(w, unit === 'F')}</strong>. {band.label}: {band.meaning}
          </>
        )}
      </p>
    </section>
  );
}

function WetBulbChart() {
  const [unit, setUnit] = useState<'F' | 'C'>('F');
  const rows = useMemo(() => (unit === 'F' ? wetBulbTableF().map((r) => ({ t: r.tF, cells: r.cells.map((c) => ({ rh: c.rh, w: c.wF, c: fToC(c.wF) })) })) : wetBulbTableC().map((r) => ({ t: r.tC, cells: r.cells.map((c) => ({ rh: c.rh, w: c.wC, c: c.wC })) }))), [unit]);
  return (
    <section aria-labelledby="wb-chart-h" className="mt-12">
      <h2 id="wb-chart-h" className="text-2xl">
        Wet bulb temperature chart
      </h2>
      <p className="mt-2 max-w-prose text-muted">
        Wet bulb temperature for each air temperature and humidity at sea level, rounded to the nearest degree. Cells are coloured by the bands below.
      </p>
      <div role="group" aria-label="Chart units" className="mt-3 flex gap-2">
        {(['F', 'C'] as const).map((u) => (
          <button key={u} type="button" aria-pressed={unit === u} onClick={() => setUnit(u)} className={`rounded-lg border px-3 py-1.5 ${unit === u ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
            °{u}
          </button>
        ))}
      </div>
      <div className="mt-3 overflow-x-auto" role="region" tabIndex={0} aria-label="Wet bulb chart by air temperature and humidity">
        <table className="border-collapse text-center text-sm tabular-nums">
          <caption className="sr-only">Wet bulb temperature in °{unit} by air temperature (rows) and relative humidity (columns)</caption>
          <thead>
            <tr>
              <th scope="col" className="px-2 py-1 text-left font-medium">
                Air °{unit} \ humidity
              </th>
              {rows[0]!.cells.map((c) => (
                <th key={c.rh} scope="col" className="px-2 py-1 font-medium">
                  {c.rh}%
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.t}>
                <th scope="row" className="px-2 py-1 text-left font-medium">
                  {r.t}°
                </th>
                {r.cells.map((c) => {
                  const b = wetBulbBand(c.c);
                  return (
                    <td key={c.rh} className="border border-bg px-2 py-1 text-white" style={{ background: b.color }} title={b.label}>
                      {c.w}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function WetBulbPage() {
  usePageTitle('Wet bulb temperature: calculator and forecast near me');
  const nowMs = useNow(15 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(useCallback((s: AbortSignal) => loadNwsLocal(place.lat, place.lon, s), [place.lat, place.lon]), 30 * 60_000, 'wet bulb', `${place.lat},${place.lon}`);
  const last = q.data ? [...q.data.obs].reverse().find((o) => o.tempC !== null && o.rh !== null) : undefined;
  const wNow = last ? wetBulbC(last.tempC!, last.rh!) : null;
  const hours = useMemo(() => {
    if (!q.data) return [];
    const ts = hourly(q.data.grid.temperature ?? [], nowMs, 48);
    const hs = hourly(q.data.grid.relativeHumidity ?? [], nowMs, 48);
    return ts.map((x, i) => {
      const rh = hs[i]?.v ?? null;
      return { t: x.t, temp: x.v, rh, w: x.v !== null && rh !== null ? wetBulbC(x.v, rh) : null };
    });
  }, [q.data, nowMs]);
  const peak = hours.reduce<(typeof hours)[number] | null>((best, h) => (h.w !== null && (best === null || h.w > best.w!) ? h : best), null);
  const fmt = (t: number) => new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: 'numeric', timeZone: place.tz ?? undefined }).format(new Date(t));
  const every3 = hours.filter((_, i) => i % 3 === 0 && i > 0);
  const band = wNow !== null ? wetBulbBand(wNow) : null;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Wet bulb temperature' }]}
        title="Wet bulb temperature"
        lede="Wet bulb temperature is the coolest that evaporation can bring air, or sweaty skin, down to. It combines heat and humidity: when it is high, sweat stops cooling you. Work it out below, and see it now and for the next 48 hours where you are."
      />
      <Calculator />

      <PlacePicker place={place} setPlace={setPlace} now={now} />
      {q.loading && !q.data && <LoadingBlock label="Loading temperature and humidity…" />}
      {q.error && !q.data && <ErrorState title="Temperature and humidity are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && q.data === null && <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">There is no forecast for {place.name} right now.</p>}

      {wNow !== null && band && last && (
        <section aria-labelledby="wb-now-h" className="mt-8 max-w-prose border-l-4 bg-surface px-5 py-5" style={{ borderColor: band.color }}>
          <h2 id="wb-now-h" className="text-2xl">
            Wet bulb temperature now in {place.name}: {both(wNow, true)}
          </h2>
          <p className="mt-2">
            {band.label}. Air {Math.round(cToF(last.tempC!))}°F ({Math.round(last.tempC!)}°C), humidity {Math.round(last.rh!)}%,{' '}
            {q.data?.source === 'model' ? `weather model, ${fmt(last.t)}` : `measured ${fmt(last.t)}${q.data?.station ? ` at ${q.data.station.name}` : ''}`}.
          </p>
          {peak && peak.w !== null && (
            <p className="mt-2">
              Highest in the next 48 hours: {both(peak.w, true)} around {fmt(peak.t)} ({wetBulbBand(peak.w).label.toLowerCase()}).
            </p>
          )}
        </section>
      )}

      {every3.some((h) => h.w !== null) && (
        <section aria-labelledby="wb-fc-h" className="mt-10 max-w-2xl">
          <h2 id="wb-fc-h" className="text-2xl">
            Wet bulb forecast, next 48 hours
          </h2>
          <p className="mt-2 text-muted">Every three hours, worked out from the forecast temperature and humidity.</p>
          <div className="mt-3 overflow-x-auto" role="region" tabIndex={0} aria-label="Wet bulb forecast table">
            <table className="w-full border-collapse text-left tabular-nums">
              <thead>
                <tr className="border-b border-border text-sm text-muted">
                  <th scope="col" className="py-2 pr-3 font-medium">Time</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Air</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Humidity</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Wet bulb</th>
                  <th scope="col" className="py-2 font-medium">Feels</th>
                </tr>
              </thead>
              <tbody>
                {every3.map((h) => (
                  <tr key={h.t} className="border-b border-border">
                    <th scope="row" className="py-2 pr-3 font-normal">{fmt(h.t)}</th>
                    <td className="py-2 pr-3">{h.temp !== null ? `${Math.round(cToF(h.temp))}°F` : '—'}</td>
                    <td className="py-2 pr-3">{h.rh !== null ? `${Math.round(h.rh)}%` : '—'}</td>
                    <td className="py-2 pr-3 font-medium">{h.w !== null ? both(h.w, true) : '—'}</td>
                    <td className="py-2">{h.w !== null ? wetBulbBand(h.w).label : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section aria-labelledby="wb-bands-h" className="mt-12 max-w-prose">
        <h2 id="wb-bands-h" className="text-2xl">
          What wet bulb temperatures mean
        </h2>
        <ul className="mt-3 space-y-3">
          {WET_BULB_BANDS.map((b, i) => {
            const upper = WET_BULB_BANDS[i - 1]?.min;
            const range = b.min === -Infinity ? `Below ${both(upper!, true)}` : upper === undefined ? `${both(b.min, true)} and above` : `${both(b.min, true)} to ${both(upper, true)}`;
            return (
              <li key={b.label} className="border-l-4 pl-3" style={{ borderColor: b.color }}>
                <strong>{b.label}</strong> ({range}): {b.meaning}
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-sm text-muted">
          These are plain-language bands, not an official warning scale. For official heat warnings follow your national weather service; in the US, see the{' '}
          <Link to="/heat-risk">HeatRisk forecast</Link>.
        </p>
      </section>

      <WetBulbChart />

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why 35 °C matters</h2>
        <p className="mt-3">
          Your body sheds heat by sweating, and sweat can only evaporate into air that is cooler than your skin’s wet bulb. Skin sits at about 35 °C (95 °F). In 2010,
          Steven Sherwood and Matthew Huber worked out that a wet bulb of 35 °C held for about six hours would be fatal even for a fit person resting in the shade with a
          fan. A 2022 Penn State study of young, healthy volunteers in a heat chamber found the real limit lower, near 31 °C (88 °F) in humid heat, and lower still in
          hot, dry air.
        </p>
        <p className="mt-3">
          Readings near 35 °C have been measured only briefly, in a few places such as the Persian Gulf coast and Pakistan’s Indus valley. On most humid summer days,
          the eastern US tops out at a wet bulb of about 24 to 27 °C (75 to 81 °F).
        </p>
        <h2 className="mt-8 text-2xl">Wet bulb, heat index and WBGT</h2>
        <p className="mt-3">
          The <Link to="/feels-like-temperature">heat index</Link> is how hot humid air feels, and is always higher than the air temperature. The wet bulb is always at
          or below the air temperature, and equals it only at 100% humidity. The wet bulb globe temperature (WBGT) used by coaches, the military and workplaces adds sun
          and wind to the wet bulb; its numbers run on a different scale, so a WBGT of 30 °C is not the same as a wet bulb of 30 °C.
        </p>
        <p className="mt-3">
          The wet bulb always lies between the <Link to="/dew-point">dew point</Link> and the air temperature.
        </p>
        <p className="mt-3 text-sm text-muted">
          How it is worked out: the psychrometer equation, solved for the wet bulb, with the saturation vapour pressure formula of Bolton (1980), as on the US National
          Weather Service’s weather calculator; it agrees with Stull’s 2011 formula to within about 1 °C. Forecast and readings: US National Weather Service stations and
          forecast grid; outside the US, the Open-Meteo weather model (CC BY 4.0). Forecast wet bulbs assume sea-level pressure, which at high elevation reads up to
          about 1 °C too warm.
        </p>
      </section>
    </div>
  );
}
