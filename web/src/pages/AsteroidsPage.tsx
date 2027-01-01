import { useCallback, useMemo } from 'react';
import { ExternalLink } from 'lucide-react';
import { LD_KM, parseCad, type CloseApproach } from '@esi/core/jpl';
import { PageHeader } from '../components/PageHeader';
import { PlanetaryDefense } from '../components/PlanetaryDefense';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { formatRelative, minutesBetween } from '../lib/format';
import { FreshnessNote } from '../i18n/FreshnessNote';
import { LocaleNote } from '../i18n/LocaleNote';
import { LOCALES, type Locale } from '../i18n/locales';
import { ASTEROIDS_MESSAGES } from '../i18n/messages/asteroids';
import { FRESHNESS_MESSAGES } from '../i18n/messages/freshness';
import { useI18n } from '../i18n/useLocale';

const REFRESH_MS = 30 * 60_000;
const AU_KM = 149_597_870.7;
/** Reference distances from Earth's centre (Earth's radius, 6,371 km, added to heights above the ground). */
const DISTANCES = [
  { what: 'Asteroid 2020 VT4 on 13 November 2020, one of the closest known misses (about 400 km up)', km: 6_371 + 400 },
  { what: 'Geostationary satellites (35,786 km up)', km: 6_378 + 35_786 },
  { what: 'Apophis on 13 April 2029 (about 32,000 km up)', km: 6_371 + 32_000 },
  { what: 'The Moon, on average', km: 384_400 },
  { what: '0.05 au: this list’s limit and the “potentially hazardous” line', km: 0.05 * AU_KM },
  { what: 'The Sun (1 au)', km: AU_KM },
];
const ldText = (km: number) => {
  const ld = km / LD_KM;
  return ld < 1 ? ld.toFixed(ld < 0.05 ? 3 : 2) : ld < 100 ? ld.toFixed(1) : Math.round(ld).toLocaleString('en-US');
};
const MAX_LD = 20;

function midSizeM(a: CloseApproach): number {
  if (a.diameterKm !== null) return a.diameterKm * 1000;
  return a.estimatedSizeM ? (a.estimatedSizeM[0] + a.estimatedSizeM[1]) / 2 : 10;
}

const tag = (l: Locale) => (l === 'en' ? 'en-US' : LOCALES[l].intl);
const day = (iso: string, l: Locale = 'en') =>
  new Date(iso).toLocaleDateString(
    tag(l),
    l === 'en' ? { month: 'short', day: 'numeric', year: 'numeric' } : { day: 'numeric', month: 'long', year: 'numeric' },
  );
const dayTime = (iso: string, l: Locale = 'en') =>
  new Date(iso).toLocaleString(tag(l), {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    ...(l === 'en' ? {} : { hourCycle: 'h23' as const }),
  });

