import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { declText, magneticAt } from '../lib/batch5';

function Dial({ decl }: { decl: number }) {
  const a = (decl * Math.PI) / 180;
  const x = 100 + 80 * Math.sin(a), y = 100 - 80 * Math.cos(a);
  return (
    <svg viewBox="0 0 200 200" className="h-48 w-48" role="img" aria-label={`Magnetic north points ${declText(decl)} of true north.`}>
      <circle cx="100" cy="100" r="92" fill="none" className="stroke-border" strokeWidth="2" />
      <line x1="100" y1="100" x2="100" y2="14" stroke="currentColor" strokeWidth="3" />
      <text x="100" y="10" textAnchor="middle" className="fill-current text-[12px]">True N</text>
      <line x1="100" y1="100" x2={x} y2={y} stroke="#c0271a" strokeWidth="3" />
      <text x={decl < 0 ? x - 6 : x + 6} y={y + 22} textAnchor={decl < 0 ? 'end' : 'start'} fill="#c0271a" className="text-[12px]">Magnetic N</text>
      <circle cx="100" cy="100" r="4" fill="currentColor" />
    </svg>
  );
}

export default function MagneticDeclinationPage() {
  usePageTitle('Magnetic declination near me: compass vs true north');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const m = useMemo(() => magneticAt(place.lat, place.lon, now), [place.lat, place.lon, now]);
  const tenYears = m.declination + m.yearlyChange * 10;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Magnetic field', to: '/magnetic-field' }, { label: 'Magnetic declination' }]}
        title="Magnetic declination near me"
        lede="How far your compass needle points away from true north where you are, from the World Magnetic Model 2025, with how fast it is shifting and how to correct a map bearing."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="sum-heading" className="mt-8 flex flex-wrap items-center gap-8 border-l-4 border-trace bg-surface px-5 py-5">
        <div>
          <h2 id="sum-heading" className="text-2xl">
            Declination in {place.name}: {declText(m.declination)}
          </h2>
          <p className="mt-2 max-w-prose">
            Your compass points {Math.abs(m.declination).toFixed(1)}° {m.declination < 0 ? 'west' : 'east'} of true north. It is moving about{' '}
            {Math.abs(m.yearlyChange * 60).toFixed(0)} arc-minutes {m.yearlyChange < 0 ? 'west' : 'east'} a year, so in ten years it will be about {declText(tenYears)}.
          </p>
        </div>
        <Dial decl={m.declination} />
      </section>

      <section aria-labelledby="use-heading" className="mt-10 max-w-prose">
        <h2 id="use-heading" className="text-2xl">
          Correcting a bearing here
        </h2>
        <ul className="mt-3 list-disc pl-5">
          <li>
            Map to compass: {m.declination < 0 ? 'add' : 'subtract'} {Math.abs(m.declination).toFixed(1)}°. A true bearing of 90° (due east) reads {Math.round((((90 - m.declination) % 360) + 360) % 360)}° on your compass.
          </li>
          <li>
            Compass to map: {m.declination < 0 ? 'subtract' : 'add'} {Math.abs(m.declination).toFixed(1)}°.
          </li>
          <li>
            Over one mile, ignoring a {Math.abs(m.declination).toFixed(1)}° difference puts you about {Math.round(Math.tan((Math.abs(m.declination) * Math.PI) / 180) * 5280).toLocaleString('en-US')} feet off course.
          </li>
        </ul>
        <p className="mt-4">
          Inclination (how steeply the field dips into the ground): {m.inclination.toFixed(1)}°. Field strength: {Math.round(m.totalNt).toLocaleString('en-US')} nanotesla.
        </p>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why compasses don’t point north</h2>
        <p className="mt-3">
          A compass lines up with Earth’s magnetic field, which comes from molten iron swirling in the outer core. The magnetic pole is not at the geographic pole,
          and it wanders: it has crossed from Canada towards Siberia over the last century. So declination differs from place to place and changes every year,
          which is why maps print it with a date and why airports renumber their runways.
        </p>
        <p className="mt-3">
          Local iron, steel and power lines can deflect a needle by several degrees more. See the planet’s field and the poles on the <Link to="/magnetic-field">magnetic field page</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Model: World Magnetic Model 2025 (NOAA NCEI and the British Geological Survey), valid 2025–2030, worked out in your browser.</p>
      </section>
    </div>
  );
}
