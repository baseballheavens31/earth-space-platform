import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import {
  circularHohmann,
  formatHours,
  hoursAt,
  marsDistanceKm,
  MISSIONS,
  missionDays,
  missionStats,
  nextWindows,
  SPEEDS,
  type MissionKind,
} from '../lib/marsTravel';

const MI_KM = 1.609344;
const dateFmt = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const monthFmt = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const shortFmt = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const mKm = (km: number) => `${Math.round(km / 1e6).toLocaleString('en-US')} million km`;
const mMi = (km: number) => `${Math.round(km / MI_KM / 1e6).toLocaleString('en-US')} million miles`;
const KIND: Record<MissionKind, string> = { flyby: 'Flew past', orbit: 'Went into orbit', landing: 'Landed' };
const sig3 = (v: number) => {
  const p = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 2);
  return Math.round(v / p) * p;
};
const months = (days: number) => (days / 30.44).toFixed(1);

export default function MarsTravelTimePage() {
  usePageTitle('How long does it take to get to Mars? Travel time today');
  const nowMs = useNow(10 * 60_000);
  // Windows change only every two years: work them out once an hour at most.
  const hour = Math.floor(nowMs / 3_600_000);
  const windows = useMemo(() => nextWindows(new Date(hour * 3_600_000), 3), [hour]);
  const km = marsDistanceKm(new Date(nowMs));
  const c = circularHohmann();
  const s = missionStats();
  const next = windows[0];
  const light = SPEEDS.find((x) => x.id === 'light')!;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Planets', to: '/planets' }, { label: 'How long to get to Mars' }]}
        title="How long does it take to get to Mars?"
        lede="Six to nine months for a spacecraft today. Here is why, the next launch windows worked out from where Earth and Mars really are, how long today's distance would take at everyday speeds, and the flight time of every spacecraft that has reached Mars."
      />

      <section aria-labelledby="answer-heading" aria-live="polite" className="border-l-4 border-trace bg-surface px-5 py-4">
        <h2 id="answer-heading" className="text-xl">
          About 7 months: robotic missions have taken {s.minDays} to {s.maxDays} days, most of them about {Math.round(s.medianDays)} days.
        </h2>
        <p className="mt-2">
          The cheapest path, a half-orbit around the Sun, takes about {Math.round(c.days)} days ({months(c.days)} months). Spacecraft
          can only use it when Earth and Mars line up, once every {Math.round(c.synodicDays / 30.44)} months.
        </p>
        <p className="mt-2">
          Right now Mars is <strong>{mKm(km)}</strong> ({mMi(km)}) from Earth; a radio signal takes {formatHours(hoursAt(km, light.kmh))}.
          {next && (
            <>
              {' '}
              The next launch window opens around <strong>{monthFmt.format(next.depart)}</strong>, for arrival around{' '}
              {monthFmt.format(next.arrive)}.
            </>
          )}
        </p>
      </section>

      <section aria-labelledby="windows-heading" className="mt-10">
        <h2 id="windows-heading" className="text-2xl">
          Next launch windows to Mars
        </h2>
        <p className="mt-2 max-w-prose text-muted">
          The best launch day on the minimum-energy path, worked out from the real orbits of Earth and Mars. Missions launch in the weeks
          around it and usually fly faster than this path, so their own arrival dates differ.
        </p>
        <div className="mt-4 overflow-x-auto" role="region" aria-label="Launch windows, scrolls sideways" tabIndex={0}>
          <table className="w-full min-w-[36rem] text-left">
            <caption className="sr-only">The next three launch windows from Earth to Mars, with arrival date and flight time</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">Best launch date</th>
                <th scope="col" className="py-2 pr-4 font-medium">Arrival</th>
                <th scope="col" className="py-2 pr-4 font-medium">Flight time</th>
                <th scope="col" className="py-2 font-medium">Earth to Mars at launch</th>
              </tr>
            </thead>
            <tbody>
              {windows.map((w) => (
                <tr key={w.depart.toISOString()} className="border-t border-border">
                  <th scope="row" className="py-3 pr-4 font-normal">{dateFmt.format(w.depart)}</th>
                  <td className="py-3 pr-4">{dateFmt.format(w.arrive)}</td>
                  <td className="py-3 pr-4 tabular-nums">
                    {Math.round(w.days)} days ({months(w.days)} months)
                  </td>
                  <td className="py-3 tabular-nums">{mKm(w.departKm)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="speeds-heading" className="mt-10">
        <h2 id="speeds-heading" className="text-2xl">
          How long would today’s distance take?
        </h2>
        <p className="mt-2 max-w-prose text-muted">
          {mKm(km)} in a straight line at a steady speed, as if Mars stood still. No spacecraft flies this way: the ship and Mars both
          travel around the Sun, so the real path is several times longer.
        </p>
        <div className="mt-4 overflow-x-auto" role="region" aria-label="Travel time at different speeds, scrolls sideways" tabIndex={0}>
          <table className="w-full min-w-[32rem] text-left">
            <caption className="sr-only">Time to cover today’s Earth–Mars distance at different speeds</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">Going at</th>
                <th scope="col" className="py-2 pr-4 font-medium">Speed</th>
                <th scope="col" className="py-2 font-medium">Time to Mars</th>
              </tr>
            </thead>
            <tbody>
              {SPEEDS.map((x) => (
                <tr key={x.id} className="border-t border-border">
                  <th scope="row" className="py-3 pr-4 font-normal">
                    {x.label}
                    {x.note && <span className="block text-sm text-muted">{x.note}</span>}
                  </th>
                  <td className="py-3 pr-4 tabular-nums">
                    {x.id === 'light'
                      ? '299,792 km/s'
                      : `${x.kmh.toLocaleString('en-US')} km/h (${sig3(x.kmh / MI_KM).toLocaleString('en-US')} mph)`}
                  </td>
                  <td className="py-3 tabular-nums">{formatHours(hoursAt(km, x.kmh))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="missions-heading" className="mt-10">
        <h2 id="missions-heading" className="text-2xl">
          How long real missions took
        </h2>
        <p className="mt-2 max-w-prose text-muted">
          From launch to the day each spacecraft flew past Mars, went into orbit or landed. The fastest, {s.fastest.name}, took{' '}
          {s.minDays} days; {s.slowest.name} took {s.maxDays}.
        </p>
        <div className="mt-4 overflow-x-auto" role="region" aria-label="Mars missions, scrolls sideways" tabIndex={0}>
          <table className="w-full min-w-[40rem] text-left">
            <caption className="sr-only">Launch and arrival dates and flight times of spacecraft that reached Mars</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">Spacecraft</th>
                <th scope="col" className="py-2 pr-4 font-medium">Launched</th>
                <th scope="col" className="py-2 pr-4 font-medium">Reached Mars</th>
                <th scope="col" className="py-2 font-medium">Flight time</th>
              </tr>
            </thead>
            <tbody>
              {MISSIONS.map((m) => {
                const d = missionDays(m);
                return (
                  <tr key={m.name} className="border-t border-border">
                    <th scope="row" className="py-3 pr-4 font-normal">
                      {m.name}
                      <span className="block text-sm text-muted">
                        {m.agency} · {KIND[m.kind]}
                      </span>
                    </th>
                    <td className="py-3 pr-4">{shortFmt.format(new Date(`${m.launch}T12:00:00Z`))}</td>
                    <td className="py-3 pr-4">{shortFmt.format(new Date(`${m.arrive}T12:00:00Z`))}</td>
                    <td className="py-3 tabular-nums">
                      {d} days ({months(d)} months)
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why it takes months, not days</h2>
        <p className="mt-3">
          A spacecraft leaving Earth is already moving around the Sun at about 30 km/s with the planet. The cheapest way to Mars is to
          speed up a little so the ship swings out on a long oval whose far end just touches Mars’s orbit. That oval is called a Hohmann
          transfer, and going halfway round it takes about {Math.round(c.days)} days.
        </p>
        <p className="mt-3">
          Mars has to arrive at the far end at the same moment, so at launch it must be about {Math.round(c.leadDeg)}° ahead of Earth.
          That happens about every {Math.round(c.synodicDays)} days (roughly 26 months), which is why Mars missions launch in groups, a
          few months before Mars is closest to Earth.
        </p>
        <h2 className="mt-8 text-2xl">Can it be faster?</h2>
        <p className="mt-3">
          Yes, with more fuel. A harder push puts the ship on a wider oval that crosses Mars’s orbit before reaching its far end, which
          is why most missions in the table took six to seven months rather than nine. The cost grows quickly: the ship arrives faster
          and needs more fuel or a thicker heat shield to slow down. Mariner 7 took only {s.minDays} days because it flew past without
          stopping.
        </p>
        <h2 className="mt-8 text-2xl">How long is a round trip?</h2>
        <p className="mt-3">
          On the cheapest paths, a crew would fly about {Math.round(c.days)} days out, wait about {Math.round(c.waitDays)} days on Mars
          for the planets to line up for the trip home, and fly about {Math.round(c.days)} days back: about{' '}
          {(c.roundTripDays / 365.25).toFixed(1)} years in all.
        </p>
        <h2 className="mt-8 text-2xl">How we work it out</h2>
        <p className="mt-3">
          The cheapest path uses Kepler’s third law with the Sun’s mass. For the launch windows we take Earth’s real distance from the
          Sun on each launch day and Mars’s on the arrival day from the astronomy-engine model of the planets, and find the day when
          Mars reaches the far end of the oval with the ship. The tilt between the two orbits is left out, so a real mission’s best day
          can be a few weeks off. Today’s distance comes from the same model. Mission dates are from NASA, ISRO, CNSA and the UAE Space
          Agency mission pages, in UTC.
        </p>
        <p className="mt-3">
          See where Mars is now on the <Link to="/planets">planets page</Link>, how long its signals take on{' '}
          <Link to="/light-travel-time">light travel time</Link>, rockets going up soon on the{' '}
          <Link to="/rocket-launch-schedule">rocket launch schedule</Link>, the speed a rocket needs on the{' '}
          <Link to="/escape-velocity-calculator">escape velocity calculator</Link>, and the rovers’ latest pictures on{' '}
          <Link to="/mars-rover-photos">Mars rover photos</Link>.
        </p>
      </section>
    </div>
  );
}
