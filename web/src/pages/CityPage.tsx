import { Y } from '../lib/routeMeta';
import { FaqSection } from '../components/PageFaq';
import { cityFaq } from '../lib/cityFaq';
import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { eclipseSlug, lunarEclipseView, solarEclipseAt, upcomingLunarEclipses, upcomingSolarEclipses } from '@esi/core/eclipses';
import { seasonsOf } from '@esi/core/calendar';
import { moonRiseSet, moonState, nextQuarters, sunDay } from '@esi/core/sky';
import { offsetMinutes } from '@esi/core/dst';
import { CityAurora } from '../components/CityAurora';
import { CitySunMonth } from '../components/CitySunMonth';
import { CityWeatherNow } from '../components/CityWeatherNow';
import { changeText, changeWallTimes, nextClockChange, utcOffsetLabel } from '../lib/citySky';
import { point8, sunAzAlt } from '../lib/sunExtras';
import { SUN_MESSAGES } from '../i18n/messages/sun';
import { DST_MESSAGES } from '../i18n/messages/dst';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { CITIES, cityBySlug, cityLabel, cityQuery, cityTitle, nearestCities, countrySlug } from '../lib/cities';
import { startOfLocalDay } from '../lib/places';
import NotFound from './NotFound';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { LOCALES, type Locale } from '../i18n/locales';
import { CITY_MESSAGES } from '../i18n/messages/city';
import { WIDGET_MESSAGES } from '../i18n/messages/widgets';
import { cityLabelIn, cityNameIn, cityPath, cityTitleIn, countryIn, countryPath } from '../i18n/cityLocale';
import { eclipseBase, twinFor } from '../i18n/twins';
import { isPrerender, useReady } from '../lib/prerender';
import { PrerenderNote } from '../components/PlacePicker';

/** The page in this language where it has been translated, otherwise the English one. */
const local = (path: string, locale: Locale) => (locale === 'en' ? path : (twinFor(path, locale) ?? path));

