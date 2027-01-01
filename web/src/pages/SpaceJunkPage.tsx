import { useCallback } from 'react';
import { PageHeader } from '../components/PageHeader';
import { LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { OWNER_NAMES, parseSatcatCounts } from '../lib/serverCopies';
import { BREAKUPS, ESA_SIZES, ESA_TOTALS, ESA_UPDATED, LIFETIMES, modelledPerTracked, shares } from '../lib/spaceJunk';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { LOCALES } from '../i18n/locales';
import { SPACE_JUNK_MESSAGES } from '../i18n/messages/spaceJunk';
import { dt, numIn, UI } from '../i18n/messages/t10Shared';
import { LocalError, LocalFreshness, TwinLink } from '../i18n/batches/t10Ui';

export default function SpaceJunkPage() {
  const { locale, f } = useI18n();
  const m = SPACE_JUNK_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(m.metaTitle);
  const n = (v: number) => (en ? v.toLocaleString('en-US') : numIn(v, locale));
  const big = (v: number) =>
    v >= 1e6 ? m.million((v / 1e6).toLocaleString(en ? 'en-US' : LOCALES[locale].intl, { maximumFractionDigits: 1 })) : n(v);
  const esaDate = en
    ? new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ESA_UPDATED}T00:00:00Z`))
    : dt(locale, { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }, new Date(`${ESA_UPDATED}T00:00:00Z`));
  const pc = (v: number) => (en ? `${v}%` : f.pct(v / 100));
  const sizes = en ? ESA_SIZES : ESA_SIZES.map((r, i) => ({ ...r, ...m.sizes[i] }));
  const lifetimes = en ? LIFETIMES : LIFETIMES.map((r, i) => ({ ...r, ...m.lifetimes[i] }));
  const breakups = en ? BREAKUPS : BREAKUPS.map((r, i) => ({ ...r, ...m.breakups[i] }));
  const q = usePolled(useCallback((s: AbortSignal) => fetchCached('satcat-counts', s), []), 6 * 3_600_000, 'satellite counts');
  const c = q.data ? parseSatcatCounts(q.data.body) : null;
  const dead = c ? (c.byType.PAY ?? 0) - c.activePayloads : 0;
  const parts = c
    ? ([
        [m.parts.working, c.activePayloads, '#1e7b3a'],
        [m.parts.dead, dead, '#e3b23c'],
        [m.parts.rocket, c.byType['R/B'] ?? 0, '#e07b28'],
        [m.parts.debris, c.byType.DEB ?? 0, '#c0271a'],
        [m.parts.unknown, c.byType.UNK ?? 0, '#8a8f9c'],
      ] as [string, number, string][])
    : [];
  const orbitPct = c ? shares([c.byOrbit.leo, c.byOrbit.meo, c.byOrbit.geo, c.byOrbit.heo], c.inOrbit) : [];
  const partPct = c ? shares(parts.map((p) => p[1]), c.inOrbit) : [];
  const perTracked = c ? modelledPerTracked(c.inOrbit) : null;

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: en ? '/' : `/${locale}` },
          ...(m.parent ? [{ label: m.parent, to: '/spacecraft' }] : []),
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />
      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && (
        <LocalError locale={locale} title={m.unavailable} message={en ? q.error.message : UI[locale].tryLater} onRetry={q.refresh} />
      )}
      {c && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">{m.sumHeading(n(c.inOrbit))}</h2>
            <p className="mt-2">{m.sum(n(c.activePayloads), pc(Math.round((c.activePayloads / c.inOrbit) * 100)), n(c.decayed), n(c.beyondEarth))}</p>
            {q.data && <LocalFreshness locale={locale} fetchedAt={q.data.fetchedAt} sourceName="CelesTrak" copyStaleAfterMinutes={3 * 24 * 60} />}
          </section>

          <section aria-labelledby="mix-heading" className="mt-10">
            <h2 id="mix-heading" className="text-2xl">{m.mixHeading}</h2>
            <div className="mt-4 flex h-6 max-w-4xl overflow-hidden rounded" aria-hidden="true">
              {parts.map(([l, v, col]) => <span key={l} style={{ width: `${(v / c.inOrbit) * 100}%`, background: col }} />)}
            </div>
            <ul className="mt-3 grid max-w-4xl list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {parts.map(([l, v, col]) => (
                <li key={l} className="flex items-center gap-2">
                  <span aria-hidden="true" className="inline-block h-3 w-3 rounded-sm" style={{ background: col }} />
                  {l}: <span className="tabular-nums">{n(v)}</span> <span className="text-sm text-muted">({pc(partPct[parts.findIndex((p) => p[0] === l)]!)})</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <section aria-labelledby="orbit-heading">
              <h2 id="orbit-heading" className="text-2xl">{m.orbitHeading}</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5">
                <li>
                  {m.orbits.leo}: {n(c.byOrbit.leo)} ({pc(orbitPct[0]!)})
                </li>
                <li>
                  {m.orbits.meo}: {n(c.byOrbit.meo)} ({pc(orbitPct[1]!)})
                </li>
                <li>
                  {m.orbits.geo}: {n(c.byOrbit.geo)} ({pc(orbitPct[2]!)})
                </li>
                <li>
                  {m.orbits.heo}: {n(c.byOrbit.heo)} ({pc(orbitPct[3]!)})
                </li>
              </ul>
            </section>
            <section aria-labelledby="own-heading">
              <h2 id="own-heading" className="text-2xl">{m.ownHeading}</h2>
              <ol className="mt-3 list-decimal space-y-1.5 pl-6">
                {c.topOwners.map(([o, k]) => <li key={o}>{(en ? undefined : m.owners[o]) ?? OWNER_NAMES[o] ?? o}: <span className="tabular-nums">{n(k)}</span></li>)}
              </ol>
              <p className="mt-2 text-sm text-muted">{m.ownNote}</p>
            </section>
          </div>
        </>
      )}
      <section aria-labelledby="size-heading" className="mt-12">
        <h2 id="size-heading" className="text-2xl">{m.sizeHeading}</h2>
        <p className="mt-3 max-w-prose">{m.size(perTracked ? n(perTracked) : null)}</p>
        <div className="mt-4 max-w-3xl overflow-x-auto" role="region" aria-label={m.tableRegion} tabIndex={0}>
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{m.tableCaption}</caption>
            <thead className="text-muted">
              <tr>
                <th scope="col" className="py-1 pr-3 font-medium">{m.cols.size}</th>
                <th scope="col" className="py-1 pr-3 font-medium">{m.cols.count}</th>
                <th scope="col" className="py-1 font-medium">{m.cols.meaning}</th>
              </tr>
            </thead>
            <tbody>
              {sizes.map((r) => (
                <tr key={r.size} className="border-t border-border">
                  <th scope="row" className="py-1.5 pr-3 font-medium">{r.size}</th>
                  <td className="py-1.5 pr-3 tabular-nums">{big(r.count)}</td>
                  <td className="py-1.5">{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 max-w-prose text-sm text-muted">{m.esaNote(esaDate, n(ESA_TOTALS.massTonnes), n(ESA_TOTALS.fragmentations))}</p>
      </section>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="life-heading">
          <h2 id="life-heading" className="text-2xl">{m.lifeHeading}</h2>
          <p className="mt-3">{m.lifeIntro}</p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5">
            {lifetimes.map((l) => <li key={l.height}>{l.height}: {l.stays}.</li>)}
          </ul>
          <p className="mt-3 text-sm text-muted">{m.lifeNote}</p>
        </section>
        <section aria-labelledby="break-heading">
          <h2 id="break-heading" className="text-2xl">{m.breakHeading}</h2>
          <ul className="mt-3 list-none space-y-3 p-0">
            {breakups.map((b) => (
              <li key={b.year}>
                <span className="font-medium">{b.year}:</span> {m.leaving(b.what, b.pieces)}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">{m.breakNote}</p>
        </section>
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whyHeading}</h2>
        <p className="mt-3">{m.why}</p>
        <p className="mt-3">
          {m.more[0]}
          <TwinLink to="/satellite-catalog" locale={locale}>
            {m.more[1]}
          </TwinLink>
          {m.more[2]}
          <TwinLink to="/starlink" locale={locale}>
            {m.more[3]}
          </TwinLink>
          {m.more[4]}
        </p>
        <p className="mt-4 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
