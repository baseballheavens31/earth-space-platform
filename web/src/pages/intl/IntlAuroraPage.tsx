import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchKp, fetchKpForecast, gScale, parseAuroraAt } from '@esi/core';
import { PageHeader } from '../../components/PageHeader';
import { AuroraTonight } from '../../components/AuroraTonight';
import { PlacePicker, usePlace } from '../../components/PlacePicker';
import { useNow } from '../../hooks/useNow';
import { usePageTitle } from '../../hooks/usePageTitle';
import { usePolled } from '../../hooks/usePolled';
import { fetchAuroraAt } from '../../lib/cache';
import { SWPC_BASE, SWPC_REFRESH_MS } from '../../lib/config';
import { forecastPeak, kpThirds, latestKp, mergeKp } from '../../lib/spaceWeather';
import { LocaleNote } from '../../i18n/LocaleNote';
import { LOCALES } from '../../i18n/locales';
import { AURORA_MESSAGES, isAuroraLocale, type AuroraMessages } from '../../i18n/messages/aurora';
import { COMMON_MESSAGES } from '../../i18n/messages/common';
import { WIDGET_MESSAGES } from '../../i18n/messages/widgets';
import { cityName } from '../../i18n/places';
import { useI18n } from '../../i18n/useLocale';
import NotFound from '../NotFound';

const word = (m: AuroraMessages, kp: number) => {
  const g = gScale(kp);
  if (g.level >= 1) return m.words.storm(g.level);
  if (Math.round(kp) === 4) return m.words.active;
  if (Math.round(kp) === 3) return m.words.unsettled;
  return m.words.quiet;
};

/** Aurora chance for a place and the Kp index, in Spanish, Portuguese, German or French. */
export default function IntlAuroraPage() {
  const { locale, f } = useI18n();
  const m = isAuroraLocale(locale) ? AURORA_MESSAGES[locale] : null;
  const w = WIDGET_MESSAGES[locale];
  usePageTitle(m?.title ?? null);
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const aurora = usePolled(
    useCallback((s: AbortSignal) => fetchAuroraAt(place.lat, place.lon, s).then(parseAuroraAt), [place.lat, place.lon]),
    10 * 60_000,
    'the aurora forecast',
    `${place.lat},${place.lon}`,
  );
  const kp = usePolled(
    useCallback((s: AbortSignal) => fetchKp({ baseUrl: SWPC_BASE, signal: s }), []),
    SWPC_REFRESH_MS,
    'Kp',
  );
  const fc = usePolled(
    useCallback((s: AbortSignal) => fetchKpForecast({ baseUrl: SWPC_BASE, signal: s }), []),
    SWPC_REFRESH_MS,
    'Kp forecast',
  );
  if (!m) return <NotFound />;
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const a = aurora.data;
  const d = a
    ? a.chance >= 30
      ? { headline: w.auroraGood, detail: w.auroraOverhead(a.chance) }
      : a.chance >= 10
        ? { headline: w.auroraSome, detail: w.auroraOverhead(a.chance) }
        : a.polewardMax >= 10
          ? { headline: w.auroraLow, detail: w.auroraPoleward(a.polewardMax) }
          : { headline: w.auroraUnlikely, detail: a.chance > 0 ? w.auroraTooLow(a.chance) : w.auroraNone }
    : null;
  const series = mergeKp(kp.data?.points ?? null, fc.data?.points ?? null);
  const latest = latestKp(series, nowMs);
  const peak = forecastPeak(series, nowMs);
  const intl = LOCALES[locale].intl;
  const kpStr = (x: number) => kpThirds(x).replace('o', '');
  const dayOf = (t: string) => new Intl.DateTimeFormat(intl, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(t));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: Object.values(COMMON_MESSAGES[locale].chrome.nav)[0]!, to: LOCALES[locale].prefix }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="chance-heading" className="mt-10">
        <h2 id="chance-heading" className="text-3xl">
          {m.chanceHeading(mounted ? placeName : '…')}
        </h2>
        {!mounted || (aurora.loading && !a) ? (
          <p className="mt-3 text-muted">{m.loading}</p>
        ) : aurora.error && !a ? (
          <p className="mt-3 text-warn">{m.error}</p>
        ) : d ? (
          <div className="mt-4 border-l-4 border-trace-soft pl-6">
            <p className="font-display text-3xl">{d.headline}</p>
            <p className="mt-2 max-w-3xl">{d.detail}</p>
            {a?.forecastTime && (
              <p className="mt-2 max-w-3xl text-sm text-muted">{m.forecastFor(f.time(new Date(a.forecastTime), place.tz))}</p>
            )}
          </div>
        ) : null}
      </section>

      {mounted && (
        <AuroraTonight lat={place.lat} lon={place.lon} tz={place.tz} locale={locale} nearChance={a ? a.chance : null} now={now} />
      )}

      <section aria-labelledby="kp-heading" className="mt-12 max-w-3xl">
        <h2 id="kp-heading" className="text-3xl">
          {m.kpHeading}
        </h2>
        {latest ? (
          <p className="mt-3 text-lg">
            {m.kpNow(kpStr(latest.kp), word(m, latest.kp))} {peak && peak.kp > latest.kp ? m.kpPeak(kpStr(peak.kp), dayOf(peak.time)) : ''}
          </p>
        ) : kp.error && !kp.data ? (
          <p className="mt-3 text-warn">{m.error}</p>
        ) : (
          <p className="mt-3 text-muted">{m.loading}</p>
        )}
        <p className="mt-3 text-muted">{m.kpExplain}</p>
      </section>

      <section aria-labelledby="tips-heading" className="mt-12 max-w-3xl">
        <h2 id="tips-heading" className="text-3xl">
          {m.tipsHeading}
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-6">
          {m.tips.map((t) => (
            <li key={t.slice(0, 20)}>{t}</li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
