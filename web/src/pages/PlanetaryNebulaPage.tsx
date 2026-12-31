import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { moonState } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { compass8, darkWindow, gear, placeObjects } from '../lib/batch5';
import { bestMonth, maxAltitude, NEBULAE, type Nebula } from '../lib/planetaryNebulae';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const CONST: Record<string, string> = {
  Vul: 'Vulpecula',
  Lyr: 'Lyra',
  Aqr: 'Aquarius',
  Dra: 'Draco',
  Hya: 'Hydra',
  And: 'Andromeda',
  Cyg: 'Cygnus',
  Gem: 'Gemini',
  Vel: 'Vela',
  UMa: 'Ursa Major',
  Per: 'Perseus',
  Sco: 'Scorpius',
};

/** The life of a Sun-like star, drawn as five stages. */
function LifeCycle() {
  const stages = [
    { r: 10, fill: '#ffd23f', label: 'Star like the Sun', sub: '10 billion years' },
    { r: 26, fill: '#ff8a5c', label: 'Red giant', sub: 'swells and sheds its outer layers' },
    { r: 34, fill: 'none', ring: '#5ff2c0', label: 'Planetary nebula', sub: 'glowing shell, about 20,000 years' },
    { r: 6, fill: '#e8f0ff', label: 'White dwarf', sub: 'Earth-sized ember left behind' },
  ];
  return (
    <svg
      viewBox="0 0 720 170"
      className="mt-5 h-auto w-full max-w-3xl"
      role="img"
      aria-label="Life of a Sun-like star: a normal star for about 10 billion years, then a red giant, then a planetary nebula for about 20,000 years, leaving a white dwarf."
    >
      {stages.map((s, i) => {
        const x = 90 + i * 180;
        return (
          <g key={s.label}>
            {s.ring ? (
              <>
                <circle cx={x} cy={62} r={s.r} fill="none" stroke={s.ring} strokeWidth="7" opacity="0.8" />
                <circle cx={x} cy={62} r="4" fill="#e8f0ff" />
              </>
            ) : (
              <circle cx={x} cy={62} r={s.r} fill={s.fill} />
            )}
            {i < stages.length - 1 && (
              <path d={`M${x + 44} 62 h80`} stroke="currentColor" strokeWidth="2" markerEnd="url(#pn-arrow)" opacity="0.6" />
            )}
            <text x={x} y={124} textAnchor="middle" fontSize="15" fontWeight="600" fill="currentColor">
              {s.label}
            </text>
            <text x={x} y={144} textAnchor="middle" fontSize="12" fill="currentColor" opacity="0.75">
              {s.sub}
            </text>
          </g>
        );
      })}
      <defs>
        <marker id="pn-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
        </marker>
      </defs>
    </svg>
  );
}

