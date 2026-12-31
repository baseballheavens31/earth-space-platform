import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { magneticField, WMM_VALID_TO } from '@esi/core/geomag';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { PLACES } from '../lib/places';

const dir = (d: number) => `${Math.abs(d).toFixed(1)}° ${d >= 0 ? 'east' : 'west'}`;

function Compass({ declination }: { declination: number }) {
  // True north straight up; magnetic north rotated by the declination.
  const a = (declination * Math.PI) / 180;
  const tip = (len: number) => [100 + len * Math.sin(a), 100 - len * Math.cos(a)];
  const [mx, my] = tip(78);
  return (
    <svg
      viewBox="0 0 200 200"
      className="h-48 w-48 shrink-0"
      role="img"
      aria-label={`Compass diagram: magnetic north is ${dir(declination)} of true north.`}
    >
      <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
      {[0, 90, 180, 270].map((d) => (
        <text
          key={d}
          x={100 + 80 * Math.sin((d * Math.PI) / 180)}
          y={104 - 80 * Math.cos((d * Math.PI) / 180)}
          textAnchor="middle"
          fontSize="12"
          fill="currentColor"
          opacity="0.6"
        >
          {['N', 'E', 'S', 'W'][d / 90]}
        </text>
      ))}
      <line x1="100" y1="100" x2="100" y2="30" stroke="currentColor" strokeWidth="2" strokeDasharray="5 4" />
      <line x1="100" y1="100" x2={mx} y2={my} stroke="var(--color-trace)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="100" cy="100" r="5" fill="currentColor" />
    </svg>
  );
}

export default function MagneticFieldPage() {
  usePageTitle('Magnetic declination near me: compass vs true north');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const field = useMemo(() => magneticField(place.lat, place.lon, 0, now), [place.lat, place.lon, now]);
  // Declination changes by fractions of a degree a year, so this table is safe in the prerendered page.
  const table = useMemo(() => PLACES.map((p) => ({ p, f: magneticField(p.lat, p.lon, 0, now) })), [now]);
  const outOfModel = now > WMM_VALID_TO;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Magnetic declination' }]}
        title="Magnetic declination near me"
        lede="A compass points to magnetic north, not true north. The difference, called declination, depends on where you are and slowly changes. Here it is for your place, from the World Magnetic Model."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="here-heading" className="mt-12 grid items-center gap-8 md:grid-cols-[auto_minmax(0,1fr)]">
        <Compass declination={field.declination} />
        <div>
          <h2 id="here-heading" className="text-3xl sm:text-4xl">
            In {place.name}, a compass points {dir(field.declination)} of true north
          </h2>
          <p className="mt-3 max-w-3xl text-lg text-muted">
            It is moving about {Math.abs(field.declinationPerYear).toFixed(2)}° {field.declinationPerYear >= 0 ? 'east' : 'west'} each year.
            The field here dips {Math.abs(field.inclination).toFixed(0)}° {field.inclination >= 0 ? 'down into' : 'up out of'} the ground
            and has a strength of about {(Math.round(field.f / 100) * 100).toLocaleString('en-US')} nanotesla, roughly a hundredth as strong
            as a fridge magnet.
          </p>
          <p className="mt-3 max-w-3xl text-sm text-muted">
            To turn a compass bearing into a true bearing here, {field.declination >= 0 ? 'add' : 'subtract'}{' '}
            {Math.abs(field.declination).toFixed(1)}°. Local rocks, buildings and cars can deflect a compass by more than this.
          </p>
          {outOfModel && (
            <p className="mt-3 text-sm font-medium">This model expires in November 2029; values after that are extrapolated.</p>
          )}
        </div>
      </section>

      <section aria-labelledby="use-heading" className="mt-14 max-w-prose" id="correct-bearing">
        <h2 id="use-heading" className="text-3xl">
          Correcting a bearing in {place.name}
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-5">
          <li>
            Map to compass: {field.declination < 0 ? 'add' : 'subtract'} {Math.abs(field.declination).toFixed(1)}°. A true bearing of 90° (due east) reads{' '}
            {Math.round((((90 - field.declination) % 360) + 360) % 360)}° on your compass.
          </li>
          <li>
            Compass to map: {field.declination < 0 ? 'subtract' : 'add'} {Math.abs(field.declination).toFixed(1)}°.
          </li>
          <li>
            Over one mile, ignoring a {Math.abs(field.declination).toFixed(1)}° difference puts you about{' '}
            {Math.round(Math.tan((Math.abs(field.declination) * Math.PI) / 180) * 5280).toLocaleString('en-US')} feet (
            {Math.round(Math.tan((Math.abs(field.declination) * Math.PI) / 180) * 1609)} m) off course.
          </li>
          <li>
            In ten years the declination here will be about {dir(field.declination + field.declinationPerYear * 10)}, so a map printed long ago
            needs its printed value updated.
          </li>
        </ul>
      </section>

      <section aria-labelledby="world-heading" className="mt-16">
        <h2 id="world-heading" className="text-3xl">
          Declination around the world
        </h2>
        <div className="mt-6 overflow-x-auto" role="region" aria-label="Declination table, scrolls sideways on small screens" tabIndex={0}>
          <table className="w-full min-w-[32rem] text-left">
            <caption className="sr-only">Magnetic declination, dip and field strength for cities around the world</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Place
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Compass points
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Dip
                </th>
                <th scope="col" className="py-2 font-medium">
                  Strength (nT)
                </th>
              </tr>
            </thead>
            <tbody>
              {table.map(({ p, f }) => (
                <tr key={p.id} className="border-t border-border">
                  <th scope="row" className="py-2 pr-4 font-medium">
                    {p.name}
                  </th>
                  <td className="py-2 pr-4 tabular-nums">{dir(f.declination)}</td>
                  <td className="py-2 pr-4 tabular-nums">{f.inclination.toFixed(0)}°</td>
                  <td className="py-2 tabular-nums">{(Math.round(f.f / 100) * 100).toLocaleString('en-US')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="why-heading" className="mt-16">
        <h2 id="why-heading" className="text-3xl">
          Where the field comes from
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">A dynamo in the core</dt>
            <dd className="mt-1 text-muted">
              About 2,900 km down, Earth's outer core is liquid iron and nickel. As it churns, it acts as a self-sustaining dynamo that
              generates the field. The solid inner core, about two-thirds the size of the Moon, sits at the centre.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Why it moves</dt>
            <dd className="mt-1 text-muted">
              The flow in the core keeps changing, so the field drifts. The north magnetic pole has moved from Arctic Canada towards Siberia
              over the past century, which is why the model is updated every five years.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">How we know what is inside</dt>
            <dd className="mt-1 text-muted">
              Nobody has drilled deeper than about 12 km. The layers are mapped from how earthquake waves bend, speed up and vanish on their
              way through the planet: some waves cannot cross the liquid outer core. See <Link to="/earthquakes">earthquakes</Link>.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">The shield overhead</dt>
            <dd className="mt-1 text-muted">
              The field deflects most of the solar wind. When the Sun disturbs it, we get geomagnetic storms and aurora: see{' '}
              <Link to="/aurora-forecast">space weather</Link>.
            </dd>
          </div>
        </dl>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Calculated in your browser from the{' '}
        <a href="https://www.ncei.noaa.gov/products/world-magnetic-model" target="_blank" rel="noreferrer">
          World Magnetic Model 2025
        </a>{' '}
        (NOAA National Centers for Environmental Information and the British Geological Survey), valid to November 2029, and checked against
        its official test values. It describes the main field from the core; local rocks and magnetic storms add smaller variations.
      </p>
    </div>
  );
}
