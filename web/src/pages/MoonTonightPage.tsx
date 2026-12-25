import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { moonState } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { MOON_FEATURES, nearTerminator, subsolarSelenographic } from '../lib/batch11';

const R = 160;
const D = Math.PI / 180;

export default function MoonTonightPage() {
  usePageTitle('Moon map tonight: craters and seas to see along the terminator');
  const nowMs = useNow(30 * 60_000);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const ls = subsolarSelenographic(now);
  const m = moonState(now);
  const features = mounted ? nearTerminator(now) : [];
  // Lit area: points on the near side within 90° of the subsolar point, as an outline sampled around the disc.
  const litPath = useMemo(() => {
    const pts: string[] = [];
    for (let lat = -90; lat <= 90; lat += 3) {
      // Terminator longitude east of the subsolar point is ls ± 90°; clamp to the visible hemisphere (|lon| ≤ 90).
      const lon = Math.max(-90, Math.min(90, ls + 90));
      pts.push(`${(R * Math.cos(lat * D) * Math.sin(lon * D)).toFixed(1)},${(-R * Math.sin(lat * D)).toFixed(1)}`);
    }
    for (let lat = 90; lat >= -90; lat -= 3) {
      const lon = Math.max(-90, Math.min(90, ls - 90));
      pts.push(`${(R * Math.cos(lat * D) * Math.sin(lon * D)).toFixed(1)},${(-R * Math.sin(lat * D)).toFixed(1)}`);
    }
    return `M${pts.join('L')}Z`;
  }, [ls]);
  const xy = (lat: number, lon: number) => ({ x: R * Math.cos(lat * D) * Math.sin(lon * D), y: -R * Math.sin(lat * D) });
  const lit = (lon: number) => Math.cos((lon - ls) * D) > 0;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Moon calendar', to: '/moon-calendar' }, { label: 'Moon map tonight' }]}
        title="Moon map tonight"
        lede="Which seas and craters are in sunlight on the Moon tonight, and which sit on the terminator, the line between day and night, where long shadows make them stand out in binoculars or a small telescope."
      />

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,24rem)_1fr]">
        <svg viewBox={`${-R - 12} ${-R - 12} ${2 * R + 24} ${2 * R + 24}`} className="w-full" role="img" aria-label={`The Moon tonight, ${Math.round(m.illuminatedFraction * 100)}% lit, with seas and craters marked. North up, as seen from the northern hemisphere.`}>
          <circle r={R} fill="#22262e" />
          {mounted && <path d={litPath} fill="#d9d4c4" />}
          {mounted &&
            MOON_FEATURES.map((f) => {
              const p = xy(f.lat, f.lon);
              return f.kind === 'sea' ? (
                <text key={f.name} x={p.x} y={p.y} textAnchor="middle" fontSize="9" fill={lit(f.lon) ? '#3b3a36' : '#8a8f9c'}>{f.name.replace('Sea of ', '').replace('Ocean of ', '')}</text>
              ) : (
                <g key={f.name}>
                  <circle cx={p.x} cy={p.y} r={features.some((x) => x.name === f.name) ? 4.5 : 2.5} fill={features.some((x) => x.name === f.name) ? '#c0271a' : lit(f.lon) ? '#6d6a60' : '#4a4f5c'}>
                    <title>{f.name}</title>
                  </circle>
                  {features.some((x) => x.name === f.name) && (
                    <text x={p.x > 0 ? p.x - 4 : p.x + 4} y={p.y + 15} textAnchor={p.x > 0 ? 'end' : 'start'} fontSize="10" fontWeight="600" fill={lit(f.lon) ? '#7a1a10' : '#f0b8b0'}>{f.name}</text>
                  )}
                </g>
              );
            })}
        </svg>
        <div>
          <section aria-labelledby="sum-heading" className="border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">{m.phaseName}, {Math.round(m.illuminatedFraction * 100)}% lit</h2>
            <p className="mt-2">
              {features.length ? 'Best tonight along the terminator: ' : 'No major craters on the terminator tonight.'}
              {features.map((f, i) => `${i ? ', ' : ''}${f.name} (${f.edge})`).join('')}
              {features.length ? '.' : ''}
            </p>
            <p className="mt-2 text-sm text-muted">Red dots: craters near the sunrise or sunset line. Near full Moon, sunlight comes straight down and shadows vanish, so craters are hard to see.</p>
          </section>
          <h3 className="mt-6 text-xl">Seas in sunlight</h3>
          <p className="mt-1">{MOON_FEATURES.filter((f) => f.kind === 'sea' && lit(f.lon)).map((f) => f.name).join(', ') || 'None: it is near new Moon.'}</p>
        </div>
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why the terminator is the place to look</h2>
        <p className="mt-3">
          On the terminator the Sun is rising or setting for that part of the Moon, so even small hills and crater walls throw long black shadows. Watch the same crater
          on two nights and you will see it change. The dark “seas” are old lava plains; the bright highlands are older, battered crust.
        </p>
        <p className="mt-3">
          The map shows the Moon as seen from the northern hemisphere with north up; from the southern hemisphere it appears upside down. See the phase calendar on <Link to="/moon-calendar">the moon calendar</Link> and where the landers are on <Link to="/moon-landing-sites">Moon landing sites</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Lighting computed in your browser from the Moon’s phase with astronomy-engine; feature positions from the IAU Gazetteer of Planetary Nomenclature, rounded. Libration, the Moon’s slight wobble, is ignored.</p>
      </section>
    </div>
  );
}
