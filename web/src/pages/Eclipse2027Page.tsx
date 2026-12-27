import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { solarEclipseAt, upcomingSolarEclipses } from '@esi/core/eclipses';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import data from '../data/eclipse-2027-clouds.json';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { ECLIPSE_MESSAGES } from '../i18n/messages/eclipse';
import { ECLIPSE_2027_MESSAGES } from '../i18n/messages/eclipse2027';
import { cityName } from '../i18n/places';
import { countryIn } from '../i18n/cityLocale';
import { eclipseBase } from '../i18n/twins';
import { EclipseGlasses, GearPicks } from '../components/Support';

type Sort = 'path' | 'length' | 'clear';
const TZ: Record<string, string> = {
  ES: 'Europe/Madrid',
  GI: 'Europe/Gibraltar',
  MA: 'Africa/Casablanca',
  DZ: 'Africa/Algiers',
  TN: 'Africa/Tunis',
  LY: 'Africa/Tripoli',
  EG: 'Africa/Cairo',
  SA: 'Asia/Riyadh',
  YE: 'Asia/Aden',
  SO: 'Africa/Mogadishu',
};

/** Fixed astronomy and past climate, so the whole page is in the prerendered HTML. */
function usePlaces() {
  return useMemo(() => {
    const e = upcomingSolarEclipses(new Date('2027-07-01T00:00:00Z'), 1)[0]!;
    return data.places.map((p, i) => {
      const v = solarEclipseAt(e.peak, p.lat, p.lon)!;
      const c = v.central!;
      return { ...p, order: i, start: c.start, seconds: Math.round((c.end.getTime() - c.start.getTime()) / 1000) };
    });
  }, []);
}

export default function Eclipse2027Page() {
  const { locale, f } = useI18n();
  const m = ECLIPSE_2027_MESSAGES[locale];
  const em = ECLIPSE_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const places = usePlaces();
  const [sort, setSort] = useState<Sort>('path');
  const intl = locale === 'en' ? 'en-GB' : LOCALES[locale].intl;
  const name = (n: string) => (locale === 'en' ? n : cityName(n, locale));
  const dur = (s: number) => m.duration(Math.floor(s / 60), s % 60);
  const pct = (n: number) => (locale === 'en' ? `${n}%` : f.pct(n / 100));
  const longest = places.reduce((a, b) => (b.seconds > a.seconds ? b : a));
  const shown = [...places].sort((a, b) =>
    sort === 'length' ? b.seconds - a.seconds : sort === 'clear' ? b.clear - a.clear || b.seconds - a.seconds : a.order - b.order,
  );
  const best = places.filter((p) => p.country === 'EG' && p.clear >= 95).map((p) => name(p.name));
  const list = new Intl.ListFormat(locale === 'en' ? 'en' : LOCALES[locale].intl, { type: 'conjunction' }).format(best);
  const time = (p: (typeof places)[number]) =>
    new Intl.DateTimeFormat(intl, { timeZone: TZ[p.country], hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(p.start);

  return (
    <article>
      <PageHeader
        crumbs={[
          { label: m.home, to: locale === 'en' ? '/' : `/${locale}` },
          { label: em.allEclipses, to: eclipseBase(locale) },
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />

      <section aria-labelledby="facts" className="max-w-3xl">
        <h2 id="facts" className="text-2xl">
          {m.factsHeading}
        </h2>
        <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-[12rem_minmax(0,1fr)]">
          <dt className="text-muted">{m.facts.date}</dt>
          <dd>{m.facts.dateValue}</dd>
          <dt className="text-muted">{m.facts.longest}</dt>
          <dd>{m.facts.longestValue(dur(longest.seconds), name(longest.name))}</dd>
          <dt className="text-muted">{m.facts.path}</dt>
          <dd>{m.facts.pathValue}</dd>
          <dt className="text-muted">{m.facts.time}</dt>
          <dd>{m.facts.timeValue}</dd>
        </dl>
        <p className="mt-4">
          <Link to={`${eclipseBase(locale)}/2027-08-02`}>{m.detailLink}</Link>
        </p>
      </section>

      <section aria-labelledby="along" className="mt-12">
        <h2 id="along" className="text-2xl">
          {m.tableHeading}
        </h2>
        <p className="mt-2 max-w-prose text-muted">{m.tableIntro}</p>
        <div role="group" aria-label={m.sortLabel} className="mt-4 flex flex-wrap gap-2">
          {(['path', 'length', 'clear'] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={sort === s}
              onClick={() => setSort(s)}
              className={`rounded-lg border px-3 py-1.5 ${sort === s ? 'border-accent bg-surface font-medium' : 'border-border'}`}
            >
              {m.sorts[s]}
            </button>
          ))}
        </div>
        <div className="mt-4 overflow-x-auto" tabIndex={0} aria-labelledby="along">
          <table className="w-full min-w-[40rem] text-left">
            <thead>
              <tr className="border-b border-border text-sm text-muted">
                <th scope="col" className="py-2 pr-4 font-normal">
                  {m.cols.place}
                </th>
                <th scope="col" className="py-2 pr-4 font-normal">
                  {m.cols.country}
                </th>
                <th scope="col" className="py-2 pr-4 font-normal">
                  {m.cols.time}
                </th>
                <th scope="col" className="py-2 pr-4 font-normal">
                  {m.cols.length}
                </th>
                <th scope="col" className="py-2 font-normal">
                  {m.cols.clear}
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.name} className="border-b border-border">
                  <th scope="row" className="py-2 pr-4 font-medium">
                    {name(p.name)}
                  </th>
                  <td className="py-2 pr-4">{countryIn(p.country, locale)}</td>
                  <td className="py-2 pr-4 tabular-nums">{time(p)}</td>
                  <td className="py-2 pr-4 tabular-nums">{dur(p.seconds)}</td>
                  <td className="py-2">
                    <span className="flex items-center gap-2">
                      <span aria-hidden="true" className="inline-block h-2 w-24 rounded-full bg-surface-2">
                        <span className="block h-2 rounded-full bg-[#2f9e6e]" style={{ width: `${p.clear}%` }} />
                      </span>
                      <span className="tabular-nums">{m.clearOf(pct(p.clear))}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="best" className="mt-12 max-w-prose">
        <h2 id="best" className="text-2xl">
          {m.bestHeading}
        </h2>
        <p className="mt-3">{m.best(list)}</p>
        <p className="mt-3 text-muted">{m.climatologyNote}</p>
      </section>

      <section aria-labelledby="cautions" className="mt-12 max-w-prose">
        <h2 id="cautions" className="text-2xl">
          {m.cautionsHeading}
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-6">
          {m.cautions.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="safety" className="mt-12 max-w-prose border-l-4 border-trace-soft pl-5">
        <h2 id="safety" className="text-2xl">
          {m.safetyHeading}
        </h2>
        <p className="mt-3">{em.safety1}</p>
        <p className="mt-3">{em.safetyTotal}</p>
        <p className="mt-3">{em.safetyOptics}</p>
        <EclipseGlasses />
        <GearPicks topic="eclipse" />
      </section>

      <section aria-labelledby="method" className="mt-12 max-w-prose">
        <h2 id="method" className="text-xl">
          {m.methodHeading}
        </h2>
        <p className="mt-3 text-sm">{m.method}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}
