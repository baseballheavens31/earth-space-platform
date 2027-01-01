import { useCallback, useId, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchKp, fetchKpForecast, gScale, type KpPoint } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { DataFreshness } from '../components/DataFreshness';
import { KpGauge } from '../components/KpGauge';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { SWPC_BASE, SWPC_REFRESH_MS } from '../lib/config';
import { activityWord, forecastPeak, isForecast, kpThirds, latestKp, mergeKp } from '../lib/spaceWeather';
import { byUtcDay, G_ROWS, geomagLat, horizonEdge, KP_AP, kpNeeded, kpToAp, overheadEdge } from '../lib/kIndex';
import { useI18n } from '../i18n/useLocale';
import { twinFor } from '../i18n/twins';
import type { Locale } from '../i18n/locales';
import { K_INDEX_MESSAGES, type KIndexMessages } from '../i18n/messages/kIndex';
import { clockTime, homePath, intlOf, placeLabel, SiteLink } from '../i18n/batches/t08Util';
import { useReady } from '../lib/prerender';

/** Storm label ("G1 minor storm") at storm level, else null. */
const stormLabel = (m: KIndexMessages, kp: number) => {
  const g = gScale(kp).level;
  return g >= 1 ? m.storm[g as 1 | 2 | 3 | 4 | 5] : null;
};
const calmWord = (kp: number) => (Math.round(kp) === 4 ? 'active' : Math.round(kp) === 3 ? 'unsettled' : 'quiet');
/** How the field is ("quiet", "unsettled"…); English keeps the shared wording. */
const fieldWord = (m: KIndexMessages, locale: Locale, kp: number) => (locale === 'en' ? activityWord(kp) : m.field[calmWord(kp)]);

const SOURCE = 'NOAA Space Weather Prediction Center';
const SLOTS = ['00', '03', '06', '09', '12', '15', '18', '21'];

/** Cell colour by activity: quiet, unsettled, active, then storm levels. Text stays dark enough to read on each. */
function cellStyle(kp: number): { background: string; color: string } {
  const g = gScale(kp).level;
  if (g >= 3) return { background: '#9b1c1c', color: '#ffffff' };
  if (g === 2) return { background: '#c53030', color: '#ffffff' };
  if (g === 1) return { background: '#f2a0a0', color: '#2a0a0a' };
  if (Math.round(kp) === 4) return { background: '#f6d58e', color: '#2b1d00' };
  if (Math.round(kp) === 3) return { background: '#dbe7c9', color: '#1b2a0c' };
  return { background: 'transparent', color: 'inherit' };
}

function Converter({ m, locale }: { m: KIndexMessages; locale: Locale }) {
  const id = useId();
  const [kp, setKp] = useState(5);
  const row = KP_AP.reduce((a, r) => (Math.abs(r[1] - kp) < Math.abs(a[1] - kp) ? r : a), KP_AP[0]!);
  return (
    <div className="mt-5 max-w-xl rounded-lg border border-border p-4">
      <label htmlFor={id} className="block text-sm text-muted">
        {m.kpValue}
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={9}
        step={1 / 3}
        value={kp}
        onChange={(e) => setKp(Number(e.target.value))}
        className="mt-2 w-full"
        aria-valuetext={`Kp ${row[0]}`}
      />
      <p className="mt-3 font-display text-2xl" id="kp-ap-result" aria-live="polite">
        Kp {row[0]} = ap {row[2]}
      </p>
      <p className="mt-1 text-sm text-muted">
        {m.converterLine(
          stormLabel(m, kp) ?? fieldWord(m, locale, kp).replace(/^./, (c) => c.toUpperCase()),
          Math.round(overheadEdge(kp)),
          Math.round(horizonEdge(kp)),
        )}
      </p>
    </div>
  );
}

