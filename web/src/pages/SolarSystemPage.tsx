import { useMemo } from 'react';
import { nextBestViewing, planetNow, PLANETS } from '@esi/core/solarsystem';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { useI18n } from '../i18n/useLocale';
import { twinFor } from '../i18n/twins';
import type { Locale } from '../i18n/locales';
import { constellationName } from '../i18n/constellationNames';
import { PLANETS_NOW_MESSAGES } from '../i18n/messages/planetsNow';
import { homePath, intlOf, longDate, SiteLink } from '../i18n/batches/t08Util';
import { LATIN } from '../lib/constellations';
import { useReady } from '../lib/prerender';
import { PrerenderNote, usePlace } from '../components/PlacePicker';
import { planetsTonight } from '../lib/planetNight';
import { startOfLocalDay } from '../lib/places';
import { cityName } from '../i18n/places';

const brightness = (mag: number) =>
  mag < -2 ? 'brilliant' : mag < 0 ? 'veryBright' : mag < 2 ? 'bright' : mag < 6 ? 'faint' : ('optics' as const);
/** IAU abbreviation of a constellation from its Latin name (astronomy-engine gives the Latin name). */
const ABBR = new Map(Object.entries(LATIN).map(([abbr, latin]) => [latin, abbr]));
const conIn = (latin: string, locale: Locale) => (ABBR.has(latin) ? constellationName(ABBR.get(latin)!, locale) : null) ?? latin;

