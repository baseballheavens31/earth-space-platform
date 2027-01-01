import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { FAINT, findParades, type Parade, type ParadeNight } from '../lib/planetParade';
import { useI18n } from '../i18n/useLocale';
import { twinFor } from '../i18n/twins';
import { ALIGNMENT_MESSAGES, type AlignmentMessages } from '../i18n/messages/alignment';
import { clockTime, homePath, intlOf, longDate, placeLabel, shortDate, SiteLink } from '../i18n/batches/t08Util';

const point = (az: number) => Math.round(az / 45) % 8;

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
function SkyView({ night, label, m }: { night: ParadeNight; label: string; m: AlignmentMessages }) {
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
            {m.points[point(az)]}
          </text>
        ))}
        {night.planets.map((p) => (
          <g key={p.name}>
            <circle cx={x(p.az)} cy={y(p.alt)} r={FAINT.has(p.name) ? 3 : Math.max(4, 8 - p.mag)} fill={COLORS[p.name]} />
            <text x={x(p.az)} y={FAINT.has(p.name) ? y(p.alt) + 20 : y(p.alt) - 12} textAnchor="middle" fill="#e6e9f2" fontSize="13">
              {m.names[p.name]}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="mt-1 text-sm text-muted">{m.figcaption}</figcaption>
    </figure>
  );
}

export default function PlanetaryAlignmentPage() {
  const { locale } = useI18n();
  const m = ALIGNMENT_MESSAGES[locale];
  usePageTitle(m.tab);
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
  const date = (d: Date) => longDate(locale, d, tz);
  const short = (d: Date) => shortDate(locale, d, tz);
  const clock = (d: Date) => clockTime(locale, d, tz);
  // "Feb 4 – 11, 2027", "Nov 4, 2027 – Jan 26, 2028": the year shows, and a range across New Year reads right.
  const range = (a: Date, b: Date) =>
    new Intl.DateTimeFormat(intlOf(locale), { month: 'short', day: 'numeric', year: 'numeric', ...(tz ? { timeZone: tz } : {}) }).formatRange(a, b);
  const current = parades.find((p) => p.to.getTime() >= nowMs - 86_400_000) ?? null;
  const biggest = parades.reduce<Parade | null>(
    (a, p) => (!a || p.most > a.most || (p.most === a.most && p.bright > a.bright) ? p : a),
    null,
  );
  const where = mounted ? placeLabel(place, locale) : m.defaultWhere;
  const describe = (p: Parade) => {
    const bright = p.peak.planets.filter((x) => !FAINT.has(x.name));
    const faint = p.peak.planets.filter((x) => FAINT.has(x.name));
    return m.describe(
      bright.map((x) => ({ name: m.names[x.name], low: x.alt < 10 })),
      faint.map((x) => m.names[x.name]),
    );
  };

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: homePath(locale) },
          { label: m.planets, to: twinFor('/planets', locale) ?? '/planets' },
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {current && (
        <section aria-labelledby="next-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
          <h2 id="next-heading" className="text-sm font-medium text-muted">
            {m.heading(current.from.getTime() <= nowMs, where)}
          </h2>
          <p className="mt-1 font-display text-3xl" id="next-parade">
            {m.headline(current.most, current.session, short(current.from), short(current.to))}
          </p>
          <p className="mt-2">{m.best(date(current.peak.time), current.session, clock(current.peak.time), describe(current))}</p>
          <SkyView
            night={current.peak}
            m={m}
            label={m.skyLabel(
              clock(current.peak.time),
              date(current.peak.time),
              current.peak.planets.map((p) => ({ name: m.names[p.name], alt: p.alt, dir: point(p.az) })),
            )}
          />
        </section>
      )}
      {!current && <p className="mt-8 text-lg">{m.none(where)}</p>}

      {parades.length > 0 && (
        <section aria-labelledby="list-heading" className="mt-12">
          <h2 id="list-heading" className="text-3xl">
            {m.listHeading}
          </h2>
          <p className="mt-2 max-w-3xl text-muted">
            {m.listIntro(where)}
            {biggest && m.biggest(biggest.most, biggest.session, date(biggest.peak.time))}
          </p>
          <ol className="mt-5 list-none p-0" id="parade-list">
            {parades.map((p) => (
              <li
                key={`${p.session}${p.from.toISOString()}`}
                className="grid gap-1 border-t border-border py-3 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-6"
              >
                <div>
                  <p className="font-medium">
                    {range(p.from, p.to)}
                  </p>
                  <p className="text-sm text-muted">
                    {m.sessionLabel[p.session]} · {m.upTo(p.most)}
                  </p>
                </div>
                <div>
                  <p>{m.rowBest(short(p.peak.time), clock(p.peak.time), describe(p))}</p>
                  <p className="text-sm text-muted">{m.look(p.peak.planets.map((x) => ({ name: m.names[x.name], dir: point(x.az) })))}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="why-heading" className="mt-14 max-w-prose">
        <h2 id="why-heading" className="text-3xl">
          {m.whyHeading}
        </h2>
        <p className="mt-3">{m.why[0]}</p>
        <p className="mt-3">{m.why[1]}</p>
        <h3 className="mt-8 font-display text-2xl">{m.tipsHeading}</h3>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          {m.tips.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="mt-6">
          {m.seeBefore}
          <SiteLink to="/planetary-positions" locale={locale}>
            {m.positionsLink}
          </SiteLink>
          {m.seeMid}
          <SiteLink to="/sky-tonight" locale={locale}>
            {m.tonightLink}
          </SiteLink>
          {m.seeMid2}
          <SiteLink to="/planet-conjunctions" locale={locale}>
            {m.conjunctionsLink}
          </SiteLink>
          {m.seeEnd}
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
    </div>
  );
}
