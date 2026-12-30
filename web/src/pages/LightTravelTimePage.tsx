import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { distanceFromEarthKm, formatLightTime, lightSeconds, WORLDS } from '../lib/batch4';

const LY_KM = 9.4607e12;

// Distances to stars and galaxies in light years, from NASA and ESA Gaia-era measurements (rounded).
const FAR: { name: string; ly: number; note: string }[] = [
  { name: 'Proxima Centauri', ly: 4.24, note: 'the nearest star to the Sun' },
  { name: 'Sirius', ly: 8.6, note: 'the brightest star in the night sky' },
  { name: 'Vega', ly: 25, note: 'bright summer star overhead in the evening' },
  { name: 'Betelgeuse', ly: 550, note: 'the red shoulder of Orion (estimates range from about 500 to 650)' },
  { name: 'The Orion Nebula', ly: 1_340, note: 'the nearest big star nursery' },
  { name: 'The centre of the Milky Way', ly: 26_000, note: 'home of the black hole Sagittarius A*' },
  { name: 'The Andromeda Galaxy', ly: 2_500_000, note: 'the farthest thing most people can see without a telescope' },
];

export default function LightTravelTimePage() {
  usePageTitle('How long does light take from the Sun, Moon and planets?');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const near = useMemo(() => {
    const list = [
      { id: 'moon', name: 'The Moon' },
      { id: 'sun', name: 'The Sun' },
      ...WORLDS.filter((w) => !['earth', 'moon'].includes(w.id)).map((w) => ({ id: w.id, name: w.name })),
    ];
    return list.map((b) => ({ ...b, km: distanceFromEarthKm(b.id, now)! })).sort((a, b) => a.km - b.km);
  }, [now]);
  const sun = near.find((b) => b.id === 'sun')!;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'The planets', to: '/planets' }, { label: 'Light travel time' }]}
        title="How long does light take to reach us?"
        lede="Light is the fastest thing there is, yet sunlight is already minutes old when it reaches you. Here is how far back in time you are looking at the Moon, the Sun and every planet right now, and at stars and galaxies beyond."
      />

      <section aria-labelledby="sun-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="sun-heading" className="text-2xl">
          The sunlight on you left the Sun {formatLightTime(lightSeconds(sun.km))} ago
        </h2>
        <p className="mt-2">
          The Sun is {Math.round(sun.km / 1.609344).toLocaleString('en-US')} miles away right now. Light covers 186,282 miles every second, so if the Sun vanished
          you would not know for over eight minutes.
        </p>
      </section>

      <section aria-labelledby="near-heading" className="mt-10">
        <h2 id="near-heading" className="text-2xl">
          The solar system right now
        </h2>
        <table className="mt-3 w-full max-w-2xl text-left">
          <caption className="sr-only">Distance and light travel time from each body to Earth now</caption>
          <thead className="text-sm text-muted">
            <tr>
              <th scope="col" className="py-2 font-medium">Looking at</th>
              <th scope="col" className="py-2 font-medium">Distance</th>
              <th scope="col" className="py-2 font-medium">Light left it</th>
            </tr>
          </thead>
          <tbody>
            {near.map((b) => (
              <tr key={b.id} className="border-t border-border">
                <th scope="row" className="py-2 pr-3 font-normal">{b.name}</th>
                <td className="py-2 pr-3 tabular-nums">{b.km < 1e7 ? `${Math.round(b.km / 1.609344).toLocaleString('en-US')} mi` : `${(b.km / 1.609344 / 1e6).toLocaleString('en-US', { maximumFractionDigits: 0 })} million mi`}</td>
                <td className="py-2 tabular-nums">{formatLightTime(lightSeconds(b.km))} ago</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-sm text-muted">Planets’ times change by many minutes over the year as Earth and each planet move round their orbits. Updated every minute.</p>
      </section>

      <section aria-labelledby="far-heading" className="mt-10">
        <h2 id="far-heading" className="text-2xl">
          Beyond the solar system
        </h2>
        <ul className="mt-3 max-w-2xl list-none p-0">
          {FAR.map((f) => (
            <li key={f.name} className="border-t border-border py-3">
              <span className="font-medium">{f.name}</span>: the light you see left it about <strong>{formatLightTime(f.ly * 365.25 * 86_400)}</strong> ago
              <span className="block text-sm text-muted">{f.note}; {(f.ly * LY_KM / 1.609344).toExponential(1).replace('e+', ' × 10^')} miles</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why it matters</h2>
        <p className="mt-3">
          Every look into space is a look into the past. Radio messages to Mars rovers take several minutes each way, so they are driven with commands sent ahead,
          not with a joystick. When we see Andromeda, we see light that left it before modern humans existed.
        </p>
        <p className="mt-3">
          See where the planets are on the <Link to="/planetary-positions">solar system map</Link>, or how far the universe goes back on the{' '}
          <Link to="/cosmic-timeline">cosmic timeline</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Solar system distances computed in your browser with astronomy-engine; light speed 299,792.458 km/s. Star and galaxy distances rounded from published measurements.</p>
      </section>
    </div>
  );
}
