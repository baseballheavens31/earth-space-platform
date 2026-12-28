import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { amountByWindow, seriesAt, uvCategory, uvIndex, type ForecastPeriod } from '@esi/core';
import { sunPosition } from '@esi/core/light';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { useNwsWeather } from '../hooks/useNwsWeather';
import { usePageTitle } from '../hooks/usePageTitle';
import { startOfLocalDay } from '../lib/places';

const W = 1000;
const H = 220;

/** Temperature line and rain-chance bars for the next 48 hours. */
function HourlyChart({ hours, tz }: { hours: ForecastPeriod[]; tz: string | null }) {
  const h = hours.slice(0, 48);
  const temps = h.map((p) => p.temperature);
  const lo = Math.min(...temps) - 3;
  const hi = Math.max(...temps) + 3;
  const x = (i: number) => (i / (h.length - 1)) * W;
  const y = (t: number) => H - 30 - ((t - lo) / (hi - lo)) * (H - 60);
  const line = h.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.temperature).toFixed(1)}`).join('');
  const hourOf = (iso: string) =>
    Number(new Intl.DateTimeFormat('en-GB', { timeZone: tz ?? undefined, hour: '2-digit', hourCycle: 'h23' }).format(new Date(iso)));
  return (
    <figure className="m-0">
      <div
        className="paper relative h-56 overflow-hidden"
        role="img"
        aria-label={`Chart of temperature and chance of rain for the next ${h.length} hours, from ${Math.min(...temps)} to ${Math.max(...temps)} degrees.`}
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          {h.map((p, i) =>
            p.precipChance ? (
              <rect
                key={p.start}
                x={x(i) - W / h.length / 2}
                width={W / h.length}
                y={H - (p.precipChance / 100) * 60}
                height={(p.precipChance / 100) * 60}
                fill="#3b82c4"
                opacity="0.45"
              />
            ) : null,
          )}
          {h.map((p, i) =>
            hourOf(p.start) === 0 ? (
              <line
                key={`d${p.start}`}
                x1={x(i)}
                x2={x(i)}
                y1="0"
                y2={H}
                stroke="#0a1020"
                strokeOpacity="0.15"
                vectorEffect="non-scaling-stroke"
              />
            ) : null,
          )}
          <path d={line} fill="none" stroke="#e4572e" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        {h.map((p, i) =>
          i % 6 === 0 ? (
            <span
              key={`t${p.start}`}
              className="absolute -translate-x-1/2 text-[0.7rem] font-medium text-[#0a1020]"
              style={{ left: `${(x(i) / W) * 100}%`, top: `${(y(p.temperature) / H) * 100 - 12}%` }}
              aria-hidden="true"
            >
              {p.temperature}°
            </span>
          ) : null,
        )}
      </div>
      <div className="relative mt-1 h-5 text-xs text-muted" aria-hidden="true">
        {h.map((p, i) =>
          i % 6 === 0 ? (
            <span key={`l${p.start}`} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${(x(i) / W) * 100}%` }}>
              {new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'short', hour: 'numeric' }).format(new Date(p.start))}
            </span>
          ) : null,
        )}
      </div>
      <figcaption className="mt-2 flex gap-5 text-sm text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-4 bg-[#e4572e]" aria-hidden="true" /> Temperature
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 bg-[#3b82c4] opacity-60" aria-hidden="true" /> Chance of rain or snow
        </span>
      </figcaption>
    </figure>
  );
}

