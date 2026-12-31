import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { compassWord, FAINT, findParades, type Parade, type ParadeNight } from '../lib/planetParade';

const DAYS = 365 * 3;
const COLORS: Record<string, string> = {
  Mercury: '#b9b2a8',
  Venus: '#f3e3b0',
  Mars: '#e2683c',
  Jupiter: '#e8c89a',
  Saturn: '#e6cf7a',
  Uranus: '#8fd3df',
  Neptune: '#6f8cf0',
};

/** The planets on the sky at the best moment of a parade: compass direction across, height up. */
function SkyView({ night, label }: { night: ParadeNight; label: string }) {
  const W = 720;
  const H = 260;
  const azs = night.planets.map((p) => p.az);
  // Centre the view on the middle of the planets' spread of directions.
  const mid = Math.atan2(
    azs.reduce((a, z) => a + Math.sin((z * Math.PI) / 180), 0),
    azs.reduce((a, z) => a + Math.cos((z * Math.PI) / 180), 0),
  );
  const centre = ((mid * 180) / Math.PI + 360) % 360;
  const rel = (az: number) => ((az - centre + 540) % 360) - 180; // -180..180
  const span = Math.max(90, ...night.planets.map((p) => Math.abs(rel(p.az)) * 2 + 20));
  const maxAlt = Math.max(45, ...night.planets.map((p) => p.alt + 8));
  const x = (az: number) => W / 2 + (rel(az) / span) * W;
  const y = (alt: number) => H - 24 - (alt / maxAlt) * (H - 44);
  const ticks = [-135, -90, -45, 0, 45, 90, 135].map((d) => (centre + d + 360) % 360).filter((az) => Math.abs(rel(az)) <= span / 2);
  return (
    <figure className="mt-4 max-w-4xl">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl bg-[#0b1430]" role="img" aria-label={label}>
        <rect x="0" y={H - 24} width={W} height="24" fill="#1d2a1f" />
        {ticks.map((az) => (
          <text key={az} x={x(az)} y={H - 7} textAnchor="middle" fill="#b8c2d6" fontSize="13">
            {compassWord(az)}
          </text>
        ))}
        {night.planets.map((p) => (
          <g key={p.name}>
            <circle cx={x(p.az)} cy={y(p.alt)} r={FAINT.has(p.name) ? 3 : Math.max(4, 8 - p.mag)} fill={COLORS[p.name]} />
            <text x={x(p.az)} y={FAINT.has(p.name) ? y(p.alt) + 20 : y(p.alt) - 12} textAnchor="middle" fill="#e6e9f2" fontSize="13">
              {p.name}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="mt-1 text-sm text-muted">
        Facing the middle of the line-up; height above the horizon is stretched to fit.
      </figcaption>
    </figure>
  );
}

export default function PlanetaryAlignmentPage() {
  usePageTitle('Planetary alignment and planet parades: next dates');
  const nowMs = useNow(6 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // Prerendered pages use a mid-northern reference point; in the browser, the visitor's place.
  const lat = mounted ? place.lat : 40;
  const lon = mounted ? place.lon : 0;
  const day = now.toISOString().slice(0, 10);
  const parades = useMemo(() => findParades(lat, lon, new Date(`${day}T12:00:00Z`), DAYS), [lat, lon, day]);
  const tz = mounted ? place.tz : 'UTC';
  const date = (d: Date) =>
    new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, month: 'long', day: 'numeric', year: 'numeric' }).format(d);
  const short = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, month: 'short', day: 'numeric' }).format(d);
  const clock = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' }).format(d);
  const current = parades.find((p) => p.to.getTime() >= nowMs - 86_400_000) ?? null;
  const biggest = parades.reduce<Parade | null>(
    (a, p) => (!a || p.most > a.most || (p.most === a.most && p.bright > a.bright) ? p : a),
    null,
  );
  const where = mounted ? place.name : 'mid-northern latitudes (40°N)';
  const describe = (p: Parade) => {
    const bright = p.peak.planets.filter((x) => !FAINT.has(x.name));
    const faint = p.peak.planets.filter((x) => FAINT.has(x.name));
    return `${bright.map((x) => `${x.name}${x.alt < 10 ? ' (low)' : ''}`).join(', ')}${faint.length ? `, plus ${faint.map((x) => x.name).join(' and ')} with binoculars or a telescope` : ''}`;
  };

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'The planets', to: '/planets' }, { label: 'Planetary alignment' }]}
        title="Planetary alignment and planet parades"
        lede="Every evening and morning in the next three years when four or more planets are in the sky at once, worked out from the planets’ real positions for your place: which planets, where to look, what time, and which need binoculars."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {current && (
        <section aria-labelledby="next-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
          <h2 id="next-heading" className="text-sm font-medium text-muted">
            {current.from.getTime() <= nowMs ? 'Happening now' : 'Next planet parade'} from {where}
          </h2>
          <p className="mt-1 font-display text-3xl" id="next-parade">
            {current.most} planets in the {current.session} sky, {short(current.from)} to {short(current.to)}
          </p>
          <p className="mt-2">
            Best around {date(current.peak.time)}: look {current.session === 'evening' ? 'after sunset' : 'before sunrise'}, about{' '}
            {clock(current.peak.time)}, for {describe(current)}.
          </p>
          <SkyView
            night={current.peak}
            label={`Sky at ${clock(current.peak.time)} on ${date(current.peak.time)}: ${current.peak.planets.map((p) => `${p.name} ${Math.round(p.alt)}° up in the ${compassWord(p.az)}`).join(', ')}.`}
          />
        </section>
      )}
      {!current && (
        <p className="mt-8 text-lg">
          No line-up of four or more planets with three bright ones is visible from {where} in the next three years.
        </p>
      )}

      {parades.length > 0 && (
        <section aria-labelledby="list-heading" className="mt-12">
          <h2 id="list-heading" className="text-3xl">
            Every planet parade in the next three years
          </h2>
          <p className="mt-2 max-w-3xl text-muted">
            For {where}. A parade here means at least four planets 3° or more above the horizon 45 minutes after sunset or before sunrise,
            three of them bright enough to see without binoculars.
            {biggest && ` The biggest: ${biggest.most} planets in the ${biggest.session} sky around ${date(biggest.peak.time)}.`}
          </p>
          <ol className="mt-5 list-none p-0" id="parade-list">
            {parades.map((p) => (
              <li
                key={`${p.session}${p.from.toISOString()}`}
                className="grid gap-1 border-t border-border py-3 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-6"
              >
                <div>
                  <p className="font-medium">
                    {short(p.from)} – {date(p.to)}
                  </p>
                  <p className="text-sm text-muted">
                    {p.session === 'evening' ? 'Evening sky' : 'Morning sky'} · up to {p.most} planets
                  </p>
                </div>
                <div>
                  <p>
                    Best around {short(p.peak.time)}, {clock(p.peak.time)}: {describe(p)}.
                  </p>
                  <p className="text-sm text-muted">Look {p.peak.planets.map((x) => `${x.name} ${compassWord(x.az)}`).join(', ')}.</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="why-heading" className="mt-14 max-w-prose">
        <h2 id="why-heading" className="text-3xl">
          Do the planets really line up?
        </h2>
        <p className="mt-3">
          Not in space. The planets all orbit in nearly the same flat plane, so from Earth they always appear along one path across the sky,
          the ecliptic. A “planetary alignment” or “planet parade” is simply a time when several of them are on the same side of the Sun as
          seen from Earth, so they are above the horizon together, strung out along that path. They never form a straight line in space, and
          a parade has no effect on Earth, tides or people.
        </p>
        <p className="mt-3">
          Mercury and Venus never stray far from the Sun, so they only show up low in the evening or morning twilight. Uranus is at the edge
          of what the eye can see in a very dark sky, and Neptune always needs a telescope; news stories that count six or seven planets
          include them. All seven planets are almost never visible at once with the naked eye.
        </p>
        <h3 className="mt-8 font-display text-2xl">Tips for seeing a parade</h3>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>Find a spot with a low, clear horizon in the direction of the line-up: west after sunset, east before sunrise.</li>
          <li>Start looking 30 to 60 minutes after sunset; the lowest planets set soon after.</li>
          <li>Venus and Jupiter are the brightest points; Saturn is steady and yellowish, Mars orange-red.</li>
          <li>Planets shine steadily while stars twinkle. Binoculars show Jupiter’s moons and find Uranus.</li>
        </ul>
        <p className="mt-6">
          See where each planet is today on <Link to="/planetary-positions">planetary positions</Link>, which planets are up tonight on{' '}
          <Link to="/sky-tonight">tonight’s sky</Link>, and when two planets pass close together on{' '}
          <Link to="/planet-conjunctions">planet conjunctions</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Calculated with astronomy-engine from the planets’ orbits, for the place chosen above. Times are rounded to the minute.
        </p>
      </section>
    </div>
  );
}
