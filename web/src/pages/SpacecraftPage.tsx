import { useCallback, useMemo, useState } from 'react';
import { AU_KM, lightSeconds, parseSpacecraft, spacecraftAt } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { instrumentsOn, lightDays, roundTripSeconds, signalDuration, VOYAGER_INSTRUMENTS } from '../lib/spacecraftView';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import type { Locale } from '../i18n/locales';
import { SPACECRAFT_MESSAGES } from '../i18n/messages/spacecraft';
import { bodyName, dt, IN_ENGLISH, UI } from '../i18n/messages/t10Shared';
import { LocalError, LocalFreshness, TwinLink } from '../i18n/batches/t10Ui';

const AU_WORD: Record<Locale, string> = { en: 'au', es: 'ua', pt: 'UA', de: 'AE', fr: 'ua' };
const MILES_WORD: Record<Locale, string> = { en: 'miles', es: 'millas', pt: 'milhas', de: 'Meilen', fr: 'miles' };

/** Hand-written notes; keep to facts that won't go stale. */
const NOTES: Record<string, { blurb: string; launched: number; color: string; prediction?: boolean }> = {
  'Voyager 1': { launched: 1977, color: '#e4572e', blurb: 'The farthest object people have made. Flew past Jupiter and Saturn, and left the heliosphere for interstellar space in 2012.' },
  'Voyager 2': { launched: 1977, color: '#f28c28', blurb: 'The only spacecraft to visit Uranus and Neptune. Crossed into interstellar space in 2018.' },
  'Pioneer 10': { launched: 1972, color: '#8a94a6', prediction: true, blurb: 'First to cross the asteroid belt and fly past Jupiter. Its last signal reached Earth in 2003; this is where it should be now.' },
  'Pioneer 11': { launched: 1973, color: '#8a94a6', prediction: true, blurb: 'First to fly past Saturn, in 1979. Contact ended in 1995; this is where it should be now.' },
  'New Horizons': { launched: 2006, color: '#7c3aed', blurb: 'Flew past Pluto in 2015 and the Kuiper Belt object Arrokoth in 2019, and is still heading out.' },
  Juno: { launched: 2011, color: '#c8a46e', blurb: 'In orbit around Jupiter since 2016, studying its storms, interior and moons.' },
  Lucy: { launched: 2021, color: '#2a9d8f', blurb: 'On a tour of asteroids, including the Trojans that share Jupiter’s orbit around the Sun.' },
  'Europa Clipper': { launched: 2024, color: '#3a86ff', blurb: 'On its way to Jupiter to study the icy moon Europa and the ocean under its crust.' },
  Juice: { launched: 2023, color: '#5aa9e6', blurb: 'European mission on its way to Jupiter’s icy moons Ganymede, Callisto and Europa.' },
  Psyche: { launched: 2023, color: '#b5838d', blurb: 'On its way to Psyche, an asteroid that may be the exposed metal core of a broken planet.' },
  'OSIRIS-APEX': { launched: 2016, color: '#6d597a', blurb: 'As OSIRIS-REx it brought a sample of asteroid Bennu to Earth in 2023; now heading for asteroid Apophis.' },
  Hera: { launched: 2024, color: '#457b9d', blurb: 'European mission to the asteroid pair Didymos and Dimorphos, which NASA’s DART spacecraft hit in 2022.' },
  BepiColombo: { launched: 2018, color: '#e9c46a', blurb: 'European and Japanese mission to Mercury, the planet closest to the Sun.' },
  'Solar Orbiter': { launched: 2020, color: '#f4a261', blurb: 'Loops around the Sun, tilting its orbit to take the first pictures of the Sun’s poles.' },
  'Parker Solar Probe': { launched: 2018, color: '#d7263d', blurb: 'Dives through the Sun’s outer atmosphere; at its closest it is the fastest object people have made.' },
  'James Webb Space Telescope': { launched: 2021, color: '#2b9348', blurb: 'The largest space telescope, orbiting the Sun near a balance point about 1.5 million km beyond the Moon’s orbit.' },
};
const MI_PER_KM = 0.621371;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function SpacecraftPage() {
  const { locale, f } = useI18n();
  const m = SPACECRAFT_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(en ? 'Where are Voyager 1 and 2 now?' : m.metaTitle);
  const num = (v: number, digits = 0) => (en ? (digits ? v.toFixed(digits) : Math.round(v).toLocaleString('en-US')) : f.num(v, digits));
  // One-way signal time in the page's language, rounded as in signalDuration.
  const duration = (sec: number): string => {
    if (en) return signalDuration(sec);
    if (sec < 60) return m.duration('s', f.num(sec, 1));
    if (sec < 3600) return m.duration('min', f.int(Math.round(sec / 60)));
    let h = Math.floor(sec / 3600);
    let mm = Math.round((sec % 3600) / 60);
    if (mm === 60) {
      h += 1;
      mm = 0;
    }
    if (h >= 48) return m.duration('d', String(Math.floor(h / 24)), h % 24);
    return m.duration('h', String(h), mm);
  };
  // Instrument states from NASA's list: "On", "Off to save power, Feb 2025", "Off, failed 2007".
  const stateIn = (v: string): string => {
    if (en) return v;
    if (v === 'On') return m.state('on', '');
    const saved = /^Off to save power, (?:([A-Z][a-z]{2}) )?(\d{4})$/.exec(v);
    if (saved) {
      const mo = saved[1] ? MON.indexOf(saved[1]) : -1;
      const when = mo >= 0 ? dt(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' }, new Date(Date.UTC(Number(saved[2]), mo, 15))) : saved[2]!;
      return m.state('saved', when);
    }
    const failed = /^Off, failed (\d{4})$/.exec(v);
    return failed ? m.state('failed', failed[1]!) : v;
  };
  const now = useNow(1000);
  const [miles, setMiles] = useState(false);
  const data = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const c = await fetchCached('jpl-spacecraft', signal);
      return { craft: parseSpacecraft(c.body), fetchedAt: c.fetchedAt };
    }, []),
    6 * 3_600_000,
    'spacecraft distances',
  );

  const rows = useMemo(
    () =>
      (data.data?.craft ?? [])
        .map((c) => ({ c, at: spacecraftAt(c, now), note: NOTES[c.name] }))
        .sort((a, b) => b.at.earthAu - a.at.earthAu),
    [data.data, now],
  );
  const dist = (au: number) => {
    const km = au * AU_KM;
    const v = miles ? km * MI_PER_KM : km;
    return `${num(v)} ${miles ? MILES_WORD[locale] : 'km'}`;
  };
  const speed = (kms: number) => (miles ? `${num(Math.abs(kms) * MI_PER_KM * 3600)} mph` : `${num(Math.abs(kms), 1)} km/s`);
  const au = (v: number, digits: number) => (en ? v.toFixed(digits) : f.num(v, digits));
  const v1 = rows.find((r) => r.c.name === 'Voyager 1');
  const v2 = rows.find((r) => r.c.name === 'Voyager 2');
  const voyagers = [v1, v2].filter((v): v is NonNullable<typeof v> => Boolean(v));
  const maxLog = Math.log10(Math.max(200, ...rows.map((r) => r.at.earthAu)));
  const minLog = -2.5;
  const pos = (au: number) => ((Math.log10(Math.max(au, 10 ** minLog)) - minLog) / (maxLog - minLog)) * 100;

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: en ? '/' : `/${locale}` },
          ...(m.parent ? [{ label: m.parent, to: '/planets' }] : []),
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={m.units}>
        {[false, true].map((mi) => (
          <button
            key={String(mi)}
            type="button"
            aria-pressed={miles === mi}
            onClick={() => setMiles(mi)}
            className={`rounded-full border px-4 py-1.5 text-sm ${miles === mi ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
          >
            {mi ? m.miles : m.km}
          </button>
        ))}
      </div>

      {data.loading && !data.data && <LoadingBlock label={m.loading} />}
      {data.error && !data.data && (
        <LocalError locale={locale} title={m.unavailable} message={en ? data.error.message : UI[locale].tryLater} onRetry={data.refresh} />
      )}

      {voyagers.length > 0 && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {voyagers.map((v) => {
            const ld = lightDays(v.at.earthAu);
            const one = v.c.name === 'Voyager 1';
            return (
              <section key={v.c.id} aria-labelledby={one ? 'v1-heading' : 'v2-heading'} className="border-l-4 bg-surface px-5 py-5" style={{ borderColor: NOTES[v.c.name]?.color }} data-testid={`now-${one ? 'v1' : 'v2'}`}>
                <h2 id={one ? 'v1-heading' : 'v2-heading'} className="text-sm font-medium text-muted">
                  {m.isNow(v.c.name)}
                </h2>
                <p className="mt-1 font-display text-3xl tabular-nums sm:text-4xl">{dist(v.at.earthAu)}</p>
                <p className="mt-1 text-muted">{m.fromEarth(au(v.at.earthAu, 2))}</p>
                <p className="mt-3 max-w-prose">
                  {m.signal(
                    duration(lightSeconds(v.at.earthAu)),
                    ld >= 1 ? 'over' : ld > 0.97 ? 'under' : null,
                    au(ld, 3),
                    duration(roundTripSeconds(v.at.earthAu)),
                    speed(v.at.sunKmS),
                    one,
                  )}
                </p>
                <p className="mt-2 text-sm text-muted">{m.instruments(instrumentsOn(one ? 'v1' : 'v2'))}</p>
              </section>
            );
          })}
        </div>
      )}

      {rows.length > 0 && (
        <>
          <section aria-labelledby="scale-heading" className="mt-12">
            <h2 id="scale-heading" className="font-display text-2xl">
              {m.scaleHeading}
            </h2>
            <p className="mt-2 max-w-prose text-sm text-muted">{m.scaleNote}</p>
            <div className="relative mt-6 h-[22rem] overflow-hidden">
              <div className="absolute left-0 right-0 top-6 border-t border-border" aria-hidden="true" />
              {[
                ['Moon', 0.00257],
                ['Mars', 1.52],
                ['Jupiter', 5.2],
                ['Saturn', 9.5],
                ['Neptune', 30.1],
              ].map(([n, au]) => {
                const x = pos(au as number);
                // Keep edge labels inside the box.
                const shift = x < 5 ? 'translate-x-0' : x > 95 ? '-translate-x-full' : '-translate-x-1/2';
                return (
                  <span key={n} className={`absolute top-0 text-xs text-muted ${shift}`} style={{ left: `${Math.max(0, x)}%` }}>
                    {bodyName(n as string, locale)}
                  </span>
                );
              })}
              <ul className="absolute inset-x-0 top-9 bottom-0 list-none p-0">
                {[...rows].reverse().map((r, i) => {
                  const left = pos(r.at.earthAu);
                  const right = left > 60;
                  return (
                    <li key={r.c.id} className="absolute flex items-center gap-1.5 whitespace-nowrap text-xs" style={{ top: `${i * 1.25}rem`, ...(right ? { right: `${100 - left}%`, flexDirection: 'row-reverse' } : { left: `${left}%` }) }}>
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: r.note?.color ?? '#8a94a6' }} aria-hidden="true" />
                      {r.c.name}
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          <section aria-labelledby="list-heading" className="mt-12">
            <h2 id="list-heading" className="font-display text-2xl">
              {m.listHeading}
            </h2>
            <ul className="mt-6 grid list-none gap-x-10 gap-y-8 p-0 md:grid-cols-2">
              {rows.map(({ c, at, note }) => (
                <li key={c.id} className="border-t-4 pt-3" style={{ borderColor: note?.color ?? '#8a94a6' }}>
                  <h3 className="font-display text-xl">{c.name}</h3>
                  {note && (
                    <p className="mt-1 text-sm text-muted">
                      {m.launched(note.launched)} {en ? note.blurb : (m.blurbs[c.name] ?? note.blurb)}
                    </p>
                  )}
                  <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                    <dt className="text-muted">{m.dl.earth}</dt>
                    <dd className="tabular-nums">{dist(at.earthAu)}</dd>
                    <dt className="text-muted">{m.dl.sun}</dt>
                    <dd className="tabular-nums">
                      {dist(at.sunAu)} ({au(at.sunAu, at.sunAu < 10 ? 2 : 1)} {AU_WORD[locale]})
                    </dd>
                    <dt className="text-muted">{m.dl.signal}</dt>
                    <dd>{m.oneWay(duration(lightSeconds(at.earthAu)))}</dd>
                    <dt className="text-muted">{m.dl.relative}</dt>
                    <dd>
                      {Math.abs(at.sunKmS) < 0.05 ? m.holding : at.sunKmS > 0 ? m.movingAway(speed(at.sunKmS)) : m.movingCloser(speed(at.sunKmS))}
                    </dd>
                  </dl>
                  {note?.prediction && <p className="mt-2 text-xs text-muted">{m.prediction}</p>}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="table-heading" className="mt-12">
            <h2 id="table-heading" className="font-display text-2xl">
              {m.tableHeading}
            </h2>
            <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={m.tableAria}>
              <table className="w-full min-w-[44rem] text-left text-sm">
                <caption className="sr-only">{m.caption}</caption>
                <thead>
                  <tr className="border-b border-border">
                    <th scope="col" className="py-2 pr-4">{m.cols.craft}</th>
                    <th scope="col" className="py-2 pr-4">{m.cols.earth}</th>
                    <th scope="col" className="py-2 pr-4">{m.cols.sun}</th>
                    <th scope="col" className="py-2 pr-4">{m.cols.oneWay}</th>
                    <th scope="col" className="py-2 pr-4">{m.cols.round}</th>
                    <th scope="col" className="py-2">{m.cols.trend}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ c, at }) => (
                    <tr key={c.id} className="border-b border-border">
                      <th scope="row" className="py-2 pr-4 font-medium">{c.name}</th>
                      <td className="py-2 pr-4 tabular-nums">{dist(at.earthAu)}</td>
                      <td className="py-2 pr-4 tabular-nums">
                        {au(at.sunAu, at.sunAu < 10 ? 2 : 1)} {AU_WORD[locale]}
                      </td>
                      <td className="py-2 pr-4">{duration(lightSeconds(at.earthAu))}</td>
                      <td className="py-2 pr-4">{duration(roundTripSeconds(at.earthAu))}</td>
                      <td className="py-2">
                        {Math.abs(at.earthKmS) < 0.05 ? m.steady : at.earthKmS > 0 ? m.growing(speed(at.earthKmS)) : m.shrinking(speed(at.earthKmS))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {data.data && (
            <div className="mt-8">
              <LocalFreshness
                locale={locale}
                fetchedAt={data.data.fetchedAt}
                sourceName={m.source}
                copyStaleAfterMinutes={36 * 60}
                refreshing={data.refreshing}
                onRefresh={data.refresh}
              />
            </div>
          )}
        </>
      )}

      <section aria-labelledby="instr-heading" className="mt-14">
        <h2 id="instr-heading" className="font-display text-2xl">
          {m.instrHeading}
        </h2>
        <p className="mt-2 max-w-prose text-sm text-muted">{m.instrNote}</p>
        <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={m.instrAria}>
          <table className="w-full min-w-[36rem] text-left text-sm">
            <caption className="sr-only">{m.instrCaption}</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pr-4">{m.instrCol}</th>
                <th scope="col" className="py-2 pr-4">Voyager 1</th>
                <th scope="col" className="py-2">Voyager 2</th>
              </tr>
            </thead>
            <tbody>
              {VOYAGER_INSTRUMENTS.map((i) => (
                <tr key={i.name} className="border-b border-border">
                  <th scope="row" className="py-2 pr-4 font-medium">{en ? i.name : (m.instrNames[i.name] ?? i.name)}</th>
                  <td className={`py-2 pr-4 ${i.v1 === 'On' ? 'font-medium' : 'text-muted'}`}>{stateIn(i.v1)}</td>
                  <td className={`py-2 ${i.v2 === 'On' ? 'font-medium' : 'text-muted'}`}>{stateIn(i.v2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">
          {m.sourceLabel}{' '}
          <a href="https://science.nasa.gov/mission/voyager/where-are-voyager-1-and-voyager-2-now/" rel="noopener" hrefLang="en">
            Where are Voyager 1 and Voyager 2 now?{IN_ENGLISH[locale]}
          </a>
        </p>
      </section>

      <section aria-labelledby="about-heading" className="mt-14 max-w-prose">
        <h2 id="about-heading" className="font-display text-2xl">
          {m.aboutHeading}
        </h2>
        <p className="mt-3">{m.about1}</p>
        <p className="mt-3">
          {m.about2} {m.about3[0]}
          <TwinLink to="/planets" locale={locale}>
            {m.about3[1]}
          </TwinLink>
          {m.about3[2]}
          <TwinLink to="/sky-chart" locale={locale}>
            {m.about3[3]}
          </TwinLink>
          {m.about3[4]}
        </p>
      </section>
      <LocaleNote />
    </div>
  );
}
