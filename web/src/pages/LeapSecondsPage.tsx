import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { LEAP_SECONDS } from '../lib/batch9';
import { gpsMinusUtc, LEAP_TABLE, leapSecondsBetween, taiMinusUtc } from '../lib/leapSeconds';

const clockFmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'UTC' });

export default function LeapSecondsPage() {
  usePageTitle('Leap seconds and Earth’s rotation: why they are ending');
  const nowMs = useNow(1000);
  const now = new Date(nowMs);
  const tai = taiMinusUtc(now) ?? 37;
  const gps = gpsMinusUtc(now) ?? 18;
  const birthId = useId();
  const [birth, setBirth] = useState('');
  const birthDate = /^\d{4}-\d{2}-\d{2}$/.test(birth) ? new Date(`${birth}T12:00:00Z`) : null;
  const lived = birthDate && birthDate.getTime() < nowMs ? leapSecondsBetween(birthDate, now) : null;
  const byYear = LEAP_SECONDS.reduce<Record<string, number>>((a, d) => ({ ...a, [d.slice(0, 4)]: (a[d.slice(0, 4)] ?? 0) + 1 }), {});
  const lastYear = Math.max(2026, now.getUTCFullYear());
  const years = Array.from({ length: lastYear - 1972 + 1 }, (_, i) => String(1972 + i));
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
          <li>On October 15, 2026 the General Conference on Weights and Measures voted to stop inserting leap seconds; from May 20, 2027, UTC runs continuously and is allowed to drift up to an hour from Earth’s rotation, enough for several centuries.</li>
        </ul>
      </section>

      <section aria-labelledby="clocks-heading" className="mt-10">
        <h2 id="clocks-heading" className="text-2xl">Atomic time, GPS time and UTC right now</h2>
        <dl className="mt-4 grid max-w-3xl gap-4 sm:grid-cols-3">
          {(
            [
              ['UTC', 0, 'World clock time, with the 27 leap seconds'],
              ['GPS time', gps, `No leap seconds since 1980: ${gps} s ahead of UTC`],
              ['TAI (atomic time)', tai, `No leap seconds ever: ${tai} s ahead of UTC`],
            ] as const
          ).map(([label, off, note]) => (
            <div key={label} className="rounded-2xl border border-border bg-surface p-4">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-1 font-display text-3xl tabular-nums">{clockFmt.format(new Date(nowMs + off * 1000))}</dd>
              <dd className="mt-1 text-sm text-muted">{note}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 max-w-prose text-sm text-muted">
          Read from your device’s clock, which may be a little off. TAI is the average of about 450 atomic clocks round the world; UTC is TAI minus {tai} seconds;
          GPS satellites keep TAI minus 19 seconds and broadcast the difference to UTC so receivers can show local time.
        </p>
      </section>

      <section aria-labelledby="life-heading" className="mt-10">
        <h2 id="life-heading" className="text-2xl">How many leap seconds have you lived through?</h2>
        <form className="mt-3" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor={birthId} className="block text-sm font-medium">Your birthday</label>
          <input id={birthId} type="date" value={birth} max={now.toISOString().slice(0, 10)} onChange={(e) => setBirth(e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2" />
        </form>
        <p className="mt-3 text-lg" aria-live="polite">
          {lived === null
            ? 'Enter a date to count the extra seconds added to the world’s clocks since then.'
            : lived === 0
              ? 'None: the last leap second was added on December 31, 2016.'
              : `${lived} leap second${lived === 1 ? '' : 's'}: your life so far has been ${lived} second${lived === 1 ? '' : 's'} longer than the clocks’ count of days alone.`}
        </p>
      </section>

      <section aria-labelledby="years-heading" className="mt-10">
        <h2 id="years-heading" className="text-2xl">Every leap second</h2>
        <div className="mt-4 flex max-w-3xl flex-wrap gap-1" role="img" aria-label={`Leap seconds by year, 1972 to ${lastYear}: ${LEAP_SECONDS.length} in all.`}>
          {years.map((y) => (
            <span key={y} title={`${y}: ${byYear[y] ?? 0}`} className={`flex h-8 w-8 items-center justify-center rounded text-[10px] ${byYear[y] ? 'bg-trace text-white' : 'border border-border text-muted'}`}>
              {y.slice(2)}
            </span>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">Filled squares: years with a leap second (1972 had two).</p>
        <details className="mt-4 max-w-3xl">
          <summary className="cursor-pointer">Table of all {LEAP_SECONDS.length} leap seconds, with the running total</summary>
          <div className="mt-3 overflow-x-auto" role="region" aria-label="Leap second table, scrolls sideways on small screens" tabIndex={0}>
            <table className="w-full min-w-[28rem] text-left">
              <caption className="sr-only">Each leap second, when it took effect, and TAI minus UTC afterwards</caption>
              <thead className="text-sm text-muted">
                <tr>
                  <th scope="col" className="py-2 pr-3 font-medium">#</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Added at 23:59:60 UTC on</th>
                  <th scope="col" className="py-2 pr-3 font-medium">TAI − UTC from then</th>
                  <th scope="col" className="py-2 font-medium">GPS − UTC</th>
                </tr>
              </thead>
              <tbody>
                {LEAP_TABLE.map((l, i) => {
                  const g = gpsMinusUtc(l.effective);
                  return (
                    <tr key={l.date} className="border-t border-border">
                      <td className="py-1.5 pr-3 tabular-nums">{i + 1}</td>
                      <th scope="row" className="py-1.5 pr-3 font-normal">{fmt(l.date)}</th>
                      <td className="py-1.5 pr-3 tabular-nums">{l.taiMinusUtc} s</td>
                      <td className="py-1.5 tabular-nums">{g === null ? '—' : `${g} s`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-sm text-muted">TAI − UTC was 10 s when the system began on January 1, 1972. GPS time began on January 6, 1980.</p>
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
          A leap second is added as an extra second after 23:59:59 UTC, so the clock reads 23:59:60 before midnight. Because it happens at the same instant
          everywhere, the last one, in 2016, came at 6:59:60 p.m. on December 31 in New York and at 8:59:60 a.m. on January 1 in Tokyo.
        </p>
        <p className="mt-3">
          Leap seconds caused real trouble: computer systems that could not handle a minute with 61 seconds crashed websites and airline systems in 2012. Under the new rule, the gap between
          atomic time and Earth’s rotation will be allowed to grow, and corrected far less often.
        </p>
        <p className="mt-3">
          See how Earth’s tilt makes the seasons on <Link to="/seasons">the seasons</Link>, and today’s light on <Link to="/sunrise-sunset">sunrise and sunset</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Sources: IERS Bulletin C 72 (July 2026); Resolution 5 of the 28th CGPM (October 2026) and the CIPM decision fixing 20 May 2027 (BIPM); leap-second dates and TAI − UTC from IERS. Clocks computed from your device’s time.</p>
      </section>
    </div>
  );
}
