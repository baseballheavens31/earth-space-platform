import { useEffect, useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { subsolar, sunAltAt } from '../lib/batch9';
import { belowPath, lightPhase, localParts, PHASE_WORDS, turningPoints, zonedToUtc } from '../lib/dayNight';
import { PLACES } from '../lib/places';
import land from '../data/land-path.json';

/** Each band darkens the one before: night, then civil, nautical and astronomical twilight ending. */
const BANDS = [0, -6, -12, -18];
const CITY_IDS = ['honolulu', 'anchorage', 'los-angeles', 'denver', 'chicago', 'new-york', 'sao-paulo', 'reykjavik', 'london', 'paris', 'cairo', 'nairobi', 'mumbai', 'singapore', 'tokyo', 'sydney', 'auckland'];
const CITIES = CITY_IDS.map((id) => PLACES.find((p) => p.id === id)!).filter(Boolean);

export default function DayNightMapPage() {
  usePageTitle('Day and night world map: where the Sun is up right now');
  const nowMs = useNow(60_000);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { place } = usePlace();
  const tz = place.tz;
  const [sp, setSp] = useSearchParams();
  const dateId = useId(), timeId = useId();
  const raw = sp.get('t') ?? '';
  const pm = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(raw);
  const picked = pm ? zonedToUtc(pm[1]!, pm[2]!, tz) : null;
  const now = useMemo(() => picked ?? new Date(nowMs), [picked?.getTime(), nowMs]); // eslint-disable-line react-hooks/exhaustive-deps
  const live = !picked;
  const local = localParts(now, tz);
  const setTime = (t: Date | null) => {
    const next = new URLSearchParams(sp);
    if (t) {
      const p = localParts(t, tz);
      next.set('t', `${p.ymd}T${p.hm}`);
    } else next.delete('t');
    setSp(next, { replace: true });
  };
  const setWall = (ymd: string, hm: string) => {
    const t = zonedToUtc(ymd, hm, tz);
    if (t) setTime(t);
  };

  const sun = subsolar(now);
  const bands = useMemo(() => BANDS.map((a) => belowPath(now, a)), [now]);
  const alt = sunAltAt(place.lat, place.lon, now);
  const fmt = (z: string | null, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: z ?? undefined, ...o }).format(now);
  const utc = fmt('UTC', { hour: 'numeric', minute: '2-digit', timeZoneName: 'short', ...(live ? {} : { month: 'short', day: 'numeric', year: 'numeric' }) });
  const where = (a: number) => (a > 0 ? 'in daylight' : a > -6 ? 'in civil twilight' : a > -12 ? 'in nautical twilight' : a > -18 ? 'in astronomical twilight' : 'in full darkness');
  const seasons = turningPoints(Number(local.ymd.slice(0, 4)));
  const cities = CITIES.map((c) => ({ c, a: sunAltAt(c.lat, c.lon, now) }));
  const lit = cities.filter((x) => x.a > 0).length;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sunrise and sunset', to: '/sunrise-sunset' }, { label: 'Day and night map' }]}
        title="Day and night world map"
        lede="Where on Earth it is day, twilight and night at this moment, and the point where the Sun is straight overhead, updated every minute. Pick any date and time to see it then."
      />

      <section aria-labelledby="when-heading" className="mt-6 rounded-md border border-border bg-surface px-4 py-4">
        <h2 id="when-heading" className="text-lg">
          {mounted ? (live ? 'Showing now' : `Showing ${fmt(tz, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })} in ${place.name}`) : 'Showing now'}
        </h2>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label htmlFor={dateId} className="text-sm">
            <span className="block text-muted">Date</span>
            <input
              id={dateId}
              type="date"
              value={mounted ? local.ymd : ''}
              onChange={(e) => e.target.value && setWall(e.target.value, local.hm)}
              className="mt-1 rounded-md border border-border bg-surface px-2 py-1.5"
            />
          </label>
          <label htmlFor={timeId} className="text-sm">
            <span className="block text-muted">Time in {place.name}</span>
            <input
              id={timeId}
              type="time"
              value={mounted ? local.hm : ''}
              onChange={(e) => e.target.value && setWall(local.ymd, e.target.value)}
              className="mt-1 rounded-md border border-border bg-surface px-2 py-1.5"
            />
          </label>
          <button type="button" onClick={() => setTime(new Date(now.getTime() - 3_600_000))} className="rounded-md border border-border px-3 py-1.5 text-sm">
            1 hour earlier
          </button>
          <button type="button" onClick={() => setTime(new Date(now.getTime() + 3_600_000))} className="rounded-md border border-border px-3 py-1.5 text-sm">
            1 hour later
          </button>
          <button type="button" onClick={() => setTime(null)} disabled={live} aria-pressed={live} className="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-60">
            Now
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">Jump to {mounted ? `${local.ymd.slice(0, 4)}’s` : 'this year’s'}</span>
          {seasons.map((s) => (
            <button key={s.label} type="button" onClick={() => setTime(s.at)} className="rounded-md border border-border px-2.5 py-1">
              {s.label}
            </button>
          ))}
        </div>
      </section>

      <figure className="mt-6">
        <svg viewBox="0 0 360 180" className="w-full rounded-2xl bg-[#1d4f7a]" role="img" aria-label={`World map at ${utc}. The Sun is overhead at ${Math.abs(sun.lat).toFixed(1)}° ${sun.lat >= 0 ? 'N' : 'S'}, ${Math.abs(sun.lon).toFixed(1)}° ${sun.lon >= 0 ? 'E' : 'W'}.`}>
          <path d={(land as { d: string }).d} fill="#7fa36b" />
          {mounted && bands.map((d, i) => <path key={BANDS[i]} d={d} fill="#000814" fillOpacity="0.21" />)}
          {mounted && (
            <>
              <circle cx={sun.lon + 180} cy={90 - sun.lat} r="4" fill="#ffcf4d" stroke="#fff" strokeWidth="0.8" />
              <circle cx={place.lon + 180} cy={90 - place.lat} r="2" fill="#fff" stroke="#c0271a" strokeWidth="0.8" />
            </>
          )}
        </svg>
        <figcaption className="mt-2 text-sm text-muted">
          Yellow dot: the Sun straight overhead. White dot: {place.name}. Four shades of darkness: the lightest is civil twilight (Sun up to 6° below the horizon), then
          nautical (to 12°), astronomical (to 18°), and the darkest is full night. Map is equirectangular, so the far north and south are stretched.
        </figcaption>
      </figure>

      {mounted && (
        <section aria-labelledby="sum-heading" aria-live="polite" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
          <h2 id="sum-heading" className="text-2xl">
            {place.name} {live ? 'is' : now.getTime() < nowMs ? 'was' : 'will be'} {where(alt)}
          </h2>
          <p className="mt-2">
            The Sun {live ? 'is' : 'is then'} {Math.abs(alt).toFixed(1)}° {alt >= 0 ? 'above' : 'below'} the horizon there. {live ? 'Right now' : 'At that moment'} ({utc}) it is directly overhead at{' '}
            {Math.abs(sun.lat).toFixed(1)}° {sun.lat >= 0 ? 'north' : 'south'}, {Math.abs(sun.lon).toFixed(1)}° {sun.lon >= 0 ? 'east' : 'west'}.
          </p>
        </section>
      )}

      {mounted && (
        <section aria-labelledby="cities-heading" className="mt-10">
          <h2 id="cities-heading" className="text-2xl">Day or night around the world</h2>
          <p className="mt-2 text-muted">
            {lit} of {cities.length} cities below have the Sun up {live ? 'now' : 'at that moment'}.
          </p>
          <div className="mt-3 overflow-x-auto" role="region" aria-label="Cities table, scrolls sideways on small screens" tabIndex={0}>
            <table className="w-full min-w-[28rem] max-w-3xl text-left">
              <caption className="sr-only">Local time, light and Sun height in world cities, west to east</caption>
              <thead className="text-sm text-muted">
                <tr>
                  {['City', 'Local time', 'Light', 'Sun height'].map((h) => (
                    <th key={h} scope="col" className="py-2 pr-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cities.map(({ c, a }) => (
                  <tr key={c.id} className="border-t border-border tabular-nums">
                    <th scope="row" className="py-2 pr-3 font-normal">
                      <Link to={`/sunrise-sunset?place=${c.id}`}>{c.name}</Link>
                    </th>
                    <td className="py-2 pr-3">{fmt(c.tz, { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</td>
                    <td className="py-2 pr-3">{PHASE_WORDS[lightPhase(a)]}</td>
                    <td className="py-2">{a >= 0 ? '' : '−'}{Math.abs(a).toFixed(0)}°</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-sm text-muted">Sun height is above (or, with a minus sign, below) the horizon, with the usual allowance for the air bending light near the horizon.</p>
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading the map</h2>
        <p className="mt-3">
          The edge of the shading is the terminator, the line between day and night, which sweeps west at about 1,040 mph at the equator. Its curve changes with the
          seasons: around the June solstice the far north gets midnight sun while Antarctica is dark, and at the equinoxes the line runs straight from pole to pole.
          The Sun’s overhead point drifts between the Tropic of Cancer and the Tropic of Capricorn through the year; use the solstice and equinox buttons to see it.
        </p>
        <p className="mt-3">
          Twilight is the band beside the terminator. It is narrow near the equator, where the Sun drops steeply, and wide near the poles, where it slides along the
          horizon; around midsummer in places like London, the Sun never gets 18° down, so astronomical twilight lasts all night.
        </p>
        <p className="mt-3">
          For exact times where you are see <Link to="/sunrise-sunset">sunrise and sunset</Link>, and for the year’s turning points <Link to="/seasons">the seasons</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Sun position computed in your browser with astronomy-engine. Land outlines: Natural Earth 1:110m (public domain). The lines shown are where the Sun’s centre is on the horizon, and 6°, 12° and 18° below it.</p>
      </section>
    </div>
  );
}
