import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseAstronauts } from '../lib/batch1';
import { fetchCachedMany } from '../lib/cache';
import { groupByStation, parseExpeditions } from '../lib/stationCrews';
import { exactTime, parseLaunches, upcomingLaunches } from '@esi/core';
import { useI18n } from '../i18n/useLocale';
import { LOCALES, type Locale } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { agencyLabel, PEOPLE_IN_SPACE_MESSAGES, type PeopleInSpaceMessages, type Station } from '../i18n/messages/peopleInSpace';
import { LocalError, LocalFreshness } from '../i18n/batches/t11Ui';

const CREWED = /\b(Crew|Soyuz MS|Shenzhou|Axiom|Ax-\d|Starliner|Gaganyaan|Polaris|Inspiration|Fram2|Vast)\b/i;

/** "1.5 years" / "45 days", in the page's language. */
function span(n: number, m: PeopleInSpaceMessages, locale: Locale): string {
  if (n >= 365) {
    const y = Math.round((n / 365.25) * 10) / 10;
    return m.years(new Intl.NumberFormat(LOCALES[locale].intl, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(y), y);
  }
  return m.days(Math.round(n));
}

const stationName = (s: string, m: PeopleInSpaceMessages) => m.stations[s as Station] ?? s;

/** Country name in the page's language (Launch Library's nationality word in English). */
function nationalityLabel(p: { nationality: string | null; country?: string | null }, locale: Locale): string | null {
  if (locale === 'en' || !p.country) return p.nationality;
  try {
    return new Intl.DisplayNames([LOCALES[locale].intl], { type: 'region' }).of(p.country) ?? null;
  } catch {
    return null;
  }
}

export default function PeopleInSpacePage() {
  const { locale } = useI18n();
  const m = PEOPLE_IN_SPACE_MESSAGES[locale];
  const en = locale === 'en';
  const intl = LOCALES[locale].intl;
  /** The page's language on translated pages (only read where `en` is false). */
  const lx = locale as Exclude<Locale, 'en'>;
  usePageTitle(m.metaTitle);
  const nowMs = useNow(60 * 60_000);
  const q = usePolled(
    useCallback(async (s: AbortSignal) => {
      const m = await fetchCachedMany(['ll2-in-space', 'll2-expeditions-active', 'll2-launches-upcoming'], s);
      const c = m.get('ll2-in-space');
      if (!c) throw new Error('The list of people in space has not been loaded yet.');
      const ex = m.get('ll2-expeditions-active');
      const ln = m.get('ll2-launches-upcoming');
      let launches: ReturnType<typeof parseLaunches> = [];
      try {
        launches = ln ? parseLaunches(ln.body) : [];
      } catch {
        launches = [];
      }
      return { fetchedAt: c.fetchedAt, people: parseAstronauts(c.body), expeditions: ex ? parseExpeditions(ex.body) : [], launches };
    }, []),
    30 * 60_000,
    'people in space',
  );
  const people = useMemo(() => q.data?.people ?? [], [q.data]);
  const byAgency = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of people) {
      const k = locale === 'en' ? (p.agency ?? 'Other') : agencyLabel(locale, p.agencyAbbrev, p.agency);
      m.set(k, (m.get(k) ?? 0) + 1);
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [people, locale]);
  const groups = useMemo(() => groupByStation(people, q.data?.expeditions ?? []), [people, q.data]);
  const nextCrew = useMemo(
    () =>
      upcomingLaunches(q.data?.launches ?? [], nowMs).find(
        (l) => l.missionType === 'Human Exploration' || l.missionType === 'Tourism' || CREWED.test(l.name),
      ) ?? null,
    [q.data, nowMs],
  );
  const totalDays = people.reduce((a, p) => a + (p.daysInSpace ?? 0), 0);
  const fr1 = (s: string) => (locale === 'fr' ? s.replace(/^1 /, '1er ') : s);
  const date = (iso: string) => fr1(new Intl.DateTimeFormat(intl, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(iso)));
  const launchesLink = en ? '/rocket-launch-schedule' : m.links.find((x) => x.to && /lan|raketen/.test(x.to))!.to!;

  return (
    <div>
      <PageHeader
        crumbs={
          en
            ? [{ label: 'Home', to: '/' }, { label: 'Space', to: '/rocket-launch-schedule' }, { label: 'People in space' }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />

      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data &&
        (en ? (
          <ErrorState title={m.errorTitle} message={q.error.message} onRetry={q.refresh} />
        ) : (
          <LocalError locale={lx} title={m.errorTitle} message={m.errorMessage} onRetry={q.refresh} />
        ))}

      {q.data && (
        <>
          <section aria-labelledby="count-heading" className="border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="count-heading" className="text-sm font-medium text-muted">
              {m.countHeading}
            </h2>
            <p className="mt-1 font-display text-5xl tabular-nums">{people.length}</p>
            <p className="mt-2">{m.byAgency(byAgency.map(([a, n]) => (en ? `${n} from ${a}` : `${a} (${n})`)))}</p>
            {groups.length > 0 && groups[0]!.station !== 'Elsewhere in orbit' && (
              <p className="mt-1" id="station-summary">
                {m.byStation(
                  groups.map((g) =>
                    en
                      ? `${g.people.length} ${g.station === 'Elsewhere in orbit' ? 'elsewhere in orbit' : `on the ${g.station.replace(/ space station$/, '')}`}`
                      : `${stationName(g.station, m)} (${g.people.length})`,
                  ),
                )}
              </p>
            )}
            {totalDays > 0 && (
              <p className="mt-1 text-sm text-muted">
                {m.careerYears(new Intl.NumberFormat(intl).format(Math.round(totalDays / 365.25)), Math.round(totalDays / 365.25))}
              </p>
            )}
          </section>

          {nextCrew && (
            <p className="mt-6 max-w-3xl" id="next-crew">
              {m.nextCrew}
              <span className="font-medium">{nextCrew.name}</span>,{' '}
              {exactTime(nextCrew)
                ? new Intl.DateTimeFormat(intl, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                    timeZoneName: 'short',
                    ...(en ? {} : { hourCycle: 'h23' as const }),
                  }).format(new Date(nextCrew.net))
                : m.noEarlierThan(
                    fr1(new Intl.DateTimeFormat(intl, { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(nextCrew.net))),
                  )}
              {nextCrew.location ? m.launchSite(nextCrew.location) : ''}. <Link to={launchesLink}>{m.allLaunches}</Link>.
            </p>
          )}

          {groups.map((g, gi) => (
            <section key={g.station} aria-labelledby={`station-${gi}`} className="mt-10">
              <h2 id={`station-${gi}`} className="text-2xl">
                {stationName(g.station, m)}
                <span className="text-muted"> · {g.people.length}</span>
              </h2>
              {g.expedition && (
                <p className="mt-1 text-sm text-muted">
                  {en
                    ? g.expedition
                    : g.expedition
                        .split(' and ')
                        .map((x) => m.expedition(x))
                        .join(m.and)}
                </p>
              )}
              {!g.expedition && <p className="mt-1 text-sm text-muted">{m.noExpedition}</p>}
              <ul className="mt-3 grid list-none gap-x-10 gap-y-2 p-0 md:grid-cols-2">
                {g.people.map((p) => {
                  const up = p.lastFlight ? Math.max(0, Math.floor((nowMs - Date.parse(p.lastFlight)) / 86_400_000)) : null;
                  return (
                    <li key={p.id} className="border-t border-border py-3">
                      <p className="font-display text-xl">
                        {p.wiki ? (
                          <a href={p.wiki} rel="noopener" className="underline-offset-4 hover:underline">
                            {p.name}
                          </a>
                        ) : (
                          p.name
                        )}
                      </p>
                      <p className="text-sm text-muted">
                        {(en
                          ? [p.role, p.agency, p.nationality]
                          : [p.role ? (m.roles[p.role] ?? p.role) : null, agencyLabel(lx, p.agencyAbbrev, p.agency), nationalityLabel(p, locale)]
                        )
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      <p className="mt-1 text-sm">
                        {p.lastFlight && m.launched(date(p.lastFlight), up !== null ? up + 1 : null)}
                        {p.flights != null && m.flights(p.flights)}
                        {p.spacewalks ? `, ${m.spacewalks(p.spacewalks)}` : ''}
                        {p.daysInSpace ? `, ${m.total(span(p.daysInSpace, m, locale))}` : ''}.
                      </p>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          <div className="mt-6">
            {en ? (
              <DataFreshness
                fetchedAt={q.data.fetchedAt}
                generatedAt={null}
                sourceName="Launch Library 2 (The Space Devs)"
                copyStaleAfterMinutes={240}
                refreshing={q.refreshing}
                onRefresh={q.refresh}
              />
            ) : (
              <LocalFreshness
                locale={lx}
                fetchedAt={q.data.fetchedAt}
                sourceName="Launch Library 2 (The Space Devs)"
                copyStaleAfterMinutes={240}
                refreshing={q.refreshing}
                onRefresh={q.refresh}
              />
            )}
          </div>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whereHeading}</h2>
        <p className="mt-3">{m.where}</p>
        <p className="mt-3">
          {m.links.map((x, k) =>
            x.to ? (
              <Link key={k} to={x.to}>
                {x.text}
              </Link>
            ) : (
              x.text
            ),
          )}
        </p>
        <p className="mt-3 text-sm text-muted">{m.source}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
