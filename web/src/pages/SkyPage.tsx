import { useEffect, useMemo, useState } from 'react';
import { altitudeTrack, compassPoint, moonRiseSet, moonState, nextQuarters, planetsAt, sunDay } from '@esi/core/sky';
import { planetsTonight } from '../lib/planetNight';
import { constellations } from '../lib/constellations';
import { PageHeader } from '../components/PageHeader';
import { MoonDisc } from '../components/MoonDisc';
import { AltitudeChart } from '../components/AltitudeChart';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { formatClock, formatDayTime, startOfLocalDay } from '../lib/places';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { SKY_TONIGHT_MESSAGES } from '../i18n/messages/skyTonight';
import { WIDGET_MESSAGES } from '../i18n/messages/widgets';
import { bodyName, clockIn, dayTimeIn, dirIn, dirName, NONE } from '../i18n/messages/t10Shared';
import { conName, conPath } from '../i18n/constellationLocale';
import { TwinLink } from '../i18n/batches/t10Ui';
import { cityName } from '../i18n/places';

const CON_BY_ABBR = new Map(constellations().map((c) => [c.abbr, c]));

export default function SkyPage() {
  const { locale, f } = useI18n();
  const m = SKY_TONIGHT_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(en ? 'Sun, Moon and planets' : m.metaTitle);
  const hm = (min: number | null) => (min === null ? NONE[locale] : m.hm(Math.floor(min / 60), Math.round(min % 60)));
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const tz = place.tz;
  // Everything below depends on the current time, so it is never baked into prerendered HTML.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const moon = useMemo(() => moonState(now), [now]);
  const quarters = useMemo(() => nextQuarters(now, 4), [now]);
  const dayStart = useMemo(() => startOfLocalDay(now, tz), [now, tz]);
  const sun = useMemo(() => sunDay(place.lat, place.lon, dayStart), [place.lat, place.lon, dayStart]);
  const mrs = useMemo(() => moonRiseSet(place.lat, place.lon, dayStart), [place.lat, place.lon, dayStart]);
  const tracks = useMemo(
    () => ({
      sun: altitudeTrack('Sun', place.lat, place.lon, dayStart, 24, 10),
      moon: altitudeTrack('Moon', place.lat, place.lon, dayStart, 24, 10),
    }),
    [place.lat, place.lon, dayStart],
  );
  // "Tonight": an hour after the end of civil twilight, or now if it is already dark.
  const tonight = useMemo(() => {
    const dusk = sun.civilDusk ? new Date(sun.civilDusk.getTime() + 3_600_000) : new Date(dayStart.getTime() + 21 * 3_600_000);
    return now > dusk && sun.civilDawn && now < new Date(dayStart.getTime() + 86_400_000) ? now : dusk;
  }, [sun, now, dayStart]);
  const night = useMemo(
    () => planetsTonight(place.lat, place.lon, new Date(dayStart.getTime() + 12 * 3_600_000)),
    [place.lat, place.lon, dayStart],
  );
  // Minutes after dusk picked on the slider; null keeps "tonight" (an hour after twilight, or now).
  const [offset, setOffset] = useState<number | null>(null);
  const span = night.dark ? Math.round((night.dark.dawn.getTime() - night.dark.dusk.getTime()) / 60_000) : 0;
  const at = night.dark && offset != null ? new Date(night.dark.dusk.getTime() + offset * 60_000) : tonight;
  const planets = useMemo(() => planetsAt(place.lat, place.lon, at), [place.lat, place.lon, at.getTime()]); // eslint-disable-line react-hooks/exhaustive-deps
  const clock = (d: Date | null) => (en ? formatClock(d, tz) : clockIn(d, tz, locale));
  const dayTime = (d: Date) => (en ? formatDayTime(d, tz) : dayTimeIn(d, tz, locale));
  const mag = (v: number) => (en ? v.toFixed(1) : f.num(v, 1));
  const name = en || place.id === 'custom' ? place.name : cityName(place.name, locale);
  const phase = en ? moon.phaseName : (WIDGET_MESSAGES[locale].phases[moon.phaseName] ?? moon.phaseName);
  const lit = en ? `${Math.round(moon.illuminatedFraction * 100)}%` : f.pct(moon.illuminatedFraction);

  return (
    <div>
      <PageHeader crumbs={[{ label: m.home, to: en ? '/' : `/${locale}` }, { label: m.crumb }]} title={m.title} lede={m.lede} />
      <nav aria-label={m.moreGuides} className="-mt-2 mb-6 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <TwinLink to="/night-sky" locale={locale} className="underline underline-offset-4">
          {m.guides.nightSky}
        </TwinLink>
        <TwinLink to="/moon-calendar" locale={locale} className="underline underline-offset-4">
          {m.guides.moonCalendar}
        </TwinLink>
        <TwinLink to="/sunrise-sunset" locale={locale} className="underline underline-offset-4">
          {m.guides.sunTable}
        </TwinLink>
        <TwinLink to="/sky-chart" locale={locale} className="underline underline-offset-4">
          {m.guides.starChart}
        </TwinLink>
      </nav>

      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!mounted ? (
        <p className="mt-10 text-muted">{m.calculating(name)}</p>
      ) : (
        <>
          <section aria-labelledby="moon-heading" className="mt-14 grid items-center gap-8 md:grid-cols-[auto_minmax(0,1fr)]">
            <MoonDisc fraction={moon.illuminatedFraction} waxing={moon.waxing} southern={place.lat < 0} size={180} />
            <div>
              <h2 id="moon-heading" className="text-3xl sm:text-4xl">
                {m.moonHeading(phase, lit)}
              </h2>
              <p className="mt-2 text-lg text-muted">
                {m.moonAge(en ? moon.ageDays.toFixed(1) : f.num(moon.ageDays, 1), moon.waxing)}{' '}
                {m.riseSet(mrs.moonrise ? clock(mrs.moonrise) : null, mrs.moonset ? clock(mrs.moonset) : null)}
              </p>
              <ol className="mt-5 grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
                {quarters.map((q) => (
                  <li key={q.time.toISOString()}>
                    <span className="block font-display text-lg">{m.quarters[q.quarter]}</span>
                    <span className="text-sm text-muted">{dayTime(q.time)}</span>
                  </li>
                ))}
              </ol>
              {place.lat < 0 && (
                <p className="mt-3 text-sm text-muted">{m.southern}</p>
              )}
            </div>
          </section>

          <section aria-labelledby="sun-heading" className="mt-16">
            <h2 id="sun-heading" className="text-3xl">
              {m.sunHeading}
            </h2>
            {sun.regime === 'normal' ? (
              <dl className="mt-4 grid grid-cols-2 border-y border-border sm:grid-cols-4">
                {[
                  [m.sunrise, clock(sun.sunrise)],
                  [m.sunset, clock(sun.sunset)],
                  [m.daylight, hm(sun.dayLengthMin)],
                  [m.highest, clock(sun.solarNoon)],
                ].map(([k, v]) => (
                  <div key={k} className="px-1 py-4 sm:border-l sm:border-border sm:px-5 sm:first:border-l-0 sm:first:pl-0">
                    <dt className="text-sm text-muted">{k}</dt>
                    <dd className="mt-1 font-display text-2xl">{v}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-3 text-lg">
                {sun.regime === 'polar-night' ? m.polarNight : m.midnightSun}
              </p>
            )}
            <p className="mt-4 max-w-3xl text-muted">
              {m.twilight(
                clock(sun.civilDawn),
                clock(sun.civilDusk),
                clock(sun.nauticalDawn),
                clock(sun.nauticalDusk),
                clock(sun.astronomicalDawn),
                clock(sun.astronomicalDusk),
              )}
            </p>
            <div className="mt-6">
              <AltitudeChart
                sun={tracks.sun}
                moon={tracks.moon}
                tz={tz}
                nowMs={nowMs}
                words={m.chart}
                clock={(d, z) => (en ? formatClock(d, z) : clockIn(d, z, locale))}
              />
            </div>
          </section>

          <section aria-labelledby="tonight-heading" className="mt-16">
            <h2 id="tonight-heading" className="text-3xl">
              {m.tonightHeading}
            </h2>
            {!night.dark ? (
              <p className="mt-3 max-w-3xl">{m.notDark(name)}</p>
            ) : (
              <>
                <p className="mt-2 max-w-3xl text-muted">{m.window(clock(night.dark.dusk), clock(night.dark.dawn), name)}</p>
                <div className="mt-4 overflow-x-auto" tabIndex={0}>
                  <table className="min-w-[36rem] text-left" id="planets-tonight">
                    <thead>
                      <tr className="text-sm text-muted">
                        <th scope="col" className="py-2 pr-4 font-normal">
                          {m.cols.planet}
                        </th>
                        <th scope="col" className="py-2 pr-4 font-normal">
                          {m.cols.visible}
                        </th>
                        <th scope="col" className="py-2 pr-4 font-normal">
                          {m.cols.best}
                        </th>
                        <th scope="col" className="py-2 pr-4 font-normal">
                          {m.cols.brightness}
                        </th>
                        <th scope="col" className="py-2 font-normal">
                          {m.cols.in}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {night.planets.map((p) => {
                        const con = CON_BY_ABBR.get(p.constellation);
                        return (
                          <tr key={p.name} className={`border-t border-border ${p.from ? '' : 'text-muted'}`}>
                            <th scope="row" className="py-2 pr-4 text-left font-display text-lg font-normal">
                              {bodyName(p.name, locale)}
                            </th>
                            <td className="py-2 pr-4">{p.from && p.until ? m.range(clock(p.from), clock(p.until)) : m.notTonight}</td>
                            <td className="py-2 pr-4">
                              {p.best ? m.bestAt(clock(p.best.time), Math.round(p.best.altitudeDeg), dirIn(p.best.azimuthDeg, locale)) : '—'}
                            </td>
                            <td className="py-2 pr-4 tabular-nums">{mag(p.magnitude)}</td>
                            <td className="py-2">
                              {con ? (
                                en ? (
                                  <Link to={`/constellations/${con.slug}`}>{con.latin}</Link>
                                ) : (
                                  <Link to={conPath(con.slug, locale)}>{conName(con, locale)}</Link>
                                )
                              ) : (
                                p.constellation
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          <section aria-labelledby="planets-heading" className="mt-16">
            <h2 id="planets-heading" className="text-3xl">
              {m.atHeading(clock(at))}
            </h2>
            {night.dark && span > 0 && (
              <label className="mt-3 block max-w-xl text-sm">
                <span className="text-muted">{m.slider}</span>
                <input
                  type="range"
                  min={0}
                  max={span}
                  step={15}
                  value={offset ?? Math.max(0, Math.min(span, Math.round((tonight.getTime() - night.dark.dusk.getTime()) / 60_000)))}
                  onChange={(e) => setOffset(Number(e.target.value))}
                  className="mt-1 block w-full"
                  aria-valuetext={clock(at)}
                  id="planet-time"
                />
              </label>
            )}
            <p className="mt-2 max-w-3xl text-muted">{m.magNote}</p>
            <ul className="mt-5">
              {planets.map((p) => (
                <li key={p.name} className="grid gap-1 border-t border-border py-4 sm:grid-cols-[12rem_minmax(0,1fr)]">
                  <span className="font-display text-2xl">{bodyName(p.name, locale)}</span>
                  <span className={p.visible ? '' : 'text-muted'}>
                    {p.visible ? (
                      <>
                        <strong className="font-semibold">{m.visibleWord}</strong>
                        {m.visibleRest(Math.round(p.altitudeDeg), en ? compassPoint(p.azimuthDeg) : dirName(p.azimuthDeg, locale), dirIn(p.azimuthDeg, locale), mag(p.magnitude))}
                      </>
                    ) : p.altitudeDeg < 0 ? (
                      m.below(p.rise ? dayTime(p.rise) : null)
                    ) : (
                      m.tooLow(Math.round(p.altitudeDeg), dirIn(p.azimuthDeg, locale))
                    )}{' '}
                    {p.elongationDeg < 15 && m.nearSun(Math.round(p.elongationDeg))}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="more-heading" className="mt-16">
            <h2 id="more-heading" className="text-3xl">
              {m.comingHeading}
            </h2>
            <ul className="mt-4 list-none space-y-2 p-0 text-lg">
              <li>
                <TwinLink to="/meteor-showers" locale={locale}>
                  {m.coming.meteors[0]}
                </TwinLink>
                {m.coming.meteors[1](name)}
              </li>
              <li>
                <TwinLink to="/eclipses" locale={locale}>
                  {m.coming.eclipses[0]}
                </TwinLink>
                {m.coming.eclipses[1](name)}
              </li>
              <li>
                <TwinLink to="/full-moons" locale={locale}>
                  {m.coming.fullMoons[0]}
                </TwinLink>
                {m.coming.fullMoons[1]}
              </li>
              <li>
                <TwinLink to="/seasons" locale={locale}>
                  {m.coming.seasons[0]}
                </TwinLink>
                {m.coming.seasons[1](name)}
              </li>
              <li>
                <TwinLink to="/planets" locale={locale}>
                  {m.coming.planets[0]}
                </TwinLink>
                {m.coming.planets[1]}
              </li>
              <li>
                <TwinLink to="/iss-tracker" locale={locale}>
                  {m.coming.iss[0]}
                </TwinLink>
                {m.coming.iss[1](name)}
              </li>
            </ul>
          </section>
        </>
      )}

      <p className="mt-12 max-w-3xl text-sm text-muted">{m.credit}</p>
      <LocaleNote />
    </div>
  );
}