export default function SolarSystemPage() {
  const { locale, f } = useI18n();
  const m = PLANETS_NOW_MESSAGES[locale];
  usePageTitle(m.tab);
  const nowMs = useNow(10 * 60_000);
  // In the prerendered HTML too: for New York (or the address's place) on the build day (lib/prerender.ts).
  const mounted = useReady();
  const day = new Date(nowMs).toISOString().slice(0, 10);
  const rows = useMemo(() => {
    if (!mounted) return [];
    const t = new Date(nowMs);
    const from = new Date(`${day}T00:00:00Z`);
    return PLANETS.map((n) => ({ now: planetNow(n, t), best: nextBestViewing(n, from) }));
  }, [mounted, nowMs, day]);
  // Which of the five bright planets are up after dusk tonight from the visitor's place: the same night /sky-tonight
  // works out (lib/planetNight), for the place in the address, the device's zone, or New York when prerendered.
  const { place } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const night = useMemo(() => {
    if (!mounted) return null;
    const dayStart = startOfLocalDay(new Date(nowMs), place.tz);
    return planetsTonight(place.lat, place.lon, new Date(dayStart.getTime() + 12 * 3_600_000));
  }, [mounted, place.lat, place.lon, place.tz, day]); // eslint-disable-line react-hooks/exhaustive-deps
  const up = night?.planets.filter((p) => p.from && p.until) ?? [];
  const notUp = night?.planets.filter((p) => !p.from) ?? [];
  const list = (xs: string[]) => new Intl.ListFormat(intlOf(locale), { type: 'conjunction' }).format(xs);
  const soonest = [...rows].sort((a, b) => a.best.time.getTime() - b.best.time.getTime())[0];
  const fmtDate = (d: Date) => longDate(locale, d);

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: homePath(locale) },
          { label: m.sky, to: twinFor('/sky-tonight', locale) ?? '/sky-tonight' },
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />

      {soonest && (
        <p
          className="mt-2 max-w-3xl border-l-4 border-trace-soft pl-5 font-display text-2xl leading-snug sm:text-3xl"
          style={{ fontWeight: 420 }}
        >
          {m.nextBest(m.names[soonest.now.name], soonest.best.kind, fmtDate(soonest.best.time))}
        </p>
      )}

      {night && (
        <section aria-labelledby="up-heading" className="mt-12" id="planets-up" aria-live="polite">
          <h2 id="up-heading" className="text-3xl">
            {m.upHeading(placeName)}
          </h2>
          <PrerenderNote place={placeName} now={new Date(nowMs)} tz={place.tz} />
          {!night.dark ? (
            <p className="mt-3 max-w-3xl">{m.upNoDark(placeName)}</p>
          ) : up.length === 0 ? (
            <p className="mt-3 max-w-3xl">{m.upNone(placeName)}</p>
          ) : (
            <ul className="mt-4 list-none space-y-1 p-0 text-lg">
              {up.map((p) => (
                <li key={p.name}>{m.upRow(m.names[p.name], f.time(p.from!, place.tz), f.time(p.until!, place.tz))}</li>
              ))}
            </ul>
          )}
          {night.dark && up.length > 0 && notUp.length > 0 && <p className="mt-2">{m.upNot(list(notUp.map((p) => m.names[p.name])))}</p>}
          <p className="mt-2 max-w-3xl text-sm text-muted">{m.upNote}</p>
        </section>
      )}

      <section aria-labelledby="now-heading" className="mt-12">
        <h2 id="now-heading" className="text-3xl">
          {m.nowHeading}
        </h2>
        <PrerenderNote now={new Date(nowMs)} tz={null} />
        {!mounted ? (
          <p className="mt-2 text-muted">{m.calculating}</p>
        ) : (
          <div className="mt-6 overflow-x-auto" role="region" aria-label={m.scrollLabel} tabIndex={0}>
            <table className="w-full min-w-[44rem] text-left">
              <caption className="sr-only">{m.caption}</caption>
              <thead className="text-sm text-muted">
                <tr>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    {m.cols.planet}
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    {m.cols.distance}
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    {m.cols.light}
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    {m.cols.brightness}
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    {m.cols.constellation}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ now }) => (
                  <tr key={now.name} className="border-t border-border align-top">
                    <th scope="row" className="py-2 pr-4 font-display text-lg font-semibold">
                      {m.names[now.name]}
                    </th>
                    <td className="py-2 pr-4 tabular-nums">
                      {m.millionKm((now.distanceKm / 1e6).toLocaleString(intlOf(locale), { maximumFractionDigits: 0 }))}
                    </td>
                    <td className="py-2 pr-4 tabular-nums">
                      {now.lightMinutes < 60
                        ? m.lightMin(f.num(now.lightMinutes, 1))
                        : m.lightHours(Math.floor(now.lightMinutes / 60), Math.round(now.lightMinutes % 60))}
                    </td>
                    <td className="py-2 pr-4">
                      {now.elongation < 12 ? (
                        <span className="text-muted">{m.glare}</span>
                      ) : (
                        <>
                          {m.brightness[brightness(now.magnitude)]}{' '}
                          <span className="text-sm text-muted">{m.magnitude(f.num(now.magnitude, 1))}</span>
                        </>
                      )}
                    </td>
                    <td className="py-2">{conIn(now.constellation, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-sm text-muted">
          {m.linksBefore}
          <SiteLink to="/sky-tonight" locale={locale}>
            {m.tonightLink}
          </SiteLink>
          {m.linksMid}
          <SiteLink to="/planetary-mnemonic" locale={locale}>
            {m.mnemonicLink}
          </SiteLink>
          {m.linksMid2}
          <SiteLink to="/planetary-science" locale={locale}>
            {m.scienceLink}
          </SiteLink>
          {m.linksEnd}
        </p>
      </section>

      {mounted && (
        <section aria-labelledby="best-heading" className="mt-16">
          <h2 id="best-heading" className="text-3xl">
            {m.bestHeading}
          </h2>
          <ul className="mt-6 list-none space-y-3 p-0">
            {[...rows]
              .sort((a, b) => a.best.time.getTime() - b.best.time.getTime())
              .map(({ now, best }) => (
                <li key={now.name} className="grid gap-1 border-t border-border pt-3 sm:grid-cols-[10rem_12rem_minmax(0,1fr)] sm:gap-6">
                  <span className="font-display text-lg">{m.names[now.name]}</span>
                  <span className="tabular-nums">{fmtDate(best.time)}</span>
                  <span className="text-muted">
                    {m.view[best.kind]}
                    {best.elongation ? m.fromSun(Math.round(best.elongation)) : ''}.
                  </span>
                </li>
              ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="terms-heading" className="mt-16">
        <h2 id="terms-heading" className="text-3xl">
          {m.termsHeading}
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {m.terms.map((t) => (
            <div key={t.term} className="border-t border-border pt-4">
              <dt className="font-display text-xl">{t.term}</dt>
              <dd className="mt-1 text-muted">{t.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">{m.credit}</p>
    </div>
  );
}
