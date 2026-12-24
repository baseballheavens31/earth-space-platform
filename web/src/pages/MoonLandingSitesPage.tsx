import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';

// Successful soft landings on the Moon's near side, selenographic latitude and longitude rounded to 0.1°
// (NASA, CNSA, ISRO, JAXA mission reports). Crewed landings marked.
const SITES = [
  { name: 'Luna 9', year: 1966, who: 'Soviet Union', lat: 7.1, lon: -64.4, crew: false, note: 'First soft landing and first photos from the surface' },
  { name: 'Surveyor 1', year: 1966, who: 'USA', lat: -2.5, lon: -43.3, crew: false, note: 'First US soft landing' },
  { name: 'Apollo 11', year: 1969, who: 'USA', lat: 0.7, lon: 23.5, crew: true, note: 'Neil Armstrong and Buzz Aldrin, Sea of Tranquility' },
  { name: 'Apollo 12', year: 1969, who: 'USA', lat: -3.0, lon: -23.4, crew: true, note: 'Landed beside the Surveyor 3 probe' },
  { name: 'Luna 16', year: 1970, who: 'Soviet Union', lat: -0.5, lon: 56.3, crew: false, note: 'First robotic sample return' },
  { name: 'Luna 17', year: 1970, who: 'Soviet Union', lat: 38.2, lon: -35.0, crew: false, note: 'Delivered Lunokhod 1, the first rover' },
  { name: 'Apollo 14', year: 1971, who: 'USA', lat: -3.6, lon: -17.5, crew: true, note: 'Fra Mauro highlands' },
  { name: 'Apollo 15', year: 1971, who: 'USA', lat: 26.1, lon: 3.6, crew: true, note: 'First lunar rover drive' },
  { name: 'Apollo 16', year: 1972, who: 'USA', lat: -9.0, lon: 15.5, crew: true, note: 'Descartes highlands' },
  { name: 'Apollo 17', year: 1972, who: 'USA', lat: 20.2, lon: 30.8, crew: true, note: 'Last crewed landing, Taurus–Littrow valley' },
  { name: 'Chang’e 3', year: 2013, who: 'China', lat: 44.1, lon: -19.5, crew: false, note: 'Yutu rover' },
  { name: 'Chang’e 5', year: 2020, who: 'China', lat: 43.1, lon: -51.9, crew: false, note: 'Returned the youngest lunar samples' },
  { name: 'Chandrayaan-3', year: 2023, who: 'India', lat: -69.4, lon: 32.3, crew: false, note: 'First landing near the south pole' },
  { name: 'SLIM', year: 2024, who: 'Japan', lat: -13.3, lon: 25.2, crew: false, note: 'Pinpoint landing, ended up on its nose' },
  { name: 'Intuitive Machines IM-1', year: 2024, who: 'USA (private)', lat: -80.1, lon: 1.4, crew: false, note: 'First private landing; tipped over' },
  { name: 'Blue Ghost 1', year: 2025, who: 'USA (private)', lat: 18.6, lon: 61.8, crew: false, note: 'Firefly Aerospace, Mare Crisium' },
];

export default function MoonLandingSitesPage() {
  usePageTitle('Moon landing sites map: Apollo and every lander');
  const [sel, setSel] = useState(2);
  const R = 150;
  // Orthographic view of the near side; longitude east positive.
  const xy = (lat: number, lon: number) => {
    const D = Math.PI / 180;
    return { x: R * Math.cos(lat * D) * Math.sin(lon * D), y: -R * Math.sin(lat * D) };
  };
  const s = SITES[sel]!;
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Moon calendar', to: '/moon-calendar' }, { label: 'Moon landing sites' }]}
        title="Moon landing sites"
        lede="Where every crewed Apollo mission and the robotic landers that came before and after touched down on the side of the Moon that faces us."
      />

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,24rem)_1fr]">
        <svg viewBox={`${-R - 10} ${-R - 10} ${2 * R + 20} ${2 * R + 20}`} className="w-full" role="img" aria-label="The near side of the Moon with landing sites marked; north is up.">
          <defs>
            <radialGradient id="moonShade" cx="45%" cy="40%" r="70%">
              <stop offset="0%" stopColor="#d9d6cc" />
              <stop offset="100%" stopColor="#8f8b80" />
            </radialGradient>
          </defs>
          <circle r={R} fill="url(#moonShade)" />
          {SITES.map((x, i) => {
            const p = xy(x.lat, x.lon);
            return <circle key={x.name} cx={p.x} cy={p.y} r={i === sel ? 7 : 5} fill={x.crew ? '#c0271a' : '#1f6fb2'} stroke="#ffffff" strokeWidth={i === sel ? 2.5 : 1} />;
          })}
          <text x="0" y={-R + 14} textAnchor="middle" fill="#3b3a36" fontSize="11">N</text>
        </svg>
        <div>
          <label htmlFor="site-pick" className="block text-sm font-medium">Choose a landing</label>
          <select id="site-pick" value={sel} onChange={(e) => setSel(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2">
            {SITES.map((x, i) => (
              <option key={x.name} value={i}>{x.name} ({x.year})</option>
            ))}
          </select>
          <section aria-live="polite" className="mt-4 border-l-4 bg-surface px-5 py-4" style={{ borderColor: s.crew ? '#c0271a' : '#1f6fb2' }}>
            <h2 className="text-2xl">{s.name}, {s.year}</h2>
            <p className="mt-1">{s.who}. {s.note}.</p>
            <p className="mt-2 text-sm text-muted">{Math.abs(s.lat).toFixed(1)}° {s.lat >= 0 ? 'N' : 'S'}, {Math.abs(s.lon).toFixed(1)}° {s.lon >= 0 ? 'E' : 'W'}</p>
          </section>
          <p className="mt-3 text-sm"><span className="mr-1 inline-block h-3 w-3 rounded-full bg-[#c0271a] align-middle" aria-hidden="true" /> Crewed <span className="ml-4 mr-1 inline-block h-3 w-3 rounded-full bg-[#1f6fb2] align-middle" aria-hidden="true" /> Robotic</p>
        </div>
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Can you see them from Earth?</h2>
        <p className="mt-3">
          No telescope on Earth can see the landers or flags: the biggest Apollo leftovers are a few metres across, and the Moon is 239,000 miles away. NASA’s Lunar
          Reconnaissance Orbiter has photographed every Apollo site from orbit, showing the descent stages and the astronauts’ footpaths. With binoculars you can
          find the Sea of Tranquility, the dark patch where Apollo 11 landed, on the Moon’s right side.
        </p>
        <p className="mt-3">
          Chang’e 4 (2019) and Chang’e 6 (2024) landed on the far side, which never faces Earth, so they are not on this map. See the Moon tonight on the <Link to="/moon-calendar">moon calendar</Link> and its distance on <Link to="/moon-distance">moon distance</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Coordinates rounded from NASA, CNSA, ISRO, JAXA and company mission reports. The map ignores the small libration wobble.</p>
      </section>
    </div>
  );
}
