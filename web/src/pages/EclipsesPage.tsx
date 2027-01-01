import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { eclipseSlug, upcomingLunarEclipses, upcomingSolarEclipses } from '@esi/core/eclipses';
import { Eclipses } from '../components/Eclipses';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { eclipseRegion, regionText } from '../lib/eclipseRegions';

const fmtUtc = (d: Date) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
/** Where in the world it can be seen (NASA's regions); for lunar eclipses, where the Moon is up for it. */
const seenFrom = (d: Date) => {
  const r = eclipseRegion(eclipseSlug(d));
  return r ? regionText(r, 'en').short : '';
};
const WORD = { partial: 'Partial', annular: 'Annular', total: 'Total', hybrid: 'Hybrid', penumbral: 'Penumbral' } as const;

export default function EclipsesPage() {
  usePageTitle('Solar and lunar eclipses: the next ones, and what you will see');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // The five-year list is plain astronomy (dates never change), so it is safe in the prerendered page.
  const list = useMemo(() => {
    const from = new Date(now.toISOString().slice(0, 10) + 'T00:00:00Z');
    const until = from.getTime() + 5 * 365.25 * 86_400_000;
    const solar = upcomingSolarEclipses(from, 14).map((e) => ({ when: e.peak, body: 'Solar' as const, kind: e.kind }));
    const lunar = upcomingLunarEclipses(from, 14).map((e) => ({ when: e.peak, body: 'Lunar' as const, kind: e.kind }));
    return [...solar, ...lunar].filter((e) => e.when.getTime() < until).sort((a, b) => a.when.getTime() - b.when.getTime());
  }, [now.toISOString().slice(0, 10)]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky-tonight' }, { label: 'Eclipses' }]}
        title="Next solar and lunar eclipses"
        lede="Every solar and lunar eclipse in the next five years, and exactly what each one will look like from where you are: how much of the Sun is covered, how long totality lasts, and whether the Moon is up."
      />

      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="local-heading" className="mt-12">
        <h2 id="local-heading" className="text-3xl">
          From {mounted ? place.name : 'your place'}
        </h2>
        {mounted ? <Eclipses place={place} now={now} /> : <p className="mt-2 text-muted">Calculating for your place…</p>}
      </section>

      <section aria-labelledby="list-heading" className="mt-16">
        <h2 id="list-heading" className="text-3xl">
          All eclipses in the next five years
        </h2>
        <div
          className="mt-6 overflow-x-auto"
          role="region"
          aria-label="Five-year eclipse list, scrolls sideways on small screens"
          tabIndex={0}
        >
          <table className="w-full min-w-[40rem] text-left">
            <caption className="sr-only">Solar and lunar eclipses in date order, greatest eclipse date in UTC, where in the world each can be seen, each linking to its own page with local times</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Date (UTC)
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Eclipse
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  Type
                </th>
                <th scope="col" className="py-2 font-medium">
                  Seen from
                </th>
              </tr>
            </thead>
            <tbody>
              {list.map((e) => (
                <tr key={`${e.body}-${e.when.toISOString()}`} className="border-t border-border">
                  <td className="py-2 pr-4 tabular-nums">{fmtUtc(e.when)}</td>
                  <td className="py-2 pr-4">
                    <Link to={`/eclipses/${eclipseSlug(e.when)}`}>{e.body} eclipse</Link>
                  </td>
                  <td className="py-2 pr-4">{WORD[e.kind]}</td>
                  <td className="py-2 text-sm">{seenFrom(e.when)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="kinds-heading" className="mt-16">
        <h2 id="kinds-heading" className="text-3xl">
          Kinds of eclipse
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Total solar</dt>
            <dd className="mt-1 text-muted">
              The Moon covers the Sun completely for a few minutes along a narrow path. The sky darkens and the Sun's outer atmosphere, the
              corona, appears. Outside the path the eclipse is only partial.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Annular</dt>
            <dd className="mt-1 text-muted">
              The Moon is too far from Earth to cover the Sun, leaving a bright ring. Eye protection is needed throughout.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Total lunar</dt>
            <dd className="mt-1 text-muted">
              The Moon passes through Earth's shadow and turns coppery red, lit only by sunlight bent through Earth's atmosphere. Safe to
              watch with the naked eye.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Penumbral lunar</dt>
            <dd className="mt-1 text-muted">
              The Moon only grazes the outer shadow. The dimming is subtle and many people do not notice it.
            </dd>
          </div>
        </dl>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Calculated with astronomy-engine and checked against{' '}
        <a href="https://eclipse.gsfc.nasa.gov/eclipse.html" target="_blank" rel="noreferrer">
          NASA's eclipse catalogue
        </a>
        . See also <Link to="/meteor-showers">meteor showers</Link>, <Link to="/sky-tonight">tonight's Sun, Moon and planets</Link> and the{' '}
        <Link to="/astronomy-calendar">astronomy calendar</Link> with every event of the year.
      </p>
    </div>
  );
}
