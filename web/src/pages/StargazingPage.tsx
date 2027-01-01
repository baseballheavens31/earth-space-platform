import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { scoreNight, type SeriesValue } from '@esi/core';
import { nightSky, type NightSky } from '@esi/core/nights';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { useNwsWeather } from '../hooks/useNwsWeather';
import { usePageTitle } from '../hooks/usePageTitle';
import { startOfLocalDay } from '../lib/places';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { bestStretch, darkHours, meanCloudOf, moonAltitude, parseSkyHourly, SKY_QUERY, type SkyHour } from '../lib/stargazingHours';

const meanCloud = (s: SeriesValue[], a: Date, b: Date): number | null => {
  const vals: number[] = [];
  for (let t = a.getTime(); t < b.getTime(); t += 30 * 60_000) {
    const v = s.find((x) => t >= x.start && t < x.end)?.value;
    if (v !== undefined) vals.push(v);
  }
  return vals.length >= 2 ? vals.reduce((p, c) => p + c, 0) / vals.length : null;
};
/** Worked examples of the score, computed with the same function as the forecast. */
const EXAMPLES: { sky: string; cloud: number; lit: number; up: number }[] = [
  { sky: 'Clear, no Moon', cloud: 0, lit: 0, up: 0 },
  { sky: 'Clear, half-lit Moon up for half the dark hours', cloud: 0, lit: 0.5, up: 0.5 },
  { sky: '30% cloud, no Moon', cloud: 30, lit: 0, up: 0 },
  { sky: '50% cloud, half-lit Moon up for half the dark hours', cloud: 50, lit: 0.5, up: 0.5 },
  { sky: 'Clear, full Moon up all night', cloud: 0, lit: 1, up: 1 },
  { sky: '80% cloud, no Moon', cloud: 80, lit: 0, up: 0 },
];
const LABEL_COLOR = { Excellent: '#2e7d32', Good: '#5b8c2a', Fair: '#c58a00', Poor: '#8a94a6' } as const;

