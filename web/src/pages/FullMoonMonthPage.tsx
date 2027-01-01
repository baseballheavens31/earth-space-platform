import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import * as A from 'astronomy-engine';
import { fullMoonRiseSet } from '@esi/core/calendar';
import { upcomingLunarEclipses } from '@esi/core/eclipses';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { constellations } from '../lib/constellations';
import { fullMoonBase, MONTH_SLUGS, monthOfSlug, nextInMonth } from '../lib/fullMoonPages';
import { conName } from '../i18n/constellationLocale';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { COMMON_MESSAGES } from '../i18n/messages/common';
import { FULL_MOON_MONTH_MESSAGES } from '../i18n/messages/fullMoonMonth';
import { cityName } from '../i18n/places';
import { CONSTELLATION_PAGES } from '../i18n/twins';
import { useI18n } from '../i18n/useLocale';
import NotFound from './NotFound';
import { FaqSection } from '../components/PageFaq';
import { fullMoonFaq } from '../lib/skyEventFaq';
import { MonthLookFor } from '../components/MonthLookFor';
import { fullMoonSky, monthLookFor } from '../lib/monthLookFor';
import { monthLabelIn, monthOfDate, monthPath, shiftMonth, ymOf } from '../lib/monthRoundup';
import { LOOK_FOR_MESSAGES } from '../i18n/messages/lookFor';
import { MONTH_MESSAGES } from '../i18n/messages/month';

const BY_ABBR = new Map(constellations().map((c) => [c.abbr, c]));

