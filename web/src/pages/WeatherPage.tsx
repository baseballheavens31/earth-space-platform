import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { amountByWindow, fetchNwsAlerts, seriesAt, uvCategory, uvIndex, type ForecastPeriod } from '@esi/core';
import { sunPosition } from '@esi/core/light';
import { DataFreshness } from '../components/DataFreshness';
import { NwsAlertList } from '../components/NwsAlertList';
import { usePolled } from '../hooks/usePolled';
import { NWS_BASE } from '../lib/config';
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
            <span key={`l${p.start}`} className={`absolute -translate-x-1/2 whitespace-nowrap ${i % 12 ? 'hidden sm:inline' : ''}`} style={{ left: `${(x(i) / W) * 100}%` }}>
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
  const al = usePolled(
    useCallback((signal: AbortSignal) => fetchNwsAlerts(place.lat, place.lon, signal, NWS_BASE), [place.lat, place.lon]),
    5 * 60_000,
    'weather alerts',
    `${place.lat},${place.lon}`,
  );
  const [allHours, setAllHours] = useState(false);
  // Rain (or melted snow) per day, inches, for the 7-day list: keyed by the local date of each period.
  const rainByDay = useMemo(() => {
    const out = new Map<string, number>();
    if (!w?.rain?.length) return out;
    const day = (t: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? undefined }).format(t);
    let d = startOfLocalDay(now, tz);
    const starts = [d.getTime()];
    for (let i = 0; i < 8; i++) {
      d = startOfLocalDay(new Date(d.getTime() + 36 * 3_600_000), tz);
      starts.push(d.getTime());
    }
    amountByWindow(w.rain, starts).forEach((mm, i) => {
      if (mm !== null) out.set(day(new Date(starts[i]!)), mm / 25.4);
    });
    return out;
  }, [w, now, tz]);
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
        lede="The National Weather Service forecast for your place: any watches and warnings, right now, the next 48 hours hour by hour, and the next seven days."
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
          <Link to="/stargazing-forecast">stargazing</Link> pages still work for any place.
        </p>
      )}

      {w && (
        <>
          {(al.data?.length ?? 0) > 0 && (
            <section aria-labelledby="alerts-heading" className="mt-8">
              <h2 id="alerts-heading" className="text-2xl">
                Watches and warnings
              </h2>
              <NwsAlertList alerts={al.data} error={!!al.error} tz={tz} />
            </section>
          )}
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
              <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Hour-by-hour forecast table, scrolls sideways">
                <table className="w-full min-w-[40rem] text-left text-sm" id="hour-table">
                  <caption className="sr-only">The forecast hour by hour</caption>
                  <thead className="text-muted">
                    <tr>
                      <th scope="col" className="py-2 pr-3 font-medium">
                        Time
                      </th>
                      <th scope="col" className="py-2 pr-3 font-medium">
                        Temp
                      </th>
                      <th scope="col" className="py-2 pr-3 font-medium">
                        Feels like
                      </th>
                      <th scope="col" className="py-2 pr-3 font-medium">
                        Sky
                      </th>
                      <th scope="col" className="py-2 pr-3 font-medium">
                        Rain or snow
                      </th>
                      <th scope="col" className="py-2 pr-3 font-medium">
                        Wind
                      </th>
                      <th scope="col" className="py-2 pr-3 font-medium">
                        Gusts
                      </th>
                      <th scope="col" className="py-2 pr-3 font-medium">
                        Humidity
                      </th>
                      <th scope="col" className="py-2 font-medium">
                        Dew point
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {w.hourly
                      .filter((p) => Date.parse(p.end) > nowMs)
                      .slice(0, allHours ? 48 : 12)
                      .map((p) => {
                        const t = Date.parse(p.start) + 1;
                        const f = p.temperatureUnit === 'F';
                        const deg = (c: number | null) => (c === null ? '—' : `${Math.round(f ? (c * 9) / 5 + 32 : c)}°`);
                        const gust = w.gust ? seriesAt(w.gust, t) : null;
                        const hum = w.humidity ? seriesAt(w.humidity, t) : null;
                        return (
                          <tr key={p.start} className="border-t border-border">
                            <th scope="row" className="whitespace-nowrap py-2 pr-3 font-medium">
                              {new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'short', hour: 'numeric' }).format(
                                new Date(p.start),
                              )}
                            </th>
                            <td className="py-2 pr-3">{p.temperature}°</td>
                            <td className="py-2 pr-3">{deg(seriesAt(w.apparent, t))}</td>
                            <td className="py-2 pr-3">{p.shortForecast}</td>
                            <td className="py-2 pr-3">{p.precipChance ?? 0}%</td>
                            <td className="whitespace-nowrap py-2 pr-3">{p.wind}</td>
                            <td className="whitespace-nowrap py-2 pr-3">
                              {gust === null ? '—' : f ? `${Math.round(gust / 1.609)} mph` : `${Math.round(gust)} km/h`}
                            </td>
                            <td className="py-2 pr-3">{hum === null ? '—' : `${Math.round(hum)}%`}</td>
                            <td className="py-2">{deg(w.dewpoint ? seriesAt(w.dewpoint, t) : null)}</td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
              <button
                type="button"
                className="mt-3 text-accent underline"
                aria-expanded={allHours}
                aria-controls="hour-table"
                onClick={() => setAllHours((v) => !v)}
              >
                {allHours ? 'Show the next 12 hours only' : 'Show all 48 hours'}
              </button>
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
                  {p.isDaytime &&
                    (() => {
                      const inch = rainByDay.get(new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? undefined }).format(new Date(p.start)));
                      return inch !== undefined && inch >= 0.01 ? (
                        <p className="mt-1 text-sm text-muted">
                          Rain or melted snow over the whole day: about {inch < 0.1 ? 'under 0.1' : inch.toFixed(inch < 1 ? 2 : 1)} in
                        </p>
                      ) : null;
                    })()}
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
      <section aria-labelledby="read-heading" className="mt-14">
        <h2 id="read-heading" className="text-3xl">
          How to read the forecast
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Watches, warnings and advisories</dt>
            <dd className="mt-1 text-muted">
              A watch means the ingredients are there and it could happen: be ready. A warning means it is happening or about to, where you
              are: act now. An advisory is for weather that is a nuisance rather than a danger, such as dense fog or light freezing rain.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">The words for rain chances</dt>
            <dd className="mt-1 text-muted">
              The written forecast turns percentages into words: a slight chance is 10 to 20%, a chance 30 to 50%, likely 60 to 70%, and at 80%
              or more it simply says rain or snow. The percentage is for at least a hundredth of an inch at your spot; it says nothing about how
              long or how hard, so an hour at 30% can be one passing shower.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Highs, lows and the 12-hour periods</dt>
            <dd className="mt-1 text-muted">
              The 7-day list comes in day and night halves, roughly 6 am to 6 pm and 6 pm to 6 am. Day periods give the high, night periods the
              low, so “Tonight, low 28°” is the coldest it gets before morning, usually around dawn.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Rain and snow amounts</dt>
            <dd className="mt-1 text-muted">
              Daily totals are liquid: rain plus melted snow. A tenth of an inch is a light, wet day; an inch is a lot of rain. An inch of
              water falls as about 10 inches of snow on average, less when the snow is wet and heavy, more when it is dry and powdery, which is
              why snow totals are given separately.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Feels like and dew point</dt>
            <dd className="mt-1 text-muted">
              Feels like is the wind chill when it is 50 °F or colder with a breeze, and the heat index when it is about 80 °F or warmer and
              humid. The dew point is the best measure of how muggy it feels: below 55 °F is dry and comfortable, 55 to 65 °F sticky, above 65
              °F oppressive. More on the <Link to="/feels-like-temperature">feels-like</Link> and <Link to="/dew-point">dew point</Link> pages.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Wind and gusts</dt>
            <dd className="mt-1 text-muted">
              Wind is named for where it comes from: a north wind blows from the north. The speed is the steady average; gusts are the brief
              peaks, and they are what bring down branches. Gusts of 40 mph or more can move unsecured outdoor furniture and make driving a
              high-sided vehicle hard. Hour-by-hour wind is also on the <Link to="/wind-forecast">wind forecast</Link>.
            </dd>
          </div>
        </dl>
        <p className="mt-8 max-w-3xl text-sm text-muted">
          Forecast text, hourly values and warnings come from the National Weather Service office that covers your place, which updates them
          several times a day. This page reads them directly from the NWS, so it covers the US and its territories; for anywhere else use the{' '}
          <Link to="/world-weather">world weather forecast</Link>.
        </p>
      </section>
    </div>
  );
}
