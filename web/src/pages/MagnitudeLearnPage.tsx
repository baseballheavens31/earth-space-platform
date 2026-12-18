import { Link } from 'react-router-dom';
import { GLOSSARY, MAGNITUDE_CLASSES } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { MagnitudeCalculator } from '../components/MagnitudeCalculator';
import { usePageTitle } from '../hooks/usePageTitle';

export default function MagnitudeLearnPage() {
  usePageTitle('What is earthquake magnitude?');
  return (
    <div className="max-w-5xl">
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Learn' }, { label: 'Earthquake magnitude' }]}
        title="What is earthquake magnitude?"
      />

      <section aria-labelledby="quick" className="border-l-4 border-trace-soft pl-6">
        <h2 id="quick" className="sr-only">
          The short answer
        </h2>
        <p className="font-display text-2xl leading-snug sm:text-3xl" style={{ fontWeight: 420 }}>
          Magnitude is a number for how big an earthquake is at its source. It is a logarithmic scale: each whole-number step up means about{' '}
          <strong>10 times</strong> more ground motion and about <strong>32 times</strong> more energy released.
        </p>
        <p className="mt-4 text-lg text-muted">
          So a magnitude 7 earthquake is not “a bit bigger” than a magnitude 6. It releases roughly 32 times as much energy.
        </p>
      </section>

      <section id="calculator" aria-labelledby="calc-heading" className="mt-16 scroll-mt-24">
        <h2 id="calc-heading" className="text-3xl">
          Compare two earthquakes
        </h2>
        <p className="mb-4 mt-1 text-muted">Enter two magnitudes to see how much more energy and ground motion one has than the other.</p>
        <MagnitudeCalculator />
      </section>

      <section id="classes" aria-labelledby="classes-heading" className="mt-16 scroll-mt-24">
        <h2 id="classes-heading" className="text-3xl">
          Magnitude classes and typical effects
        </h2>
        <p className="mb-3 mt-1 text-muted">
          USGS groups earthquakes into classes. The effects are generalised: depth, distance, local geology and building quality matter as
          much as magnitude.
        </p>
        <div
          className="overflow-x-auto rounded-xl border border-border"
          role="region"
          aria-label="Magnitude classes table, scrollable"
          tabIndex={0}
        >
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
            <caption className="sr-only">Earthquake magnitude classes</caption>
            <thead className="bg-surface-2 text-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">
                  Class
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Magnitude
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  Typical effects
                </th>
              </tr>
            </thead>
            <tbody>
              {MAGNITUDE_CLASSES.map((c) => (
                <tr key={c.id} className="border-t border-border bg-surface">
                  <th scope="row" className="px-3 py-2 font-medium">
                    {c.label}
                  </th>
                  <td className="px-3 py-2 tabular-nums">{c.rangeLabel}</td>
                  <td className="px-3 py-2 text-muted">{c.typicalEffects}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="why-logarithmic" aria-labelledby="log-heading" className="mt-16 scroll-mt-24">
        <h2 id="log-heading" className="text-3xl">
          Why the scale is logarithmic
        </h2>
        <p className="mt-2 text-muted">
          Earthquakes range from tremors only instruments can detect to ruptures along hundreds of kilometres of fault. A logarithmic scale
          fits that enormous range into a handful of numbers. The recorded ground motion at a station grows tenfold per magnitude step, and
          because energy grows faster than motion, energy increases by a factor of about 31.6 per step.
        </p>
        <p className="mt-2 text-muted">
          Modern magnitudes for medium and large earthquakes are usually <em>moment magnitudes</em>, which come from the physical size of
          the rupture rather than from how a particular instrument responded. Early automatic magnitudes are estimates and are often revised
          within hours.
        </p>
      </section>

      <section id="terms" aria-labelledby="terms-heading" className="mt-16 scroll-mt-24">
        <h2 id="terms-heading" className="text-3xl">
          Terms you will meet on earthquake pages
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {GLOSSARY.filter((g) => !g.topic).map((g) => (
            <div key={g.slug} id={g.slug} className="scroll-mt-24 border-t border-border pt-4">
              <dt className="font-display text-xl">{g.term}</dt>
              <dd className="mt-1">{g.quick}</dd>
              <dd className="mt-2 text-sm text-muted">{g.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-10 text-sm text-muted">
        Definitions here follow standard seismological usage and USGS documentation. Want to see the numbers on real events? Open the{' '}
        <Link to="/earthquakes">live earthquake monitor</Link>.
      </p>
    </div>
  );
}
