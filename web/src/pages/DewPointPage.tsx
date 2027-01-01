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
import { twinFor } from '../i18n/twins';
import { LOCALES, type Locale } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { cityName } from '../i18n/places';
import { DEW_POINT_MESSAGES, type DewPointMessages } from '../i18n/messages/dewPoint';
import { homeCrumb, LocalFaq, RetryButton } from '../i18n/batches/t02Shared';

/** Comfort word in the page's language. */
const word = (m: DewPointMessages, label: string) => m.comfort[label] ?? label;
/** Temperature from °F: °F first in English, °C first elsewhere. */
const degF = (locale: Locale, f: number) => (locale === 'en' ? `${Math.round(f)}°F` : `${Math.round(((f - 32) * 5) / 9)} °C`);
const pctIn = (locale: Locale, v: number) => `${Math.round(v)}${locale === 'en' || locale === 'pt' ? '' : '\u00a0'}%`;

function DewCalculator({ locale, m }: { locale: Locale; m: DewPointMessages }) {
  const id = useId();
  const [unit, setUnit] = useState<'F' | 'C'>(locale === 'en' ? 'F' : 'C');
  const [temp, setTemp] = useState(locale === 'en' ? '72' : '22');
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
      <h2 id={`${id}-h`} className="text-2xl">{m.calcHeading}</h2>
      <p className="mt-2 text-muted">{m.calcIntro}</p>
      <div role="group" aria-label={m.unitGroup} className="mt-3 flex gap-2">
        {(locale === 'en' ? (['F', 'C'] as const) : (['C', 'F'] as const)).map((u) => (
          <button key={u} type="button" aria-pressed={unit === u} onClick={() => switchUnit(u)} className={`rounded-lg border px-3 py-1.5 ${unit === u ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
            °{u}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-4">
        <label className="flex flex-col text-sm">
          {m.tempLabel(unit)}
          <input id="dew-temp" inputMode="decimal" value={temp} onChange={(e) => setTemp(e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-bg px-3 py-2 text-base" />
        </label>
        <label className="flex flex-col text-sm">
          {m.rhLabel}
          <input id="dew-rh" inputMode="decimal" value={rh} onChange={(e) => setRh(e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-bg px-3 py-2 text-base" />
        </label>
      </div>
      <p id="dew-result" className="mt-4 text-lg" aria-live="polite">
        {dc === null ? (
          m.calcPrompt
        ) : (
          <>
            {m.calcResultLabel}
            <strong>
              {Math.round(unit === 'F' ? cToF(dc) : dc)}
              {locale === 'en' ? '' : ' '}°{unit}
            </strong>
            {locale === 'en'
              ? unit === 'F'
                ? ` (${Math.round(dc)}°C)`
                : ` (${Math.round(cToF(dc))}°F)`
              : unit === 'F'
                ? ` (${Math.round(dc)} °C)`
                : ` (${Math.round(cToF(dc))} °F)`}
            {m.calcAfter(word(m, dewComfort(cToF(dc)).label).toLowerCase())}
          </>
        )}
      </p>
    </section>
  );
}

function ComfortChart({ locale, m }: { locale: Locale; m: DewPointMessages }) {
  const c = (f: number) => Math.round(((f - 32) * 5) / 9);
  let lo: number | null = null;
  const en = locale === 'en';
  return (
    <section aria-labelledby="comfort-chart-h" className="mt-12 max-w-prose">
      <h2 id="comfort-chart-h" className="text-2xl">{m.chartHeading}</h2>
      <table className="mt-3 w-full text-left">
        <thead>
          <tr className="text-sm text-muted">
            <th scope="col" className="py-1 pr-4 font-normal">{m.colDew}</th>
            <th scope="col" className="py-1 font-normal">{m.colFeel}</th>
          </tr>
        </thead>
        <tbody>
          {COMFORT_BANDS.map((b) => {
            const from = lo;
            lo = b.below;
            const range = en
              ? from === null
                ? m.below(`${b.below}°F (${c(b.below!)}°C)`)
                : b.below === null
                  ? m.andAbove(`${from}°F (${c(from)}°C)`)
                  : `${from} to ${b.below - 1}°F (${c(from)} to ${c(b.below) - 1}°C)`
              : from === null
                ? m.below(`${c(b.below!)} °C (${b.below} °F)`)
                : b.below === null
                  ? m.andAbove(`${c(from)} °C (${from} °F)`)
                  : m.between(`${c(from)}`, `${c(b.below) - 1} °C (${from}–${b.below - 1} °F)`);
            return (
              <tr key={b.label} className="border-t border-border">
                <td className="py-2 pr-4 tabular-nums">{range}</td>
                <td className="py-2">
                  <span aria-hidden="true" className="mr-2 inline-block h-3 w-3 rounded-full" style={{ background: dewComfort(b.below === null ? 80 : b.below - 1).tone }} />
                  {word(m, b.label)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-2 text-sm text-muted">{m.chartNote}</p>
    </section>
  );
}

export default function DewPointPage() {
  const { locale } = useI18n();
  const m = DEW_POINT_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(m.pageTitle);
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
      if (vs.length) out.push({ label: d === 0 ? m.next24 : m.after24, max: Math.max(...vs), min: Math.min(...vs) });
    }
    return out;
  }, [dews, m]);
  const fmt = (t: number) =>
    new Intl.DateTimeFormat(
      en ? 'en-US' : LOCALES[locale].intl,
      en ? { weekday: 'short', hour: 'numeric', timeZone: place.tz ?? undefined } : { weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: place.tz ?? undefined },
    ).format(new Date(t));
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const range = (lo: number, hi: number) =>
    en ? `${Math.round(lo)}–${Math.round(hi)}°F` : `${Math.round(((lo - 32) * 5) / 9)}–${Math.round(((hi - 32) * 5) / 9)} °C`;
  const link = (to: string, text: string) => <Link to={en ? to : (twinFor(to, locale) ?? to)}>{text}</Link>;
  const dewF = last ? cToF(last.dewC!) : null;
  const c = dewF !== null ? dewComfort(dewF) : null;

  return (
    <div>
      <PageHeader
        crumbs={en ? [{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: m.crumb }] : [homeCrumb(locale), { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data &&
        (en ? (
          <ErrorState title={m.errorTitle} message={q.error.message} onRetry={q.refresh} />
        ) : (
          <ErrorState title={m.errorTitle} message={m.errorText}>
            <RetryButton locale={locale} onRetry={q.refresh} />
          </ErrorState>
        ))}
      {!q.loading && !q.error && q.data === null && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">{m.noData(placeName)}</p>
      )}

      {q.data && dewF !== null && c && (
        <section aria-labelledby="sum-heading" className="mt-8 border-l-4 bg-surface px-5 py-5" style={{ borderColor: c.tone }}>
          <h2 id="sum-heading" className="text-2xl">
            {m.heading(
              en ? `${Math.round(dewF)}°F` : `${Math.round(last!.dewC!)} °C (${Math.round(dewF)} °F)`,
              word(m, c.label).toLowerCase(),
            )}
          </h2>
          <p className="mt-2">
            {last!.tempC !== null ? m.tempLine(en ? `${Math.round(cToF(last!.tempC))}°F` : `${Math.round(last!.tempC)} °C`) : ''}
            {last!.rh !== null ? m.rhLine(pctIn(locale, last!.rh)) : ''}
            {q.data.source === 'model' ? m.modelAt(fmt(last!.t)) : m.readingAt(fmt(last!.t), q.data.station ? q.data.station.name : null)}
          </p>
        </section>
      )}

      {days.length > 0 && (
        <section aria-labelledby="fc-heading" className="mt-10">
          <h2 id="fc-heading" className="text-2xl">{m.comingHeading}</h2>
          <ul className="mt-3 max-w-2xl list-none p-0">
            {days.map((d) => (
              <li key={d.label} className="flex flex-wrap justify-between gap-2 border-t border-border py-3">
                <span>{d.label}</span>
                <span>
                  {m.dayRange(range(d.min, d.max))[0]}
                  <strong>{word(m, dewComfort(d.max).label).toLowerCase()}</strong>
                  {m.dayRange(range(d.min, d.max))[1]}
                </span>
              </li>
            ))}
          </ul>
          {rhs.some((r) => r.v !== null) && (
            <p className="mt-2 text-sm text-muted">
              {m.rhRange(pctIn(locale, Math.min(...rhs.map((r) => r.v ?? 100))), pctIn(locale, Math.max(...rhs.map((r) => r.v ?? 0))))}
            </p>
          )}
        </section>
      )}

      <DewCalculator locale={locale} m={m} />
      <ComfortChart locale={locale} m={m} />

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whyHeading}</h2>
        <p className="mt-3">{m.why1}</p>
        <p className="mt-3">
          {m.why2[0]}
          {link('/fog-visibility', m.why2[1])}
          {m.why2[2]}
          {link('/heat-risk', m.why2[3])}
          {m.why2[4]}
          {link(en ? '/weather' : '/world-weather', m.why2[5])}
          {m.why2[6]}
        </p>
        {q.data?.source === 'model' ? <p className="mt-3 text-sm text-muted">{m.modelCredit}</p> : <p className="mt-3 text-sm text-muted">{m.nwsCredit}</p>}
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
