import { LY_PER_PC, SOLAR_SYSTEM, type PlanetSystem } from '../lib/serverCopies';
import { EXOPLANET_MESSAGES, type ExoplanetMessages } from '../i18n/messages/exoplanets';
import { formats, type Formats } from '../i18n/format';
import { useI18n } from '../i18n/useLocale';

type Words = ExoplanetMessages['systems'];

const W = 640;
const H = 34;
const L = 4;
const MIN = Math.log10(0.3);
const MAX = Math.log10(100_000);
const x = (days: number) => L + ((Math.log10(Math.min(Math.max(days, 0.3), 100_000)) - MIN) / (MAX - MIN)) * (W - 2 * L);
const r = (radius: number | null) => (radius === null ? 3 : Math.min(11, 2 + Math.sqrt(radius) * 2.2));
const yearWords = (d: number, w: Words = EXOPLANET_MESSAGES.en.systems, f: Formats = formats('en')) =>
  d < 2
    ? w.hours(String(Math.round(d * 24)))
    : d < 730
      ? w.days(d < 10 ? f.num(d, 1) : String(Math.round(d)))
      : w.years(f.num(d / 365.25, d < 3650 ? 1 : 0));
const TICK_DAYS = [1, 10, 100, 365.25, 3652, 36525];

function Strip({
  label,
  planets,
  colour,
  w,
  f,
  width,
}: {
  label: string;
  planets: { name: string; periodDays: number | null; radiusEarth: number | null }[];
  colour: string;
  w: Words;
  f: Formats;
  width: (r: string) => string;
}) {
  const known = planets.filter((p) => p.periodDays !== null);
  const words = known.map((p) => w.aYearOf(p.name, yearWords(p.periodDays!, w, f))).join('; ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 block w-full" role="img" aria-label={w.strip(label, words || w.noOrbits)}>
      <line x1={L} x2={W - L} y1={H / 2} y2={H / 2} stroke="currentColor" strokeOpacity="0.25" />
      {TICK_DAYS.map((d) => (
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
          <title>{`${p.name}: ${yearWords(p.periodDays!, w, f)}${p.radiusEarth !== null ? `,${width(f.num(p.radiusEarth, 1)).replace(/^ \((.*)\)$/, ' $1')}` : ''}`}</title>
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
  const { locale, f } = useI18n();
  const all = EXOPLANET_MESSAGES[locale];
  const w = all.systems;
  const strip = { w, f, width: all.width };
  const top = systems.filter((s) => s.planets.length >= 3).slice(0, 10);
  return (
    <section aria-labelledby="systems-heading" className="mt-12" id="planetary-systems">
      <h2 id="systems-heading" className="text-2xl">
        {w.heading}
      </h2>
      <p className="mt-2 max-w-3xl">{w.intro(f.int(multi), f.int(inMulti), f.int(total))}</p>
      {top.length === 0 && <p className="mt-3">{w.none}</p>}
      <div className="mt-5 max-w-3xl" id="systems-list">
        <div>
          <p className="text-sm">
            <span className="font-medium">{w.solarSystem}</span> <span className="text-muted">· {w.planets(8)}</span>
          </p>
          <Strip label={w.solarSystem} planets={SOLAR_SYSTEM.map((p, i) => ({ ...p, name: w.solarNames[i] ?? p.name }))} colour="var(--color-brand-land)" {...strip} />
        </div>
        {top.map((s) => (
          <div key={s.host} className="mt-3">
            <p className="text-sm">
              <span className="font-medium">{s.host}</span>{' '}
              <span className="text-muted">
                · {w.planets(s.planets.length)}
                {s.distancePc !== null ? ` · ${w.lightYears(f.int(Math.round(s.distancePc * LY_PER_PC)))}` : ''}
              </span>
            </p>
            <Strip label={s.host} planets={s.planets} colour="var(--color-accent)" {...strip} />
          </div>
        ))}
        <div className="relative mt-1 h-5 text-xs text-muted" aria-hidden="true">
          {TICK_DAYS.map((d, i) => (
            <span key={d} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${(x(d) / W) * 100}%` }}>
              {w.ticks[i]}
            </span>
          ))}
        </div>
        <p className="mt-1 text-center text-xs text-muted">{w.axis}</p>
      </div>
      <p className="mt-4 max-w-3xl text-sm text-muted">{w.note}</p>
    </section>
  );
}
