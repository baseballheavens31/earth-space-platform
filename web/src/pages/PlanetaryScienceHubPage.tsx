import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { planetPositions } from '../lib/planetPositions';
import { findParades } from '../lib/planetParade';

/** NASA Planetary Fact Sheet values (rounded). Rotation is the sidereal day; negative means it spins backwards. */
const FACTS = [
  { name: 'Mercury', km: 4879, sunMkm: 57.9, day: '58.6 days', year: '88 days', g: 0.38, temp: 167 },
  { name: 'Venus', km: 12104, sunMkm: 108.2, day: '243 days, backwards', year: '225 days', g: 0.91, temp: 464 },
  { name: 'Earth', km: 12756, sunMkm: 149.6, day: '23.9 hours', year: '365.2 days', g: 1, temp: 15 },
  { name: 'Mars', km: 6792, sunMkm: 228.0, day: '24.6 hours', year: '687 days', g: 0.38, temp: -65 },
  { name: 'Jupiter', km: 142984, sunMkm: 778.5, day: '9.9 hours', year: '11.9 years', g: 2.36, temp: -110 },
  { name: 'Saturn', km: 120536, sunMkm: 1432.0, day: '10.7 hours', year: '29.4 years', g: 0.92, temp: -140 },
  { name: 'Uranus', km: 51118, sunMkm: 2867.0, day: '17.2 hours, backwards', year: '84 years', g: 0.89, temp: -195 },
  { name: 'Neptune', km: 49528, sunMkm: 4515.0, day: '16.1 hours', year: '165 years', g: 1.12, temp: -200 },
];

const GROUPS: { title: string; links: { to: string; text: string; why: string }[] }[] = [
  {
    title: 'The planets tonight',
    links: [
      {
        to: '/planets',
        text: 'The planets: distances now and best viewing dates',
        why: 'Every planet’s distance today and when it is next best placed.',
      },
      {
        to: '/planetary-positions',
        text: 'Planetary positions today',
        why: 'Where each planet is in the sky, with rise and set times for your place.',
      },
      {
        to: '/planetary-alignment',
        text: 'Planetary alignment and planet parade dates',
        why: 'Every evening and morning with four or more planets up, for three years.',
      },
      { to: '/planet-conjunctions', text: 'Planet conjunctions', why: 'When two bright planets pass close together.' },
      { to: '/retrograde', text: 'Retrograde dates for every planet', why: 'When a planet seems to move backwards, and why.' },
    ],
  },
  {
    title: 'The Sun and space weather',
    links: [
      { to: '/sun-today', text: 'The Sun today', why: 'Live pictures of the Sun and the sunspots facing Earth.' },
      {
        to: '/aurora-forecast',
        text: 'Space weather and the aurora forecast',
        why: 'Geomagnetic storms, solar wind and where the aurora may be seen.',
      },
      {
        to: '/planetary-k-index',
        text: 'The planetary K-index now',
        why: 'The Kp number behind aurora forecasts, and the Kp you need where you live.',
      },
      { to: '/solar-cycle', text: 'Where we are in the solar cycle', why: 'Sunspot numbers against past cycles.' },
    ],
  },
  {
    title: 'Small worlds',
    links: [
      { to: '/asteroids', text: 'Asteroids passing Earth', why: 'Close approaches in the next 60 days, with sizes and distances.' },
      { to: '/comets', text: 'Comets you can see', why: 'Comets bright enough for binoculars or a telescope now.' },
      { to: '/meteor-showers', text: 'Meteor showers this year', why: 'Peak dates and how many meteors to expect.' },
      { to: '/fireballs', text: 'Recent fireballs', why: 'Bright meteors recorded by US government sensors.' },
      { to: '/asteroid-impact-calculator', text: 'Asteroid impact calculator', why: 'Energy and crater size for any asteroid.' },
    ],
  },
  {
    title: 'Beyond the planets',
    links: [
      {
        to: '/exoplanets',
        text: 'Exoplanets: planets around other stars',
        why: 'The newest discoveries and the closest planetary systems.',
      },
      { to: '/planetary-nebula', text: 'Planetary nebulae', why: 'What a dying Sun-like star leaves behind, and which to see.' },
      { to: '/nearest-stars', text: 'The nearest stars', why: 'Every star system within 13 light years.' },
      { to: '/webb-images', text: 'Webb telescope images', why: 'The newest pictures from the James Webb Space Telescope.' },
    ],
  },
  {
    title: 'Try it yourself',
    links: [
      { to: '/planet-weight-age', text: 'Your weight and age on other planets', why: 'Gravity and year length, worked out for you.' },
      { to: '/sunrise-on-other-planets', text: 'Sunrise on other planets', why: 'How big the Sun looks and what colour the sky is.' },
      {
        to: '/light-travel-time',
        text: 'Light travel time across the solar system',
        why: 'How long light and radio take to reach each world.',
      },
      { to: '/planetary-mnemonic', text: 'A planetary mnemonic to remember the order', why: 'Classic sentences, a maker and a quiz.' },
      { to: '/how-long-to-get-to-mars', text: 'How long it takes to get to Mars', why: 'The next launch windows and every mission’s flight time.' },
      { to: '/escape-velocity-calculator', text: 'Escape velocity calculator', why: 'The speed needed to leave any planet, moon or mass.' },
    ],
  },
];

