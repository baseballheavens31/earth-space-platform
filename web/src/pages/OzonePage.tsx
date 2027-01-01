import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { parseOzone } from '@esi/core';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { rankOf } from '../lib/climateRecords';
import { alternates } from '../i18n/twins';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { OZONE_MESSAGES } from '../i18n/messages/ozone';
import { T07Error, T07Freshness } from '../i18n/batches/T07Data';
import { T07Faq } from '../i18n/batches/T07Faq';

const NORTH_AMERICA_MKM2 = 24.7; // for scale: North America's area, million km²

export default function OzonePage() {
  const { locale, f } = useI18n();
  const m = OZONE_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const n1 = (x: number) => f.num(x, 1);
  const link = (en: string) => alternates(en)[locale] ?? en;
  const q = usePolled(
    useCallback(async (s: AbortSignal) => {
      const c = await fetchCached('nasa-ozone-hole', s);
      return { fetchedAt: c.fetchedAt, years: parseOzone(c.body) };
    }, []),
    24 * 3_600_000,
    'ozone hole data',
  );
  const ys = q.data?.years ?? [];
  const s = useMemo(() => {
    if (!ys.length) return null;
    const latest = ys[ys.length - 1]!;
    const biggest = [...ys].sort((a, b) => b.areaMkm2 - a.areaMkm2)[0]!;
    const peak = ys.filter((y) => y.year >= 1995 && y.year <= 2010);
    const recent = ys.slice(-10);
    const avg = (a: typeof ys) => a.reduce((t, y) => t + y.areaMkm2, 0) / a.length;
    const areaRank = rankOf(ys, latest.year, (y) => y.areaMkm2)!;
    const depthRank = rankOf(ys, latest.year, (y) => y.minDu, true)!;
    const since1992 = ys.filter((y) => y.year >= 1992);
    const smallRank = rankOf(since1992, latest.year, (y) => y.areaMkm2, true);
    const lowest = [...ys].sort((a, b) => a.minDu - b.minDu)[0]!;
    return { latest, biggest, lowest, areaRank, depthRank, smallRank, n1992: since1992.length, peakAvg: avg(peak), recentAvg: avg(recent), recentFrom: recent[0]!.year };
  }, [ys]);

  // Chart: bars of hole area per year.
  const W = 720;
  const H = 240;
  const maxA = 30;
  const first = ys[0]?.year ?? 1979;
  const last = ys[ys.length - 1]?.year ?? 2025;
  const span = Math.max(1, last - first + 1);
  const bw = W / span;

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: m.home, to: '/' }, { label: m.climateCrumb, to: '/climate' }, { label: m.crumb }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />

      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && (locale === 'en' ? <ErrorState title={m.unavailable} message={q.error.message} onRetry={q.refresh} /> : <T07Error locale={locale} title={m.unavailable} onRetry={q.refresh} />)}

      {s && (
        <>
          <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-3">
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{m.latestLabel(s.latest.year)}</dt>
              <dd className="mt-1 font-display text-3xl">{m.mkm2(n1(s.latest.areaMkm2))}</dd>
              <dd className="text-sm text-muted">{m.ofNorthAmerica(f.pct(s.latest.areaMkm2 / NORTH_AMERICA_MKM2))}</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{m.biggest}</dt>
              <dd className="mt-1 font-display text-3xl">
                {s.biggest.year}: {n1(s.biggest.areaMkm2)}
              </dd>
              <dd className="text-sm text-muted">{m.millionKm2}</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{m.averages}</dt>
              <dd className="mt-1 font-display text-3xl">{m.vs(n1(s.recentAvg), n1(s.peakAvg))}</dd>
              <dd className="text-sm text-muted">{m.span(s.recentFrom, s.latest.year)}</dd>
            </div>
          </dl>

          <section aria-labelledby="rank-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="rank-heading" className="text-2xl">
              {m.rankHeading(s.latest.year, s.areaRank.rank, s.areaRank.of)}
            </h2>
            <p className="mt-2">
              {s.smallRank && s.smallRank.rank <= s.n1992 / 2 ? (s.smallRank.rank === 1 ? m.smallest : m.fewSmaller(s.smallRank.rank - 1)) : ''}
              {m.lowest(f.int(s.latest.minDu), s.depthRank.rank, f.int(s.lowest.minDu), s.lowest.year)}
              {s.areaRank.rank <= 10 && m.bigNote}
            </p>
          </section>

          <section aria-labelledby="chart-heading" className="mt-10">
            <h2 id="chart-heading" className="text-2xl">
              {m.chartHeading}
            </h2>
            <p className="mt-1 text-sm text-muted">{m.chartNote}</p>
            <svg
              viewBox={`0 -14 ${W} ${H + 38}`}
              className="mt-3 w-full"
              role="img"
              aria-label={m.chartLabel(first, last, s.biggest.year, locale === 'en' ? String(s.biggest.areaMkm2) : f.num(s.biggest.areaMkm2, 1))}
            >
              {[0, 10, 20, 30].map((v) => (
                <g key={v}>
                  <line x1={0} x2={W} y1={H - (v / maxA) * H} y2={H - (v / maxA) * H} stroke="currentColor" strokeOpacity="0.12" />
                  <text x={2} y={H - (v / maxA) * H - 3} fontSize="11" fill="currentColor" opacity="0.6">
                    {v}
                  </text>
                </g>
              ))}
              {ys.map((y) => {
                const h = (y.areaMkm2 / maxA) * H;
                return (
                  <rect key={y.year} x={(y.year - first) * bw + 1} y={H - h} width={Math.max(1, bw - 2)} height={h} fill={y.year === s.latest.year ? '#d7263d' : '#5aa9e6'}>
                    <title>{m.bar(y.year, locale === 'en' ? String(y.areaMkm2) : f.num(y.areaMkm2, 1), locale === 'en' ? String(y.minDu) : f.int(y.minDu))}</title>
                  </rect>
                );
              })}
              {[1980, 1990, 2000, 2010, 2020].filter((t) => t >= first && t <= last).map((t) => (
                <text key={t} x={(t - first) * bw + bw / 2} y={H + 16} fontSize="11" textAnchor="middle" fill="currentColor" opacity="0.7">
                  {t}
                </text>
              ))}
            </svg>
          </section>
          <details className="mt-6">
            <summary className="cursor-pointer text-accent">{m.showTable}</summary>
            <div className="mt-3 max-h-96 max-w-xl overflow-auto" tabIndex={0} role="region" aria-label={m.tableRegion}>
              <table className="w-full text-left text-sm tabular-nums">
                <caption className="sr-only">{m.caption}</caption>
                <thead>
                  <tr className="border-b border-border">
                    <th scope="col" className="py-2 pr-4">{m.cols.year}</th>
                    <th scope="col" className="py-2 pr-4">{m.cols.area}</th>
                    <th scope="col" className="py-2 pr-4">{m.cols.rank}</th>
                    <th scope="col" className="py-2">{m.cols.low}</th>
                  </tr>
                </thead>
                <tbody>
                  {[...ys].reverse().map((y) => (
                    <tr key={y.year} className="border-b border-border">
                      <th scope="row" className="py-1.5 pr-4 font-normal">{y.year}</th>
                      <td className="py-1.5 pr-4">{n1(y.areaMkm2)}</td>
                      <td className="py-1.5 pr-4">{m.rankCell(rankOf(ys, y.year, (v) => v.areaMkm2)!.rank)}</td>
                      <td className="py-1.5">{f.int(y.minDu)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          <div className="mt-4">
            {locale === 'en' ? (
              <DataFreshness fetchedAt={q.data!.fetchedAt} generatedAt={null} sourceName="NASA Ozone Watch" copyStaleAfterMinutes={10 * 24 * 60} refreshing={q.refreshing} onRefresh={q.refresh} />
            ) : (
              <T07Freshness locale={locale} fetchedAt={q.data!.fetchedAt} sourceName="NASA Ozone Watch" staleAfterMinutes={10 * 24 * 60} refreshing={q.refreshing} onRefresh={q.refresh} />
            )}
          </div>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whatHeading}</h2>
        <p className="mt-3">{m.what1}</p>
        <p className="mt-3">{m.what2}</p>
        <p className="mt-3">
          {m.uvBefore}
          <Link to={link('/uv-index')}>{m.uvLink}</Link>
          {m.uvAfter}
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      {locale !== 'en' && <T07Faq heading={m.faqHeading} items={m.faq} />}
      <LocaleNote />
    </div>
  );
}
