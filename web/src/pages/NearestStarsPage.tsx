import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';

// The nearest star systems, from the RECONS and Gaia catalogues (distances in light years, rounded; RA in hours, Dec in degrees).
const SYSTEMS = [
  { name: 'Alpha Centauri (incl. Proxima)', ly: 4.25, ra: 14.5, dec: -60.8, kind: 'Three stars: two Sun-like plus the red dwarf Proxima, which has at least one planet', eye: true },
  { name: 'Barnard’s Star', ly: 5.96, ra: 17.96, dec: 4.7, kind: 'Red dwarf; moves across the sky faster than any other star', eye: false },
  { name: 'Luhman 16', ly: 6.5, ra: 10.82, dec: -53.3, kind: 'A pair of brown dwarfs, found in 2013', eye: false },
  { name: 'WISE 0855−0714', ly: 7.4, ra: 8.92, dec: -7.2, kind: 'The coldest brown dwarf known, about as cold as the North Pole', eye: false },
  { name: 'Wolf 359', ly: 7.9, ra: 10.94, dec: 7.0, kind: 'Red dwarf', eye: false },
  { name: 'Lalande 21185', ly: 8.3, ra: 11.06, dec: 35.97, kind: 'Red dwarf with at least one planet', eye: false },
  { name: 'Sirius', ly: 8.6, ra: 6.75, dec: -16.7, kind: 'The brightest star in the night sky, with a white dwarf companion', eye: true },
  { name: 'Luyten 726-8', ly: 8.7, ra: 1.65, dec: -17.95, kind: 'A pair of flaring red dwarfs (UV Ceti and BL Ceti)', eye: false },
  { name: 'Ross 154', ly: 9.7, ra: 18.83, dec: -23.8, kind: 'Red dwarf', eye: false },
  { name: 'Ross 248', ly: 10.3, ra: 23.7, dec: 44.2, kind: 'Red dwarf; in about 36,000 years it will be the nearest star', eye: false },
  { name: 'Epsilon Eridani', ly: 10.5, ra: 3.55, dec: -9.46, kind: 'Young orange star with a dusty disc and probably a planet', eye: true },
  { name: 'Lacaille 9352', ly: 10.7, ra: 23.1, dec: -35.85, kind: 'Red dwarf', eye: false },
  { name: 'Ross 128', ly: 11.0, ra: 11.79, dec: 0.8, kind: 'Quiet red dwarf with an Earth-sized planet', eye: false },
  { name: 'EZ Aquarii', ly: 11.1, ra: 22.64, dec: -15.3, kind: 'Three red dwarfs', eye: false },
  { name: 'Procyon', ly: 11.5, ra: 7.66, dec: 5.2, kind: 'Bright white star with a white dwarf companion', eye: true },
  { name: '61 Cygni', ly: 11.4, ra: 21.1, dec: 38.7, kind: 'Two orange stars; the first star whose distance was measured, in 1838', eye: true },
  { name: 'Struve 2398', ly: 11.5, ra: 18.71, dec: 59.6, kind: 'Two red dwarfs', eye: false },
  { name: 'Groombridge 34', ly: 11.6, ra: 0.31, dec: 44.0, kind: 'Two red dwarfs', eye: false },
  { name: 'Epsilon Indi', ly: 11.9, ra: 22.06, dec: -56.8, kind: 'Orange star with two brown dwarf companions and a giant planet', eye: true },
  { name: 'Tau Ceti', ly: 11.9, ra: 1.73, dec: -15.9, kind: 'Sun-like star with several possible planets', eye: true },
];

export default function NearestStarsPage() {
  usePageTitle('The nearest stars to the Sun: map and list');
  const [sel, setSel] = useState(0);
  const R = 150;
  const s = SYSTEMS[sel]!;
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Constellations', to: '/constellations' }, { label: 'Nearest stars' }]}
        title="The nearest stars"
        lede="The 20 closest star systems to the Sun, all within 12 light years: where they sit around us, how far away they are, and which you can see without a telescope."
      />

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,26rem)_1fr]">
        <svg viewBox={`${-R - 20} ${-R - 20} ${2 * R + 40} ${2 * R + 40}`} className="w-full rounded-2xl bg-[#070b16]" role="img" aria-label="Map of the nearest stars around the Sun, by direction in the sky and distance.">
          {[4, 8, 12].map((ly) => (
            <g key={ly}>
              <circle r={(ly / 12.5) * R} fill="none" stroke="#ffffff" strokeOpacity="0.15" />
              <text x="4" y={-(ly / 12.5) * R + 12} fill="#8a94ad" fontSize="10">{ly} ly</text>
            </g>
          ))}
          <circle r="5" fill="#ffcf4d" />
          {SYSTEMS.map((x, i) => {
            const r = (x.ly / 12.5) * R, a = (x.ra / 24) * 2 * Math.PI;
            return (
              <circle key={x.name} cx={r * Math.cos(a)} cy={-r * Math.sin(a)} r={i === sel ? 6 : 4} fill={x.eye ? '#f6f3e8' : '#ff9a5c'} stroke={i === sel ? '#ffffff' : 'none'} strokeWidth="2" />
            );
          })}
        </svg>
        <div>
          <label htmlFor="star-pick" className="block text-sm font-medium">Choose a star system</label>
          <select id="star-pick" value={sel} onChange={(e) => setSel(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2">
            {SYSTEMS.map((x, i) => (
              <option key={x.name} value={i}>{x.name}, {x.ly} light years</option>
            ))}
          </select>
          <section aria-live="polite" className="mt-4 border-l-4 border-trace bg-surface px-5 py-4">
            <h2 className="text-2xl">{s.name}</h2>
            <p className="mt-1">{s.ly} light years ({Math.round(s.ly * 5.879).toLocaleString('en-US')} trillion miles). {s.kind}.</p>
            <p className="mt-2 text-sm text-muted">{s.eye ? 'Visible without a telescope.' : 'Too faint to see without a telescope.'} {s.dec > 30 ? 'Northern sky.' : s.dec < -30 ? 'Southern sky.' : 'Near the celestial equator, visible from most of the world.'}</p>
          </section>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted">Map: angle shows the direction in the sky (right ascension, like longitude on the sky), distance from the Sun to scale; up-and-down position (declination) is flattened. White: visible to the eye; orange: needs a telescope.</p>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Our neighbourhood</h2>
        <p className="mt-3">
          Most of our nearest neighbours are red dwarfs: small, cool stars too faint to see without a telescope, even though they are the most common stars in the
          galaxy. Only a few, like Alpha Centauri, Sirius and Procyon, are bright. Light from the nearest takes over four years to reach us; the fastest spacecraft
          we have built would take tens of thousands of years to get there.
        </p>
        <p className="mt-3">
          See how bright and far the brightest stars are on <Link to="/brightest-stars">the brightest stars</Link>, and how long their light takes on <Link to="/light-travel-time">light travel time</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Systems and distances rounded from the RECONS list of nearby stars and Gaia; WISE and Luhman objects from NASA’s WISE mission.</p>
      </section>
    </div>
  );
}
