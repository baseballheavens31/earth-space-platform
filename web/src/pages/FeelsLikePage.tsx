import { useEffect, useId, useState, type CSSProperties } from 'react';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { cityName } from '../i18n/places';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { cToF, coldLevel, fToC, heatIndexC, heatLevel, windChill } from '../lib/feelsLike';
import { CHART_C, CHART_F, CHART_KMH, CHART_MPH } from '../lib/windChill';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { FEELS_LIKE_MESSAGES } from '../i18n/messages/feelsLike';

type Units = 'metric' | 'imperial';
const HUMIDITY = [40, 50, 60, 70, 80, 90, 100];
const HEAT_C = [27, 29, 31, 33, 35, 37, 39, 41, 43];
const HEAT_F = [80, 84, 88, 92, 96, 100, 104, 108];
/** Wind chill chart laid out like the NWS one (lib/windChill.ts): °F columns 40 to -45, 5 to 60 mph; metric 5 to -45 °C, 10 to 100 km/h. */
const COLD_C = CHART_C;
const COLD_F = CHART_F;
const WIND_KMH = CHART_KMH;
const WIND_MPH = CHART_MPH;
/** NWS heat index chart colours, with dark text on each. */
const HEAT_CELL = {
  caution: 'bg-[#fff59d] text-[#2b2600]',
  extremeCaution: 'bg-[#ffcc80] text-[#2b1600]',
  danger: 'bg-[#ef7a5a] text-[#1f0700]',
  extremeDanger: 'bg-[#c62828] text-white',
} as const;
const COLD_CELL = {
  cold: 'bg-[#cfe3f7] text-[#0b2239]',
  frost30: 'bg-[#8fbbe8] text-[#071a2e]',
  frost10: 'bg-[#2f6db3] text-white',
  frost5: 'bg-[#1f4e8c] text-white',
} as const;
/** Frostbite bands are also told apart by pattern, not colour alone: plain, stripes, cross-hatching. */
const COLD_PATTERN: Partial<Record<keyof typeof COLD_CELL, CSSProperties>> = {
  frost10: { backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.28) 0 2px, transparent 2px 7px)' },
  frost5: {
    backgroundImage:
      'repeating-linear-gradient(45deg, rgba(255,255,255,0.3) 0 2px, transparent 2px 7px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.3) 0 2px, transparent 2px 7px)',
  },
};
type Now = { place: string; time: string; tC: number; kmh: number };
const num = (s: string) => {
  const n = Number(s.replace(',', '.'));
  return s.trim() !== '' && Number.isFinite(n) ? n : null;
};