function ApproachChart({ items, nowMs }: { items: CloseApproach[]; nowMs: number }) {
  const { locale, f } = useI18n();
  const m = ASTEROIDS_MESSAGES[locale];
  if (items.length === 0) return null;
  const t0 = Math.min(nowMs, ...items.map((a) => Date.parse(a.time))) - 86_400_000;
  const t1 = Math.max(...items.map((a) => Date.parse(a.time))) + 86_400_000;
  const x = (t: number) => ((t - t0) / (t1 - t0)) * 100;
  const y = (ld: number) => 100 - (Math.min(ld, MAX_LD) / MAX_LD) * 100;
  const months: number[] = [];
  const d = new Date(t0);
  for (let m = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).getTime(); m < t1;) {
    months.push(m);
    const md = new Date(m);
    m = Date.UTC(md.getUTCFullYear(), md.getUTCMonth() + 1, 1);
  }
  return (
    <figure className="m-0">
      <div className="flex gap-2">
        <div className="relative w-10 shrink-0 text-right text-xs text-muted" aria-hidden="true">
          {[20, 10, 1, 0].map((v) => (
            <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${y(v)}%` }}>
              {v}
            </span>
          ))}
        </div>
        <div className="paper relative h-72 flex-1 overflow-hidden" role="img" aria-label={m.chartLabel}>
          {months.map((mo) => (
            <div key={mo} className="absolute inset-y-0 w-px bg-[#0a1020]/40" style={{ left: `${x(mo)}%` }} aria-hidden="true">
              <span className="absolute left-1 top-1 whitespace-nowrap text-xs text-[#0a1020]">
                {new Date(mo).toLocaleDateString(tag(locale), { month: 'short', timeZone: 'UTC' })}
              </span>
            </div>
          ))}
          <div className="absolute inset-x-0 h-0.5 bg-[#0a1020]" style={{ top: `${y(1)}%` }} aria-hidden="true" />
          <span
            className="absolute right-2 -translate-y-full text-xs font-bold text-[#0a1020]"
            style={{ top: `${y(1)}%` }}
            aria-hidden="true"
          >
            {m.moonDistance}
          </span>
          <div className="absolute inset-y-0 border-l-2 border-dashed border-[#0a1020]" style={{ left: `${x(nowMs)}%` }} aria-hidden="true">
            <span className="absolute left-1 top-5 text-xs font-bold text-[#0a1020]">{m.now}</span>
          </div>
          {items.map((a) => {
            const px = Math.max(6, Math.min(26, 4 + Math.log10(Math.max(1, midSizeM(a))) * 8));
            const past = Date.parse(a.time) < nowMs;
            return (
              <span
                key={`${a.designation}-${a.time}`}
                title={m.dotTitle(a.name, f.num(a.distanceLd, 1), dayTime(a.time, locale))}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  left: `${x(Date.parse(a.time))}%`,
                  top: `${y(a.distanceLd)}%`,
                  width: px,
                  height: px,
                  background: past ? 'transparent' : 'var(--color-trace)',
                  boxShadow: 'inset 0 0 0 2px var(--color-trace)',
                }}
                aria-hidden="true"
              />
            );
          })}
        </div>
      </div>
      <figcaption className="ml-12 mt-3 text-sm text-muted">{m.chartCaption(f.int(LD_KM))}</figcaption>
    </figure>
  );
}

export default function AsteroidsPage() {
  const { locale, f } = useI18n();
  const m = ASTEROIDS_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(m.metaTitle);
  const size = (a: CloseApproach) => m.size({ measuredKm: a.diameterKm, estimatedM: a.estimatedSizeM ?? null });
  const nowMs = useNow(60_000);
  const cad = usePolled(
    useCallback((signal: AbortSignal) => fetchCached('jpl-cad-60d', signal), []),
    REFRESH_MS,
    'close-approach data',
  );
  const parsed = useMemo(() => {
    if (!cad.data) return null;
    try {
      return { ...parseCad(cad.data.body), error: null };
    } catch (e) {
      return { approaches: [], rejected: [], error: e instanceof Error ? e.message : 'Unreadable data.' };
    }
  }, [cad.data]);
  const upcoming = (parsed?.approaches ?? []).filter((a) => Date.parse(a.time) >= nowMs - 86_400_000);
  const closest = upcoming
    .filter((a) => Date.parse(a.time) >= nowMs)
    .reduce<CloseApproach | null>((m, a) => (!m || a.distanceKm < m.distanceKm ? a : m), null);
  const insideMoon = upcoming.filter((a) => a.distanceLd < 1 && Date.parse(a.time) >= nowMs).length;

  return (
    <div>
      <PageHeader crumbs={[{ label: m.home, to: en ? '/' : `/${locale}` }, { label: m.crumb }]} title={m.title} lede={m.lede} />

      {cad.loading && <LoadingBlock label={m.loading} />}
      {!cad.data && cad.error && !cad.loading && (
        <ErrorState title={m.unavailable} message={m.retry ?? cad.error.message} onRetry={cad.refresh} />
      )}
      {parsed?.error && <ErrorState title={m.unreadable} message={m.retry ?? parsed.error} />}

      {cad.data && parsed && !parsed.error && (
        <>
          <section aria-labelledby="sum-heading" className="border-l-4 border-trace-soft pl-6">
            <h2 id="sum-heading" className="sr-only">
              {m.summaryHeading}
            </h2>
            <p className="font-display text-2xl leading-snug sm:text-4xl" style={{ fontWeight: 420 }}>
              {m.summary({
                count: upcoming.filter((a) => Date.parse(a.time) >= nowMs).length,
                inside: insideMoon,
                closest: closest ? { name: closest.name, day: day(closest.time, locale), ld: f.num(closest.distanceLd, 2) } : null,
              })}
            </p>
            <p className="mt-3 text-muted">
              {m.notImpact[0]}
              <a href="https://cneos.jpl.nasa.gov/sentry/" target="_blank" rel="noreferrer">
                {m.notImpact[1]}
              </a>
              {m.notImpact[2]}
            </p>
          </section>

          <div className="mt-6">
            <FreshnessNote
              fetchedAt={cad.data.fetchedAt}
              sourceName={m.sourceName}
              copyStaleAfterMinutes={780}
              refreshing={cad.refreshing}
              onRefresh={cad.refresh}
            />
            <p className="mt-1 text-sm text-muted">
              {m.copyNote(
                en ? formatRelative(cad.data.fetchedAt, nowMs) : FRESHNESS_MESSAGES[locale].ago(minutesBetween(cad.data.fetchedAt, nowMs)),
              )}
            </p>
          </div>

          <section aria-labelledby="chart-heading" className="mt-12">
            <h2 id="chart-heading" className="text-3xl">
              {m.chartHeading}
            </h2>
            <div className="mt-5">
              <ApproachChart items={upcoming} nowMs={nowMs} />
            </div>
          </section>

          <section aria-labelledby="list-heading" className="mt-14">
            <h2 id="list-heading" className="text-3xl">
              {m.listHeading}
            </h2>
            <div className="mt-4 overflow-x-auto rounded-md border border-border" role="region" aria-label={m.tableRegion} tabIndex={0}>
              <table className="w-full min-w-[44rem] text-left text-sm">
                <caption className="sr-only">{m.tableCaption}</caption>
                <thead className="bg-surface-2 text-muted">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-medium">
                      {m.cols.date}
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      {m.cols.object}
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      {m.cols.distance}
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      {m.cols.speed}
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      {m.cols.size}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {upcoming.map((a) => (
                    <tr
                      key={`${a.designation}-${a.time}`}
                      className={`border-t border-border ${Date.parse(a.time) < nowMs ? 'text-muted' : ''}`}
                    >
                      <td className="whitespace-nowrap px-3 py-2 tabular-nums">{dayTime(a.time, locale)}</td>
                      <td className="px-3 py-2">
                        <a
                          href={`https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(a.designation)}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {a.name}
                          <span className="sr-only">{m.jplLink}</span>
                        </a>
                      </td>
                      <td className="px-3 py-2 tabular-nums">
                        {f.num(a.distanceLd, 2)} {m.ld}
                        <span className="block text-xs text-muted">{f.int(a.distanceKm)} km</span>
                      </td>
                      <td className="px-3 py-2 tabular-nums">{f.num(a.speedKmS, 1)} km/s</td>
                      <td className="px-3 py-2">{size(a)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <PlanetaryDefense />

          <section aria-labelledby="read-heading" className="mt-14">
            <h2 id="read-heading" className="text-3xl">
              {m.readHeading}
            </h2>
            <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {m.read.map(([term, text]) => (
                <div key={term} className="border-t border-border pt-4">
                  <dt className="font-display text-xl">{term}</dt>
                  <dd className="mt-1 text-muted">{text}</dd>
                </div>
              ))}
            </dl>
          </section>

          <p className="mt-12 max-w-3xl text-sm text-muted">
            {m.dataLabel}{' '}
            <a href="https://ssd-api.jpl.nasa.gov/doc/cad.html" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
              {m.dataApi} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">{m.newTab}</span>
            </a>
            {m.dataNote}
          </p>
        </>
      )}

      {/* Distance scale and definitions: English only until translated. */}
      {locale === 'en' && (
        <section aria-labelledby="close-heading" className="mt-14">
          <h2 id="close-heading" className="text-3xl">
            How close is close?
          </h2>
          <p className="mt-3 max-w-3xl">
            Distances here are from the centre of the Earth, in lunar distances (LD): one LD is the Moon’s average distance,{' '}
            {LD_KM.toLocaleString('en-US')} km. The list stops at 0.05 au, one twentieth of the Earth–Sun distance, because that is the line
            astronomers use for “potentially hazardous”.
          </p>
          <div className="mt-4 overflow-x-auto" role="region" aria-labelledby="close-heading" tabIndex={0}>
            <table className="w-full max-w-3xl text-left text-sm" id="distance-scale">
              <caption className="sr-only">Distances from Earth compared, in kilometres and lunar distances</caption>
              <thead className="text-muted">
                <tr>
                  <th scope="col" className="py-1 pr-4 font-medium">
                    What
                  </th>
                  <th scope="col" className="py-1 pr-4 font-medium">
                    From Earth’s centre
                  </th>
                  <th scope="col" className="py-1 font-medium">
                    Lunar distances
                  </th>
                </tr>
              </thead>
              <tbody>
                {DISTANCES.map((d) => (
                  <tr key={d.what} className="border-t border-border">
                    <th scope="row" className="py-1.5 pr-4 text-left font-normal">
                      {d.what}
                    </th>
                    <td className="py-1.5 pr-4 tabular-nums">{Math.round(d.km).toLocaleString('en-US')} km</td>
                    <td className="py-1.5 tabular-nums">{ldText(d.km)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <dl className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            <div className="border-t border-border pt-4">
              <dt className="font-display text-xl">What “potentially hazardous” means</dt>
              <dd className="mt-1 text-muted">
                A label about the orbit, not a warning. An asteroid is potentially hazardous when its orbit comes within 0.05 au of Earth’s
                orbit at some point (the minimum orbit intersection distance) and it is bright enough, absolute magnitude 22 or less, to be
                roughly 140 metres or wider. Both have to be true. Most such asteroids will not come near Earth for centuries, because Earth
                and the asteroid are rarely at that point of their orbits at the same time.
              </dd>
            </div>
            <div className="border-t border-border pt-4">
              <dt className="font-display text-xl">Near-Earth objects</dt>
              <dd className="mt-1 text-muted">
                Any asteroid or comet whose orbit brings it within 1.3 au of the Sun, a little beyond Earth’s orbit. Over 35,000 near-Earth
                asteroids are known. Those 1 km and larger, which could cause damage worldwide, are thought to be almost all found; most of
                the 140-metre ones, which could destroy a region, are not yet.
              </dd>
            </div>
            <div className="border-t border-border pt-4">
              <dt className="font-display text-xl">How NASA’s Sentry works</dt>
              <dd className="mt-1 text-muted">
                Every time a near-Earth object is observed, Sentry works out the range of orbits that fit all the sightings so far, follows
                them 100 years ahead, and lists any that meet Earth, with the chance of each. ESA runs its own system, Aegis, and the two
                lists are compared. An object is removed once new sightings rule out every possible impact.
              </dd>
            </div>
            <div className="border-t border-border pt-4">
              <dt className="font-display text-xl">The Torino scale in colours</dt>
              <dd className="mt-1 text-muted">
                White is 0, green is 1, yellow is 2 to 4 (worth astronomers’ attention), orange is 5 to 7 (threatening) and red is 8 to 10
                (a certain collision). The highest rating any object has had is 4, for Apophis in December 2004, before older images found
                later ruled out a hit in 2029.
              </dd>
            </div>
          </dl>
        </section>
      )}
      <LocaleNote />
    </div>
  );
}
