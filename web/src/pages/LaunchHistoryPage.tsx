import { useCallback, useMemo, useState } from 'react';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { failureUpperBound, isFailure, launchPace, successRate, tallyOutcomes, type LaunchTally } from '../lib/launchStats';
import { parseLaunches, tally, type Launch } from '../lib/serverCopies';
import { LOCALES, type Locale } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { LAUNCH_HISTORY_MESSAGES, LL2_COUNTRY_CODES, type LaunchHistoryMessages } from '../i18n/messages/launchHistory';
import { Freshness, HOME, LocalError, LocalFaq, SiteLink, useSiteLink } from '../i18n/batches/t05Ui';
import { useNow } from '../hooks/useNow';

const fmt = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
  timeZoneName: 'short',
});
/** The orbits Launch Library names, lowest energy first. */
const ORBITS: { name: string; height: string; what: string }[] = [
  {
    name: 'Low Earth Orbit (LEO)',
    height: 'About 160 to 2,000 km up; one lap in about 90 minutes at 400 km',
    what: 'The space stations, Starlink and most other satellite constellations',
  },
  {
    name: 'Sun-Synchronous Orbit (SSO)',
    height: 'About 500 to 800 km, tilted about 98° so it passes near both poles',
    what: 'Earth-imaging and weather satellites: each place is passed over at the same local time every day',
  },
  {
    name: 'Polar Orbit (PO)',
    height: 'Low orbits crossing both poles',
    what: 'Satellites that need to see the whole globe, including some spy and science satellites',
  },
  {
    name: 'Medium Earth Orbit (MEO)',
    height: '2,000 to 35,786 km; GPS flies at about 20,200 km, two laps a day',
    what: 'Navigation satellites: GPS, Galileo, GLONASS and BeiDou',
  },
  {
    name: 'Geostationary Transfer Orbit (GTO)',
    height: 'A long ellipse from a few hundred km up to about 35,786 km',
    what: 'A drop-off point: the satellite fires its own engine to circle at the top and become geostationary',
  },
  {
    name: 'Geostationary Orbit (GEO)',
    height: '35,786 km above the equator, one lap per day, so it hangs over one spot',
    what: 'Television, communications and weather satellites such as GOES',
  },
  {
    name: 'Lunar and heliocentric',
    height: 'Leaving Earth for the Moon or an orbit around the Sun',
    what: 'Moon landers and probes to planets and asteroids',
  },
];
/** Launch date and time (UTC) and date alone, in the page's language. */
const dateTimeIn = (l: Locale) =>
  l === 'en'
    ? fmt
    : new Intl.DateTimeFormat(LOCALES[l].intl, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hourCycle: 'h23',
        timeZone: 'UTC',
        timeZoneName: 'short',
      });
