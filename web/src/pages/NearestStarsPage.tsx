import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { bestMonth, constellations, LATIN } from '../lib/constellations';
import { constellationOf, EYE_LIMIT, seenByEye, SYSTEMS, trillionMiles, type StarSystem } from '../lib/nearestStars';
import { skyReach } from '../lib/starsFromHere';

const MAX = 13.5;

export default function NearestStarsPage() {
  usePageTitle('The nearest stars to the Sun: map and list');
  const [sel, setSel] = useState(0);
  const { place, setPlace } = usePlace();
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const cons = useMemo(() => constellations(), []);
  const R = 150;
  const s = SYSTEMS[sel]!;
  const conLink = (x: StarSystem) => {
    const abbr = constellationOf(x);
    const c = cons.find((k) => k.abbr === abbr);
    return c ? <Link to={`/constellations/${c.slug}`}>{c.latin}</Link> : <>{LATIN[abbr] ?? abbr}</>;
  };
  const fromHere = (x: StarSystem) => {
    const r = skyReach(x.dec, place.lat);
    if (r.reach === 'never') return 'never rises here';
    if (!seenByEye(x)) return r.reach === 'always' ? 'always up, but needs a telescope' : 'rises, but needs a telescope';
    return r.reach === 'always' ? 'yes, never sets' : `yes, best on ${bestMonth(x.ra * 15)} evenings${r.maxAlt < 15 ? `, low (${Math.round(r.maxAlt)}° up at best)` : ''}`;
  };
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  const eyeHere = SYSTEMS.filter((x) => seenByEye(x) && skyReach(x.dec, place.lat).reach !== 'never');
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Constellations', to: '/constellations' }, { label: 'Nearest stars' }]}
        title="The nearest stars"
        lede={`All ${SYSTEMS.length} star systems within 13 light years of the Sun: where they sit around us, how far away they are, which constellation they are in, and which you can see from your place without a telescope.`}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,26rem)_1fr]">
        <svg viewBox={`${-R - 20} ${-R - 20} ${2 * R + 40} ${2 * R + 40}`} className="w-full rounded-2xl bg-[#070b16]" role="img" aria-label="Map of the nearest stars around the Sun, by direction in the sky and distance.">
          {[4, 8, 12].map((ly) => (
            <g key={ly}>
              <circle r={(ly / MAX) * R} fill="none" stroke="#ffffff" strokeOpacity="0.15" />
              <text x="4" y={-(ly / MAX) * R + 12} fill="#8a94ad" fontSize="10">{ly} ly</text>
            </g>
          ))}
          <circle r="5" fill="#ffcf4d" />
          {SYSTEMS.map((x, i) => {
            const r = (x.ly / MAX) * R, a = (x.ra / 24) * 2 * Math.PI;
            return (
              <circle key={x.name} cx={r * Math.cos(a)} cy={-r * Math.sin(a)} r={i === sel ? 6 : 4} fill={seenByEye(x) ? '#f6f3e8' : '#ff9a5c'} stroke={i === sel ? '#ffffff' : 'none'} strokeWidth="2" />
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
            <p className="mt-1">{s.ly.toFixed(1)} light years ({trillionMiles(s.ly).toLocaleString('en-US')} trillion miles), in {conLink(s)}. {s.kind}.</p>
            <p className="mt-2 text-sm text-muted">{seenByEye(s) ? 'Visible without a telescope.' : s.mag === null ? 'A brown dwarf that glows mainly in infrared: it needs a large telescope.' : 'Too faint to see without a telescope.'} From {place.name}: {fromHere(s)}.</p>
          </section>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted">Map: angle shows the direction in the sky (right ascension, like longitude on the sky), distance from the Sun to scale; up-and-down position (declination) is flattened. White: visible to the eye; orange: needs a telescope.</p>

      <section aria-labelledby="list-heading" className="mt-10">
        <h2 id="list-heading" className="text-2xl">All {SYSTEMS.length}, nearest first</h2>
        <p className="mt-2 max-w-prose" aria-live="polite">
          From {place.name} you can see {eyeHere.length} of them without a telescope: {eyeHere.map((x) => x.name.replace(' (incl. Proxima)', '')).join(', ')}.
          The other {SYSTEMS.length - eyeHere.length} are too faint for the eye{eyeHere.length < SYSTEMS.filter(seenByEye).length ? ' or never rise this far ' + (place.lat >= 0 ? 'north' : 'south') : ''}; most are red dwarfs.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">Star systems within 13 light years: distance, constellation, brightness and whether you can see them from {place.name}</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pr-3">#</th>
                <th scope="col" className="py-2 pr-3">Star system</th>
                <th scope="col" className="py-2 pr-3">Light years</th>
                <th scope="col" className="py-2 pr-3">Constellation</th>
                <th scope="col" className="py-2 pr-3">Magnitude</th>
                <th scope="col" className="py-2">See it from {place.name}?</th>
              </tr>
            </thead>
            <tbody>
              {SYSTEMS.map((x, i) => (
                <tr key={x.name} className="border-t border-border align-top">
                  <td className="py-2 pr-3 tabular-nums text-muted">{i + 1}</td>
                  <th scope="row" className="py-2 pr-3 font-medium">
                    {x.name}
                    <span className="block font-normal text-muted">{x.kind}</span>
                  </th>
                  <td className="py-2 pr-3 tabular-nums">{x.ly.toFixed(2)}</td>
                  <td className="py-2 pr-3">{conLink(x)}</td>
                  <td className="py-2 pr-3 tabular-nums">{x.mag === null ? 'infrared only' : x.mag.toFixed(2)}</td>
                  <td className="py-2">{cap(fromHere(x))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">
          Magnitude is for the brightest star in each system; lower is brighter, and about {EYE_LIMIT} is the faintest the eye can see from a dark site. “Best on
          … evenings” is the month it is highest at about 9 pm.
        </p>
      </section>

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
        <p className="mt-3 text-sm text-muted">Systems, distances and magnitudes from the RECONS list of nearby stars and Gaia, as summarised in Wikipedia’s list of nearest stars (checked 31 December 2026); Sirius from Hipparcos; WISE and Luhman objects from NASA’s WISE mission. Constellations and visibility from your place are computed in your browser with astronomy-engine.</p>
      </section>
    </div>
  );
}
