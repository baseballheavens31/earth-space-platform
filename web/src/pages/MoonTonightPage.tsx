import { useEffect, useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { moonState } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { MOON_FEATURES, nearTerminator, subsolarSelenographic } from '../lib/batch11';
import { eveningOf, flip, terminatorNights } from '../lib/moonNights';

const R = 160;
const D = Math.PI / 180;

export default function MoonTonightPage() {
  usePageTitle('Moon map tonight: craters and seas to see along the terminator');
  const nowMs = useNow(30 * 60_000);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [sp, setSp] = useSearchParams();
  const dateId = useId();
  const southId = useId();
  const picked = eveningOf(sp.get('d') ?? '');
  const pickedMs = picked?.getTime() ?? null;
  const south = sp.get('view') === 'south';
  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(sp);
    if (v) next.set(k, v);
    else next.delete(k);
    setSp(next, { replace: true });
  };
  const now = useMemo(() => (pickedMs !== null ? new Date(pickedMs) : new Date(nowMs)), [nowMs, pickedMs]);
  const pad = (n: number) => String(n).padStart(2, '0');
  const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const nightWord = picked ? new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(picked) : null;
  // The week ahead, at 9 pm each evening from the chosen night (or tonight).
  const weekStart = useMemo(() => {
    const base = pickedMs !== null ? new Date(pickedMs) : new Date(nowMs);
    return new Date(base.getFullYear(), base.getMonth(), base.getDate(), 21, 0).getTime();
  }, [pickedMs, Math.floor(nowMs / 3_600_000)]);
  const week = useMemo(() => (mounted ? terminatorNights(new Date(weekStart), 7) : []), [mounted, weekStart]);
  const dayFmt = (d: Date) => new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(d);
  const ls = subsolarSelenographic(now);
  const m = moonState(now);
  const features = mounted ? nearTerminator(now) : [];
  // Lit area: points on the near side within 90° of the subsolar point, as an outline sampled around the disc.
  const litPath = useMemo(() => {
    const pts: string[] = [];
    for (let lat = -90; lat <= 90; lat += 3) {
      // Terminator longitude east of the subsolar point is ls ± 90°; clamp to the visible hemisphere (|lon| ≤ 90).
      const lon = Math.max(-90, Math.min(90, ls + 90));
      const p = flip({ x: R * Math.cos(lat * D) * Math.sin(lon * D), y: -R * Math.sin(lat * D) }, south);
      pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    }
    for (let lat = 90; lat >= -90; lat -= 3) {
      const lon = Math.max(-90, Math.min(90, ls - 90));
      const p = flip({ x: R * Math.cos(lat * D) * Math.sin(lon * D), y: -R * Math.sin(lat * D) }, south);
      pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    }
    return `M${pts.join('L')}Z`;
  }, [ls, south]);
  const xy = (lat: number, lon: number) => flip({ x: R * Math.cos(lat * D) * Math.sin(lon * D), y: -R * Math.sin(lat * D) }, south);
  const lit = (lon: number) => Math.cos((lon - ls) * D) > 0;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Moon calendar', to: '/moon-calendar' }, { label: 'Moon map tonight' }]}
        title="Moon map tonight"
        lede="Which seas and craters are in sunlight on the Moon tonight, and which sit on the terminator, the line between day and night, where long shadows make them stand out in binoculars or a small telescope."
      />

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,24rem)_1fr]">
        <svg viewBox={`${-R - 12} ${-R - 12} ${2 * R + 24} ${2 * R + 24}`} className="w-full" role="img" aria-label={`The Moon tonight, ${Math.round(m.illuminatedFraction * 100)}% lit, with seas and craters marked. ${south ? 'South up, as seen from the southern hemisphere.' : 'North up, as seen from the northern hemisphere.'}`}>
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
          <div className="mb-5 flex flex-wrap items-end gap-3">
            <label htmlFor={dateId} className="flex flex-col text-sm">
              Another night (map at 9 pm your time)
              <input id={dateId} type="date" min="1900-01-01" max="2100-12-31" value={picked ? ymd(picked) : mounted ? ymd(new Date(nowMs)) : ''} onChange={(e) => setParam('d', e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2 text-base" />
            </label>
            {picked && (
              <button type="button" onClick={() => setParam('d', '')} className="rounded-lg border border-border px-3 py-2">
                Back to tonight
              </button>
            )}
            <span className="flex items-center gap-2 py-2">
              <input id={southId} type="checkbox" checked={south} onChange={(e) => setParam('view', e.target.checked ? 'south' : '')} className="h-4 w-4" />
              <label htmlFor={southId}>Southern hemisphere view (south up)</label>
            </span>
          </div>
          <section aria-labelledby="sum-heading" aria-live="polite" className="border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">{nightWord ? `${nightWord}: ` : ''}{m.phaseName}, {Math.round(m.illuminatedFraction * 100)}% lit</h2>
            <p className="mt-2">
              {features.length ? `Best ${nightWord ? 'that night' : 'tonight'} along the terminator: ` : `No major craters on the terminator ${nightWord ? 'that night' : 'tonight'}.`}
              {features.map((f, i) => `${i ? ', ' : ''}${f.name} (${f.edge})`).join('')}
              {features.length ? '.' : ''}
            </p>
            <p className="mt-2 text-sm text-muted">Red dots: craters near the sunrise or sunset line. Near full Moon, sunlight comes straight down and shadows vanish, so craters are hard to see.</p>
          </section>
          <h3 className="mt-6 text-xl">Seas in sunlight</h3>
          <p className="mt-1">{MOON_FEATURES.filter((f) => f.kind === 'sea' && lit(f.lon)).map((f) => f.name).join(', ') || 'None: it is near new Moon.'}</p>
        </div>
      </div>

      {week.length > 0 && (
        <section aria-labelledby="week-heading" className="mt-12">
          <h2 id="week-heading" className="text-2xl">The week ahead on the terminator</h2>
          <p className="mt-2 max-w-prose">Each evening at 9 pm the line moves about 12° across the Moon, so a different set of craters stands out every night.</p>
          <ul className="mt-3 max-w-3xl list-none p-0">
            {week.map((n) => (
              <li key={n.time.getTime()} className="grid gap-1 border-t border-border py-2 sm:grid-cols-[9rem_12rem_minmax(0,1fr)]">
                <span className="font-medium">{dayFmt(n.time)}</span>
                <span>
                  {n.phaseName}, {Math.round(n.lit * 100)}%
                </span>
                <span>{n.craters.length ? n.craters.map((c) => `${c.name} (${c.edge})`).join(', ') : n.lit > 0.95 ? 'Full Moon: no shadows' : n.lit < 0.05 ? 'New Moon: not visible' : 'No major craters on the line'}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why the terminator is the place to look</h2>
        <p className="mt-3">
          On the terminator the Sun is rising or setting for that part of the Moon, so even small hills and crater walls throw long black shadows. Watch the same crater
          on two nights and you will see it change. The dark “seas” are old lava plains; the bright highlands are older, battered crust.
        </p>
        <p className="mt-3">
          The map shows the Moon as seen from the northern hemisphere with north up; from the southern hemisphere it appears upside down, so tick the southern view to turn it. Through a telescope with a star diagonal it is also mirrored. See the phase calendar on <Link to="/moon-calendar">the moon calendar</Link> and where the landers are on <Link to="/moon-landing-sites">Moon landing sites</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Lighting computed in your browser from the Moon’s phase with astronomy-engine; feature positions from the IAU Gazetteer of Planetary Nomenclature, rounded. Libration, the Moon’s slight wobble, is ignored.</p>
      </section>
    </div>
  );
}