const dateIn = (l: Locale) =>
  new Intl.DateTimeFormat(LOCALES[l].intl, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const pct = (t: LaunchTally, l: Locale) => {
  const r = successRate(t);
  return r === null
    ? '–'
    : l === 'en'
      ? `${Math.round(r * 100)}%`
      : new Intl.NumberFormat(LOCALES[l].intl, { style: 'percent' }).format(Math.round(r * 100) / 100);
};

function TallyTable({
  id,
  title,
  first,
  rows,
  m,
  locale,
}: {
  id: string;
  title: string;
  first: string;
  rows: LaunchTally[];
  m: LaunchHistoryMessages;
  locale: Locale;
}) {
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="text-xl">
        {title}
      </h3>
      <div className="mt-2 overflow-x-auto" role="region" aria-label={m.scrollable(title)} tabIndex={0}>
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{m.caption(title)}</caption>
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-1 pr-3 font-medium">
                {first}
              </th>
              <th scope="col" className="py-1 pr-3 font-medium">
                {m.cols[0]}
              </th>
              <th scope="col" className="py-1 pr-3 font-medium">
                {m.cols[1]}
              </th>
              <th scope="col" className="py-1 pr-3 font-medium">
                {m.cols[2]}
              </th>
              <th scope="col" className="py-1 font-medium">
                {m.cols[3]}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.name} className="border-t border-border">
                <th scope="row" className="py-1.5 pr-3 font-medium">
                  {t.name}
                </th>
                <td className="py-1.5 pr-3 tabular-nums">{t.launches}</td>
                <td className="py-1.5 pr-3 tabular-nums">{t.successes}</td>
                <td className="py-1.5 pr-3 tabular-nums">{t.failures}</td>
                <td className="py-1.5 tabular-nums">{pct(t, locale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function LaunchHistoryPage() {
  const { locale, f } = useI18n();
  const m = LAUNCH_HISTORY_MESSAGES[locale];
  const link = useSiteLink();
  const nowMs = useNow(60_000);
  usePageTitle(m.metaTitle);
  const regions = useMemo(() => (locale === 'en' ? null : new Intl.DisplayNames([LOCALES[locale].intl], { type: 'region' })), [locale]);
  const countryName = (c: string) => {
    if (locale === 'en') return c;
    if (c === 'Unknown') return m.unknownCountry;
    const code = LL2_COUNTRY_CODES[c];
    return (code && regions?.of(code)) || c;
  };
  const dt = dateTimeIn(locale);
  const q = usePolled(
    useCallback((s: AbortSignal) => fetchCached('ll2-launches-previous', s), []),
    3_600_000,
    'launch history',
  );
  const data = useMemo(() => (q.data ? parseLaunches(q.data.body) : null), [q.data]);
  const [country, setCountry] = useState('all');
  const [company, setCompany] = useState('all');
  const [outcome, setOutcome] = useState('all');
  const list: Launch[] = data?.launches ?? [];
  const nowYear = new Date().getUTCFullYear();
  // Early in January, before the new year's first launch, show last year's total rather than "0 launches".
  const closedYear = !list.some((l) => l.net.startsWith(String(nowYear)));
  const thisYear = closedYear ? nowYear - 1 : nowYear;
  const yearLaunches = list.filter((l) => l.net.startsWith(String(thisYear)));
  const yearCount = list.find((l) => l.net.startsWith(String(thisYear)) && l.yearCount !== null)?.yearCount ?? null;
  const countries = useMemo(() => tally(list, (l) => l.country), [list]);
  const providers = useMemo(() => tally(list, (l) => l.providerAbbrev ?? l.provider).slice(0, 6), [list]);
  const failures = list.filter(isFailure);
  const companies = useMemo(() => tally(list, (l) => l.provider), [list]);
  const byRocket = useMemo(() => tallyOutcomes(list, (l) => l.rocket).slice(0, 10), [list]);
  const byCompany = useMemo(() => tallyOutcomes(list, (l) => l.provider).slice(0, 10), [list]);
  const bySite = useMemo(() => tally(list, (l) => l.site || m.unknownSite).slice(0, 8), [list, m]);
  const pace = useMemo(() => launchPace(list), [list]);
  const shown = list.filter(
    (l) =>
      (country === 'all' || l.country === country) &&
      (company === 'all' || l.provider === company) &&
      (outcome === 'all' || (outcome === 'failed' ? isFailure(l) : l.status === 'Success')),
  );
  const dayOf = (iso: string) =>
    locale === 'en' ? fmt.format(new Date(iso)).split(',').slice(0, 2).join(',') : dateIn(locale).format(new Date(iso));
  const span = list.length ? m.span(dayOf(list[list.length - 1]!.net), dayOf(list[0]!.net)) : '';
  const num1 = (x: number) => (locale === 'en' ? x.toFixed(1) : f.num(x, 1));

  return (
    <div>
      <PageHeader
        crumbs={[
          HOME[locale],
          ...(link('/rocket-launch-schedule').note ? [] : [{ label: m.crumbLaunches, to: link('/rocket-launch-schedule').to }]),
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />
      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && <LocalError locale={locale} title={m.unavailable} message={q.error.message} onRetry={q.refresh} />}
      {data && list.length > 0 && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {yearCount !== null ? (closedYear ? m.yearTotal : m.yearCount)(yearCount, thisYear) : m.yearListed(yearLaunches.length, thisYear)}
            </h2>
            <p className="mt-2">
              {m.summary(
                list.length,
                span,
                list.length - failures.length,
                failures.length,
                providers
                  .slice(0, 3)
                  .map(([p, k]) => `${p} (${k})`)
                  .join(', '),
              )}
              {pace
                ? m.pace(
                    num1(pace.perWeek),
                    pace.perWeek >= 7 ? m.hours(Math.round((24 * 7) / pace.perWeek)) : m.days(num1(7 / pace.perWeek)),
                  )
                : ''}
            </p>
            {q.data &&
              (locale === 'en' ? (
                <DataFreshness
                  fetchedAt={q.data.fetchedAt}
                  generatedAt={null}
                  sourceName="Launch Library 2"
                  copyStaleAfterMinutes={24 * 60}
                />
              ) : (
                <Freshness locale={locale} fetchedAt={q.data.fetchedAt} nowMs={nowMs} source="Launch Library 2" />
              ))}
          </section>

          <section aria-labelledby="who-heading" className="mt-10">
            <h2 id="who-heading" className="text-2xl">
              {m.whoHeading}
            </h2>
            <p className="mt-2 max-w-prose text-sm text-muted">{m.whoNote(list.length)}</p>
            <div className="mt-4 grid gap-8 lg:grid-cols-2">
              <TallyTable id="rocket-heading" title={m.byRocket} first={m.rocket} rows={byRocket} m={m} locale={locale} />
              <TallyTable id="company-heading" title={m.byCompany} first={m.company} rows={byCompany} m={m} locale={locale} />
            </div>
            <section aria-labelledby="site-heading" className="mt-8">
              <h3 id="site-heading" className="text-xl">
                {m.sitesHeading}
              </h3>
              <ol className="mt-2 max-w-3xl list-decimal space-y-1 pl-6 text-sm">
                {bySite.map(([site, k]) => (
                  <li key={site}>
                    {site}: <span className="tabular-nums">{k}</span>
                  </li>
                ))}
              </ol>
            </section>
          </section>

          <h2 className="mt-12 text-2xl">{m.everyHeading}</h2>
          <div className="mt-4 flex flex-wrap gap-4">
            <div className="min-w-[12rem]">
              <label htmlFor="launch-country" className="block text-sm font-medium">
                {m.launchedFrom}
              </label>
              <select
                id="launch-country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2"
              >
                <option value="all">{m.allCountries(list.length)}</option>
                {countries.map(([c, k]) => (
                  <option key={c} value={c}>
                    {countryName(c)} ({k})
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-[12rem]">
              <label htmlFor="launch-company" className="block text-sm font-medium">
                {m.launchCompany}
              </label>
              <select
                id="launch-company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2"
              >
                <option value="all">{m.allCompanies}</option>
                {companies.map(([c, k]) => (
                  <option key={c} value={c}>
                    {c} ({k})
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-[10rem]">
              <label htmlFor="launch-outcome" className="block text-sm font-medium">
                {m.outcome}
              </label>
              <select
                id="launch-outcome"
                value={outcome}
                onChange={(e) => setOutcome(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2"
              >
                <option value="all">{m.anyOutcome}</option>
                <option value="success">{m.reachedOrbit}</option>
                <option value="failed">{m.failedOption(failures.length)}</option>
              </select>
            </div>
          </div>
          <p className="mt-3 text-sm" aria-live="polite">
            {shown.length === 0 ? m.noMatch : m.shown(shown.length)}
          </p>

          <ol className="mt-6 max-w-4xl list-none space-y-3 p-0">
            {shown.map((l) => (
              <li key={`${l.net}${l.name}`} className="border-t border-border pt-3">
                <p>
                  <span className="font-medium">{l.rocket}</span>
                  {l.mission ? `: ${l.mission}` : ''}{' '}
                  <span
                    className={`ml-1 rounded px-1.5 py-0.5 text-xs font-medium ${l.status === 'Success' ? 'bg-ok/20' : l.status.includes('Failure') ? 'bg-danger/20' : 'bg-surface-2'}`}
                  >
                    {m.outcomes[l.status] ?? l.status}
                  </span>
                </p>
                <p className="text-sm text-muted">
                  {m.line(
                    dt.format(new Date(l.net)),
                    l.provider,
                    l.site,
                    l.orbit,
                    l.type ? (locale === 'en' ? l.type : (m.types[l.type] ?? l.type)) : null,
                  )}
                  {l.failreason ? (
                    <>
                      {m.wentWrong}
                      <span lang="en">{l.failreason}</span>
                    </>
                  ) : (
                    ''
                  )}
                </p>
              </li>
            ))}
          </ol>
        </>
      )}
      {/* Orbit types and success rates: English only until translated. */}
      {locale === 'en' && (
        <>
          <section className="mt-12">
            <h2 id="orbits-heading" className="text-2xl">
              Where the rockets go: orbit types
            </h2>
            <p className="mt-2 max-w-prose">
              Each launch in the list gives its target orbit. Higher orbits take much more energy: a Falcon 9 can lift about 22.8 tonnes to
              low Earth orbit but about 8.3 tonnes to geostationary transfer orbit (both without recovering the booster), so the same rocket
              counts as a very different job depending on where it is going.
            </p>
            <div className="mt-4 overflow-x-auto" role="region" aria-labelledby="orbits-heading" tabIndex={0}>
              <table className="w-full min-w-[40rem] max-w-4xl text-left text-sm" id="orbit-types">
                <caption className="sr-only">Orbit types: how high they are and what uses them</caption>
                <thead className="text-muted">
                  <tr>
                    <th scope="col" className="py-1 pr-3 font-medium">
                      Orbit
                    </th>
                    <th scope="col" className="py-1 pr-3 font-medium">
                      Where it is
                    </th>
                    <th scope="col" className="py-1 font-medium">
                      Used by
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ORBITS.map((o) => (
                    <tr key={o.name} className="border-t border-border align-top">
                      <th scope="row" className="py-1.5 pr-3 font-medium">
                        {o.name}
                      </th>
                      <td className="py-1.5 pr-3">{o.height}</td>
                      <td className="py-1.5">{o.what}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="rates-heading" className="mt-12 max-w-prose">
            <h2 id="rates-heading" className="text-2xl">
              What a success rate tells you
            </h2>
            <p className="mt-3">
              A launch counts as a success when the payload reaches the orbit it was meant for. A partial failure is a rocket that reaches
              space but leaves its payload in a lower or different orbit than planned, and it counts as a failure in the tables here. A
              failed booster landing does not count against a launch: the landing happens after the payload is on its way.
            </p>
            <p className="mt-3">
              A perfect record over a few flights says less than it seems. If a rocket has flown 10 times without a failure, its true
              failure rate could still be as high as {Math.round(failureUpperBound(10) * 100)}% at 95% confidence; after 50 clean flights,
              as high as {(failureUpperBound(50) * 100).toFixed(1)}%; after 300, about {(failureUpperBound(300) * 100).toFixed(0)}%. A rough
              rule: divide 3 by the number of flights. New rockets also fail most often on their first few flights, so a young rocket’s
              record is best judged over its latest launches.
            </p>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.aboutHeading}</h2>
        <p className="mt-3">
          {m.about[0]}
          <SiteLink en="/rocket-launch-schedule">{m.about[1]}</SiteLink>
          {m.about[2]}
          <SiteLink en="/space-junk">{m.about[3]}</SiteLink>
          {m.about[4]}
        </p>
        <p className="mt-4 text-sm text-muted">{m.credit}</p>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
