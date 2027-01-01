import { useCallback, useId, useMemo, useState } from 'react';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { PlanetSystems } from '../components/PlanetSystems';
import { earthLike, LY_PER_PC, parsePlanets, planetSystems, sizeClass, tally, type Planet } from '../lib/serverCopies';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import type { Formats } from '../i18n/format';
import { EXOPLANET_MESSAGES, type ExoplanetMessages, type SizeWord } from '../i18n/messages/exoplanets';
import { LocalError, LocalFaq, Rich, SourceLine } from '../i18n/batches/t04-shared';

const ly = (p: Planet, m: ExoplanetMessages, f: Formats) =>
  p.distancePc === null ? m.distanceUnknown : m.lightYears(f.int(Math.round(p.distancePc * LY_PER_PC)));
const sizeWord = (r: number | null, m: ExoplanetMessages) => m.size[sizeClass(r) as SizeWord] ?? sizeClass(r);
const method = (name: string, m: ExoplanetMessages) => m.methods[name] ?? name;
const describe = (p: Planet, m: ExoplanetMessages, f: Formats) =>
  [
    sizeWord(p.radiusEarth, m) + (p.radiusEarth !== null ? m.width(f.num(p.radiusEarth, 1)) : ''),
    p.periodDays !== null
      ? p.periodDays < 2
        ? m.yearHours(f.num(p.periodDays * 24, 0))
        : m.yearDays(p.periodDays < 1000 ? f.num(p.periodDays, p.periodDays < 10 ? 1 : 0) : f.int(Math.round(p.periodDays)))
      : null,
    ly(p, m, f),
    p.year ? m.found(p.year, method(p.method, m)) : null,
  ]
    .filter(Boolean)
    .join(', ');

export default function ExoplanetsPage() {
  const { locale, f } = useI18n();
  const m = EXOPLANET_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const q = usePolled(useCallback((s: AbortSignal) => fetchCached('exoplanets', s), []), 24 * 3_600_000, 'exoplanet list');
  const all = useMemo(() => (q.data ? parsePlanets(q.data.body) : []), [q.data]);
  const [text, setText] = useState('');
  const id = useId();
  const stats = useMemo(() => {
    if (!all.length) return null;
    const years = tally(all.filter((p) => p.year), (p) => String(p.year)).sort((a, b) => Number(a[0]) - Number(b[0]));
    const thisYear = new Date().getUTCFullYear();
    return {
      methods: tally(all, (p) => p.method).slice(0, 6),
      sizes: tally(all, (p) => sizeWord(p.radiusEarth, m)),
      years: years.filter(([y]) => Number(y) >= thisYear - 14),
      nearest: all.filter((p) => p.distancePc !== null).sort((a, b) => a.distancePc! - b.distancePc!).slice(0, 8),
      earthish: all.filter(earthLike).sort((a, b) => (a.distancePc ?? 1e9) - (b.distancePc ?? 1e9)).slice(0, 10),
      newest: all.filter((p) => p.year === thisYear).length,
      systems: new Set(all.map((p) => p.host)).size,
      grouped: planetSystems(all),
    };
  }, [all, m]);
  const hits = useMemo(() => {
    const t = text.trim().toLowerCase();
    if (t.length < 2) return [];
    return all.filter((p) => p.name.toLowerCase().includes(t) || p.host.toLowerCase().includes(t)).slice(0, 25);
  }, [all, text]);
  const maxYear = stats ? Math.max(...stats.years.map(([, k]) => k)) : 1;

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: m.home, to: '/' }, { label: m.crumbParent, to: '/planetary-positions' }, { label: m.crumb }]
            : [{ label: m.home, to: LOCALES[locale].prefix }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />
      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && <LocalError locale={locale} title={m.unavailable} message={q.error.message} onRetry={q.refresh} />}
      {stats && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">{m.sumHeading(f.int(all.length), f.int(stats.systems))}</h2>
            <p className="mt-2">{stats.newest > 0 ? m.newest(stats.newest, f.int(stats.newest)) : ''}{m.mostTransit}</p>
            {q.data &&
              (locale === 'en' ? (
                <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="NASA Exoplanet Archive" copyStaleAfterMinutes={10 * 24 * 60} />
              ) : (
                <SourceLine locale={locale} fetchedAt={q.data.fetchedAt} sourceName="NASA Exoplanet Archive" day={(d) => f.day(d)} />
              ))}
          </section>

          <form className="mt-8 max-w-md" onSubmit={(e) => e.preventDefault()} role="search">
            <label htmlFor={id} className="block text-sm font-medium">{m.findLabel}</label>
            <input id={id} value={text} onChange={(e) => setText(e.target.value)} placeholder={m.findPlaceholder} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2" />
          </form>
          {text.trim().length >= 2 && (
            <section aria-live="polite" className="mt-3">
              {hits.length === 0 ? <p>{m.noMatch(text.trim())}</p> : (
                <ul className="max-w-3xl list-disc space-y-1.5 pl-5">{hits.map((p) => <li key={p.name}><span className="font-medium">{p.name}</span>: {describe(p, m, f)}.</li>)}</ul>
              )}
            </section>
          )}

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <section aria-labelledby="near-heading">
              <h2 id="near-heading" className="text-2xl">{m.nearHeading}</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5">{stats.nearest.map((p) => <li key={p.name}><span className="font-medium">{p.name}</span>: {describe(p, m, f)}.</li>)}</ul>
            </section>
            <section aria-labelledby="earth-heading">
              <h2 id="earth-heading" className="text-2xl">{m.earthHeading}</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5">{stats.earthish.map((p) => <li key={p.name}><span className="font-medium">{p.name}</span>: {describe(p, m, f)}{m.earthTemp(f.int(Math.round(p.tempK! - 273)))}.</li>)}</ul>
              <p className="mt-2 text-sm text-muted">{m.earthNote}</p>
            </section>
          </div>

          <PlanetSystems systems={stats.grouped.systems} multi={stats.grouped.multi} inMulti={stats.grouped.inMulti} total={all.length} />

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <section aria-labelledby="year-heading">
              <h2 id="year-heading" className="text-2xl">{m.yearHeading}</h2>
              <ol className="mt-3 list-none space-y-1.5 p-0">
                {stats.years.map(([y, k]) => (
                  <li key={y} className="grid grid-cols-[3.5rem_1fr_3rem] items-center gap-2 text-sm">
                    <span>{y}</span><span className="h-3 rounded bg-trace" style={{ width: `${(k / maxYear) * 100}%` }} aria-hidden="true" /><span className="tabular-nums">{f.int(k)}</span>
                  </li>
                ))}
              </ol>
            </section>
            <section aria-labelledby="how-heading">
              <h2 id="how-heading" className="text-2xl">{m.howHeading}</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5">{stats.methods.map(([x, k]) => <li key={x}>{locale === 'en' ? x : method(x, m).charAt(0).toUpperCase() + method(x, m).slice(1)}: {f.int(k)}</li>)}</ul>
              <h3 className="mt-6 text-lg font-medium">{m.bySize}</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">{stats.sizes.map(([x, k]) => <li key={x}>{locale === 'en' ? x : x.charAt(0).toUpperCase() + x.slice(1)}: {f.int(k)}</li>)}</ul>
            </section>
          </div>
        </>
      )}
      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.aboutHeading}</h2>
        <p className="mt-3">
          <Rich text={m.about} locale={locale} />
        </p>
        <p className="mt-4 text-sm text-muted">{m.credit}</p>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