export default function PlanetaryScienceHubPage() {
  usePageTitle('Planetary science: the planets, the Sun and small worlds, live');
  const nowMs = useNow(30 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const lat = mounted ? place.lat : 40;
  const lon = mounted ? place.lon : 0;
  const day = now.toISOString().slice(0, 10);
  const pos = useMemo(() => planetPositions(new Date(`${day}T12:00:00Z`), lat, lon, new Date(`${day}T00:00:00Z`)), [day, lat, lon]);
  const parade = useMemo(() => findParades(lat, lon, new Date(`${day}T12:00:00Z`), 400)[0] ?? null, [day, lat, lon]);
  const visible = (side: 'evening' | 'morning') =>
    pos.filter((p) => p.side === side && p.elongationDeg >= 15 && p.magnitude <= 3).map((p) => p.name);
  const evening = visible('evening');
  const morning = visible('morning');
  const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  const short = (d: Date) =>
    new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: mounted ? (place.tz ?? undefined) : 'UTC',
    }).format(d);
  const where = mounted ? place.name : 'mid-northern latitudes';

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Planetary science' }]}
        title="Planetary science"
        lede="The study of planets, moons, asteroids, comets and the Sun that shapes them. Start with what is in the sky tonight, compare the planets side by side, then explore every planetary page on the site."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="tonight-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="tonight-heading" className="text-sm font-medium text-muted">
          The solar system tonight from {where}
        </h2>
        <p className="mt-1 font-display text-2xl" id="hub-tonight">
          {evening.length ? `Evening sky: ${list(evening)}.` : 'No bright planet in the evening sky.'}{' '}
          {morning.length ? `Before dawn: ${list(morning)}.` : 'None before dawn.'}
        </p>
        {parade && (
          <p className="mt-2">
            Next planet parade: {parade.most} planets in the {parade.session} sky from {short(parade.from)}.{' '}
            <Link to="/planetary-alignment">See every parade date</Link>.
          </p>
        )}
      </section>

      <section aria-labelledby="compare-heading" className="mt-12">
        <h2 id="compare-heading" className="text-3xl">
          The planets compared
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          Gravity is compared with Earth’s. Temperature is the average at the surface, or at the cloud tops for the giant planets.
        </p>
        <div className="mt-4 overflow-x-auto" role="region" aria-label="Planets compared, scrollable" tabIndex={0}>
          <table className="w-full min-w-[720px] border-collapse text-left text-sm tabular-nums" id="hub-compare">
            <caption className="sr-only">Size, distance from the Sun, day, year, gravity and temperature of the eight planets</caption>
            <thead>
              <tr className="border-b border-border text-muted">
                <th scope="col" className="py-2 pr-3 font-normal">
                  Planet
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Diameter
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  From the Sun
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Day (one spin)
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Year
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Gravity
                </th>
                <th scope="col" className="py-2 font-normal">
                  Temperature
                </th>
              </tr>
            </thead>
            <tbody>
              {FACTS.map((f) => (
                <tr key={f.name} className="border-b border-border/60">
                  <th scope="row" className="py-2 pr-3 text-left font-medium">
                    {f.name}
                  </th>
                  <td className="py-2 pr-3">
                    {f.km.toLocaleString('en-US')} km
                    <span className="block text-xs text-muted">{(f.km / 12756).toFixed(f.km < 12756 ? 2 : 1)} × Earth</span>
                  </td>
                  <td className="py-2 pr-3">
                    {f.sunMkm.toLocaleString('en-US')} million km
                    <span className="block text-xs text-muted">{(f.sunMkm / 149.6).toFixed(2)} AU</span>
                  </td>
                  <td className="py-2 pr-3">{f.day}</td>
                  <td className="py-2 pr-3">{f.year}</td>
                  <td className="py-2 pr-3">{f.g.toFixed(2)} g</td>
                  <td className="py-2">
                    {f.temp} °C <span className="text-muted">({Math.round(f.temp * 1.8 + 32)} °F)</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">Source: NASA Planetary Fact Sheet, rounded.</p>
      </section>

      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        {GROUPS.map((g) => (
          <section key={g.title} aria-label={g.title}>
            <h2 className="text-2xl">{g.title}</h2>
            <ul className="mt-3 list-none space-y-3 p-0">
              {g.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="font-medium">
                    {l.text}
                  </Link>
                  <span className="block text-sm text-muted">{l.why}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section aria-labelledby="what-heading" className="mt-14 max-w-prose">
        <h2 id="what-heading" className="text-3xl">
          What planetary science covers
        </h2>
        <p className="mt-3">
          Planetary science brings astronomy, geology, chemistry and atmospheric science together to explain how worlds form and change: why
          Venus is hotter than Mercury, how Jupiter’s storms last for centuries, where Earth’s water came from, and whether life could exist
          elsewhere. Earth is part of the subject too, which is why this site puts earthquakes, volcanoes and the weather next to the
          planets.
        </p>
        <p className="mt-3">
          Most of what we know comes from spacecraft and telescopes, but much of it can be seen from a backyard: the phases of Venus,
          Jupiter’s moons, Saturn’s rings and the slow movement of the planets against the stars.
        </p>
      </section>
    </div>
  );
}
