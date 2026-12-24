import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { LEAP_SECONDS } from '../lib/batch9';

export default function LeapSecondsPage() {
  usePageTitle('Leap seconds and Earth’s rotation: why they are ending');
  const byYear = LEAP_SECONDS.reduce<Record<string, number>>((a, d) => ({ ...a, [d.slice(0, 4)]: (a[d.slice(0, 4)] ?? 0) + 1 }), {});
  const years = Array.from({ length: 2026 - 1972 + 1 }, (_, i) => String(1972 + i));
  const fmt = (iso: string) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Seasons', to: '/seasons' }, { label: 'Leap seconds' }]}
        title="Leap seconds and Earth’s rotation"
        lede="Atomic clocks keep perfect time, but Earth’s spin does not. Since 1972, 27 extra seconds have been added to keep clocks in step with the planet. Now the world has voted to stop."
      />

      <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="sum-heading" className="text-2xl">No leap second since 2016, and none to come</h2>
        <ul className="mt-3 list-disc pl-5">
          <li>27 leap seconds have been added since 1972, the last on December 31, 2016.</li>
          <li>The international timekeeping service (IERS) confirmed there will be none at the end of 2026.</li>
          <li>In October 2026 the General Conference on Weights and Measures voted to stop inserting leap seconds; from May 20, 2027, UTC runs continuously and is allowed to drift much further from Earth’s rotation.</li>
        </ul>
      </section>

      <section aria-labelledby="years-heading" className="mt-10">
        <h2 id="years-heading" className="text-2xl">Every leap second</h2>
        <div className="mt-4 flex max-w-3xl flex-wrap gap-1" role="img" aria-label={`Leap seconds by year, 1972 to 2026: ${LEAP_SECONDS.length} in all.`}>
          {years.map((y) => (
            <span key={y} title={`${y}: ${byYear[y] ?? 0}`} className={`flex h-8 w-8 items-center justify-center rounded text-[10px] ${byYear[y] ? 'bg-trace text-white' : 'border border-border text-muted'}`}>
              {y.slice(2)}
            </span>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">Filled squares: years with a leap second (1972 had two).</p>
        <details className="mt-4 max-w-3xl">
          <summary className="cursor-pointer">List all {LEAP_SECONDS.length} dates</summary>
          <p className="mt-2">{LEAP_SECONDS.map(fmt).join(' · ')}</p>
        </details>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why Earth’s day is not exactly 24 hours</h2>
        <p className="mt-3">
          Tides slowly brake Earth’s spin, lengthening the day by about 2 milliseconds a century, but the planet also speeds up and slows down by tiny amounts as
          the molten core, oceans, atmosphere and ice shift. In the 1970s days ran a few milliseconds long, so seconds piled up quickly. Since about 2020 Earth has
          been spinning slightly faster, which is why no leap second has been needed, and why a first-ever negative leap second had been discussed.
        </p>
        <p className="mt-3">
          Leap seconds caused real trouble: computer systems that could not handle a minute with 61 seconds crashed websites and airline systems in 2012. Under the new rule, the gap between
          atomic time and Earth’s rotation will be allowed to grow, and corrected far less often.
        </p>
        <p className="mt-3">
          See how Earth’s tilt makes the seasons on <Link to="/seasons">the seasons</Link>, and today’s light on <Link to="/sunrise-sunset">sunrise and sunset</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Sources: IERS Bulletin C 72 (July 2026); Resolution 5 of the 28th CGPM (2026) and the CIPM decision fixing 20 May 2027 (BIPM); leap-second dates from IERS.</p>
      </section>
    </div>
  );
}
