import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { FaqSection } from '../components/PageFaq';
import { constellationFaq } from '../lib/constellationFaq';
import { bestMonth, constellationBySlug, constellations, projector, visibleLatitudes, type Constellation } from '../lib/constellations';
import NotFound from './NotFound';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { CONSTELLATION_MESSAGES } from '../i18n/messages/constellation';
import { conMonth, conName, conPath, conTitle } from '../i18n/constellationLocale';

function Chart({ c, label }: { c: Constellation; label: string }) {
  // Fit the figure: scale so the farthest star of the stick figure lands near the edge.
  const pts = [...c.lines.flat(), ...c.stars.slice(0, 15).map((s) => [s.ra, s.dec] as [number, number])];
  // Centre on the figure itself: average the points as unit vectors, so RA wrap-around at 0h is handled.
  const D = Math.PI / 180;
  let vx = 0,
    vy = 0,
    vz = 0;
  for (const [ra, dec] of c.lines.length ? c.lines.flat() : pts) {
    vx += Math.cos(dec * D) * Math.cos(ra * D);
    vy += Math.cos(dec * D) * Math.sin(ra * D);
    vz += Math.sin(dec * D);
  }
  const cRa = (Math.atan2(vy, vx) / D + 360) % 360,
    cDec = Math.atan2(vz, Math.hypot(vx, vy)) / D;
  const unit = projector(cRa, cDec, 1);
  const r = Math.max(0.05, ...pts.map(([ra, dec]) => Math.hypot(unit(ra, dec).x, unit(ra, dec).y)));
  const p = projector(cRa, cDec, 140 / r);
  return (
    <svg viewBox="-160 -160 320 320" className="w-full max-w-md rounded-2xl bg-[#070b16]" role="img" aria-label={label}>
      {c.lines.map((l, i) => (
        <polyline
          key={i}
          points={l
            .map(([ra, dec]) => {
              const q = p(ra, dec);
              return `${q.x.toFixed(1)},${q.y.toFixed(1)}`;
            })
            .join(' ')}
          fill="none"
          stroke="#8fb3e8"
          strokeOpacity="0.6"
          strokeWidth="1.2"
        />
      ))}
      {c.stars.map((s, i) => {
        const q = p(s.ra, s.dec);
        if (!q.front || Math.abs(q.x) > 158 || Math.abs(q.y) > 158) return null;
        return <circle key={i} cx={q.x} cy={q.y} r={Math.max(0.8, 4.2 - s.mag * 0.75)} fill="#f6f3e8" />;
      })}
      {c.stars
        .filter((s) => s.name)
        .slice(0, 4)
        .map((s) => {
          const q = p(s.ra, s.dec);
          return (
            <text key={s.name} x={q.x + 6} y={q.y - 6} fill="#e6e9f2" fontSize="11">
              {s.name}
            </text>
          );
        })}
    </svg>
  );
}

export default function ConstellationPage() {
  const { slug = '' } = useParams();
  const c = constellationBySlug(slug);
  const { locale, f } = useI18n();
  const m = CONSTELLATION_MESSAGES[locale];
  usePageTitle(c ? (locale === 'en' ? `${c.latin} constellation: how to find it` : conTitle(c, locale)) : 'Constellation not found');
  if (!c) return <NotFound />;
  const name = conName(c, locale);
  const month = conMonth(c, locale);
  const lat = (x: number) => `${Math.abs(Math.round(x))}° ${x >= 0 ? m.n : m.s}`;
  const mag = (x: number) => (locale === 'en' ? x.toFixed(1) : f.num(x, 1));
  const chart = '/sky-chart';
  const v = visibleLatitudes(c);
  const named = c.stars.filter((s) => s.name).slice(0, 6);
  const all = constellations();
  const i = all.findIndex((x) => x.abbr === c.abbr);
  const prev = all[(i + all.length - 1) % all.length]!,
    next = all[(i + 1) % all.length]!;
  const raH = c.ra / 15;

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: locale === 'en' ? '/' : `/${locale}` },
          { label: m.crumb, to: m.base },
          { label: locale === 'en' ? c.latin : name },
        ]}
        title={locale === 'en' ? `${c.latin}${c.english !== c.latin ? `, the ${c.english}` : ''}` : m.heading(name, c.latin)}
        lede={locale === 'en' ? `Where to find ${c.latin} in the sky, when it is best placed, and its brightest stars.` : m.lede}
      />

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,28rem)_1fr]">
        <Chart c={c} label={locale === 'en' ? `Star pattern of ${c.latin}, with north up.` : m.chartLabel(name)} />
        <section aria-labelledby="facts-heading">
          <h2 id="facts-heading" className="text-2xl">
            {m.glance}
          </h2>
          <dl className="mt-3 grid grid-cols-[11rem_minmax(0,1fr)] gap-y-2">
            {locale !== 'en' && (
              <>
                <dt className="text-muted">{m.latinName}</dt>
                <dd>{c.latin}</dd>
              </>
            )}
            <dt className="text-muted">{m.abbreviation}</dt>
            <dd>{c.abbr}</dd>
            <dt className="text-muted">{m.bestMonth}</dt>
            <dd>{month}</dd>
            <dt className="text-muted">{m.visibleFrom}</dt>
            <dd>{v.north >= 90 && v.south <= -90 ? m.everywhere : m.latRange(lat(v.north), lat(v.south))}</dd>
            <dt className="text-muted">{m.position}</dt>
            <dd>
              RA {Math.floor(raH)}h {Math.round((raH % 1) * 60)}m, Dec {c.dec > 0 ? '+' : ''}
              {Math.round(c.dec)}°
            </dd>
            <dt className="text-muted">{m.stars}</dt>
            <dd>{c.stars.length}</dd>
          </dl>
          {named.length > 0 && (
            <>
              <h3 className="mt-6 text-xl">{m.brightest}</h3>
              <ul className="mt-2 list-none p-0">
                {named.map((s) => (
                  <li key={s.name} className="flex justify-between gap-3 border-t border-border py-1.5">
                    <span>{s.name}</span>
                    <span className="tabular-nums text-muted">{m.magnitude(mag(s.mag))}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{locale === 'en' ? `Finding ${c.latin}` : m.findingHeading}</h2>
        <p className="mt-3">
          {locale === 'en'
            ? `${c.latin} is best seen on ${bestMonth(c.ra)} evenings, when it is highest in the sky around 9 pm${c.dec > 30 ? ', high in the north for northern observers' : c.dec < -30 ? ', low in the south or out of sight from much of the northern hemisphere' : ''}. It rises about four minutes earlier each night, so a month later it is in the same place two hours earlier. Use the`
            : m.finding(month, c.dec > 30 ? 'north' : c.dec < -30 ? 'south' : null)}{' '}
          <Link to={chart}>{m.chartLink}</Link>
          {m.inEnglish} {m.findingEnd}
        </p>
        <nav aria-label={m.others} className="mt-6 flex flex-wrap justify-between gap-3">
          <Link to={conPath(prev.slug, locale)}>← {locale === 'en' ? prev.latin : conName(prev, locale)}</Link>
          <Link to={m.base}>{m.allLink}</Link>
          <Link to={conPath(next.slug, locale)}>{locale === 'en' ? next.latin : conName(next, locale)} →</Link>
        </nav>
        <p className="mt-6 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
      {locale === 'en' && <FaqSection items={constellationFaq(c)} />}
    </div>
  );
}