export default function StargazingPage() {
  usePageTitle('Stargazing forecast');
  const nowMs = useNow(30 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const wx = useNwsWeather(place.lat, place.lon);
  const [sky, setSky] = useState<SkyHour[] | null>(null);
  const [skyFailed, setSkyFailed] = useState(false);
  useEffect(() => {
    const ctl = new AbortController();
    setSky(null);
    setSkyFailed(false);
    fetch(`${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&${SKY_QUERY}`, {
      signal: ctl.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => setSky(parseSkyHourly(j)))
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setSkyFailed(true);
      });
    return () => ctl.abort();
  }, [place.lat, place.lon]);

  const nights = useMemo(() => {
    if (!mounted) return null;
    const today = startOfLocalDay(now, place.tz);
    return Array.from({ length: 7 }, (_, i) => nightSky(place.lat, place.lon, new Date(today.getTime() + (i * 24 + 12) * 3_600_000)));
  }, [mounted, now, place.lat, place.lon, place.tz]);

  const scored = useMemo(
    () =>
      nights?.map((n: NightSky) => {
        const rows =
          n.darkStart && n.darkEnd && sky?.length
            ? darkHours(sky, n.darkStart, n.darkEnd, (t) => moonAltitude(place.lat, place.lon, t) > 0)
            : [];
        const cloud = rows.length
          ? meanCloudOf(rows)
          : n.darkStart && n.darkEnd && wx.data
            ? meanCloud(wx.data.skyCover, n.darkStart, n.darkEnd)
            : null;
        return { n, cloud, rows, stretch: bestStretch(rows), ...scoreNight(cloud, n.moonLit, n.moonUpShare) };
      }) ?? null,
    [nights, wx.data, sky, place.lat, place.lon],
  );
  const best = scored
    ?.filter((s) => s.n.darkHours > 0)
    .reduce<(typeof scored)[number] | null>((a, b) => (!a || b.score > a.score ? b : a), null);
  const fmt = (d: Date, o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-US', { timeZone: place.tz ?? undefined, ...o }).format(d);
  const anyCloud = scored?.some((s) => s.cloud !== null);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky-tonight' }, { label: 'Stargazing' }]}
        title="Stargazing forecast"
        lede="The best night this week to see the stars from your place, anywhere in the world, and the best hours in it, from the cloud forecast, the Moon and how long it is truly dark."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!scored ? (
        <p className="mt-8 text-muted">Working out the nights…</p>
      ) : (
        <>
          {best && (
            <section aria-labelledby="best-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
              <h2 id="best-heading" className="text-sm font-medium text-muted">
                Best night this week
              </h2>
              <p className="mt-1 font-display text-3xl">
                {fmt(best.n.noon, { weekday: 'long', month: 'short', day: 'numeric' })}: {best.label} ({best.score}/100)
              </p>
              <p className="mt-2">
                Dark from {fmt(best.n.darkStart!, { hour: 'numeric', minute: '2-digit' })} to{' '}
                {fmt(best.n.darkEnd!, { hour: 'numeric', minute: '2-digit' })}
                {best.cloud !== null ? `, about ${Math.round(best.cloud)}% cloud` : ''}, Moon {Math.round(best.n.moonLit * 100)}% lit
                {best.n.moonUpShare > 0.05
                  ? ` and up for ${Math.round(best.n.moonUpShare * 100)}% of the dark hours`
                  : ' and below the horizon'}
                .
              </p>
              {best.stretch && (
                <p className="mt-2 font-medium" id="best-hours">
                  Best hours: {fmt(new Date(best.stretch.from), { hour: 'numeric', minute: '2-digit' })} to{' '}
                  {fmt(new Date(best.stretch.to), { hour: 'numeric', minute: '2-digit' })}, dark, mostly clear and with the Moon down.
                </p>
              )}
              {best.rows.some((r) => r.dewRisk) && (
                <p className="mt-1 text-sm">
                  Dew is likely on lenses and eyepieces: bring a dew heater or keep optics covered between looks.
                </p>
              )}
            </section>
          )}
          {!anyCloud && (
            <p className="mt-4 max-w-3xl text-muted">
              {!sky && !skyFailed
                ? 'Loading the cloud forecast…'
                : `The cloud forecast for ${place.name} could not be loaded, so the scores use darkness and moonlight only. Check your local cloud forecast too.`}
            </p>
          )}

          <section aria-labelledby="week-heading" className="mt-12">
            <h2 id="week-heading" className="text-3xl">
              The next 7 nights
            </h2>
            <ul className="mt-5 list-none p-0">
              {scored.map((s) => (
                <li
                  key={s.n.noon.toISOString()}
                  className="grid grid-cols-[7rem_1fr] items-center gap-4 border-t border-border py-3 sm:grid-cols-[9rem_6rem_1fr]"
                >
                  <span className="font-medium">{fmt(s.n.noon, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                  <span className="inline-flex items-center gap-2 font-display text-xl">
                    {s.n.darkHours > 0 && (
                      <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: LABEL_COLOR[s.label] }} aria-hidden="true" />
                    )}
                    {s.n.darkHours === 0 ? '—' : `${s.label}`}
                  </span>
                  <span className="col-span-2 text-sm text-muted sm:col-span-1">
                    {s.n.darkHours === 0
                      ? 'No full darkness (the Sun stays within 18° of the horizon).'
                      : `${s.score}/100 · ${s.n.darkHours.toFixed(1)} h dark · ${s.cloud !== null ? `${Math.round(s.cloud)}% cloud` : 'cloud unknown'} · Moon ${Math.round(s.n.moonLit * 100)}% lit, up ${Math.round(s.n.moonUpShare * 100)}% of the dark`}
                    {s.stretch &&
                      ` · best ${fmt(new Date(s.stretch.from), { hour: 'numeric' })}–${fmt(new Date(s.stretch.to), { hour: 'numeric' })}`}
                  </span>
                  {s.rows.length > 0 && (
                    <details className="col-span-2 sm:col-span-3">
                      <summary className="cursor-pointer text-sm text-accent">Hour by hour</summary>
                      <div
                        className="mt-2 overflow-x-auto"
                        tabIndex={0}
                        role="region"
                        aria-label={`Hour-by-hour sky for the night of ${fmt(s.n.noon, { weekday: 'long' })}, scrolls sideways`}
                      >
                        <table className="hour-sky w-full min-w-[34rem] text-left text-sm">
                          <thead className="text-muted">
                            <tr>
                              <th scope="col" className="py-1 pr-3 font-normal">
                                Hour
                              </th>
                              <th scope="col" className="py-1 pr-3 font-normal">
                                Cloud
                              </th>
                              <th scope="col" className="py-1 pr-3 font-normal">
                                Low / mid / high
                              </th>
                              <th scope="col" className="py-1 pr-3 font-normal">
                                Moon
                              </th>
                              <th scope="col" className="py-1 pr-3 font-normal">
                                Dew on optics
                              </th>
                              <th scope="col" className="py-1 font-normal">
                                Wind
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {s.rows.map((r) => (
                              <tr key={r.t} className="border-t border-border/60">
                                <th scope="row" className="py-1 pr-3 font-normal">
                                  {fmt(new Date(r.t), { hour: 'numeric' })}
                                </th>
                                <td className="py-1 pr-3">
                                  <span
                                    className="inline-block h-2.5 w-10 rounded-sm align-middle"
                                    style={{ background: `linear-gradient(90deg, #6b7a90 ${r.cloud}%, #dbe7f5 ${r.cloud}%)` }}
                                    aria-hidden="true"
                                  />{' '}
                                  {Math.round(r.cloud)}%
                                </td>
                                <td className="py-1 pr-3 tabular-nums">
                                  {Math.round(r.low)} / {Math.round(r.mid)} / {Math.round(r.high)}
                                </td>
                                <td className="py-1 pr-3">{r.moonUp ? 'Up' : 'Down'}</td>
                                <td className="py-1 pr-3">{r.dewRisk ? 'Likely' : 'Unlikely'}</td>
                                <td className="py-1">
                                  {r.wind === null ? '—' : `${Math.round(r.wind)} km/h (${Math.round(r.wind / 1.609)} mph)`}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </details>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-3 max-w-3xl text-sm text-muted">
              Cloud from Open-Meteo’s forecast models, for any place in the world. How the score is worked out is explained below.
            </p>
          </section>
          <p className="mt-6 text-sm text-muted">
            What to look for: <Link to="/sky-tonight">planets tonight</Link>, <Link to="/sky-chart">the star chart</Link>,{' '}
            <Link to="/meteor-showers">meteor showers</Link>, <Link to="/iss-tracker">the space station</Link>.
          </p>
        </>
      )}
      <section aria-labelledby="how-heading" className="mt-14">
        <h2 id="how-heading" className="text-3xl">
          How cloud, Moon and darkness combine
        </h2>
        <p className="mt-3 max-w-3xl">
          Each night gets a score out of 100: the share of clear sky during the fully dark hours, reduced by moonlight. The Moon’s effect is
          its lit fraction times the share of the dark hours it is above the horizon, and a full Moon up all night takes off 70%, because it
          hides all but the brightest stars. The two multiply, so a clear sky under a full Moon still scores low, and no Moon helps under
          thick cloud. 75 and above is Excellent, 55 Good, 35 Fair, anything lower Poor.
        </p>
        <div className="mt-4 overflow-x-auto" role="region" aria-labelledby="how-heading" tabIndex={0}>
          <table className="w-full max-w-3xl text-left text-sm" id="score-examples">
            <caption className="sr-only">Examples of the stargazing score</caption>
            <thead className="text-muted">
              <tr>
                <th scope="col" className="py-1 pr-4 font-medium">
                  Night
                </th>
                <th scope="col" className="py-1 pr-4 font-medium">
                  Score
                </th>
                <th scope="col" className="py-1 font-medium">
                  Rating
                </th>
              </tr>
            </thead>
            <tbody>
              {EXAMPLES.map((x) => {
                const r = scoreNight(x.cloud, x.lit, x.up);
                return (
                  <tr key={x.sky} className="border-t border-border">
                    <th scope="row" className="py-1.5 pr-4 text-left font-normal">
                      {x.sky}
                    </th>
                    <td className="py-1.5 pr-4 tabular-nums">{r.score}</td>
                    <td className="py-1.5">{r.label}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <dl className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">When it is truly dark</dt>
            <dd className="mt-1 text-muted">
              After sunset come three stages of twilight: civil (the Sun up to 6° below the horizon), nautical (to 12°) and astronomical (to
              18°). Only when the Sun is more than 18° down do the faintest stars show, and only those hours count here. Poleward of about
              48.5° there are weeks around the summer solstice when the Sun never gets that low; those nights show a dash.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Where the Moon is</dt>
            <dd className="mt-1 text-muted">
              The Moon rises about 50 minutes later each night. Around first quarter it sets near midnight, so the hours before dawn are dark;
              around last quarter it rises near midnight, so the evening is dark; in the days around new Moon the whole night is. A bright Moon
              is still the best time to look at the Moon itself and the planets.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Low, mid and high cloud</dt>
            <dd className="mt-1 text-muted">
              The hour-by-hour table splits cloud by height. Low cloud, below about 2 km, blocks the sky completely. High, thin cloud above
              about 6 km lets bright stars and planets through but washes out the Milky Way and faint galaxies, so a night of “clear” high
              cloud can disappoint.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Best hours and dew</dt>
            <dd className="mt-1 text-muted">
              The best hours are the longest run of forecast hours that are fully dark, under 30% cloud and with the Moon down. Dew is flagged
              when the air is within 2.5 °C of its dew point, when lenses and eyepieces start to mist over.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">What the score leaves out</dt>
            <dd className="mt-1 text-muted">
              Light pollution, which does not change from night to night: under a city sky only a few dozen stars show even on an Excellent
              night. See how dark your sky is on the <Link to="/light-pollution">light pollution map</Link>, or find a{' '}
              <Link to="/dark-sky-places">dark sky place</Link>.
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
