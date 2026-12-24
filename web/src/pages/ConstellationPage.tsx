import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { bestMonth, constellationBySlug, constellations, projector, visibleLatitudes, type Constellation } from '../lib/constellations';
import NotFound from './NotFound';

const lat = (v: number) => `${Math.abs(Math.round(v))}° ${v >= 0 ? 'N' : 'S'}`;

function Chart({ c }: { c: Constellation }) {
  // Fit the figure: scale so the farthest star of the stick figure lands near the edge.
  const pts = [...c.lines.flat(), ...c.stars.slice(0, 15).map((s) => [s.ra, s.dec] as [number, number])];
  // Centre on the figure itself: average the points as unit vectors, so RA wrap-around at 0h is handled.
  const D = Math.PI / 180;
  let vx = 0, vy = 0, vz = 0;
  for (const [ra, dec] of c.lines.length ? c.lines.flat() : pts) {
    vx += Math.cos(dec * D) * Math.cos(ra * D);
    vy += Math.cos(dec * D) * Math.sin(ra * D);
    vz += Math.sin(dec * D);
  }
  const cRa = ((Math.atan2(vy, vx) / D) + 360) % 360, cDec = Math.atan2(vz, Math.hypot(vx, vy)) / D;
  const unit = projector(cRa, cDec, 1);
  const r = Math.max(0.05, ...pts.map(([ra, dec]) => Math.hypot(unit(ra, dec).x, unit(ra, dec).y)));
  const p = projector(cRa, cDec, 140 / r);
  return (
    <svg viewBox="-160 -160 320 320" className="w-full max-w-md rounded-2xl bg-[#070b16]" role="img" aria-label={`Star pattern of ${c.latin}, with north up.`}>
      {c.lines.map((l, i) => (
        <polyline key={i} points={l.map(([ra, dec]) => { const q = p(ra, dec); return `${q.x.toFixed(1)},${q.y.toFixed(1)}`; }).join(' ')} fill="none" stroke="#8fb3e8" strokeOpacity="0.6" strokeWidth="1.2" />
      ))}
      {c.stars.map((s, i) => {
        const q = p(s.ra, s.dec);
        if (!q.front || Math.abs(q.x) > 158 || Math.abs(q.y) > 158) return null;
        return <circle key={i} cx={q.x} cy={q.y} r={Math.max(0.8, 4.2 - s.mag * 0.75)} fill="#f6f3e8" />;
      })}
      {c.stars.filter((s) => s.name).slice(0, 4).map((s) => {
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
  usePageTitle(c ? `${c.latin} constellation: how to find it` : 'Constellation not found');
  if (!c) return <NotFound />;
  const v = visibleLatitudes(c);
  const named = c.stars.filter((s) => s.name).slice(0, 6);
  const all = constellations();
  const i = all.findIndex((x) => x.abbr === c.abbr);
  const prev = all[(i + all.length - 1) % all.length]!, next = all[(i + 1) % all.length]!;
  const raH = c.ra / 15;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Constellations', to: '/constellations' }, { label: c.latin }]}
        title={`${c.latin}${c.english !== c.latin ? `, the ${c.english}` : ''}`}
        lede={`Where to find ${c.latin} in the sky, when it is best placed, and its brightest stars.`}
      />

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,28rem)_1fr]">
        <Chart c={c} />
        <section aria-labelledby="facts-heading">
          <h2 id="facts-heading" className="text-2xl">At a glance</h2>
          <dl className="mt-3 grid grid-cols-[11rem_minmax(0,1fr)] gap-y-2">
            <dt className="text-muted">Abbreviation</dt>
            <dd>{c.abbr}</dd>
            <dt className="text-muted">Best evening month</dt>
            <dd>{bestMonth(c.ra)}</dd>
            <dt className="text-muted">Fully visible from</dt>
            <dd>{v.north >= 90 && v.south <= -90 ? 'everywhere on Earth' : `${lat(v.north)} to ${lat(v.south)}`}</dd>
            <dt className="text-muted">Position (centre)</dt>
            <dd>RA {Math.floor(raH)}h {Math.round((raH % 1) * 60)}m, Dec {c.dec > 0 ? '+' : ''}{Math.round(c.dec)}°</dd>
            <dt className="text-muted">Stars to magnitude 5</dt>
            <dd>{c.stars.length}</dd>
          </dl>
          {named.length > 0 && (
            <>
              <h3 className="mt-6 text-xl">Brightest named stars</h3>
              <ul className="mt-2 list-none p-0">
                {named.map((s) => (
                  <li key={s.name} className="flex justify-between gap-3 border-t border-border py-1.5">
                    <span>{s.name}</span>
                    <span className="tabular-nums text-muted">magnitude {s.mag.toFixed(1)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Finding {c.latin}</h2>
        <p className="mt-3">
          {c.latin} is best seen on {bestMonth(c.ra)} evenings, when it is highest in the sky around 9 pm{c.dec > 30 ? ', high in the north for northern observers' : c.dec < -30 ? ', low in the south or out of sight from much of the northern hemisphere' : ''}.
          It rises about four minutes earlier each night, so a month later it is in the same place two hours earlier. Use the <Link to="/sky-chart">star chart</Link> to see exactly where it is from your location tonight.
        </p>
        <nav aria-label="Other constellations" className="mt-6 flex flex-wrap justify-between gap-3">
          <Link to={`/constellations/${prev.slug}`}>← {prev.latin}</Link>
          <Link to="/constellations">All 88 constellations</Link>
          <Link to={`/constellations/${next.slug}`}>{next.latin} →</Link>
        </nav>
        <p className="mt-6 text-sm text-muted">Stars to magnitude 5 and stick figures from d3-celestial (BSD-3); boundaries from the IAU via astronomy-engine. Chart is a simple projection with north up and east to the left, as in the sky.</p>
      </section>
    </div>
  );
}
