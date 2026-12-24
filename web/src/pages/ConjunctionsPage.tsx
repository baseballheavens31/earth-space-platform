import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { conjunctions, type Conjunction } from '../lib/batch8';

export default function ConjunctionsPage() {
  usePageTitle('Planet conjunctions calendar: when planets meet in the sky');
  const [list, setList] = useState<Conjunction[] | null>(null);
  useEffect(() => {
    // A few thousand position calculations: run after first paint so the page appears at once.
    const id = setTimeout(() => setList(conjunctions(new Date(), 730)), 30);
    return () => clearTimeout(id);
  }, []);
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(d);
  const visible = useMemo(() => (list ?? []).filter((c) => c.sunDeg >= 15), [list]);
  const hidden = (list ?? []).length - visible.length;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'The planets', to: '/planets' }, { label: 'Planet conjunctions' }]}
        title="Planet conjunctions calendar"
        lede="When two bright planets pass close together in the sky over the next two years, how close they get, and whether they will be far enough from the Sun to see."
      />

      {!list && <p className="mt-6">Working out planet positions…</p>}
      {list && (
        <>
          <section aria-labelledby="list-heading" className="mt-8">
            <h2 id="list-heading" className="text-2xl">
              {visible.length} close pairings you can see in the next two years
            </h2>
            <ol className="mt-3 max-w-3xl list-none p-0">
              {visible.map((c) => (
                <li key={`${c.a}-${c.b}-${c.date.getTime()}`} className="grid gap-1 border-t border-border py-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
                  <span className="font-display text-lg">{fmt(c.date)}</span>
                  <span>
                    <span className="font-medium">{c.a} and {c.b}</span>, {c.sepDeg < 1 ? `${(c.sepDeg * 60).toFixed(0)} arc-minutes apart (${c.sepDeg < 0.5 ? 'less than the width of the full Moon' : 'about two Moon-widths'})` : `${c.sepDeg.toFixed(1)}° apart`}
                    <span className="block text-sm text-muted">{c.sunDeg.toFixed(0)}° from the Sun: look {c.sunDeg < 35 ? 'low in twilight' : 'in a dark sky'}.</span>
                  </span>
                </li>
              ))}
            </ol>
            {hidden > 0 && <p className="mt-2 text-sm text-muted">{hidden} more happen too close to the Sun to see.</p>}
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What a conjunction is</h2>
        <p className="mt-3">
          The planets all travel close to the same path across the sky, the ecliptic, so from time to time a faster one overtakes a slower one and they appear side
          by side. They are not really close: they are just lined up from where we stand, often hundreds of millions of miles apart. Venus and Jupiter, the two
          brightest, make the most striking pairs. A whole hand at arm’s length covers about 20°, a finger about 1°.
        </p>
        <p className="mt-3">
          See where each planet is tonight on <Link to="/planets">the planets</Link> and when they seem to reverse on <Link to="/retrograde">retrograde dates</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Computed in your browser with astronomy-engine; separations are as seen from Earth’s centre. Pairs among Mercury, Venus, Mars, Jupiter and Saturn within 3°.</p>
      </section>
    </div>
  );
}