export default function FullMoonMonthPage() {
  const { month: slug = '' } = useParams();
  const mo = monthOfSlug(slug);
  const { locale, f } = useI18n();
  const m = FULL_MOON_MONTH_MESSAGES[locale];
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const nowMs = useNow(60_000);
  const today = new Date(new Date(nowMs).toISOString().slice(0, 10) + 'T00:00:00Z');
  const dayKey = today.getTime();
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const moons = useMemo(() => (mo >= 0 ? nextInMonth(mo, new Date(dayKey)) : []), [mo, dayKey]);
  const first = moons[0];
  const monthName = (k: number) =>
    new Intl.DateTimeFormat(intl, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2001, k, 15)));
  const name = (en: string) => m.names[en] ?? en;
  usePageTitle(first ? m.metaTitle(monthName(mo), first.time.getUTCFullYear(), name(first.name)) : '');
  const years = useMemo(
    () =>
      mo >= 0 && first
        ? Array.from({ length: 5 }, (_, k) => nextInMonth(mo, new Date(Date.UTC(first.time.getUTCFullYear() + k, mo, 1)))[0]).filter(
            Boolean,
          )
        : [],
    [mo, first?.time.getTime()], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const riseSet = useMemo(
    () => (mounted && first ? fullMoonRiseSet(first.time, place.lat, place.lon) : null),
    [mounted, first?.time.getTime(), place.lat, place.lon],
  ); // eslint-disable-line react-hooks/exhaustive-deps

  const look = useMemo(
    () => (first ? monthLookFor({ year: first.time.getUTCFullYear(), month: mo + 1 }) : null),
    [mo, first?.time.getTime()], // eslint-disable-line react-hooks/exhaustive-deps
  );

  if (mo < 0 || !first || !look) return <NotFound />;

  const tz = mounted ? place.tz : null;
  const dateLong = (d: Date) =>
    new Intl.DateTimeFormat(intl, { timeZone: tz ?? 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(d);
  const dateShort = (d: Date) => new Intl.DateTimeFormat(intl, { timeZone: 'UTC', day: 'numeric', month: 'long' }).format(d);
  const when = (d: Date) =>
    new Intl.DateTimeFormat(intl, {
      timeZone: tz ?? 'UTC',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
    }).format(d);
  const clock = (d: Date | null) =>
    d
      ? new Intl.DateTimeFormat(intl, { timeZone: place.tz ?? undefined, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(d)
      : '—';
  const eq = A.Equator(A.Body.Moon, first.time, new A.Observer(0, 0, 0), true, true);
  const con = BY_ABBR.get(A.Constellation(eq.ra, eq.dec).symbol);
  const eclipse = upcomingLunarEclipses(new Date(first.time.getTime() - 2 * 86_400_000), 1).find(
    (e) => Math.abs(e.peak.getTime() - first.time.getTime()) < 86_400_000,
  );
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const homeLabel = locale === 'en' ? 'Home' : Object.values(COMMON_MESSAGES[locale].chrome.nav)[0]!;
  const parentLabel =
    locale === 'en'
      ? 'Full moons'
      : ((COMMON_MESSAGES[locale].chrome.nav as Record<string, string>)[fullMoonBase(locale)] ?? fullMoonBase(locale));
  const lf = LOOK_FOR_MESSAGES[locale];
  const sky = fullMoonSky(first.time, first.distanceKm);
  const deg = (x: number) => `${f.int(Math.round(x))}°`;
  const ref = { year: first.time.getUTCFullYear(), month: mo + 1 };
  const nowRef = monthOfDate(new Date(nowMs));
  // Month pages exist for the last 12 months, this one and the next.
  const monthPage = ymOf(ref) >= ymOf(shiftMonth(nowRef, -12)) && ymOf(ref) <= ymOf(shiftMonth(nowRef, 1));
  const planetName = (p: string) => MONTH_MESSAGES[locale].planets[p as keyof (typeof MONTH_MESSAGES)['en']['planets']] ?? p;
  const sentenceDay = (d: Date) => new Intl.DateTimeFormat(intl, { timeZone: 'UTC', day: 'numeric', month: 'long' }).format(d);
  const meaning = (m.meanings as Record<string, string>)[first.name];

  return (
    <article>
      <PageHeader
        crumbs={[
          { label: homeLabel, to: locale === 'en' ? '/' : LOCALES[locale].prefix },
          { label: parentLabel, to: fullMoonBase(locale) },
          { label: monthName(mo) },
        ]}
        title={m.title(monthName(mo), first.time.getUTCFullYear())}
        lede={m.lede(name(first.name), dateShort(first.time))}
      />

      <dl className="mt-6 grid max-w-3xl gap-x-8 gap-y-3 sm:grid-cols-2" id="moon-facts">
        <div>
          <dt className="text-sm text-muted">{m.facts.when}</dt>
          <dd className="font-display text-xl">{when(first.time)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{m.facts.distance}</dt>
          <dd>
            {f.int(Math.round(first.distanceKm / 100) * 100)} km
            {first.size === 'supermoon' ? ` ${m.supermoon}` : first.size === 'micromoon' ? ` ${m.micromoon}` : ''}
          </dd>
        </div>
        {con && (
          <div>
            <dt className="text-sm text-muted">{m.facts.constellation}</dt>
            <dd>
              <Link to={`${CONSTELLATION_PAGES[locale]}/${con.slug}`}>{locale === 'en' ? con.latin : conName(con, locale)}</Link>
            </dd>
          </div>
        )}
      </dl>
      {moons[1] && <p className="mt-3 font-medium">{m.blue(dateLong(moons[1].time))}</p>}
      {eclipse && <p className="mt-3 font-medium">{m.eclipse}</p>}

      <section aria-labelledby="moon-local" className="mt-10">
        <h2 id="moon-local" className="text-2xl">
          {m.yourHeading(mounted ? placeName : '…')}
        </h2>
        <div className="mt-3">
          <PlacePicker place={place} setPlace={setPlace} now={new Date(nowMs)} />
        </div>
        <p className="mt-4 max-w-prose font-display text-xl" id="moon-riseset">
          {!riseSet ? m.loading : riseSet.rise || riseSet.set ? m.riseSet(clock(riseSet.rise), clock(riseSet.set)) : m.noRise}
        </p>
      </section>

      <section aria-labelledby="moon-sky" className="mt-10 max-w-prose" id="moon-sky-facts">
        <h2 id="moon-sky" className="text-2xl">
          {lf.skyHeading}
        </h2>
        <p className="mt-2">{lf.high(deg(sky.highNorth), deg(sky.highSouth))}</p>
        <p className="mt-2">
          {lf.size(Math.abs(sky.sizeVsAverage) < 1 ? null : f.pct(Math.abs(sky.sizeVsAverage) / 100), sky.sizeVsAverage > 0)}
          {sky.near.length > 0 && <> {lf.near(sky.near.map((p) => lf.nearItem(planetName(p.planet), deg(p.degrees))))}</>}
        </p>
      </section>

      <MonthLookFor
        look={look}
        locale={locale}
        date={sentenceDay}
        eventTitle={(e) => MONTH_MESSAGES[locale].event(e.info, f.pct, f.num)?.title ?? e.title}
        heading={lf.headingIn(monthLabelIn(ref, locale))}
        withFullMoon={false}
      />
      {monthPage && (
        <p className="mt-3 max-w-3xl text-sm">
          {lf.seeAlso}
          <Link to={monthPath(ref, locale)}>{MONTH_MESSAGES[locale].heading(monthLabelIn(ref, locale))}</Link>
        </p>
      )}

      {meaning && (
        <section aria-labelledby="moon-meaning" className="mt-10 max-w-prose">
          <h2 id="moon-meaning" className="text-2xl">
            {m.meaningHeading(name(first.name))}
          </h2>
          <p className="mt-2">{meaning}</p>
        </section>
      )}

      <section aria-labelledby="moon-years" className="mt-10 max-w-prose">
        <h2 id="moon-years" className="text-2xl">
          {m.yearsHeading(monthName(mo))}
        </h2>
        <table className="mt-3 text-left tabular-nums" id="moon-years-table">
          <thead>
            <tr className="text-sm text-muted">
              <th scope="col" className="py-1 pr-6 font-normal">
                {m.yearsCols.year}
              </th>
              <th scope="col" className="py-1 pr-6 font-normal">
                {m.yearsCols.date}
              </th>
              <th scope="col" className="py-1 font-normal">
                {m.yearsCols.name}
              </th>
            </tr>
          </thead>
          <tbody>
            {years.map((y) => (
              <tr key={y!.time.toISOString()} className="border-t border-border">
                <th scope="row" className="py-1 pr-6 text-left font-medium">
                  {y!.time.getUTCFullYear()}
                </th>
                <td className="py-1 pr-6">{dateShort(y!.time)}</td>
                <td className="py-1">{name(y!.name)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <nav aria-labelledby="other-months" className="mt-10">
        <h2 id="other-months" className="text-lg">
          {m.otherMonths}
        </h2>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
          {MONTH_SLUGS.map((s, k) =>
            k === mo ? null : (
              <li key={s}>
                <Link to={`${fullMoonBase(locale)}/${s}`} className="inline-block py-1">
                  {monthName(k)}
                </Link>
              </li>
            ),
          )}
        </ul>
      </nav>
      <FaqSection items={fullMoonFaq(slug, today, locale)} locale={locale} />
      <LocaleNote />
    </article>
  );
}
