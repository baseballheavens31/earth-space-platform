import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { bestMonth, constellations, visibleLatitudes } from '../lib/constellations';

const FILTERS = [
  { id: 'all', label: 'All 88' },
  { id: 'north', label: 'Seen from mid-northern latitudes' },
  { id: 'south', label: 'Southern sky' },
  { id: 'zodiac', label: 'Along the Sun’s path (zodiac)' },
] as const;
const ZODIAC = new Set(['Ari', 'Tau', 'Gem', 'Cnc', 'Leo', 'Vir', 'Lib', 'Sco', 'Oph', 'Sgr', 'Cap', 'Aqr', 'Psc']);

export default function ConstellationsPage() {
  usePageTitle('All 88 constellations: when and where to see each one');
  const [f, setF] = useState<(typeof FILTERS)[number]['id']>('all');
  const all = useMemo(() => constellations(), []);
  const shown = all.filter((c) => {
    const v = visibleLatitudes(c);
    return f === 'all' || (f === 'north' && v.north >= 40) || (f === 'south' && c.dec < -30) || (f === 'zodiac' && ZODIAC.has(c.abbr));
  });

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Star chart', to: '/sky-chart' }, { label: 'Constellations' }]}
        title="The 88 constellations"
        lede="Every constellation recognized by the International Astronomical Union: what it is called, its brightest stars, the best month to see it in the evening and how far north or south you can see it from."
      />

      <div role="group" aria-label="Show" className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((x) => (
          <button key={x.id} type="button" aria-pressed={f === x.id} onClick={() => setF(x.id)} className={`rounded-lg border px-3 py-1.5 ${f === x.id ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
            {x.label}
          </button>
        ))}
      </div>

      <ul className="mt-6 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => (
          <li key={c.abbr} className="rounded-xl border border-border bg-surface px-4 py-3">
            <Link to={`/constellations/${c.slug}`} className="font-medium">{c.latin}</Link>
            {c.english !== c.latin && <span className="text-muted"> · {c.english}</span>}
            <span className="block text-sm text-muted">
              Best in {bestMonth(c.ra)} evenings{c.stars[0]?.name ? `; brightest star ${c.stars[0].name}` : ''}
            </span>
          </li>
        ))}
      </ul>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What a constellation is</h2>
        <p className="mt-3">
          A constellation is an area of the sky, not just a star pattern. In 1922 the International Astronomical Union settled on 88, and in 1930 drew official
          borders so every point in the sky belongs to exactly one. Many come from ancient Greek and Babylonian star lore; the far-southern ones were named by
          European navigators and astronomers in the 1500s to 1700s. The stars in a constellation are usually at very different distances from us.
        </p>
        <p className="mt-3">
          See tonight’s sky on the <Link to="/sky-chart">star chart</Link>, and the stars themselves on <Link to="/brightest-stars">the brightest stars</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Star and line data: d3-celestial (BSD-3), stars to magnitude 5. Boundaries from the IAU, via astronomy-engine.</p>
      </section>
    </div>
  );
}
