import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ECLIPSE_CITIES,
  eclipseOnDate,
  eclipseSlug,
  lunarEclipseView,
  NASA_CENTRAL_SECONDS,
  solarEclipseAt,
  upcomingLunarEclipses,
  upcomingSolarEclipses,
  type LocalSolarEclipse,
  type LunarEclipse,
} from '@esi/core/eclipses';
import { solarEclipsePath } from '@esi/core/eclipse-path';
import { LoadingBlock } from '../components/States';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { eclipseTitle } from '../lib/eclipseRoutes';
import { ECLIPSE_MESSAGES, type EclipseMessages } from '../i18n/messages/eclipse';
import type { Formats } from '../i18n/format';
import { LOCALES, type Locale } from '../i18n/locales';
import { cityName, countryName } from '../i18n/places';
import { EclipseGlasses } from '../components/Support';
import { ECLIPSE_2027_MESSAGES } from '../i18n/messages/eclipse2027';
import { useI18n } from '../i18n/useLocale';
import { eclipseBase } from '../i18n/twins';
import NotFound from './NotFound';

import { EclipseLocalExtras } from '../components/EclipseLocalExtras';
import { FaqSection } from '../components/PageFaq';
import { eclipseRegion, regionText } from '../lib/eclipseRegions';
import { REGION_WORDS } from '../i18n/messages/eclipseRegions';
import { eclipseFaq } from '../lib/skyEventFaq';
import { useReady } from '../lib/prerender';
const EclipsePathMap = lazy(() => import('../components/EclipsePathMap'));

type Ctx = { m: EclipseMessages; f: Formats; locale: Locale };

const dur = (m: EclipseMessages, a: Date, b: Date) => {
  const s = Math.round((b.getTime() - a.getTime()) / 1000);
  return m.duration(Math.floor(s / 3600), s >= 3600 ? Math.round((s % 3600) / 60) : Math.floor(s / 60), s % 60);
};

function solarSummary({ m, f }: Ctx, v: LocalSolarEclipse): string {
  if (v.central) return m.centralFor(v.kind === 'total', dur(m, v.central.start, v.central.end));
  return m.partialCovered(f.pct(v.obscuration));
}

function SolarRow({ ctx, name, country, tz, v }: { ctx: Ctx; name: string; country: string; tz: string; v: LocalSolarEclipse }) {
  const { m, f } = ctx;
  return (
    <tr className="border-t border-border">
      <th scope="row" className="py-2 pr-4 text-left font-medium">
        {name}
        <span className="block text-sm font-normal text-muted">{country}</span>
      </th>
      <td className="py-2 pr-4 tabular-nums">{v.start.sunAltitude > 0 ? f.time(v.start.time, tz) : m.risesEclipsed}</td>
      <td className="py-2 pr-4 tabular-nums">{v.peak.sunAltitude > 0 ? f.time(v.peak.time, tz) : m.sunDown}</td>
      <td className="py-2 pr-4 tabular-nums">{v.end.sunAltitude > 0 ? f.time(v.end.time, tz) : m.setsEclipsed}</td>
      <td className="py-2 pr-4 tabular-nums">{f.pct(v.obscuration)}</td>
      <td className="py-2">{v.central ? m.ringFor(v.kind === 'total', dur(m, v.central.start, v.central.end)) : '—'}</td>
    </tr>
  );
}

function LunarTimes({ ctx, e, tz }: { ctx: Ctx; e: LunarEclipse; tz: string | null | undefined }) {
  const { m, f } = ctx;
  const st = m.lunarStages;
  const rows: [string, Date][] = [
    [st.penStart, e.penumbral.start],
    ...(e.partial ? ([[st.partStart, e.partial.start]] as [string, Date][]) : []),
    ...(e.total ? ([[st.totStart, e.total.start]] as [string, Date][]) : []),
    [st.greatest, e.peak],
    ...(e.total ? ([[st.totEnd, e.total.end]] as [string, Date][]) : []),
    ...(e.partial ? ([[st.partEnd, e.partial.end]] as [string, Date][]) : []),
    [st.penEnd, e.penumbral.end],
  ];
  return (
    <ol className="mt-4 grid list-none gap-2 p-0 sm:grid-cols-2">
      {rows.map(([label, t]) => (
        <li key={label} className="flex justify-between gap-4 border-t border-border pt-2">
          <span>{label}</span>
          <span className="tabular-nums">{tz === 'UTC' ? f.utcTime(t) : `${f.day(t, tz)}, ${f.time(t, tz)}`}</span>
        </li>
      ))}
    </ol>
  );
}