export default function PlanetaryKIndexPage() {
  const { locale } = useI18n();
  const m = K_INDEX_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(m.tab);
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const { search } = useLocation();
  // In the prerendered HTML too: for New York (or the address's place) on the build day (lib/prerender.ts).
  const mounted = useReady();
  const kp = usePolled(
    useCallback((signal: AbortSignal) => fetchKp({ baseUrl: SWPC_BASE, signal }), []),
    SWPC_REFRESH_MS,
    'the Kp index',
  );
  const fc = usePolled(
    useCallback((signal: AbortSignal) => fetchKpForecast({ baseUrl: SWPC_BASE, signal }), []),
    SWPC_REFRESH_MS,
    'the Kp forecast',
  );
  const series = useMemo(() => mergeKp(kp.data?.points ?? null, fc.data?.points ?? null), [kp.data, fc.data]);
  const latest = latestKp(series, nowMs);
  const peak = forecastPeak(series, nowMs);
  const past = useMemo(() => byUtcDay(series.filter((p) => !isForecast(p, nowMs))).slice(-8), [series, nowMs]);
  const ahead = useMemo(() => byUtcDay(series.filter((p) => isForecast(p, nowMs))).slice(0, 4), [series, nowMs]);
  const loading = kp.loading && fc.loading;
  const failed = !kp.data && !fc.data && !loading;

  const mlat = mounted ? geomagLat(place.lat, place.lon) : null;
  const need = mlat === null ? null : kpNeeded(mlat);
  const where = mounted ? placeLabel(place, locale) : null;
  const tz = place.tz;
  const local = (iso: string) =>
    en
      ? new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(
          new Date(iso),
        )
      : m.when(
          new Intl.DateTimeFormat(intlOf(locale), { timeZone: tz ?? undefined, weekday: 'long' }).format(new Date(iso)),
          clockTime(locale, new Date(iso), tz),
        );
  const dayLabel = (d: string) =>
    new Intl.DateTimeFormat(intlOf(locale), { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' }).format(
      new Date(`${d}T12:00:00Z`),
    );
  const deg = (v: number) => v.toLocaleString(intlOf(locale), { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const verdict = (() => {
    if (!need || !latest || mlat === null) return null;
    const best = Math.max(latest.kp, peak?.kp ?? 0);
    if (need.horizon === null) return m.verdict.never(Math.abs(mlat).toFixed(0));
    if (latest.kp >= (need.overhead ?? 99)) return m.verdict.overheadNow;
    if (latest.kp >= need.horizon) return m.verdict.horizonNow;
    if (best >= need.horizon && peak) return m.verdict.later(kpThirds(peak.kp), local(peak.time));
    return m.verdict.notSoon(kpThirds(best), need.horizon);
  })();

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: homePath(locale) },
          { label: m.spaceWeather, to: twinFor('/aurora-forecast', locale) ?? '/aurora-forecast' },
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="now-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="now-heading" className="text-sm font-medium text-muted">
          {m.nowHeading}
        </h2>
        {loading && <LoadingBlock label={m.loading} />}
        {failed && (
          <ErrorState
            title={m.unavailable}
            message={en ? ((kp.error ?? fc.error)?.message ?? m.unavailableText) : m.unavailableText}
            onRetry={() => {
              kp.refresh();
              fc.refresh();
            }}
          />
        )}
        {latest && (
          <div className="mt-2 flex flex-wrap items-center gap-8">
            <div className="text-text">
              <KpGauge kp={latest.kp} size={150} />
            </div>
            <div className="max-w-xl">
              <p className="font-display text-4xl" id="kp-now">
                Kp {kpThirds(latest.kp)}
              </p>
              <p className="mt-1 text-lg">
                {stormLabel(m, latest.kp) ?? m.fieldIs(fieldWord(m, locale, latest.kp))} · ap {kpToAp(latest.kp)}
              </p>
              <p className="mt-2 text-muted">
                {m.period(latest.time.slice(11, 16), local(latest.time), latest.kind === 'observed')}
                {peak && m.peak(kpThirds(peak.kp), stormLabel(m, peak.kp), local(peak.time))}
              </p>
            </div>
          </div>
        )}
        {(kp.data ?? fc.data) && !en && (
          <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            <span>{m.updated(clockTime(locale, new Date((kp.data ?? fc.data)!.fetchedAt), tz))}</span>
            <span>{m.source}</span>
            <button
              type="button"
              onClick={() => {
                kp.refresh();
                fc.refresh();
              }}
              className="underline hover:text-text"
            >
              {m.refresh}
            </button>
          </p>
        )}
        {(kp.data ?? fc.data) && en && (
          <div className="mt-4">
            <DataFreshness
              fetchedAt={(kp.data ?? fc.data)!.fetchedAt}
              generatedAt={null}
              sourceName={SOURCE}
              refreshing={kp.refreshing || fc.refreshing}
              onRefresh={() => {
                kp.refresh();
                fc.refresh();
              }}
            />
          </div>
        )}
      </section>

      <section aria-labelledby="need-heading" className="mt-12">
        <h2 id="need-heading" className="text-3xl">
          {m.needHeading(where)}
        </h2>
        {mlat === null || !need ? (
          <p className="mt-3 text-muted">{m.choosePlace}</p>
        ) : (
          <div className="mt-4 grid max-w-4xl gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-border p-4">
              <p className="text-sm text-muted">{m.geomagLat}</p>
              <p className="font-display text-3xl" id="mag-lat">
                {m.hemi(deg(Math.abs(mlat)), mlat >= 0)}
              </p>
              <p className="mt-1 text-sm text-muted">{m.geographic(m.hemi(deg(Math.abs(place.lat)), place.lat >= 0))}</p>
            </div>
            <div className="rounded-lg border border-border p-4">
              <p className="text-sm text-muted">{m.lowHorizon}</p>
              <p className="font-display text-3xl" id="kp-horizon">
                {need.horizon === null ? m.aboveKp9 : `Kp ${need.horizon}`}
              </p>
              <p className="mt-1 text-sm text-muted">{m.lookToward(mlat >= 0 ? 'north' : 'south')}</p>
            </div>
            <div className="rounded-lg border border-border p-4">
              <p className="text-sm text-muted">{m.overhead}</p>
              <p className="font-display text-3xl" id="kp-overhead">
                {need.overhead === null ? m.aboveKp9 : `Kp ${need.overhead}`}
              </p>
              <p className="mt-1 text-sm text-muted">
                {need.overhead !== null && need.overhead >= 5 ? m.aStorm(stormLabel(m, need.overhead)!) : m.commonActive}
              </p>
            </div>
          </div>
        )}
        {verdict && (
          <p className="mt-4 max-w-3xl text-lg" id="kp-verdict">
            {verdict}
          </p>
        )}
        <p className="mt-3 max-w-3xl text-sm text-muted">
          {m.ruleBefore}
          <SiteLink to={`/aurora-forecast${search}`} locale={locale}>
            {m.auroraLink}
          </SiteLink>
          {m.ruleMid}
          <SiteLink to="/alerts" locale={locale}>
            {m.alertsLink}
          </SiteLink>
          {m.ruleEnd}
        </p>
      </section>

      {past.length > 0 && (
        <section aria-labelledby="past-heading" className="mt-14">
          <h2 id="past-heading" className="text-3xl">
            {m.pastHeading(past.length)}
          </h2>
          <p className="mt-2 max-w-3xl text-muted">{m.pastIntro}</p>
          <div className="mt-4 overflow-x-auto" role="region" aria-label={m.pastScroll} tabIndex={0}>
            <table className="w-full min-w-[640px] border-collapse text-left text-sm tabular-nums" id="kp-history">
              <caption className="sr-only">{m.pastCaption}</caption>
              <thead>
                <tr className="border-b border-border text-muted">
                  <th scope="col" className="py-2 pr-3 font-normal">
                    {m.dayUtc}
                  </th>
                  {SLOTS.map((s) => (
                    <th key={s} scope="col" className="px-1 py-2 text-center font-normal">
                      {s}
                    </th>
                  ))}
                  <th scope="col" className="px-2 py-2 font-normal">
                    {m.max}
                  </th>
                  <th scope="col" className="px-2 py-2 font-normal">
                    {m.dailyAp}
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...past].reverse().map((d) => (
                  <tr key={d.day} className="border-b border-border/60">
                    <th scope="row" className="py-1.5 pr-3 text-left font-medium">
                      {dayLabel(d.day)}
                    </th>
                    {SLOTS.map((s) => {
                      const v = d.values.find((p) => p.time.slice(11, 13) === s);
                      return (
                        <td key={s} className="px-1 py-1.5 text-center" style={v ? cellStyle(v.kp) : undefined}>
                          {v ? kpThirds(v.kp) : '–'}
                        </td>
                      );
                    })}
                    <td className="px-2 py-1.5 font-medium">{kpThirds(d.max)}</td>
                    <td className="px-2 py-1.5">{d.ap ?? '…'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {ahead.length > 0 && (
        <section aria-labelledby="fc-heading" className="mt-14">
          <h2 id="fc-heading" className="text-3xl">
            {m.fcHeading}
          </h2>
          <p className="mt-2 max-w-3xl text-muted">{m.fcIntro}</p>
          <div className="mt-4 overflow-x-auto" role="region" aria-label={m.fcScroll} tabIndex={0}>
            <table className="w-full min-w-[600px] border-collapse text-left text-sm tabular-nums" id="kp-forecast">
              <caption className="sr-only">{m.fcCaption}</caption>
              <thead>
                <tr className="border-b border-border text-muted">
                  <th scope="col" className="py-2 pr-3 font-normal">
                    {m.dayUtc}
                  </th>
                  {SLOTS.map((s) => (
                    <th key={s} scope="col" className="px-1 py-2 text-center font-normal">
                      {s}
                    </th>
                  ))}
                  <th scope="col" className="px-2 py-2 font-normal">
                    {m.max}
                  </th>
                </tr>
              </thead>
              <tbody>
                {ahead.map((d) => (
                  <tr key={d.day} className="border-b border-border/60">
                    <th scope="row" className="py-1.5 pr-3 text-left font-medium">
                      {dayLabel(d.day)}
                    </th>
                    {SLOTS.map((s) => {
                      const v: KpPoint | undefined = d.values.find((p) => p.time.slice(11, 13) === s);
                      return (
                        <td key={s} className="px-1 py-1.5 text-center" style={v ? cellStyle(v.kp) : undefined}>
                          {v ? kpThirds(v.kp) : ''}
                        </td>
                      );
                    })}
                    <td className="px-2 py-1.5 font-medium">{kpThirds(d.max)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section aria-labelledby="scale-heading" className="mt-14">
        <h2 id="scale-heading" className="text-3xl">
          {m.scaleHeading}
        </h2>
        <div className="mt-4 overflow-x-auto" role="region" aria-label={m.scaleScroll} tabIndex={0}>
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <caption className="sr-only">{m.scaleCaption}</caption>
            <thead>
              <tr className="border-b border-border text-muted">
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.scaleCols.kp}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.scaleCols.activity}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.scaleCols.ap}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.scaleCols.overhead}
                </th>
                <th scope="col" className="py-2 font-normal">
                  {m.scaleCols.horizon}
                </th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {Array.from({ length: 10 }, (_, k) => (
                <tr key={k} className="border-b border-border/60">
                  <th scope="row" className="py-1.5 pr-3 text-left font-medium" style={cellStyle(k)}>
                    {k}
                  </th>
                  <td className="py-1.5 pr-3">{stormLabel(m, k) ?? m.calm[calmWord(k)]}</td>
                  <td className="py-1.5 pr-3">{kpToAp(k)}</td>
                  <td className="py-1.5 pr-3">{m.geomagDeg(overheadEdge(k).toFixed(0))}</td>
                  <td className="py-1.5">{m.geomagDeg(horizonEdge(k).toFixed(0))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="g-heading" className="mt-14">
        <h2 id="g-heading" className="text-3xl">
          {m.gHeading}
        </h2>
        <p className="mt-2 max-w-3xl text-muted">{m.gIntro}</p>
        <div className="mt-4 overflow-x-auto" role="region" aria-label={m.gScroll} tabIndex={0}>
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <caption className="sr-only">{m.gCaption}</caption>
            <thead>
              <tr className="border-b border-border text-muted">
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.gCols.level}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.gCols.kp}
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {m.gCols.often}
                </th>
                <th scope="col" className="py-2 font-normal">
                  {m.gCols.effects}
                </th>
              </tr>
            </thead>
            <tbody>
              {G_ROWS.map((r, i) => (
                <tr key={r.g} className="border-b border-border/60 align-top">
                  <th scope="row" className="py-2 pr-3 text-left font-medium">
                    {r.g} {m.gRows[i]!.name}
                  </th>
                  <td className="py-2 pr-3 tabular-nums">{m.gRows[i]!.kp}</td>
                  <td className="py-2 pr-3">{m.gRows[i]!.perCycle}</td>
                  <td className="py-2">{m.gRows[i]!.effects}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="ap-heading" className="mt-14">
        <h2 id="ap-heading" className="text-3xl">
          {m.apHeading}
        </h2>
        <p className="mt-2 max-w-3xl text-muted">{m.apIntro}</p>
        <Converter m={m} locale={locale} />
      </section>

      <section aria-labelledby="what-heading" className="mt-14 max-w-prose">
        <h2 id="what-heading" className="text-3xl">
          {m.whatHeading}
        </h2>
        <p className="mt-3">{m.what[0]}</p>
        <p className="mt-3">{m.what[1]}</p>
        <p className="mt-3">
          {m.whatSunBefore}
          <SiteLink to="/aurora-forecast" locale={locale}>
            {m.spaceWeatherLink}
          </SiteLink>
          {m.whatMid}
          <SiteLink to="/solar-cycle" locale={locale}>
            {m.cycleLink}
          </SiteLink>
          {m.whatMid2}
          <SiteLink to="/magnetic-declination" locale={locale}>
            {m.fieldLink}
          </SiteLink>
          {m.whatEnd}
        </p>
      </section>

      <section aria-labelledby="faq-heading" className="mt-14 max-w-prose">
        <h2 id="faq-heading" className="text-3xl">
          {m.faqHeading}
        </h2>
        {m.faq.map((x) => (
          <div key={x.q}>
            <h3 className="mt-5 text-xl">{x.q}</h3>
            <p className="mt-1">{x.a}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
