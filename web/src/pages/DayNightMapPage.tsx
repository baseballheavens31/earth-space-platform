import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { nightPath, subsolar, sunAltAt } from '../lib/batch9';
import land from '../data/land-path.json';

export default function DayNightMapPage() {
  usePageTitle('Day and night world map: where the Sun is up right now');
  const nowMs = useNow(60_000);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place } = usePlace();
  const sun = subsolar(now);
  const night = useMemo(() => nightPath(now), [now]);
  const alt = sunAltAt(place.lat, place.lon, now);
  const utc = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short' }).format(now);
  const where = (a: number) => (a > 0 ? 'in daylight' : a > -6 ? 'in civil twilight' : a > -12 ? 'in nautical twilight' : a > -18 ? 'in astronomical twilight' : 'in full darkness');

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sunrise and sunset', to: '/sunrise-sunset' }, { label: 'Day and night map' }]}
        title="Day and night world map"
        lede="Where on Earth it is day and night at this moment, and the point where the Sun is straight overhead, updated every minute."
      />

      <figure className="mt-6">
        <svg viewBox="0 0 360 180" className="w-full rounded-2xl bg-[#1d4f7a]" role="img" aria-label={`World map at ${utc}. The Sun is overhead at ${Math.abs(sun.lat).toFixed(1)}° ${sun.lat >= 0 ? 'N' : 'S'}, ${Math.abs(sun.lon).toFixed(1)}° ${sun.lon >= 0 ? 'E' : 'W'}.`}>
          <path d={(land as { d: string }).d} fill="#7fa36b" />
          {mounted && <path d={night} fill="#000814" fillOpacity="0.62" />}
          {mounted && (
            <>
              <circle cx={sun.lon + 180} cy={90 - sun.lat} r="4" fill="#ffcf4d" stroke="#fff" strokeWidth="0.8" />
              <circle cx={place.lon + 180} cy={90 - place.lat} r="2" fill="#fff" stroke="#c0271a" strokeWidth="0.8" />
            </>
          )}
        </svg>
        <figcaption className="mt-2 text-sm text-muted">Yellow dot: the Sun straight overhead. White dot: {place.name}. Shaded: night. Map is equirectangular, so the far north and south are stretched.</figcaption>
      </figure>

      {mounted && (
        <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
          <h2 id="sum-heading" className="text-2xl">
            {place.name} is {where(alt)}
          </h2>
          <p className="mt-2">
            The Sun is {Math.abs(alt).toFixed(1)}° {alt >= 0 ? 'above' : 'below'} the horizon there. Right now ({utc}) it is directly overhead at {Math.abs(sun.lat).toFixed(1)}° {sun.lat >= 0 ? 'north' : 'south'}, {Math.abs(sun.lon).toFixed(1)}° {sun.lon >= 0 ? 'east' : 'west'}.
          </p>
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading the map</h2>
        <p className="mt-3">
          The edge of the shading is the terminator, the line between day and night, which sweeps west at about 1,040 mph at the equator. Its curve changes with the
          seasons: around the June solstice the far north gets midnight sun while Antarctica is dark, and at the equinoxes the line runs straight from pole to pole.
          The Sun’s overhead point drifts between the Tropic of Cancer and the Tropic of Capricorn through the year.
        </p>
        <p className="mt-3">
          For exact times where you are see <Link to="/sunrise-sunset">sunrise and sunset</Link>, and for the year’s turning points <Link to="/seasons">the seasons</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Sun position computed in your browser with astronomy-engine. Land outlines: Natural Earth 1:110m (public domain). The line shown is where the Sun’s centre is on the horizon.</p>
      </section>
    </div>
  );
}