export default function PlanetaryNebulaPage() {
  usePageTitle('Planetary nebulae: what they are and which to see tonight');
  const nowMs = useNow(30 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const lat = mounted ? place.lat : 40;
  const lon = mounted ? place.lon : 0;
  const dayKey = Math.floor(nowMs / 3_600_000);
  const tonight = useMemo(() => {
    const w = darkWindow(lat, lon, new Date(dayKey * 3_600_000 - 12 * 3_600_000));
    if (!w) return null;
    return { w, placed: placeObjects(NEBULAE, lat, lon, w) };
  }, [lat, lon, dayKey]);
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: mounted ? (place.tz ?? undefined) : 'UTC' }).format(d);
  const where = mounted ? place.name : 'mid-northern latitudes (40°N)';
  const up = (tonight?.placed ?? []).filter((p) => p.bestAlt >= 20).sort((a, b) => (a.obj.mag ?? 99) - (b.obj.mag ?? 99));
  const moon = tonight ? moonState(new Date((tonight.w.start.getTime() + tonight.w.end.getTime()) / 2)) : null;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Night sky', to: '/night-sky' }, { label: 'Planetary nebulae' }]}
        title="Planetary nebulae"
        lede="Glowing shells of gas thrown off by dying Sun-like stars. What they are, why they have nothing to do with planets, and which of the best ones are up tonight from your place."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="tonight-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="tonight-heading" className="text-sm font-medium text-muted">
          Tonight from {where}
        </h2>
        {!tonight ? (
          <p className="mt-1 font-display text-2xl">
            The sky does not get fully dark here at this time of year, so nebulae are washed out.
          </p>
        ) : up.length === 0 ? (
          <p className="mt-1 font-display text-2xl">None of the bright planetary nebulae climbs high enough tonight.</p>
        ) : (
          <>
            <p className="mt-1 font-display text-2xl" id="pn-tonight">
              {up.length} of the best {up.length === 1 ? 'is' : 'are'} well placed tonight, led by the {up[0]!.obj.name}.
            </p>
            <p className="mt-2 text-muted">
              Dark from {fmt(tonight.w.start)} to {fmt(tonight.w.end)}.
              {moon && moon.illuminatedFraction > 0.5
                ? ` The Moon is ${Math.round(moon.illuminatedFraction * 100)}% lit, which makes faint ones harder.`
                : ''}
            </p>
            <ul className="mt-4 list-none space-y-2 p-0" id="pn-up">
              {up.map((p) => (
                <li key={(p.obj as Nebula).label} className="flex flex-wrap gap-x-3">
                  <span className="font-medium">{p.obj.name}</span>
                  <span className="text-muted">
                    highest about {fmt(p.bestTime)}, {Math.round(p.bestAlt)}° up in the {compass8(p.bestAz)};{' '}
                    {gear(p.obj.mag).toLowerCase()}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section aria-labelledby="best-heading" className="mt-12">
        <h2 id="best-heading" className="text-3xl">
          The best planetary nebulae to see
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          Sorted by brightness. “Best month” is when it is highest at midnight; it is also well placed in the evening for a month or two
          after. Size is in arcminutes (the full Moon is about 31).
        </p>
        <div className="mt-4 overflow-x-auto" role="region" aria-label="Planetary nebulae table, scrollable" tabIndex={0}>
          <table className="w-full min-w-[760px] border-collapse text-left text-sm" id="pn-table">
            <caption className="sr-only">Bright planetary nebulae with constellation, brightness, size, distance and visibility</caption>
            <thead>
              <tr className="border-b border-border text-muted">
                <th scope="col" className="py-2 pr-3 font-normal">
                  Nebula
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Constellation
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Brightness
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Size
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Distance
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Best month
                </th>
                <th scope="col" className="py-2 font-normal">
                  From {mounted ? place.name : '40°N'}
                </th>
              </tr>
            </thead>
            <tbody>
              {[...NEBULAE]
                .sort((a, b) => (a.mag ?? 99) - (b.mag ?? 99))
                .map((n) => {
                  const top = maxAltitude(n.dec, lat);
                  return (
                    <tr key={n.label} className="border-b border-border/60 align-top">
                      <th scope="row" className="py-2 pr-3 text-left font-medium">
                        {n.name}
                        <span className="block text-xs font-normal text-muted">{n.label}</span>
                      </th>
                      <td className="py-2 pr-3">{CONST[n.const ?? ''] ?? n.const}</td>
                      <td className="py-2 pr-3 tabular-nums">mag {n.mag?.toFixed(1)}</td>
                      <td className="py-2 pr-3 tabular-nums">
                        {n.sizeArcmin! < 1 ? `${Math.round(n.sizeArcmin! * 60)}″` : `${n.sizeArcmin}′`}
                      </td>
                      <td className="py-2 pr-3 tabular-nums">about {n.distanceLy.toLocaleString('en-US')} ly</td>
                      <td className="py-2 pr-3">{MONTHS[bestMonth(n.ra)]}</td>
                      <td className="py-2">
                        {top <= 0 ? 'Never rises' : top < 15 ? `Low, at most ${Math.round(top)}°` : `Up to ${Math.round(top)}°`}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        <ul className="mt-6 grid max-w-5xl list-none gap-4 p-0 sm:grid-cols-2">
          {NEBULAE.slice(0, 6).map((n) => (
            <li key={n.label} className="rounded-lg border border-border p-4">
              <p className="font-display text-lg">{n.name}</p>
              <p className="mt-1 text-sm">{n.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="what-heading" className="mt-14 max-w-prose">
        <h2 id="what-heading" className="text-3xl">
          What a planetary nebula is
        </h2>
        <p className="mt-3">
          When a star like the Sun runs out of hydrogen in its core, it swells into a red giant and blows its outer layers into space. The
          hot core left behind, a white dwarf, floods that gas with ultraviolet light and makes it glow, mostly in the green light of oxygen
          and the red of hydrogen. The glowing shell is typically about a light-year across and fades in roughly 10,000 to 20,000 years, a
          blink in a star’s life.
        </p>
        <LifeCycle />
        <p className="mt-6">
          The name is a historical mistake. Through the small telescopes of the 1700s, William Herschel thought these round, greenish discs
          looked like the planet Uranus, which he had just discovered. They have nothing to do with planets. In about 5 billion years the
          Sun will make one of its own.
        </p>
      </section>

      <section aria-labelledby="tips-heading" className="mt-14 max-w-prose">
        <h2 id="tips-heading" className="text-3xl">
          How to see them
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            Small, bright ones (Ring, Saturn, Blue Snowball, Cat’s Eye) take magnification: start low to find them, then go to 100× or more.
          </li>
          <li>Big, faint ones (Helix, Dumbbell) need a dark sky and low power; the Dumbbell shows in binoculars.</li>
          <li>An OIII or narrowband “nebula” filter makes most of them stand out much more, because they glow in just a few colours.</li>
          <li>Look slightly to one side of a faint glow (averted vision): the edge of your eye is more sensitive in the dark.</li>
        </ul>
        <p className="mt-4">
          For everything else up tonight see <Link to="/deep-sky-tonight">deep-sky objects tonight</Link> and{' '}
          <Link to="/night-sky">the night sky this month</Link>; for when it is darkest,{' '}
          <Link to="/stargazing-forecast">the stargazing forecast</Link>.
        </p>
      </section>

      <section aria-labelledby="faq-heading" className="mt-14 max-w-prose">
        <h2 id="faq-heading" className="text-3xl">
          Questions
        </h2>
        <h3 className="mt-5 text-xl">Can you see a planetary nebula with the naked eye?</h3>
        <p className="mt-1">
          Not really. Even the brightest, the Helix and the Dumbbell, need binoculars or a small telescope from a dark site.
        </p>
        <h3 className="mt-5 text-xl">Why do they look green in a telescope?</h3>
        <p className="mt-1">
          Most of their visible light comes from doubly ionised oxygen at 501 nanometres, near the colour our eyes are most sensitive to in
          dim light. Photos show more red from hydrogen and nitrogen.
        </p>
        <h3 className="mt-5 text-xl">How many are there?</h3>
        <p className="mt-1">
          About 3,000 are known in our galaxy, and astronomers estimate there are several times more hidden behind dust.
        </p>
      </section>
      <p className="mt-10 text-sm text-muted">
        Positions: OpenNGC by Mattia Verga (CC BY-SA 4.0). Distances are rounded published estimates and vary between studies.
      </p>
    </div>
  );
}