export default function EclipseEventPage() {
  const { date = '' } = useParams();
  const { locale, f } = useI18n();
  const m = ECLIPSE_MESSAGES[locale];
  const ctx: Ctx = { m, f, locale };
  const prefix = LOCALES[locale].prefix;
  const eclipsesHome = eclipseBase(locale);
  const found = useMemo(() => eclipseOnDate(date), [date]);
  const title = found ? eclipseTitle(found.body, found.eclipse.kind, found.eclipse.peak, locale) : null;
  usePageTitle(title ? `${title}${m.titleSuffix}` : 'Page not found');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  // The map and its path stay in the browser; what the eclipse looks like from the place is prerendered too, for
  // New York (or the address's place), with the date it was prepared (lib/prerender.ts).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const ready = useReady();

  // City tables are fixed astronomy, so they are safe in the prerendered page.
  const cities = useMemo(() => {
    if (!found) return null;
    if (found.body === 'solar') {
      const rows = ECLIPSE_CITIES.map((c) => ({ c, v: solarEclipseAt(found.eclipse.peak, c.lat, c.lon) }));
      const seen = rows
        .filter((r): r is { c: (typeof rows)[number]['c']; v: LocalSolarEclipse } => r.v !== null)
        .sort((a, b) => Number(!!b.v.central) - Number(!!a.v.central) || b.v.obscuration - a.v.obscuration);
      return { body: 'solar' as const, seen, unseen: rows.filter((r) => r.v === null).map((r) => r.c.name) };
    }
    const rows = ECLIPSE_CITIES.map((c) => ({ c, v: lunarEclipseView(found.eclipse as LunarEclipse, c.lat, c.lon) }));
    return {
      body: 'lunar' as const,
      seen: rows
        .filter((r) => r.v.visibility !== 'none')
        .sort((a, b) => (a.v.visibility === 'all' ? -1 : 1) - (b.v.visibility === 'all' ? -1 : 1)),
      unseen: rows.filter((r) => r.v.visibility === 'none').map((r) => r.c.name),
    };
  }, [found]);

  const neighbours = useMemo(() => {
    if (!found) return null;
    const p = found.eclipse.peak.getTime();
    const all = [
      ...upcomingSolarEclipses(new Date(p - 3 * 365 * 86_400_000), 8).map((e) => ({
        peak: e.peak,
        label: eclipseTitle('solar', e.kind, e.peak, locale),
      })),
      ...upcomingLunarEclipses(new Date(p - 3 * 365 * 86_400_000), 8).map((e) => ({
        peak: e.peak,
        label: eclipseTitle('lunar', e.kind, e.peak, locale),
      })),
    ].sort((a, b) => a.peak.getTime() - b.peak.getTime());
    return {
      // Only eclipses still to come have pages (the site is rebuilt daily), so a past one gets no link.
      prev: [...all].reverse().find((e) => e.peak.getTime() < p - 86_400_000 && e.peak.getTime() > Date.now()),
      next: all.find((e) => e.peak.getTime() > p + 86_400_000),
    };
  }, [found, locale]);

  // The path takes about 30 ms, so it is worked out in the browser rather than shipped in the page.
  const path = useMemo(() => (mounted && found?.body === 'solar' ? solarEclipsePath(found.eclipse.peak) : null), [mounted, found]);
  const longest = useMemo(() => {
    if (!found || found.body !== 'solar' || found.eclipse.latitude === null || found.eclipse.longitude === null) return null;
    const nasa = NASA_CENTRAL_SECONDS[date];
    if (nasa) return dur(m, new Date(0), new Date(nasa * 1000));
    const v = solarEclipseAt(found.eclipse.peak, found.eclipse.latitude, found.eclipse.longitude);
    return v?.central ? dur(m, v.central.start, v.central.end) : null;
  }, [found, m, date]);

  if (!found || !title || !cities) return <NotFound />;
  const e = found.eclipse;
  const rw = REGION_WORDS[locale];
  const regionData = eclipseRegion(date);
  const region = regionData ? regionText(regionData, locale) : null;
  const past = e.peak.getTime() < now.getTime();
  const local = ready && found.body === 'solar' ? solarEclipseAt(e.peak, place.lat, place.lon) : null;
  const localLunar = ready && found.body === 'lunar' ? lunarEclipseView(e as LunarEclipse, place.lat, place.lon) : null;
  const lunar = e as LunarEclipse;
  const crumbs =
    locale === 'en'
      ? [
          { label: m.crumbs.home, to: '/' },
          { label: m.crumbs.sky, to: '/sky-tonight' },
          { label: m.crumbs.eclipses, to: '/eclipses' },
          { label: f.utcDate(e.peak) },
        ]
      : [{ label: m.crumbs.home, to: prefix }, { label: m.crumbs.eclipses, to: eclipsesHome }, { label: f.utcDate(e.peak) }];

  return (
    <article>
      <PageHeader
        crumbs={crumbs}
        title={title}
        lede={found.body === 'solar' ? m.solarLede[e.kind as keyof typeof m.solarLede] : m.lunarLede[e.kind as keyof typeof m.lunarLede]}
      />
      {found.body === 'lunar' && e.kind === 'penumbral' && lunar.penumbral.end.getTime() - lunar.penumbral.start.getTime() < 2 * 3_600_000 && (
        // Under about two hours in the outer shadow the Moon is less than a fifth of the way in (penumbral magnitude
        // below about 0.15): no one sees that by eye, so it is the first thing the page says.
        <p className="mb-6 max-w-3xl border-l-4 border-trace bg-surface px-4 py-3 font-medium" id="eclipse-shallow">
          {m.penumbralShallow(Math.round((lunar.penumbral.end.getTime() - lunar.penumbral.start.getTime()) / 60_000))}
        </p>
      )}
      {past && <p className="mb-6 border-l-4 border-trace bg-surface px-4 py-3">{m.past}</p>}
      {region && (
        <section aria-labelledby="world-heading" className="mb-10 max-w-3xl" id="eclipse-regions">
          <h2 id="world-heading" className="text-2xl">
            {rw.heading}
          </h2>
          <p className="mt-2">
            {region.seenLabel} {region.seen}.
          </p>
          {region.path && (
            <p className="mt-2">
              {region.pathLabel ? `${region.pathLabel} ` : ''}
              {region.path}.
            </p>
          )}
          {cities.seen.length === 0 && <p className="mt-2">{rw.noCity(ECLIPSE_CITIES.length)}</p>}
          <p className="mt-2 text-sm text-muted">{rw.source}</p>
        </section>
      )}

      <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="border-t border-border pt-3">
          <dt className="text-sm text-muted">{m.dateOfGreatest}</dt>
          <dd className="mt-1 font-display text-xl">{f.utcDate(e.peak)}</dd>
        </div>
        <div className="border-t border-border pt-3">
          <dt className="text-sm text-muted">{m.timeOfGreatest}</dt>
          <dd className="mt-1 font-display text-xl tabular-nums">{f.utcTime(e.peak)}</dd>
        </div>
        {found.body === 'solar' ? (
          <div className="border-t border-border pt-3">
            <dt className="text-sm text-muted">{m.whereGreatest}</dt>
            <dd className="mt-1 font-display text-xl">
              {found.eclipse.latitude !== null && found.eclipse.longitude !== null
                ? m.coord(found.eclipse.latitude, found.eclipse.longitude)
                : m.edgeOnly}
            </dd>
          </div>
        ) : (
          <div className="border-t border-border pt-3">
            <dt className="text-sm text-muted">{e.kind === 'total' ? m.totalityLasts : m.inDarkShadow}</dt>
            <dd className="mt-1 font-display text-xl">
              {lunar.total
                ? dur(m, lunar.total.start, lunar.total.end)
                : lunar.partial
                  ? m.atMost(f.pct(lunar.obscuration))
                  : m.penumbralOnly}
            </dd>
          </div>
        )}
        {longest && (
          <div className="border-t border-border pt-3">
            <dt className="text-sm text-muted">{e.kind === 'annular' ? m.longestRing : m.longestTotality}</dt>
            <dd className="mt-1 font-display text-xl">{longest}</dd>
          </div>
        )}
        {path && (
          <div className="border-t border-border pt-3">
            <dt className="text-sm text-muted">{m.pathWidth}</dt>
            <dd className="mt-1 font-display text-xl">{m.width(f.int(path.widthKm), f.int(path.widthKm * 0.621))}</dd>
          </div>
        )}
      </dl>

      {date === '2027-08-02' && (
        <p className="mt-6 max-w-prose rounded-lg border border-border bg-surface px-4 py-3">
          <Link to={ECLIPSE_2027_MESSAGES[locale].path}>{ECLIPSE_2027_MESSAGES[locale].hubLink}</Link>
        </p>
      )}

      {found.body === 'solar' && (
        <section aria-labelledby="map-heading" className="mt-14">
          <h2 id="map-heading" className="text-3xl">
            {e.kind === 'partial' ? m.mapHeading.partial : e.kind === 'annular' ? m.mapHeading.annular : e.kind === 'hybrid' ? m.mapHybridHeading : m.mapHeading.other}
          </h2>
          <p className="mt-2 max-w-3xl text-muted">{e.kind === 'partial' ? m.mapPartial : e.kind === 'hybrid' ? m.mapHybrid : m.mapCentral(e.kind === 'annular')}</p>
          <div className="mt-5">
            {mounted ? (
              <Suspense fallback={<LoadingBlock label={m.loadingMap} />}>
                <EclipsePathMap
                  path={path}
                  kind={e.kind as 'total' | 'annular' | 'hybrid' | 'partial'}
                  cities={
                    cities.body === 'solar'
                      ? cities.seen.map(({ c, v }) => ({
                          name: cityName(c.name, locale),
                          lat: c.lat,
                          lon: c.lon,
                          coverage: (v as LocalSolarEclipse).obscuration,
                          central: !!(v as LocalSolarEclipse).central,
                        }))
                      : []
                  }
                  place={{ lat: place.lat, lon: place.lon, name: placeName }}
                  greatest={
                    found.eclipse.latitude !== null && found.eclipse.longitude !== null
                      ? [found.eclipse.latitude, found.eclipse.longitude]
                      : null
                  }
                  ariaLabel={m.mapLabel(e.kind, f.utcDate(e.peak))}
                />
              </Suspense>
            ) : (
              <LoadingBlock label={m.loadingMap} />
            )}
          </div>
          {path && <p className="mt-3 text-sm text-muted">{m.shadowTouches(f.utcTime(path.start), f.utcTime(path.end))}</p>}
        </section>
      )}

      <section aria-labelledby="yours-heading" className="mt-14">
        <h2 id="yours-heading" className="text-3xl">
          {m.fromPlace(ready ? placeName : m.yourPlace)}
        </h2>
        <PlacePicker place={place} setPlace={setPlace} now={now} />
        {!ready ? (
          <p className="mt-2 text-muted">{m.calculating}</p>
        ) : found.body === 'solar' ? (
          local ? (
            <>
              <div className="mt-4 border-l-4 border-trace bg-surface px-5 py-4">
                <p className="font-display text-2xl">{solarSummary(ctx, local)}</p>
                <p className="mt-2">
                  {m.localTimes(
                    f.time(local.start.time, place.tz),
                    f.time(local.peak.time, place.tz),
                    f.time(local.end.time, place.tz),
                    f.day(local.peak.time, place.tz),
                  )}
                  {local.visibility === 'part' ? m.sunDownPart : ''}
                </p>
              </div>
              <EclipseLocalExtras
                peak={local.peak.time}
                lat={place.lat}
                lon={place.lon}
                tz={place.tz}
                obscuration={local.obscuration}
                now={now}
              />
            </>
          ) : (
            <p className="mt-4">{m.notVisible(placeName)}</p>
          )
        ) : (
          <div className="mt-4">
            <p className="font-medium">
              {localLunar?.visibility === 'all'
                ? m.moonWhole(placeName)
                : localLunar?.visibility === 'part'
                  ? m.moonPart(placeName)
                  : m.moonDown(placeName)}
            </p>
            {localLunar?.visibility !== 'none' && <LunarTimes ctx={ctx} e={lunar} tz={place.tz} />}
          </div>
        )}
      </section>

      {found.body === 'lunar' && (
        <section aria-labelledby="phases-heading" className="mt-14">
          <h2 id="phases-heading" className="text-3xl">
            {m.everyoneHeading}
          </h2>
          <p className="mt-2 max-w-2xl text-muted">{m.everyoneNote}</p>
          <LunarTimes ctx={ctx} e={lunar} tz="UTC" />
        </section>
      )}

      <section aria-labelledby="cities-heading" className="mt-14">
        <h2 id="cities-heading" className="text-3xl">
          {m.citiesHeading(found.body, ECLIPSE_CITIES.length)}
        </h2>
        {cities.body === 'solar' ? (
          <div className="mt-6 overflow-x-auto" role="region" aria-label={m.tableRegion} tabIndex={0}>
            <table className="w-full min-w-[40rem] text-left">
              <caption className="sr-only">{m.tableCaption}</caption>
              <thead className="text-sm text-muted">
                <tr>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    {m.cols.city}
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    {m.cols.begins}
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    {m.cols.greatest}
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    {m.cols.ends}
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    {m.cols.covered}
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    {e.kind === 'annular' ? m.cols.ring : m.cols.totality}
                  </th>
                </tr>
              </thead>
              <tbody>
                {cities.seen.map(({ c, v }) => (
                  <SolarRow
                    key={c.name}
                    ctx={ctx}
                    name={cityName(c.name, locale)}
                    country={countryName(c.country, locale)}
                    tz={c.tz}
                    v={v as LocalSolarEclipse}
                  />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <ul className="mt-6 grid list-none gap-x-8 gap-y-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {cities.seen.map(({ c, v }) => (
              <li key={c.name} className="flex justify-between gap-4 border-t border-border pt-2">
                <span>
                  {cityName(c.name, locale)}, {countryName(c.country, locale)}
                </span>
                <span className="text-muted">
                  {'visibility' in v && v.visibility === 'all' ? m.wholeEclipse : m.partOfIt}, {m.greatestAt(f.time(e.peak, c.tz))}
                </span>
              </li>
            ))}
          </ul>
        )}
        {cities.unseen.length > 0 && (
          <p className="mt-4 text-sm text-muted">{m.notVisibleFrom(cities.unseen.map((n) => cityName(n, locale)).join(', '))}</p>
        )}
        <p className="mt-2 text-sm text-muted">{m.timesNote}</p>
      </section>

      <section aria-labelledby="safety-heading" className="mt-14 max-w-3xl">
        <h2 id="safety-heading" className="text-3xl">
          {m.safetyHeading(found.body === 'solar')}
        </h2>
        {found.body === 'solar' ? (
          <>
            <p className="mt-3">{m.safety1}</p>
            <p className="mt-3">
              {e.kind === 'total' ? m.safetyTotal : m.safetyNoSafeMoment} {m.safetyOptics}
            </p>
            {found.body === 'solar' && <EclipseGlasses />}
          </>
        ) : (
          <p className="mt-3">{m.lunarSafety}</p>
        )}
      </section>

      <nav aria-label={m.otherEclipses} className="mt-14 flex flex-wrap justify-between gap-4 border-t border-border pt-6">
        {neighbours?.prev ? <Link to={`${eclipsesHome}/${eclipseSlug(neighbours.prev.peak)}`}>← {neighbours.prev.label}</Link> : <span />}
        <Link to={eclipsesHome}>{m.allEclipses}</Link>
        {neighbours?.next ? <Link to={`${eclipsesHome}/${eclipseSlug(neighbours.next.peak)}`}>{neighbours.next.label} →</Link> : <span />}
      </nav>

      <FaqSection items={eclipseFaq(date, locale, now)} locale={locale} />

      <p className="mt-10 max-w-3xl text-sm text-muted">
        {m.creditCalc}{' '}
        <a href="https://eclipse.gsfc.nasa.gov/eclipse.html" target="_blank" rel="noreferrer">
          {m.creditNasa}
        </a>
        . {m.creditSafety}{' '}
        <a href="https://science.nasa.gov/eclipses/safety/" target="_blank" rel="noreferrer">
          {m.creditSafetyLink}
        </a>
        .
      </p>
    </article>
  );
}
