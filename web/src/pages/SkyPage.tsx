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

const QUARTER_LABEL = {
  new: 'New Moon',
  first: 'First quarter',
  full: 'Full Moon',
  last: 'Last quarter',
} as const;
function hm(min: number | null) {
  if (min === null) return 'none';
  return `${Math.floor(min / 60)} h ${Math.round(min % 60)} min`;
}

const CON_BY_ABBR = new Map(constellations().map((c) => [c.abbr, c]));

export default function SkyPage() {
  usePageTitle('Sun, Moon and planets');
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

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sun, Moon and planets' }]}
        title="Sun, Moon and planets"
        lede="Today's Moon phase, sunrise, sunset and twilight, and which planets you can see tonight. Calculated from the positions of the Sun, Moon and planets, not fetched from a service."
      />
      <nav aria-label="More sky guides" className="-mt-2 mb-6 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <Link to="/night-sky" className="underline underline-offset-4">
          Night sky this month
        </Link>
        <Link to="/moon-calendar" className="underline underline-offset-4">
          Moon calendar
        </Link>
        <Link to="/sunrise-sunset" className="underline underline-offset-4">
          Sunrise and sunset table
        </Link>
        <Link to="/sky-chart" className="underline underline-offset-4">
          Star chart
        </Link>
      </nav>

      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!mounted ? (
        <p className="mt-10 text-muted">Calculating for {place.name}…</p>
      ) : (
        <>
          <section aria-labelledby="moon-heading" className="mt-14 grid items-center gap-8 md:grid-cols-[auto_minmax(0,1fr)]">
            <MoonDisc fraction={moon.illuminatedFraction} waxing={moon.waxing} southern={place.lat < 0} size={180} />
            <div>
              <h2 id="moon-heading" className="text-3xl sm:text-4xl">
                {moon.phaseName}, {Math.round(moon.illuminatedFraction * 100)}% lit
              </h2>
              <p className="mt-2 text-lg text-muted">
                The Moon is {moon.ageDays.toFixed(1)} days past new and {moon.waxing ? 'growing' : 'shrinking'}.{' '}
                {mrs.moonrise || mrs.moonset ? (
                  <>
                    Today it rises at {formatClock(mrs.moonrise, tz)} and sets at {formatClock(mrs.moonset, tz)}.
                  </>
                ) : (
                  <>It does not rise or set here today.</>
                )}
              </p>
              <ol className="mt-5 grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
                {quarters.map((q) => (
                  <li key={q.time.toISOString()}>
                    <span className="block font-display text-lg">{QUARTER_LABEL[q.quarter]}</span>
                    <span className="text-sm text-muted">{formatDayTime(q.time, tz)}</span>
                  </li>
                ))}
              </ol>
              {place.lat < 0 && (
                <p className="mt-3 text-sm text-muted">Drawn as it looks from the Southern Hemisphere, where the lit side is reversed.</p>
              )}
            </div>
          </section>

          <section aria-labelledby="sun-heading" className="mt-16">
            <h2 id="sun-heading" className="text-3xl">
              The Sun today
            </h2>
            {sun.regime === 'normal' ? (
              <dl className="mt-4 grid grid-cols-2 border-y border-border sm:grid-cols-4">
                {[
                  ['Sunrise', formatClock(sun.sunrise, tz)],
                  ['Sunset', formatClock(sun.sunset, tz)],
                  ['Daylight', hm(sun.dayLengthMin)],
                  ['Highest at', formatClock(sun.solarNoon, tz)],
                ].map(([k, v]) => (
                  <div key={k} className="px-1 py-4 sm:border-l sm:border-border sm:px-5 sm:first:border-l-0 sm:first:pl-0">
                    <dt className="text-sm text-muted">{k}</dt>
                    <dd className="mt-1 font-display text-2xl">{v}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-3 text-lg">
                {sun.regime === 'polar-night'
                  ? 'Polar night: the Sun stays below the horizon all day here.'
                  : 'Midnight sun: the Sun stays above the horizon all day here.'}
              </p>
            )}
            <p className="mt-4 max-w-3xl text-muted">
              Twilight: civil {formatClock(sun.civilDawn, tz)} to {formatClock(sun.civilDusk, tz)}, nautical{' '}
              {formatClock(sun.nauticalDawn, tz)} to {formatClock(sun.nauticalDusk, tz)}, astronomical{' '}
              {formatClock(sun.astronomicalDawn, tz)} to {formatClock(sun.astronomicalDusk, tz)}. The sky is fully dark between the end of
              astronomical twilight and the start of the next one.
            </p>
            <div className="mt-6">
              <AltitudeChart sun={tracks.sun} moon={tracks.moon} tz={tz} nowMs={nowMs} />
            </div>
          </section>

          <section aria-labelledby="tonight-heading" className="mt-16">
            <h2 id="tonight-heading" className="text-3xl">
              Planets tonight
            </h2>
            {!night.dark ? (
              <p className="mt-3 max-w-3xl">
                The sky in {place.name} does not get dark enough tonight to see the planets well (the Sun stays less than 6° below the
                horizon).
              </p>
            ) : (
              <>
                <p className="mt-2 max-w-3xl text-muted">
                  When each planet is at least 5° up between dusk ({formatClock(night.dark.dusk, tz)}) and dawn (
                  {formatClock(night.dark.dawn, tz)}) in {place.name}.
                </p>
                <div className="mt-4 overflow-x-auto" tabIndex={0}>
                  <table className="min-w-[36rem] text-left" id="planets-tonight">
                    <thead>
                      <tr className="text-sm text-muted">
                        <th scope="col" className="py-2 pr-4 font-normal">
                          Planet
                        </th>
                        <th scope="col" className="py-2 pr-4 font-normal">
                          Visible
                        </th>
                        <th scope="col" className="py-2 pr-4 font-normal">
                          Best
                        </th>
                        <th scope="col" className="py-2 pr-4 font-normal">
                          Brightness
                        </th>
                        <th scope="col" className="py-2 font-normal">
                          In
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {night.planets.map((p) => {
                        const con = CON_BY_ABBR.get(p.constellation);
                        return (
                          <tr key={p.name} className={`border-t border-border ${p.from ? '' : 'text-muted'}`}>
                            <th scope="row" className="py-2 pr-4 text-left font-display text-lg font-normal">
                              {p.name}
                            </th>
                            <td className="py-2 pr-4">
                              {p.from && p.until ? `${formatClock(p.from, tz)} to ${formatClock(p.until, tz)}` : 'Not tonight'}
                            </td>
                            <td className="py-2 pr-4">
                              {p.best
                                ? `${formatClock(p.best.time, tz)}, ${Math.round(p.best.altitudeDeg)}° up in the ${compassPoint(p.best.azimuthDeg)}`
                                : '—'}
                            </td>
                            <td className="py-2 pr-4 tabular-nums">{p.magnitude.toFixed(1)}</td>
                            <td className="py-2">{con ? <Link to={`/constellations/${con.slug}`}>{con.latin}</Link> : p.constellation}</td>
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
              Planets at {formatClock(at, tz)}
            </h2>
            {night.dark && span > 0 && (
              <label className="mt-3 block max-w-xl text-sm">
                <span className="text-muted">Move through the night, from dusk to dawn</span>
                <input
                  type="range"
                  min={0}
                  max={span}
                  step={15}
                  value={offset ?? Math.max(0, Math.min(span, Math.round((tonight.getTime() - night.dark.dusk.getTime()) / 60_000)))}
                  onChange={(e) => setOffset(Number(e.target.value))}
                  className="mt-1 block w-full"
                  aria-valuetext={formatClock(at, tz)}
                  id="planet-time"
                />
              </label>
            )}
            <p className="mt-2 max-w-3xl text-muted">
              Brightness is a magnitude: lower numbers are brighter, and anything below about 1 stands out even in a city. A planet close to
              the Sun in the sky is lost in its glare.
            </p>
            <ul className="mt-5">
              {planets.map((p) => (
                <li key={p.name} className="grid gap-1 border-t border-border py-4 sm:grid-cols-[12rem_minmax(0,1fr)]">
                  <span className="font-display text-2xl">{p.name}</span>
                  <span className={p.visible ? '' : 'text-muted'}>
                    {p.visible ? (
                      <>
                        <strong className="font-semibold">Visible</strong>, {Math.round(p.altitudeDeg)}° above the{' '}
                        {compassPoint(p.azimuthDeg)} horizon, brightness {p.magnitude.toFixed(1)}.
                      </>
                    ) : p.altitudeDeg < 0 ? (
                      <>Below the horizon at this time. Rises {p.rise ? formatDayTime(p.rise, tz) : 'not in the next day'}.</>
                    ) : (
                      <>
                        Too low or the sky is too bright ({Math.round(p.altitudeDeg)}° up, in the {compassPoint(p.azimuthDeg)}).
                      </>
                    )}{' '}
                    {p.elongationDeg < 15 && <>It is only {Math.round(p.elongationDeg)}° from the Sun, so it is hard to see this week.</>}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="more-heading" className="mt-16">
            <h2 id="more-heading" className="text-3xl">
              Coming up in the sky
            </h2>
            <ul className="mt-4 list-none space-y-2 p-0 text-lg">
              <li>
                <Link to="/meteor-showers">Meteor showers</Link>: the next peaks, moonlight, and the best time to look from {place.name}.
              </li>
              <li>
                <Link to="/eclipses">Eclipses</Link>: every solar and lunar eclipse in the next five years, and what each looks like from{' '}
                {place.name}.
              </li>
              <li>
                <Link to="/full-moons">Full moons</Link>: every full moon of the next year, with names and supermoons.
              </li>
              <li>
                <Link to="/seasons">Solstices and equinoxes</Link>: when the seasons turn, and how long the day is in {place.name}.
              </li>
              <li>
                <Link to="/planets">The planets</Link>: distances now and each planet's next best viewing date.
              </li>
              <li>
                <Link to="/iss-tracker">Space station passes</Link> over {place.name}.
              </li>
            </ul>
          </section>
        </>
      )}

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Calculated with the open-source Astronomy Engine library (VSOP87 planetary theory and NOVAS-derived methods). Checked against U.S.
        Naval Observatory Moon phase times and published sunrise tables: phases agree within a minute, sunrise and sunset within about two
        minutes. Hills, buildings and weather are not taken into account.
      </p>
    </div>
  );
}