export default function FeelsLikePage() {
  const { locale, f } = useI18n();
  const m = FEELS_LIKE_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const id = useId();
  const [units, setUnits] = useState<Units>(locale === 'en' ? 'imperial' : 'metric');
  const [temp, setTemp] = useState(locale === 'en' ? '20' : '-5');
  const [wind, setWind] = useState(locale === 'en' ? '15' : '25');
  const [rh, setRh] = useState('60');

  const { place, setPlace } = usePlace();
  const now = new Date(useNow(60_000));
  const [wx, setWx] = useState<'idle' | 'loading' | 'error' | string>('idle');
  const useWeather = () => {
    setWx('loading');
    fetch(
      `${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto`,
    )
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const c = (
          (await r.json()) as { current?: { time: string; temperature_2m: number; relative_humidity_2m: number; wind_speed_10m: number } }
        ).current;
        if (!c) throw new Error('empty');
        setTemp(String(Math.round(units === 'imperial' ? cToF(c.temperature_2m) : c.temperature_2m)));
        setWind(String(Math.round(units === 'imperial' ? c.wind_speed_10m / 1.609344 : c.wind_speed_10m)));
        setRh(String(Math.round(c.relative_humidity_2m)));
        const when = new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : LOCALES[locale].intl, {
          hour: 'numeric',
          minute: '2-digit',
          timeZone: 'UTC',
          ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
        }).format(new Date(`${c.time}:00Z`));
        setWx(m.filledFrom(place.id === 'custom' ? place.name : cityName(place.name, locale), when));
      })
      .catch(() => setWx('error'));
  };

  const [now0, setNow0] = useState<Now | 'loading' | 'error'>('loading');
  const placeLabel = place.id === 'custom' ? place.name : cityName(place.name, locale);
  useEffect(() => {
    let gone = false;
    setNow0('loading');
    fetch(
      `${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto`,
    )
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const c = ((await r.json()) as { current?: { time: string; temperature_2m: number; wind_speed_10m: number } }).current;
        if (!c || !Number.isFinite(c.temperature_2m) || !Number.isFinite(c.wind_speed_10m)) throw new Error('empty');
        const time = new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : LOCALES[locale].intl, {
          hour: 'numeric',
          minute: '2-digit',
          timeZone: 'UTC',
          ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
        }).format(new Date(`${c.time}:00Z`));
        if (!gone) setNow0({ place: placeLabel, time, tC: c.temperature_2m, kmh: c.wind_speed_10m });
      })
      .catch(() => !gone && setNow0('error'));
    return () => {
      gone = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place.lat, place.lon, locale]);

  const switchUnits = (u: Units) => {
    if (u === units) return;
    const t = num(temp),
      w = num(wind);
    if (t != null) setTemp(String(Math.round(u === 'imperial' ? cToF(t) : fToC(t))));
    if (w != null) setWind(String(Math.round(u === 'imperial' ? w / 1.609344 : w * 1.609344)));
    setUnits(u);
  };

  const t = num(temp),
    w = num(wind),
    h = num(rh);
  const tC = t == null ? null : units === 'imperial' ? fToC(t) : t;
  const wK = w == null ? null : units === 'imperial' ? w * 1.609344 : w;
  const wc = tC != null && wK != null ? windChill(tC, wK) : null;
  const hi = tC != null && h != null && h >= 0 && h <= 100 ? heatIndexC(tC, h) : null;
  const shown = (c: number) => (units === 'imperial' ? `${f.int(Math.round(cToF(c)) || 0)} °F` : `${f.int(Math.round(c) || 0)} °C`);
  const field = 'mt-1 w-32 rounded-lg border border-border bg-surface px-3 py-2 text-lg tabular-nums';

  let result: { value: number; why: string; note: string | null } | null = null;
  const inRange = tC != null && tC >= -60 && tC <= 50;
  if (tC != null && inRange) {
    if (tC <= 10 && wc != null && wK != null) {
      const lv = coldLevel(tC, wK);
      result = { value: wc, why: m.byWind, note: lv ? m.cold[lv] : null };
    } else if (hi != null) {
      const lv = heatLevel(cToF(hi));
      result = { value: hi, why: m.byHeat, note: lv ? m.heat[lv] : null };
    }
  }
  const explain = tC == null ? null : !inRange ? m.outOfRange : result ? null : tC <= 10 ? m.calmNote : tC < 26.7 ? m.same : null;

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <form className="mt-6 flex flex-wrap items-end gap-6" onSubmit={(e) => e.preventDefault()}>
        <fieldset>
          <legend className="text-sm">{m.unitsLabel}</legend>
          <div className="mt-1 flex gap-1.5">
            {(['metric', 'imperial'] as const).map((u) => (
              <button
                key={u}
                type="button"
                aria-pressed={units === u}
                onClick={() => switchUnits(u)}
                className={`rounded-full border px-3 py-1.5 text-sm ${units === u ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
              >
                {m[u]}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="text-sm" htmlFor={`${id}-t`}>
          {m.tempLabel} ({units === 'imperial' ? '°F' : '°C'})
          <input id={`${id}-t`} inputMode="decimal" value={temp} onChange={(e) => setTemp(e.target.value)} className={`${field} block`} />
        </label>
        <label className="text-sm" htmlFor={`${id}-w`}>
          {m.windLabel} ({units === 'imperial' ? 'mph' : 'km/h'})
          <input id={`${id}-w`} inputMode="decimal" value={wind} onChange={(e) => setWind(e.target.value)} className={`${field} block`} />
        </label>
        <label className="text-sm" htmlFor={`${id}-h`}>
          {m.humidityLabel}
          <input id={`${id}-h`} inputMode="decimal" value={rh} onChange={(e) => setRh(e.target.value)} className={`${field} block`} />
        </label>
      </form>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={useWeather}
          className="rounded-full border border-border px-3 py-1.5 text-sm hover:border-accent"
          id="use-weather"
        >
          {m.useWeather}
        </button>
        <span className="text-sm text-muted" aria-live="polite" id="weather-note">
          {wx === 'loading'
            ? m.weatherLoading
            : wx === 'error'
              ? m.weatherFailed
              : wx === 'idle'
                ? place.id === 'custom'
                  ? place.name
                  : cityName(place.name, locale)
                : wx}
        </span>
      </div>
      <details className="mt-2">
        <summary className="cursor-pointer text-sm">{m.changePlace}</summary>
        <div className="mt-2">
          <PlacePicker place={place} setPlace={setPlace} now={now} />
        </div>
      </details>

      <section aria-live="polite" id="feels-result" className="mt-8 max-w-prose">
        {result && (
          <>
            <p className="font-display text-4xl">{m.feelsLike(shown(result.value))}</p>
            <p className="mt-2">{result.why}</p>
            {result.note && <p className="mt-2 font-medium">{result.note}</p>}
          </>
        )}
        {explain && <p className="font-display text-xl">{explain}</p>}
      </section>

      <section aria-labelledby="frost-now" className="mt-8 max-w-prose" id="frost-now-section">
        <h2 id="frost-now" className="text-xl">
          {m.nowHeading}
        </h2>
        <div aria-live="polite" id="frost-now-result" className="mt-2">
          {now0 === 'loading' ? (
            <p className="text-muted">{m.weatherLoading}</p>
          ) : now0 === 'error' ? (
            <p className="text-muted">{m.weatherFailed}</p>
          ) : (
            (() => {
              const nwc = windChill(now0.tC, now0.kmh);
              const lv = coldLevel(now0.tC, now0.kmh);
              const wind = units === 'imperial' ? `${f.int(Math.round(now0.kmh / 1.609344))} mph` : `${f.int(Math.round(now0.kmh))} km/h`;
              return (
                <>
                  <p>{m.nowLine(now0.place, now0.time, shown(now0.tC), wind)}</p>
                  {nwc == null ? (
                    <p className="mt-1">{m.nowNoChill}</p>
                  ) : (
                    <>
                      <p className="mt-1 font-display text-2xl">{m.nowChill(shown(nwc))}</p>
                      <p className="mt-1 font-medium">{lv && lv !== 'cold' ? m.cold[lv] : m.nowNoFrost}</p>
                    </>
                  )}
                </>
              );
            })()
          )}
        </div>
      </section>

      <section aria-labelledby="heat-chart" className="mt-12">
        <h2 id="heat-chart" className="text-xl">
          {m.heatChartHeading}
        </h2>
        <p className="mt-1 max-w-prose text-muted">{m.heatChartLede}</p>
        <div className="mt-3 overflow-x-auto" tabIndex={0} aria-labelledby="heat-chart">
          <table className="text-center text-sm tabular-nums" id="heat-table">
            <caption className="sr-only">{m.heatChartHeading}</caption>
            <thead>
              <tr>
                <th scope="col" className="px-2 py-1 text-left font-normal text-muted">
                  {m.airTemp} \ {m.humidity}
                </th>
                {HUMIDITY.map((r) => (
                  <th key={r} scope="col" className="px-2 py-1 font-normal text-muted">
                    {f.pct(r / 100)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(units === 'imperial' ? HEAT_F.map(fToC) : HEAT_C).map((c) => (
                <tr key={c}>
                  <th scope="row" className="px-2 py-1 text-left font-medium">
                    {shown(c)}
                  </th>
                  {HUMIDITY.map((r) => {
                    const v = heatIndexC(c, r);
                    const lv = v == null ? null : heatLevel(cToF(v));
                    const here = tC != null && h != null && Math.abs(c - tC) < (units === 'imperial' ? 1.2 : 1.1) && Math.abs(r - h) < 5;
                    return (
                      <td
                        key={r}
                        className={`px-2 py-1 ${lv ? HEAT_CELL[lv] : ''} ${here ? 'outline outline-2 outline-current' : ''}`}
                        title={lv ? m.heatShort[lv] : undefined}
                      >
                        {v == null ? '—' : units === 'imperial' ? f.int(Math.round(cToF(v)) || 0) : f.int(Math.round(v) || 0)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="mt-2 flex flex-wrap gap-3 text-sm">
          {(['caution', 'extremeCaution', 'danger', 'extremeDanger'] as const).map((lv) => (
            <li key={lv} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`inline-block h-3 w-3 rounded-sm ${HEAT_CELL[lv]}`} />
              {m.heatShort[lv]}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="wind-chart" className="mt-10">
        <h2 id="wind-chart" className="text-xl">
          {m.windChartHeading}
        </h2>
        <p className="mt-1 max-w-prose text-muted">{m.windChartLede}</p>
        <div className="mt-3 overflow-x-auto" tabIndex={0} aria-labelledby="wind-chart">
          <table className="text-center text-sm tabular-nums" id="wind-table">
            <caption className="sr-only">{m.windChartHeading}</caption>
            <thead>
              <tr>
                <th scope="col" className="px-2 py-1 text-left font-normal text-muted">
                  {m.windSpeed} \ {m.airTemp}
                </th>
                {(units === 'imperial' ? COLD_F.map(fToC) : COLD_C).map((c) => (
                  <th key={c} scope="col" className="px-2 py-1 font-normal text-muted">
                    {shown(c)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(units === 'imperial' ? WIND_MPH.map((x) => x * 1.609344) : WIND_KMH).map((k) => (
                <tr key={k}>
                  <th scope="row" className="px-2 py-1 text-left font-medium">
                    {units === 'imperial' ? `${f.int(Math.round(k / 1.609344))} mph` : `${f.int(Math.round(k))} km/h`}
                  </th>
                  {(units === 'imperial' ? COLD_F.map(fToC) : COLD_C).map((c) => {
                    const v = windChill(c, k);
                    const lv = v == null ? null : coldLevel(c, k);
                    const here =
                      tC != null &&
                      wK != null &&
                      Math.abs(c - tC) < (units === 'imperial' ? 1.39 : 2.5) &&
                      Math.abs(k - wK) < (units === 'imperial' ? 4.03 : 5);
                    return (
                      <td
                        key={c}
                        className={`px-2 py-1 ${lv ? COLD_CELL[lv] : ''} ${here ? 'outline outline-2 outline-current' : ''}`}
                        style={lv ? COLD_PATTERN[lv] : undefined}
                        title={lv ? m.coldShort[lv] : undefined}
                      >
                        {v == null ? '—' : units === 'imperial' ? f.int(Math.round(cToF(v)) || 0) : f.int(Math.round(v) || 0)}
                        {lv && lv !== 'cold' && <span className="sr-only">, {m.coldShort[lv]}</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="mt-2 flex flex-wrap gap-3 text-sm">
          {(['cold', 'frost30', 'frost10', 'frost5'] as const).map((lv) => (
            <li key={lv} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`inline-block h-4 w-6 rounded-sm ${COLD_CELL[lv]}`} style={COLD_PATTERN[lv]} />
              {m.coldShort[lv]}
            </li>
          ))}
        </ul>
        <p className="mt-2 max-w-prose text-sm">{m.chartKey}</p>
        <p className="mt-2 max-w-prose text-sm text-muted">{m.nwsNote}</p>
      </section>

      <section aria-labelledby="cold-safety" className="mt-10 max-w-prose" id="cold-safety-section">
        <h2 id="cold-safety" className="text-xl">
          {m.safetyHeading}
        </h2>
        {m.safety.map((x) => (
          <p key={x.slice(0, 24)} className="mt-3">
            {x}
          </p>
        ))}
        <p className="mt-3 text-sm text-muted">{m.safetySource}</p>
      </section>

      <section aria-labelledby="how" className="mt-12 max-w-prose">
        <h2 id="how" className="text-xl">
          {m.howHeading}
        </h2>
        <p className="mt-3">{m.how}</p>
        <p className="mt-3">{m.limits}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}
