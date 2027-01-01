import { Fragment, useCallback, useEffect, useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { compareMagnitudes, formatRatio, energyTonsTnt, magnitudeClass, parseUsgsFeed, ProviderError, fetchUsgsFeed, type EarthquakeEvent } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { rupture } from '../lib/batch2';
import { USGS_BASE } from '../lib/config';
import { hiroshimas, magKey, parseMagKey, perYearAtLeast } from '../lib/quakeCompare';
import { LOCALES, type Locale } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { QUAKE_SIZE_MESSAGES, type QuakeSizeMessages } from '../i18n/messages/quakeSize';
import { LocalError, LocalFaq, Rich } from '../i18n/batches/t03Ui';

interface Option {
  key: string;
  label: string;
  /** The label as the subject of a sentence ("A magnitude 7"). */
  short?: string;
  mag: number;
  id?: string;
}

const benchmarks = (m: QuakeSizeMessages): Option[] =>
  [3, 4, 5, 6, 7, 8, 9].map((x) => ({ key: `m${x}`, label: m.benchmark(String(x)), short: m.benchmarkShort(String(x)), mag: x }));

/** One decimal in the page's language. */
const dec1 = (locale: Locale, n: number) => n.toLocaleString(LOCALES[locale].intl, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

async function loadOptions(signal: AbortSignal, locale: Locale): Promise<{ biggest: Option[]; recent: Option[] }> {
  const m = QUAKE_SIZE_MESSAGES[locale];
  const toOpt = (e: EarthquakeEvent, withYear: boolean): Option | null =>
    e.ext.magnitude === null
      ? null
      : {
          key: e.providerEventId,
          id: e.providerEventId,
          mag: e.ext.magnitude,
          label: `M ${dec1(locale, e.ext.magnitude)} ${e.place ? m.place(e.place) : m.unnamed}${withYear ? `, ${new Date(e.occurredAt).getUTCFullYear()}` : ''}`,
        };
  const url = `${USGS_BASE}/fdsnws/event/1/query?format=geojson&starttime=1900-01-01&minmagnitude=8.5&orderby=magnitude&limit=25`;
  let big: EarthquakeEvent[] = [];
  try {
    const r = await fetch(url, { signal });
    if (!r.ok) throw new ProviderError('http', `The USGS catalogue responded with an error (HTTP ${r.status}).`, r.status);
    big = parseUsgsFeed(await r.json(), { fetchedAt: new Date().toISOString(), sourceUrl: url }).events;
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    big = [];
  }
  const month = await fetchUsgsFeed('4.5', 'month', { baseUrl: USGS_BASE, signal }).catch(() => null);
  const recent = (month?.events ?? []).filter((e) => e.ext.magnitude !== null).sort((a, b) => b.ext.magnitude! - a.ext.magnitude!).slice(0, 10);
  if (big.length === 0 && recent.length === 0) throw new ProviderError('network', 'Could not reach the USGS earthquake catalogue.');
  return {
    biggest: big.sort((a, b) => b.ext.magnitude! - a.ext.magnitude!).map((e) => toOpt(e, true)).filter((o): o is Option => o !== null),
    recent: recent.map((e) => toOpt(e, false)).filter((o): o is Option => o !== null),
  };
}

function Picker({
  m,
  rounds,
  label,
  value,
  typed,
  options,
  onChange,
}: {
  m: QuakeSizeMessages;
  rounds: Option[];
  label: string;
  value: string;
  typed: Option | null;
  options: { biggest: Option[]; recent: Option[] };
  onChange: (v: string) => void;
}) {
  const id = useId();
  const numId = useId();
  const current = parseMagKey(value);
  const [text, setText] = useState(current !== null ? String(current) : '');
  useEffect(() => setText(current !== null ? String(current) : ''), [current]);
  const n = Number(text.replace(',', '.'));
  const bad = text.trim() !== '' && !(n >= 1 && n <= 10);
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2">
        {options.recent.length > 0 && (
          <optgroup label={m.recentGroup}>
            {options.recent.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </optgroup>
        )}
        {options.biggest.length > 0 && (
          <optgroup label={m.biggestGroup}>
            {options.biggest.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </optgroup>
        )}
        {typed && (
          <optgroup label={m.typedGroup}>
            <option value={typed.key}>{typed.label}</option>
          </optgroup>
        )}
        <optgroup label={m.roundGroup}>
          {rounds.map((o) => (
            <option key={o.key} value={o.key}>
              {o.label}
            </option>
          ))}
        </optgroup>
      </select>
      <label htmlFor={numId} className="mt-3 block text-sm text-muted">
        {m.typeAny}
      </label>
      <input
        id={numId}
        type="number"
        inputMode="decimal"
        min={1}
        max={10}
        step={0.1}
        value={text}
        aria-invalid={bad}
        aria-describedby={bad ? `${numId}-err` : undefined}
        onChange={(e) => {
          setText(e.target.value);
          const v = Number(e.target.value);
          if (e.target.value.trim() !== '' && v >= 1 && v <= 10) onChange(magKey(Math.round(v * 10) / 10));
        }}
        className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2"
      />
      {bad && (
        <p id={`${numId}-err`} className="mt-1 text-sm text-danger">
          {m.badNumber}
        </p>
      )}
    </div>
  );
}

export default function QuakeSizeComparerPage() {
  const { locale } = useI18n();
  const m = QUAKE_SIZE_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const intl = LOCALES[locale].intl;
  const num = (n: number, d: number) => n.toLocaleString(intl, { minimumFractionDigits: d, maximumFractionDigits: d });
  const int = (n: number) => n.toLocaleString(locale === 'en' ? undefined : intl);
  const ratio = (r: number) => {
    const s = formatRatio(r);
    if (locale === 'en') return s;
    // formatRatio writes English numbers: redo them in the page's language.
    const sci = /^(\d+\.\d) × 10\^(-?\d+)$/.exec(s);
    if (sci) return `${num(Number(sci[1]), 1)} × 10^${sci[2]}`;
    return r >= 100 ? int(Math.round(r)) : num(r, r >= 10 ? 1 : 2);
  };
  const BENCHMARKS = useMemo(() => benchmarks(m), [m]);
  const [sp, setSp] = useSearchParams();
  const q = usePolled(useCallback((s: AbortSignal) => loadOptions(s, locale), [locale]), 6 * 3_600_000, 'earthquake catalogue', locale);
  const all = useMemo(() => (q.data ? [...q.data.recent, ...q.data.biggest, ...BENCHMARKS] : BENCHMARKS), [q.data, BENCHMARKS]);
  const typedOpt = (k: string | null): Option | null => {
    const v = parseMagKey(k);
    return v === null || all.some((o) => o.key === k) ? null : { key: magKey(v), label: m.typed(num(v, 1)), mag: v };
  };
  const find = (k: string | null, fallback: Option) => all.find((o) => o.key === k) ?? typedOpt(k) ?? fallback;
  const a = find(sp.get('a'), q.data?.recent[0] ?? BENCHMARKS[3]!);
  const b = find(sp.get('b'), q.data?.biggest[0] ?? BENCHMARKS[6]!);
  const set = (k: 'a' | 'b', v: string) => {
    const n = new URLSearchParams(sp);
    n.set(k, v);
    setSp(n, { replace: true });
  };
  const big = a.mag >= b.mag ? a : b;
  const small = big === a ? b : a;
  const c = compareMagnitudes(big.mag, small.mag);
  const ra = rupture(a.mag), rb = rupture(b.mag);
  const maxSide = Math.sqrt(Math.max(ra.areaKm2, rb.areaKm2));
  const side = (area: number) => Math.max(2, (Math.sqrt(area) / maxSide) * 300);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, m.parent, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />

      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && <LocalError locale={locale} title={m.errorTitle} message={m.errorMessage(q.error.message)} onRetry={q.refresh} />}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Picker m={m} rounds={BENCHMARKS} label={m.first} value={a.key} typed={typedOpt(a.key)} options={q.data ?? { biggest: [], recent: [] }} onChange={(v) => set('a', v)} />
        <Picker m={m} rounds={BENCHMARKS} label={m.second} value={b.key} typed={typedOpt(b.key)} options={q.data ?? { biggest: [], recent: [] }} onChange={(v) => set('b', v)} />
      </div>

      <section aria-labelledby="result-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="result-heading" className="text-2xl">
          {c.deltaMagnitude < 0.05 ? m.sameSize : m.bigger(big.short ?? big.label)}
        </h2>
        {c.deltaMagnitude >= 0.05 && (
          <ul className="mt-3 list-disc pl-5">
            {[
              m.energy(ratio(c.energyRatio)),
              m.amplitude(ratio(c.amplitudeRatio)),
              m.fault(
                int(Math.round(rupture(big.mag).lengthKm * (m.miles ? 0.621371 : 1))),
                int(Math.max(1, Math.round(rupture(small.mag).lengthKm * (m.miles ? 0.621371 : 1)))),
              ),
            ].map((parts, i) => (
              <li key={i}>
                {parts.map((p, j) => (
                  <Fragment key={j}>{p.bold ? <strong>{p.text}</strong> : p.text}</Fragment>
                ))}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="fault-heading" className="mt-10">
        <h2 id="fault-heading" className="text-2xl">
          {m.faultHeading}
        </h2>
        <svg viewBox="0 0 660 320" className="mt-4 w-full max-w-2xl" role="img" aria-label={m.faultLabel(int(Math.round(ra.areaKm2)), int(Math.round(rb.areaKm2)))}>
          {[{ o: a, r: ra, x: 10 }, { o: b, r: rb, x: 340 }].map(({ o, r, x }) => {
            const s = side(r.areaKm2);
            return (
              <g key={x}>
                <rect x={x} y={310 - s} width={s} height={s} fill="#d7301f" fillOpacity="0.75" />
                <text x={x} y={20} className="fill-current text-[15px]">
                  {m.faultBox(num(o.mag, 1), int(Math.round(r.areaKm2 * (m.miles ? 0.386102 : 1))))}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="mt-2 max-w-prose text-sm text-muted">{m.faultNote}</p>
      </section>

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        {[a, b].map((o, i) => (
          <div key={i} className="border-t border-border pt-4">
            <h3 className="text-xl">{o.label}</h3>
            <p className="mt-1">
              {m.card(
                m.classes[magnitudeClass(o.mag).id].label,
                m.tnt(energyTonsTnt(o.mag), num),
                m.hiroshima(o.mag, hiroshimas(o.mag), num),
                m.classes[magnitudeClass(o.mag).id].effects,
              )}
            </p>
            <p className="mt-1 text-sm text-muted">{m.howOften(m.frequency(perYearAtLeast(o.mag), num))}</p>
            {o.id && (
              <p className="mt-1 text-sm">
                <Link to={`/earthquakes/${o.id}`}>{m.details}</Link>
              </p>
            )}
          </div>
        ))}
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whyHeading}</h2>
        <p className="mt-3">{m.why}</p>
        <p className="mt-3">
          <Rich text={m.notShaking} />
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocalFaq locale={locale} heading={m.faqHeading} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