export default function WeatherPage() {
  usePageTitle('Weather forecast');
  const nowMs = useNow(10 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = useNwsWeather(place.lat, place.lon);
  const w = q.data;
  const tz = w?.links.timeZone ?? place.tz;
  const current = w?.hourly.find((p) => Date.parse(p.end) > nowMs) ?? null;
  const uvPeak = useMemo(() => {
    if (!w) return null;
    let best = { uvi: 0, t: now };
    for (let m = 0; m < 24 * 60; m += 20) {
      const t = new Date(nowMs + m * 60_000);
      if (
        new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? undefined }).format(t) !==
        new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? undefined }).format(now)
      )
        continue;
      const u = uvIndex(sunPosition(place.lat, place.lon, t).altitude, seriesAt(w.skyCover, t.getTime()));
      if (u > best.uvi) best = { uvi: u, t };
    }
    return best;
  }, [w, place.lat, place.lon, nowMs, now, tz]);

  // "Feels like" from the grid's apparent temperature (°C): wind chill when cold and windy, heat index when hot and humid.
  const feels = useMemo(() => {
    if (!w || !current) return null;
    const c = seriesAt(w.apparent, nowMs);
    if (c === null) return null;
    const f = current.temperatureUnit === 'C' ? Math.round(c) : Math.round((c * 9) / 5 + 32);
    const diff = f - current.temperature;
    if (Math.abs(diff) < 3) return `Feels like ${f}°, about the same as the air temperature.`;
    return `Feels like ${f}°${current.temperatureUnit}, because of ${diff < 0 ? 'the wind (wind chill)' : 'the humidity (heat index)'}.`;
  }, [w, current, nowMs]);

  // Expected new snow per local day for a week (NWS grid snowfallAmount, mm).
  const snow = useMemo(() => {
    if (!w || !w.snowfall.length) return null;
    const starts: number[] = [];
    let day = startOfLocalDay(now, tz);
    for (let i = 0; i <= 7; i++) {
      starts.push(day.getTime());
      day = startOfLocalDay(new Date(day.getTime() + 36 * 3_600_000), tz);
    }
    const mm = amountByWindow(w.snowfall, starts);
    const days = starts
      .slice(0, -1)
      .map((t, i) => ({ t: new Date(t), mm: mm[i] ?? null }))
      .filter((d) => d.mm !== null);
    const total = days.reduce((a, d) => a + (d.mm ?? 0), 0);
    return total >= 2.5 ? { days, total } : null; // at least about a tenth of an inch
  }, [w, now, tz]);
  const inches = (mm: number) => (mm / 25.4 < 3 ? (mm / 25.4).toFixed(1) : Math.round(mm / 25.4).toString());

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather forecast' }]}
        title="Weather forecast"
        lede="The National Weather Service forecast for your place: right now, the next 48 hours hour by hour, and the next seven days."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !w && <LoadingBlock className="mt-8" label="Loading the forecast…" />}
      {q.error && !w && (
        <div className="mt-8">
          <ErrorState title="The forecast is unavailable" message={q.error.message} onRetry={q.refresh} />
        </div>
      )}
      {!q.loading && !q.error && w === null && (
        <p className="mt-8 max-w-3xl font-display text-2xl leading-snug">
          The National Weather Service forecasts the US and its territories only, so there is no forecast here for {place.name}. The{' '}
          <Link
            to={`/world-weather${place.id === 'custom' ? `?lat=${place.lat}&lon=${place.lon}&name=${encodeURIComponent(place.name)}` : `?place=${encodeURIComponent(place.id)}`}`}
          >
            worldwide forecast
          </Link>{' '}
          covers it, and your national weather service has one too; this site’s <Link to={`/uv-index`}>UV index</Link> and{' '}
          <Link to="/stargazing">stargazing</Link> pages still work for any place.
        </p>
      )}

      {w && (
        <>
          {current && (
            <section aria-labelledby="now-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
              <h2 id="now-heading" className="text-sm font-medium text-muted">
                Now in {w.links.city ? `${w.links.city}, ${w.links.state}` : place.name}
              </h2>
              <p className="mt-1 font-display text-4xl">
                {current.temperature}°{current.temperatureUnit} · {current.shortForecast}
              </p>
              {feels && <p className="mt-1 text-lg">{feels}</p>}
              <p className="mt-2">
                Wind {current.wind}
                {current.precipChance !== null ? `. Chance of rain or snow this hour: ${current.precipChance}%` : ''}.
                {uvPeak && uvPeak.uvi >= 1 && (
                  <>
                    {' '}
                    UV today peaks around {Math.round(uvPeak.uvi)} ({uvCategory(uvPeak.uvi).label.toLowerCase()}) at{' '}
                    {new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' }).format(uvPeak.t)};{' '}
                    <Link to={`/uv-index`}>UV by hour</Link>.
                  </>
                )}
              </p>
            </section>
          )}
          {snow && (
            <section aria-labelledby="snow-heading" className="mt-8">
              <h2 id="snow-heading" className="text-2xl">
                Snow expected: about {inches(snow.total)} in ({(snow.total / 10).toFixed(snow.total < 100 ? 1 : 0)} cm) this week
              </h2>
              <ul className="mt-4 grid list-none grid-cols-7 gap-2 p-0 text-center text-sm">
                {snow.days.map((d) => {
                  const max = Math.max(25, ...snow.days.map((x) => x.mm ?? 0));
                  return (
                    <li key={d.t.toISOString()} className="flex flex-col items-center">
                      <span className="flex h-24 w-full items-end justify-center rounded-sm bg-surface" aria-hidden="true">
                        <span className="w-3/5 rounded-t-sm bg-[#5aa9e6]" style={{ height: `${((d.mm ?? 0) / max) * 100}%` }} />
                      </span>
                      <span className="mt-1 font-medium">
                        {new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'short' }).format(d.t)}
                      </span>
                      <span className="text-muted">
                        {(d.mm ?? 0) < 0.5 ? '—' : (d.mm ?? 0) < 2.5 ? 'trace' : `${inches(d.mm ?? 0)} in`}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-sm text-muted">
                New snow on the ground, from the forecast grid. Totals can change a lot from one update to the next; check the latest before
                you travel.
              </p>
            </section>
          )}
          <div className="mt-4">
            <DataFreshness
              fetchedAt={new Date(nowMs).toISOString()}
              generatedAt={w.updated}
              sourceName="National Weather Service"
              staleAfterMinutes={360}
              refreshing={q.refreshing}
              onRefresh={q.refresh}
            />
          </div>

          {w.hourly.length > 6 && (
            <section aria-labelledby="hourly-heading" className="mt-12">
              <h2 id="hourly-heading" className="text-3xl">
                Next 48 hours
              </h2>
              <div className="mt-5">
                <HourlyChart hours={w.hourly} tz={tz} />
              </div>
            </section>
          )}

          <section aria-labelledby="week-heading" className="mt-12">
            <h2 id="week-heading" className="text-3xl">
              Next 7 days
            </h2>
            <ul className="mt-5 grid list-none gap-x-8 gap-y-4 p-0 sm:grid-cols-2">
              {w.periods.map((p) => (
                <li key={p.start} className="border-t border-border pt-3">
                  <p className="flex items-baseline justify-between gap-3">
                    <span className="font-display text-xl">{p.name}</span>
                    <span className={`font-display text-2xl ${p.isDaytime ? '' : 'text-muted'}`}>
                      {p.isDaytime ? 'High' : 'Low'} {p.temperature}°
                    </span>
                  </p>
                  <p className="mt-1">{p.detailedForecast || p.shortForecast}</p>
                </li>
              ))}
            </ul>
          </section>
          <p className="mt-6 text-sm text-muted">
            Watches and warnings for this place are on <Link to="/place">Your place</Link>; get them on your phone with{' '}
            <Link to="/alerts">alerts</Link>.
          </p>
        </>
      )}
    </div>
  );
}
