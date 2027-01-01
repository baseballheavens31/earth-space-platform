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
import { isPrerender, useReady } from '../lib/prerender';

const meanCloud = (s: SeriesValue[], a: Date, b: Date): number | null => {
  const vals: number[] = [];
  for (let t = a.getTime(); t < b.getTime(); t += 30 * 60_000) {
    const v = s.find((x) => t >= x.start && t < x.end)?.value;
    if (v !== undefined) vals.push(v);
  }
  return vals.length >= 2 ? vals.reduce((p, c) => p + c, 0) / vals.length : null;
};
/** Worked examples of the score, computed with the same function as the forecast; their words are the messages' `how.examples`. */
const EXAMPLES: { cloud: number; lit: number; up: number }[] = [
  { cloud: 0, lit: 0, up: 0 },
  { cloud: 0, lit: 0.5, up: 0.5 },
  { cloud: 30, lit: 0, up: 0 },
  { cloud: 50, lit: 0.5, up: 0.5 },
  { cloud: 0, lit: 1, up: 1 },
  { cloud: 80, lit: 0, up: 0 },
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
  // In the prerendered HTML too, but only what needs no forecast: each night's darkness and Moon for New York (or the
  // address's place) from the build day. A score there would treat unknown cloud as a clear sky (lib/prerender.ts).
  const mounted = useReady();
  const pre = isPrerender();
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
      ) : pre ? (
        <section aria-labelledby="week-heading" className="mt-8" id="dark-nights">
          <h2 id="week-heading" className="text-3xl">
            {m.weekHeading}
          </h2>
          <p className="mt-2 max-w-3xl text-muted">{m.darkOnly}</p>
          <ul className="mt-5 list-none p-0">
            {scored.map((s) => (
              <li key={s.n.noon.toISOString()} className="grid grid-cols-[7rem_1fr] gap-4 border-t border-border py-3 sm:grid-cols-[9rem_1fr]">
                <span className="font-medium">{fmt(s.n.noon, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                <span className="text-sm">
                  {s.n.darkStart && s.n.darkEnd
                    ? m.darkLine(
                        fmt(s.n.darkStart, { hour: 'numeric', minute: '2-digit' }),
                        fmt(s.n.darkEnd, { hour: 'numeric', minute: '2-digit' }),
                        null,
                        share(s.n.moonLit),
                        s.n.moonUpShare > 0.05 ? share(s.n.moonUpShare) : null,
                      )
                    : m.noDark}
                </span>
              </li>
            ))}
          </ul>
        </section>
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
            <p className="mt-3 max-w-3xl text-sm text-muted">{m.source}</p>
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
      <section className="mt-14">
        <h2 id="how-heading" className="text-3xl">
          {m.how.heading}
        </h2>
        <p className="mt-3 max-w-3xl">{m.how.intro}</p>
        <div className="mt-4 overflow-x-auto" role="region" aria-labelledby="how-heading" tabIndex={0}>
          <table className="w-full max-w-3xl text-left text-sm" id="score-examples">
            <caption className="sr-only">{m.how.caption}</caption>
            <thead className="text-muted">
              <tr>
                <th scope="col" className="py-1 pr-4 font-medium">
                  {m.how.cols[0]}
                </th>
                <th scope="col" className="py-1 pr-4 font-medium">
                  {m.how.cols[1]}
                </th>
                <th scope="col" className="py-1 font-medium">
                  {m.how.cols[2]}
                </th>
              </tr>
            </thead>
            <tbody>
              {EXAMPLES.map((x, i) => {
                const r = scoreNight(x.cloud, x.lit, x.up);
                return (
                  <tr key={i} className="border-t border-border">
                    <th scope="row" className="py-1.5 pr-4 text-left font-normal">
                      {m.how.examples[i]}
                    </th>
                    <td className="py-1.5 pr-4 tabular-nums">{r.score}</td>
                    <td className="py-1.5">{m.labels[r.label]}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <dl className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {m.how.terms.map(([term, text]) => (
            <div key={term} className="border-t border-border pt-4">
              <dt className="font-display text-xl">{term}</dt>
              <dd className="mt-1 text-muted">{text}</dd>
            </div>
          ))}
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">{m.how.leftOut.term}</dt>
            <dd className="mt-1 text-muted">
              {m.how.leftOut.text[0]}
              <TwinLink to="/light-pollution" locale={locale}>
                {m.how.leftOut.text[1]}
              </TwinLink>
              {m.how.leftOut.text[2]}
              <TwinLink to="/dark-sky-places" locale={locale}>
                {m.how.leftOut.text[3]}
              </TwinLink>
              {m.how.leftOut.text[4]}
            </dd>
          </div>
        </dl>
      </section>
      <LocaleNote />
    </div>
  );
}
