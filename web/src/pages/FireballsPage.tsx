import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import type { ShapeFeature } from '../components/ShapesMap';
import { LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { averagePerYear, fireballTable, fireballYears, nearestFireballs, type FireballSort } from '../lib/fireballsNear';
import { fireballsPerYear, parseFireballs, tnt, type Fireball } from '../lib/serverCopies';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { FIREBALL_MESSAGES, type Dir8 } from '../i18n/messages/fireballs';
import { LocalError, LocalFaq, Rich, SourceLine } from '../i18n/batches/t04-shared';

const ShapesMap = lazy(() => import('../components/ShapesMap'));
const timeFmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
const TABLE_MAX = 150;

function dot(lat: number, lon: number, kt: number): [number, number][] {
  const r = 1.2 + Math.min(6, Math.log10(1 + kt * 10) * 2);
  return Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return [lon + (r / Math.cos((lat * Math.PI) / 180)) * Math.sin(a), lat + r * Math.cos(a)] as [number, number]; });
}

export default function FireballsPage() {
  const { locale, f: nf } = useI18n();
  const m = FIREBALL_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const dateFmt = useMemo(() => new Intl.DateTimeFormat(LOCALES[locale].intl, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }), [locale]);
  const km = (v: number) => `${nf.int(Math.round(v))} km`;
  const where = (f: Fireball) =>
    f.lat === null || f.lon === null
      ? m.noPlace
      : `${nf.num(Math.abs(f.lat), 1)}° ${f.lat >= 0 ? m.ns[0] : m.ns[1]}, ${nf.num(Math.abs(f.lon), 1)}° ${f.lon >= 0 ? m.ew[0] : m.ew[1]}`;
  const energy = (kt: number) => {
    if (locale === 'en') return tnt(kt);
    if (kt < 1) {
      const t = Math.round(kt * 1000);
      return m.tons(nf.int(t), t === 1);
    }
    return m.kilotons(kt < 10 ? nf.num(kt, 1) : nf.int(Math.round(kt)));
  };
  const dir = (d: string) => m.dir[d as Dir8] ?? d;
  const q = usePolled(useCallback((s: AbortSignal) => fetchCached('cneos-fireballs', s), []), 6 * 3_600_000, 'fireball data');
  const list = useMemo(() => (q.data ? parseFireballs(q.data.body) : []), [q.data]);
  const biggest = useMemo(() => [...list].sort((a, b) => b.impactKt - a.impactKt).slice(0, 5), [list]);
  const perYear = useMemo(() => fireballsPerYear(list), [list]);
  const areas = useMemo<ShapeFeature[]>(() => list.filter((f) => f.lat !== null && f.lon !== null).map((f) => ({ type: 'Feature', properties: { fill: f.impactKt >= 1 ? '#c0271a' : '#e07b28' }, geometry: { type: 'Polygon', coordinates: [dot(f.lat!, f.lon!, f.impactKt)] } })), [list]);
  const latest = list[0];
  const { place, setPlace } = usePlace();
  const near = useMemo(() => nearestFireballs(list, place.lat, place.lon), [list, place.lat, place.lon]);
  const within1000 = near.filter((f) => f.km <= 1000).length;
  const years = useMemo(() => fireballYears(list), [list]);
  const [year, setYear] = useState<string>('latest');
  const [sort, setSort] = useState<FireballSort>('date');
  const tableYear = year === 'all' ? null : year === 'latest' ? (years[0] ?? null) : Number(year);
  const rows = useMemo(() => fireballTable(list, tableYear, sort), [list, tableYear, sort]);
  const avg = averagePerYear(list, new Date().getUTCFullYear(), 10);
  const lastFull = perYear.filter((y) => y.year < new Date().getUTCFullYear()).slice(-10);
  const maxY = Math.max(1, ...lastFull.map((y) => y.count));

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: m.home, to: '/' }, { label: m.crumbParent, to: '/asteroids' }, { label: m.crumb }]
            : [{ label: m.home, to: LOCALES[locale].prefix }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />
      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && <LocalError locale={locale} title={m.unavailable} message={q.error.message} onRetry={q.refresh} />}
      {latest && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">{m.sumHeading(nf.int(list.length), list[list.length - 1]!.date.slice(0, 4))}</h2>
            <p className="mt-2">
              {m.latest(dateFmt.format(new Date(latest.date)), where(latest), latest.altKm !== null ? nf.num(latest.altKm, 0) : null, energy(latest.impactKt))}{' '}
              {m.delay}
              {avg > 0 ? m.average(nf.int(Math.round(avg)), nf.int(Math.max(1, Math.round(365 / avg)))) : ''}
            </p>
            {q.data &&
              (locale === 'en' ? (
                <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="NASA/JPL CNEOS" copyStaleAfterMinutes={4 * 24 * 60} />
              ) : (
                <SourceLine locale={locale} fetchedAt={q.data.fetchedAt} sourceName="NASA/JPL CNEOS" day={(d) => nf.day(d)} />
              ))}
          </section>
          <div className="mt-8">
            <Suspense fallback={<LoadingBlock label={m.mapLoading} />}>
              <ShapesMap areas={areas} fillOpacity={0.7} edgeOpacity={0} center={[0, 15]} zoom={0.6} ariaLabel={m.mapAria(nf.int(areas.length))} className="h-[26rem]" />
            </Suspense>
            <p className="mt-2 text-sm text-muted">{m.mapNote}</p>
          </div>
          <section aria-labelledby="near-heading" className="mt-10">
            <h2 id="near-heading" className="text-2xl">{m.nearHeading}</h2>
            <div className="mt-4">
              <PlacePicker place={place} setPlace={setPlace} now={new Date()} />
            </div>
            <div aria-live="polite" className="mt-4 max-w-3xl">
              {near[0] ? (
                <>
                  <p className="text-lg">
                    {m.closest(place.name, km(near[0].km), dir(near[0].dir), dateFmt.format(new Date(near[0].date)), energy(near[0].impactKt))}{' '}
                    {m.within(within1000, nf.int(within1000))}
                  </p>
                  <ol className="mt-3 list-decimal space-y-1.5 pl-6">
                    {near.slice(0, 8).map((f) => (
                      <li key={f.date}>
                        {locale === 'en'
                          ? m.nearRow(km(f.km), f.dir, dateFmt.format(new Date(f.date)), energy(f.impactKt), f.altKm !== null ? f.altKm.toFixed(0) : null, where(f))
                          : m.nearRow(km(f.km), dir(f.dir), dateFmt.format(new Date(f.date)), energy(f.impactKt), f.altKm !== null ? nf.num(f.altKm, 0) : null, where(f))}
                      </li>
                    ))}
                  </ol>
                </>
              ) : (
                <p>{m.noneLocated}</p>
              )}
              <p className="mt-2 text-sm text-muted">{m.nearNote}</p>
            </div>
          </section>
          <section aria-labelledby="big-heading" className="mt-10">
            <h2 id="big-heading" className="text-2xl">{m.bigHeading}</h2>
            <ol className="mt-3 max-w-3xl list-decimal space-y-1.5 pl-6">
              {biggest.map((f) => <li key={f.date}>{m.bigRow(dateFmt.format(new Date(f.date)), energy(f.impactKt), where(f), f.speedKms !== null ? nf.num(f.speedKms, 1) : null)}</li>)}
            </ol>
          </section>
          <section aria-labelledby="all-heading" className="mt-10">
            <h2 id="all-heading" className="text-2xl">{m.allHeading}</h2>
            <div className="mt-4 flex flex-wrap gap-4">
              <div>
                <label htmlFor="fb-year" className="block text-sm font-medium">{m.year}</label>
                <select id="fb-year" value={year} onChange={(e) => setYear(e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
                  <option value="latest">{m.latestYear(String(years[0] ?? ''))}</option>
                  {years.slice(1).map((y) => <option key={y} value={y}>{y}</option>)}
                  <option value="all">{m.allYears}</option>
                </select>
              </div>
              <div>
                <label htmlFor="fb-sort" className="block text-sm font-medium">{m.sortBy}</label>
                <select id="fb-sort" value={sort} onChange={(e) => setSort(e.target.value as FireballSort)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
                  {(['date', 'energy', 'speed', 'altitude'] as FireballSort[]).map((k) => (
                    <option key={k} value={k}>
                      {m.sorts[k]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p className="mt-3 text-sm" aria-live="polite">
              {m.count(rows.length, nf.int(rows.length), tableYear !== null ? String(tableYear) : null, rows.length > TABLE_MAX ? String(TABLE_MAX) : null)}
            </p>
            <div className="mt-2 max-h-[32rem] max-w-4xl overflow-auto rounded-md border border-border" role="region" aria-label={m.tableAria} tabIndex={0}>
              <table className="w-full text-left text-sm">
                <caption className="sr-only">{m.caption(tableYear !== null ? String(tableYear) : null)}</caption>
                <thead className="sticky top-0 bg-surface-2 text-muted">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-medium">{m.cols.date}</th>
                    <th scope="col" className="px-3 py-2 font-medium">{m.cols.where}</th>
                    <th scope="col" className="px-3 py-2 font-medium">{m.cols.height}</th>
                    <th scope="col" className="px-3 py-2 font-medium">{m.cols.speed}</th>
                    <th scope="col" className="px-3 py-2 font-medium">{m.cols.energy}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, TABLE_MAX).map((f) => (
                    <tr key={f.date} className="border-t border-border">
                      <td className="whitespace-nowrap px-3 py-1.5">{dateFmt.format(new Date(f.date))}, {timeFmt.format(new Date(f.date))}</td>
                      <td className="px-3 py-1.5">{where(f)}</td>
                      <td className="px-3 py-1.5 tabular-nums">{f.altKm !== null ? `${nf.num(f.altKm, 1)} km` : '–'}</td>
                      <td className="px-3 py-1.5 tabular-nums">{f.speedKms !== null ? `${nf.num(f.speedKms, 1)} km/s` : '–'}</td>
                      <td className="px-3 py-1.5">{energy(f.impactKt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-sm text-muted">{m.tableNote}</p>
          </section>
          {lastFull.length > 0 && (
            <section aria-labelledby="yr-heading" className="mt-10">
              <h2 id="yr-heading" className="text-2xl">{m.perYearHeading}</h2>
              <ol className="mt-3 max-w-xl list-none space-y-1.5 p-0">
                {lastFull.map((y) => (
                  <li key={y.year} className="grid grid-cols-[3.5rem_1fr_2.5rem] items-center gap-2 text-sm">
                    <span>{y.year}</span>
                    <span className="h-3 rounded bg-trace" style={{ width: `${(y.count / maxY) * 100}%` }} aria-hidden="true" />
                    <span className="tabular-nums">{y.count}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}
      {/* True without the live reports, so it is in the prerendered HTML too. */}
      <section aria-labelledby="read-heading" className="mt-12 max-w-prose" id="fireballs-read">
        <h2 id="read-heading" className="text-2xl">
          {m.readHeading}
        </h2>
        <p className="mt-3">{m.read}</p>
      </section>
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