export default function CityPage() {
  const { slug = '', country = '' } = useParams();
  const found = cityBySlug(slug);
  const city = found && countrySlug(found.country) === country ? found : undefined;
  const { locale, f } = useI18n();
  const m = CITY_MESSAGES[locale];
  const w = WIDGET_MESSAGES[locale];
  const hm = m.hm;
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  usePageTitle(city ? (locale === 'en' ? cityTitle(city) : cityTitleIn(city, locale)) : 'Page not found');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  // In the prerendered HTML too: for New York (or the address's place) on the build day (lib/prerender.ts).
  const mounted = useReady();

  const tz = city?.tz ?? null;
  const clock = (d: Date | null) =>
    d ? new Intl.DateTimeFormat(intl, { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' }).format(d) : '—';
  const day = (d: Date) =>
    new Intl.DateTimeFormat(intl, { timeZone: tz ?? undefined, month: 'long', day: 'numeric', year: 'numeric' }).format(d);

  // Today's Sun and Moon: for the build day in the prerendered HTML (the site is rebuilt daily), then for now.
  const today = useMemo(() => {
    if (!city || !mounted) return null;
    const start = startOfLocalDay(now, city.tz);
    const sun = sunDay(city.lat, city.lon, start);
    const before = sunDay(city.lat, city.lon, startOfLocalDay(new Date(start.getTime() - 12 * 3_600_000), city.tz)).dayLengthMin;
    return {
      sun,
      change: sun.dayLengthMin !== null && before !== null ? sun.dayLengthMin - before : null,
      noonAlt: sun.solarNoon ? sunAzAlt(city.lat, city.lon, sun.solarNoon).alt : null,
      moon: moonState(now),
      moonRS: moonRiseSet(city.lat, city.lon, start),
      fullMoon: nextQuarters(now, 4).find((q) => q.quarter === 'full')?.time ?? null,
      offset: offsetMinutes(city.tz, now),
      clockChange: nextClockChange(city.tz, now),
    };
  }, [city, mounted, now]);

  // The year's pattern and coming eclipses are fixed astronomy, so they are in the prerendered page.
  // The coming year from mid-December, like every dated page (Y in routeMeta).
  const year = Y;
  const yearly = useMemo(() => {
    if (!city) return null;
    const months = Array.from({ length: 12 }, (_, m) => {
      const s = sunDay(city.lat, city.lon, startOfLocalDay(new Date(Date.UTC(year, m, 15, 12)), city.tz));
      return { m, min: s.dayLengthMin ?? (s.regime === 'polar-day' ? 1440 : 0) };
    });
    const ss = seasonsOf(year);
    const dec = sunDay(city.lat, city.lon, startOfLocalDay(ss.decemberSolstice, city.tz));
    const jun = sunDay(city.lat, city.lon, startOfLocalDay(ss.juneSolstice, city.tz));
    return { months, dec, jun, ss };
  }, [city, year]);

  const eclipses = useMemo(() => {
    if (!city) return null;
    // From today (the build day in the prerendered page; the visitor's day once it loads).
    const from = new Date(new Date().toISOString().slice(0, 10) + 'T00:00:00Z');
    const solar = upcomingSolarEclipses(from, 10)
      .map((e) => ({ e, v: solarEclipseAt(e.peak, city.lat, city.lon) }))
      .filter((x) => x.v && (x.v.central || Math.round(x.v.obscuration * 100) >= 1))
      .slice(0, 3);
    const lunar = upcomingLunarEclipses(from, 10)
      .map((e) => ({ e, v: lunarEclipseView(e, city.lat, city.lon) }))
      .filter((x) => x.v.visibility !== 'none')
      .slice(0, 3);
    return { solar, lunar };
    // Computed once: the first render in the browser already uses today's date (the prerendered page used the build day).
  }, [city]);

  if (!city || !yearly || !eclipses) return <NotFound />;
  const q = cityQuery(city);
  const name = cityNameIn(city, locale);
  const en = (to: string) => (locale !== 'en' && !to.startsWith(`/${locale}`) ? m.inEnglish : '');
  const go = (path: string) => `${local(path, locale)}?${q}`;
  const maxMin = Math.max(...yearly.months.map((m) => m.min), 1);
  const sm = SUN_MESSAGES[locale];
  const dm = DST_MESSAGES[locale];
  const dir = (d: Date) => {
    const az = sunAzAlt(city.lat, city.lon, d).az;
    return `${sm.dirs[point8(az)]} (${Math.round(az)}°)`;
  };
  const wall = (hhmm: string) => {
    const [h, mi] = hhmm.split(':').map(Number) as [number, number];
    return new Intl.DateTimeFormat(intl, { timeZone: 'UTC', hour: 'numeric', minute: '2-digit' }).format(
      new Date(Date.UTC(2000, 0, 1, h, mi)),
    );
  };
  const nowLine = new Intl.DateTimeFormat(intl, { timeZone: city.tz, weekday: 'long', month: 'long', day: 'numeric' }).format(now);
  const tile = 'border-t border-border pt-3';
  // The visitor's own clock against the city's: "9 h ahead of you". Only after load (the build has no visitor).
  const youDiff = today ? today.offset + now.getTimezoneOffset() : null;
  const diffText = (min: number) => `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`;
  const north = city.lat >= 0;

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: locale === 'en' ? '/' : `/${locale}` },
          { label: m.crumb, to: m.base },
          { label: countryIn(city.country, locale), to: countryPath(city.country, locale) },
          { label: name },
        ]}
        title={m.heading(name)}
        lede={m.lede(locale === 'en' ? cityLabel(city) : cityLabelIn(city, locale), city.tz.replace(/_/g, ' '))}
      />

      <section aria-labelledby="today-heading">
        <h2 id="today-heading" className="text-3xl">
          {m.today}
        </h2>
        {!today ? (
          <p className="mt-3 text-muted">{m.working}</p>
        ) : (
          <>
{isPrerender() ? (
              // The build's clock is not the visitor's: say which day these times are for instead.
              <PrerenderNote now={now} tz={city.tz} className="mt-3 text-sm text-muted" />
            ) : (
                          <p className="mt-3 text-lg" id="city-clock">
                {m.localTime}: <strong className="font-display text-2xl">{clock(now)}</strong>, {nowLine} ({utcOffsetLabel(today.offset)}
                {youDiff !== null && `, ${m.vsYou(diffText(Math.abs(youDiff)), youDiff === 0 ? null : youDiff > 0)}`})
              </p>
            )}
            <p className="mt-1 text-sm text-muted" id="city-clock-change">
              {today.clockChange
                ? (today.clockChange.direction === 'forward' ? dm.forward : dm.back)(
                    day(today.clockChange.at),
                    wall(changeWallTimes(today.clockChange).before),
                    wall(changeWallTimes(today.clockChange).after),
                  )
                : dm.none(name).replace(/\.$/, '')}
              . <Link to={dm.path}>{dm.crumb}</Link>
            </p>
            <dl className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className={tile}>
                <dt className="text-sm text-muted">{m.sunrise}</dt>
                <dd className="mt-1 font-display text-3xl">{clock(today.sun.sunrise)}</dd>
                {today.sun.sunrise && <dd className="text-sm text-muted">{dir(today.sun.sunrise)}</dd>}
              </div>
              <div className={tile}>
                <dt className="text-sm text-muted">{m.sunset}</dt>
                <dd className="mt-1 font-display text-3xl">{clock(today.sun.sunset)}</dd>
                {today.sun.sunset && <dd className="text-sm text-muted">{dir(today.sun.sunset)}</dd>}
              </div>
              <div className={tile}>
                <dt className="text-sm text-muted">{m.dayLength}</dt>
                <dd className="mt-1 font-display text-3xl">
                  {today.sun.dayLengthMin !== null ? hm(today.sun.dayLengthMin) : today.sun.regime === 'polar-day' ? m.allDay : m.noSunrise}
                </dd>
                {today.change !== null && (
                  <dd className="text-sm text-muted">{m.vsYesterday(changeText(today.change).slice(1), today.change >= 0)}</dd>
                )}
              </div>
              <div className={tile}>
                <dt className="text-sm text-muted">{m.moon}</dt>
                <dd className="mt-1 font-display text-2xl leading-snug">
                  {w.phases[today.moon.phaseName] ?? today.moon.phaseName},{' '}
                  {m.lit(locale === 'en' ? `${Math.round(today.moon.illuminatedFraction * 100)}%` : f.pct(today.moon.illuminatedFraction))}
                </dd>
                <dd className="text-sm text-muted">{m.moonRiseSet(clock(today.moonRS.moonrise), clock(today.moonRS.moonset))}</dd>
                {today.fullMoon && <dd className="text-sm text-muted">{m.nextFull(f.day(today.fullMoon, city.tz))}</dd>}
              </div>
            </dl>
            <dl className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className={tile}>
                <dt className="text-sm text-muted">{sm.cols.firstLight}</dt>
                <dd className="mt-1 font-display text-xl">{clock(today.sun.civilDawn)}</dd>
              </div>
              <div className={tile}>
                <dt className="text-sm text-muted">{sm.cols.lastLight}</dt>
                <dd className="mt-1 font-display text-xl">{clock(today.sun.civilDusk)}</dd>
              </div>
              <div className={tile}>
                <dt className="text-sm text-muted">{sm.cols.noon}</dt>
                <dd className="mt-1 font-display text-xl">{clock(today.sun.solarNoon)}</dd>
                {today.noonAlt !== null && <dd className="text-sm text-muted">{m.noonHigh(`${Math.round(today.noonAlt)}°`)}</dd>}
              </div>
              <CityWeatherNow lat={city.lat} lon={city.lon} forecastLink={go('/world-weather')} fahrenheitFirst={city.country === 'US'} />
            </dl>
          </>
        )}
        <p className="mt-4">
          <Link to={go('/sky-tonight')}>{m.skyLink}</Link>
          {en('/sky-tonight')} · <Link to={go('/golden-hour')}>{m.lightLink}</Link>
          {en('/golden-hour')}
        </p>
      </section>

      {today && (
        <CityAurora
          name={name}
          lat={city.lat}
          lon={city.lon}
          query={q}
          daylight={
            today.sun.regime === 'polar-day' ||
            (!!today.sun.sunrise && !!today.sun.sunset && nowMs > today.sun.sunrise.getTime() && nowMs < today.sun.sunset.getTime())
          }
        />
      )}

      <CitySunMonth name={name} lat={city.lat} lon={city.lon} tz={city.tz} now={now} sunrisePageLink={go('/sunrise-sunset')} />

      <section aria-labelledby="year-heading" className="mt-14">
        <h2 id="year-heading" className="text-3xl">
          {m.yearHeading(year)}
        </h2>
        <div
          className="mt-5 flex h-40 max-w-3xl items-end gap-1"
          role="img"
          aria-label={m.chartLabel(name, hm(Math.min(...yearly.months.map((x) => x.min))), hm(maxMin))}
        >
          {yearly.months.map((x) => (
            <div key={x.m} className="flex h-full flex-1 flex-col items-center gap-1" aria-hidden="true">
              <div className="flex w-full flex-1 items-end">
                <div className="w-full rounded-t bg-[#f2b134]" style={{ height: `${Math.max(2, (x.min / maxMin) * 100)}%` }} />
              </div>
              <span className="text-xs text-muted">
                {new Intl.DateTimeFormat(intl, { month: 'narrow', timeZone: 'UTC' }).format(new Date(Date.UTC(2000, x.m, 15)))}
              </span>
            </div>
          ))}
        </div>
        <dl className="mt-6 grid max-w-3xl gap-x-10 gap-y-4 sm:grid-cols-2">
          {(
            [
              [north ? m.longest : m.shortest, yearly.ss.juneSolstice, yearly.jun],
              [north ? m.shortest : m.longest, yearly.ss.decemberSolstice, yearly.dec],
            ] as const
          ).map(([label, date, s]) => (
            <div key={label} className="border-t border-border pt-3">
              <dt className="text-sm text-muted">
                {label}: {day(date)}
              </dt>
              <dd className="mt-1">
                {s.dayLengthMin !== null
                  ? m.solstice(hm(s.dayLengthMin), clock(s.sunrise), clock(s.sunset))
                  : s.regime === 'polar-day'
                    ? m.sunNeverSets
                    : m.sunNeverRises}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-muted">
          <Link to={go('/seasons')}>{m.seasonsLink}</Link>
          {en('/seasons')}
        </p>
      </section>

      <section aria-labelledby="eclipse-heading" className="mt-14">
        <h2 id="eclipse-heading" className="text-3xl">
          {m.eclipseHeading(name)}
        </h2>
        <div className="mt-5 grid max-w-4xl gap-8 sm:grid-cols-2">
          <div>
            <h3 className="font-display text-xl">{m.solar}</h3>
            <ul className="mt-2 list-none p-0">
              {eclipses.solar.length === 0 && <li className="text-muted">{m.none}</li>}
              {eclipses.solar.map(({ e, v }) => (
                <li key={e.peak.toISOString()} className="border-t border-border py-2">
                  <Link to={`${eclipseBase(locale)}/${eclipseSlug(e.peak)}?${q}`}>{day(v!.peak.time)}</Link>:{' '}
                  {v!.central
                    ? m.solarHere(v!.kind === 'total' ? 'total' : 'annular')
                    : m.solarPartial(locale === 'en' ? `${Math.round(v!.obscuration * 100)}%` : f.pct(v!.obscuration))}
                  , {m.greatestAt(clock(v!.peak.time))}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-display text-xl">{m.lunar}</h3>
            <ul className="mt-2 list-none p-0">
              {eclipses.lunar.length === 0 && <li className="text-muted">{m.none}</li>}
              {eclipses.lunar.map(({ e, v }) => (
                <li key={e.peak.toISOString()} className="border-t border-border py-2">
                  <Link to={`${eclipseBase(locale)}/${eclipseSlug(e.peak)}?${q}`}>{day(e.peak)}</Link>: {m.lunarKind[e.kind] ?? e.kind},{' '}
                  {v.visibility === 'all' ? m.lunarAll : m.lunarPart}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="more-heading" className="mt-14">
        <h2 id="more-heading" className="text-3xl">
          {m.moreHeading(name)}
        </h2>
        <ul className="mt-4 grid max-w-3xl list-none gap-2 p-0 sm:grid-cols-2">
          {(
            [
              ['/place', m.more.place(name)],
              ['/aurora-forecast', m.more.aurora],
              ['/iss-tracker', m.more.iss],
              ['/full-moons', m.more.fullMoons],
              ['/meteor-showers', m.more.meteors],
              ['/wildlife', m.more.wildlife],
              ['/alerts', m.more.alerts(name)],
            ] as const
          ).map(([to, label]) => (
            <li key={to}>
              <Link to={go(to)}>{label}</Link>
              {en(to) && <span className="text-sm text-muted">{en(to)}</span>}
            </li>
          ))}
        </ul>
      </section>

      <nav aria-labelledby="near-heading" className="mt-14">
        <h2 id="near-heading" className="text-2xl">
          {m.nearHeading}
        </h2>
        <ul className="mt-3 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
          {nearestCities(city, 6).map((c) => (
            <li key={c.slug}>
              <Link to={cityPath(c.slug, locale)}>{cityNameIn(c, locale)}</Link>
            </li>
          ))}
          <li>
            <Link to={m.base}>{m.allCities(CITIES.length)}</Link>
          </li>
        </ul>
      </nav>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        {m.credit(locale === 'en' ? city.lat.toFixed(2) : f.num(city.lat, 2), locale === 'en' ? city.lon.toFixed(2) : f.num(city.lon, 2))}{' '}
        <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">
          GeoNames
        </a>{' '}
        (CC BY 4.0).
      </p>
      <LocaleNote />
      <FaqSection items={cityFaq({ name, lat: city.lat, lon: city.lon, tz: city.tz }, year, locale)} locale={locale} />
    </div>
  );
}
