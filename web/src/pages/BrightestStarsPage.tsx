import { Link } from 'react-router-dom';
import * as A from 'astronomy-engine';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { constellations, LATIN } from '../lib/constellations';
import sky from '../data/sky.json';

type Star = [number, number, number, number, string?];

// Distances in light years, rounded from Hipparcos and Gaia measurements; "about" where estimates disagree.
const DIST: Record<string, [number, boolean]> = {
  Sirius: [8.6, false], Canopus: [310, true], Arcturus: [37, false], Vega: [25, false], Capella: [43, false], Rigel: [860, true],
  Procyon: [11.5, false], Achernar: [139, false], Betelgeuse: [550, true], Hadar: [390, true], Altair: [16.7, false], Acrux: [320, true],
  Aldebaran: [65, false], Antares: [550, true], Spica: [250, true], Pollux: [34, false], Fomalhaut: [25, false], Deneb: [2600, true],
  Mimosa: [280, true], Regulus: [79, false], Adhara: [430, true], Castor: [51, false], Shaula: [570, true], Gacrux: [88, false],
  Bellatrix: [250, true], Elnath: [134, false], Miaplacidus: [113, false], Alnilam: [1300, true], 'Rigil Kentaurus': [4.4, false], Polaris: [430, true],
};

// What a B−V colour index means to the eye.
const color = (bv: number) => (bv < 0 ? 'blue-white' : bv < 0.3 ? 'white' : bv < 0.6 ? 'yellow-white' : bv < 1.0 ? 'yellow' : bv < 1.4 ? 'orange' : 'red-orange');
const dot = (bv: number) => (bv < 0 ? '#a9c4ff' : bv < 0.3 ? '#e8efff' : bv < 0.6 ? '#fff6e0' : bv < 1.0 ? '#ffe6a8' : bv < 1.4 ? '#ffc27a' : '#ff9a5c');

export default function BrightestStarsPage() {
  usePageTitle('The brightest stars in the night sky');
  const cons = constellations();
  const top = (sky as unknown as { stars: Star[] }).stars.filter((s) => s[4]).sort((a, b) => a[2] - b[2]).slice(0, 25);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Constellations', to: '/constellations' }, { label: 'Brightest stars' }]}
        title="The brightest stars in the night sky"
        lede="The 25 brightest stars you can see, in order: how bright, what colour, how far away, and which constellation to find each in."
      />

      <ol className="mt-8 max-w-3xl list-none p-0">
        {top.map((s, i) => {
          const abbr = A.Constellation(s[0] / 15, s[1]).symbol;
          const c = cons.find((x) => x.abbr === abbr);
          const d = DIST[s[4]!];
          return (
            <li key={s[4]} className="grid grid-cols-[2.5rem_1.5rem_minmax(0,1fr)] items-start gap-3 border-t border-border py-3">
              <span className="font-display text-2xl text-muted">{i + 1}</span>
              <span className="mt-1.5 inline-block h-4 w-4 rounded-full" style={{ background: dot(s[3]), boxShadow: `0 0 8px ${dot(s[3])}` }} aria-hidden="true" />
              <span>
                <span className="font-medium">{s[4]}</span> <span className="text-muted">in {c ? <Link to={`/constellations/${c.slug}`}>{c.latin}</Link> : LATIN[abbr] ?? abbr}</span>
                <span className="block text-sm">
                  Magnitude {s[2].toFixed(2)}, {color(s[3])}
                  {d ? `, ${d[1] ? 'about ' : ''}${d[0] < 20 ? d[0] : Math.round(d[0]).toLocaleString('en-US')} light years away` : ''}.
                </span>
              </span>
            </li>
          );
        })}
      </ol>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Bright is not the same as close</h2>
        <p className="mt-3">
          A star’s brightness in our sky depends on how much light it gives off and how far away it is. Sirius is bright mainly because it is close, under nine light
          years. Rigel and Deneb are hundreds or thousands of light years away and look bright because they are tens of thousands of times more luminous than the
          Sun. The planets Venus and Jupiter, and often Mars, outshine every star.
        </p>
        <p className="mt-3">
          Magnitudes run backwards: lower is brighter, and each step is about 2.5 times. Colour shows temperature: blue-white stars are hottest, red-orange coolest.
          See which are closest on <Link to="/nearest-stars">the nearest stars</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Brightness and colour from the d3-celestial catalogue (BSD-3); distances rounded from Hipparcos and Gaia. Rigil Kentaurus (Alpha Centauri) is listed under its proper name.</p>
      </section>
    </div>
  );
}
