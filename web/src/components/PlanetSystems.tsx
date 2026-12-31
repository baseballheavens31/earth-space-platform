import { LY_PER_PC, SOLAR_SYSTEM, type PlanetSystem } from '../lib/serverCopies';

const W = 640;
const H = 34;
const L = 4;
const MIN = Math.log10(0.3);
const MAX = Math.log10(100_000);
const x = (days: number) => L + ((Math.log10(Math.min(Math.max(days, 0.3), 100_000)) - MIN) / (MAX - MIN)) * (W - 2 * L);
const r = (radius: number | null) => (radius === null ? 3 : Math.min(11, 2 + Math.sqrt(radius) * 2.2));
const yearWords = (d: number) =>
  d < 2
    ? `${Math.round(d * 24)} hours`
    : d < 730
      ? `${d < 10 ? d.toFixed(1) : Math.round(d)} days`
      : `${(d / 365.25).toFixed(d < 3650 ? 1 : 0)} years`;
const TICKS: [number, string][] = [
  [1, '1 day'],
  [10, '10 days'],
  [100, '100 days'],
  [365.25, '1 year'],
  [3652, '10 years'],
  [36525, '100 years'],
];

function Strip({
  label,
  planets,
  colour,
}: {
  label: string;
  planets: { name: string; periodDays: number | null; radiusEarth: number | null }[];
  colour: string;
}) {
  const known = planets.filter((p) => p.periodDays !== null);
  const words = known.map((p) => `${p.name}, a year of ${yearWords(p.periodDays!)}`).join('; ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 block w-full" role="img" aria-label={`${label}: ${words || 'orbits not measured'}.`}>
      <line x1={L} x2={W - L} y1={H / 2} y2={H / 2} stroke="currentColor" strokeOpacity="0.25" />
      {TICKS.map(([d]) => (
        <line key={d} x1={x(d)} x2={x(d)} y1={H / 2 - 4} y2={H / 2 + 4} stroke="currentColor" strokeOpacity="0.3" />
      ))}
      {known.map((p) => (
        <circle
          key={p.name}
          cx={x(p.periodDays!)}
          cy={H / 2}
          r={r(p.radiusEarth)}
          fill={colour}
          fillOpacity="0.85"
          stroke="var(--color-bg)"
          strokeWidth="1"
        >
          <title>{`${p.name}: ${yearWords(p.periodDays!)}${p.radiusEarth !== null ? `, ${p.radiusEarth.toFixed(1)} × Earth’s width` : ''}`}</title>
        </circle>
      ))}
    </svg>
  );
}

export function PlanetSystems({
  systems,
  multi,
  inMulti,
  total,
}: {
  systems: PlanetSystem[];
  multi: number;
  inMulti: number;
  total: number;
}) {
  const top = systems.filter((s) => s.planets.length >= 3).slice(0, 10);
  return (
    <section aria-labelledby="systems-heading" className="mt-12" id="planetary-systems">
      <h2 id="systems-heading" className="text-2xl">
        Planetary systems with the most planets
      </h2>
      <p className="mt-2 max-w-3xl">
        {multi.toLocaleString('en-US')} stars are known to have more than one planet, holding {inMulti.toLocaleString('en-US')} of the{' '}
        {total.toLocaleString('en-US')} confirmed planets. Each line below is one planetary system, laid out by how long each planet takes
        to go round its star, with the Solar System on top for comparison. Dot size shows the planet’s width.
      </p>
      {top.length === 0 && <p className="mt-3">No star in the current list has three or more confirmed planets.</p>}
      <div className="mt-5 max-w-3xl" id="systems-list">
        <div>
          <p className="text-sm">
            <span className="font-medium">The Solar System</span> <span className="text-muted">· 8 planets</span>
          </p>
          <Strip label="The Solar System" planets={SOLAR_SYSTEM} colour="var(--color-brand-land)" />
        </div>
        {top.map((s) => (
          <div key={s.host} className="mt-3">
            <p className="text-sm">
              <span className="font-medium">{s.host}</span>{' '}
              <span className="text-muted">
                · {s.planets.length} planets
                {s.distancePc !== null ? ` · ${Math.round(s.distancePc * LY_PER_PC).toLocaleString('en-US')} light years away` : ''}
              </span>
            </p>
            <Strip label={s.host} planets={s.planets} colour="var(--color-accent)" />
          </div>
        ))}
        <div className="relative mt-1 h-5 text-xs text-muted" aria-hidden="true">
          {TICKS.map(([d, t]) => (
            <span key={d} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${(x(d) / W) * 100}%` }}>
              {t}
            </span>
          ))}
        </div>
        <p className="mt-1 text-center text-xs text-muted">Time to go once round the star (log scale)</p>
      </div>
      <p className="mt-4 max-w-3xl text-sm text-muted">
        Most known systems are packed far tighter than ours: whole families of planets circle closer to their star than Mercury does to the
        Sun. That is partly real and partly because close-in planets are the easiest to find, so these systems may have more planets farther
        out.
      </p>
    </section>
  );
}
