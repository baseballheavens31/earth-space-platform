import { Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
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
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { STARGAZING_MESSAGES } from '../i18n/messages/stargazing';
import { dt } from '../i18n/messages/t10Shared';
import { cityName } from '../i18n/places';
import { TwinLink, twinOr } from '../i18n/batches/t10Ui';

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
  const { locale, f } = useI18n();
  const m = STARGAZING_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(en ? 'Stargazing forecast' : m.metaTitle);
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
    en ? new Intl.DateTimeFormat('en-US', { timeZone: place.tz ?? undefined, ...o }).format(d) : dt(locale, { timeZone: place.tz ?? undefined, ...o }, d);
  // Bare hours ("9 PM") in English; a full clock time elsewhere ("21:00").
  const hourOnly: Intl.DateTimeFormatOptions = en ? { hour: 'numeric' } : { hour: 'numeric', minute: '2-digit' };
  const pct = (v: number) => (en ? `${Math.round(v)}%` : f.pct(v / 100));
  const share = (v: number) => (en ? `${Math.round(v * 100)}%` : f.pct(v));
  const placeName = en || place.id === 'custom' ? place.name : cityName(place.name, locale);
  const anyCloud = scored?.some((s) => s.cloud !== null);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: en ? '/' : `/${locale}` }, { label: m.sky, to: twinOr('/sky-tonight', locale) }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!scored ? (
        <p className="mt-8 text-muted">{m.working}</p>
      ) : (
        <>
          {best && (
            <section aria-labelledby="best-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
              <h2 id="best-heading" className="text-sm font-medium text-muted">
                {m.bestHeading}
              </h2>
              <p className="mt-1 font-display text-3xl">
                {m.bestLine(fmt(best.n.noon, { weekday: 'long', month: 'short', day: 'numeric' }), m.labels[best.label], best.score)}
              </p>
              <p className="mt-2">
                {m.darkLine(
                  fmt(best.n.darkStart!, { hour: 'numeric', minute: '2-digit' }),
                  fmt(best.n.darkEnd!, { hour: 'numeric', minute: '2-digit' }),
                  best.cloud !== null ? pct(best.cloud) : null,
                  share(best.n.moonLit),
                  best.n.moonUpShare > 0.05 ? share(best.n.moonUpShare) : null,
                )}
              </p>
              {best.stretch && (
                <p className="mt-2 font-medium" id="best-hours">
                  {m.bestHours(
                    fmt(new Date(best.stretch.from), { hour: 'numeric', minute: '2-digit' }),
                    fmt(new Date(best.stretch.to), { hour: 'numeric', minute: '2-digit' }),
                  )}
                </p>
              )}
              {best.rows.some((r) => r.dewRisk) && <p className="mt-1 text-sm">{m.dew}</p>}
            </section>
          )}
          {!anyCloud && (
            <p className="mt-4 max-w-3xl text-muted">
              {!sky && !skyFailed ? m.loadingCloud : m.cloudFailed(placeName)}
            </p>
          )}

          <section aria-labelledby="week-heading" className="mt-12">
            <h2 id="week-heading" className="text-3xl">
              {m.weekHeading}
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
                    {s.n.darkHours === 0 ? '—' : m.labels[s.label]}
                  </span>
                  <span className="col-span-2 text-sm text-muted sm:col-span-1">
                    {s.n.darkHours === 0
                      ? m.noDark
                      : m.row(
                          s.score,
                          en ? s.n.darkHours.toFixed(1) : f.num(s.n.darkHours, 1),
                          s.cloud !== null ? pct(s.cloud) : null,
                          share(s.n.moonLit),
                          share(s.n.moonUpShare),
                        )}
                    {s.stretch && m.rowBest(fmt(new Date(s.stretch.from), hourOnly), fmt(new Date(s.stretch.to), hourOnly))}
                  </span>
                  {s.rows.length > 0 && (
                    <details className="col-span-2 sm:col-span-3">
                      <summary className="cursor-pointer text-sm text-accent">{m.hourByHour}</summary>
                      <div
                        className="mt-2 overflow-x-auto"
                        tabIndex={0}
                        role="region"
                        aria-label={m.hourAria(fmt(s.n.noon, { weekday: 'long' }))}
                      >
                        <table className="hour-sky w-full min-w-[34rem] text-left text-sm">
                          <thead className="text-muted">
                            <tr>
                              <th scope="col" className="py-1 pr-3 font-normal">
                                {m.cols.hour}
                              </th>
                              <th scope="col" className="py-1 pr-3 font-normal">
                                {m.cols.cloud}
                              </th>
                              <th scope="col" className="py-1 pr-3 font-normal">
                                {m.cols.layers}
                              </th>
                              <th scope="col" className="py-1 pr-3 font-normal">
                                {m.cols.moon}
                              </th>
                              <th scope="col" className="py-1 pr-3 font-normal">
                                {m.cols.dew}
                              </th>
                              <th scope="col" className="py-1 font-normal">
                                {m.cols.wind}
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {s.rows.map((r) => (
                              <tr key={r.t} className="border-t border-border/60">
                                <th scope="row" className="py-1 pr-3 font-normal">
                                  {fmt(new Date(r.t), hourOnly)}
                                </th>
                                <td className="py-1 pr-3">
                                  <span
                                    className="inline-block h-2.5 w-10 rounded-sm align-middle"
                                    style={{ background: `linear-gradient(90deg, #6b7a90 ${r.cloud}%, #dbe7f5 ${r.cloud}%)` }}
                                    aria-hidden="true"
                                  />{' '}
                                  {pct(r.cloud)}
                                </td>
                                <td className="py-1 pr-3 tabular-nums">
                                  {Math.round(r.low)} / {Math.round(r.mid)} / {Math.round(r.high)}
                                </td>
                                <td className="py-1 pr-3">{r.moonUp ? m.up : m.down}</td>
                                <td className="py-1 pr-3">{r.dewRisk ? m.likely : m.unlikely}</td>
                                <td className="py-1">{r.wind === null ? '—' : m.wind(r.wind)}</td>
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
            <p className="mt-3 max-w-3xl text-sm text-muted">{m.note}</p>
          </section>
          <p className="mt-6 text-sm text-muted">
            {m.lookFor}{' '}
            <TwinLink to="/sky-tonight" locale={locale}>
              {m.links.tonight}
            </TwinLink>
            ,{' '}
            <TwinLink to="/sky-chart" locale={locale}>
              {m.links.chart}
            </TwinLink>
            ,{' '}
            <TwinLink to="/meteor-showers" locale={locale}>
              {m.links.meteors}
            </TwinLink>
            ,{' '}
            <TwinLink to="/iss-tracker" locale={locale}>
              {m.links.iss}
            </TwinLink>
            .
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
      <LocaleNote />
    </div>
  );
}
