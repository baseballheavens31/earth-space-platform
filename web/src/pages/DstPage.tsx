import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { clockChanges, localTimeBefore, type ClockChange } from '@esi/core/dst';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import zones from '../data/country-zones.json';
import { LOCALES, type Locale } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { DST_MESSAGES } from '../i18n/messages/dst';
import { countryIn } from '../i18n/cityLocale';
import { sunDay } from '@esi/core/sky';
import { placeForTimeZone, startOfLocalDay } from '../lib/places';
import { dstGroups, ownZones } from '../lib/dstGroups';

const COUNTRY_ZONES = zones as Record<string, string[]>;
/** The country shown in the prerendered page for each language, before the visitor's own is known. */
const DEFAULT: Record<Locale, string> = { en: 'US', es: 'ES', pt: 'BR', de: 'DE', fr: 'FR' };
const countryOfZone = (tz: string) => Object.entries(COUNTRY_ZONES).find(([, z]) => z.includes(tz))?.[0] ?? null;

/** Zones with one of our listed cities (New York, Los Angeles…) first, so the label names places people know. */
const byFame = (z: string[]) => [...z].sort((a, b) => Number(!!placeForTimeZone(b)) - Number(!!placeForTimeZone(a)));
const zoneLabel = (z: string) => z.split('/').slice(1).join(' / ').replace(/_/g, ' ') || z;

export default function DstPage() {
  const { locale } = useI18n();
  const m = DST_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const nowMs = useNow(60 * 60_000);
  const [sp, setSp] = useSearchParams();
  const asked = (sp.get('country') ?? '').toUpperCase();
  const [viewer, setViewer] = useState<string | null>(null);
  const [viewerTz, setViewerTz] = useState<string | null>(null);
  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      setViewerTz(tz);
      setViewer(countryOfZone(tz));
    } catch {
      setViewer(null);
    }
  }, []);
  const country = COUNTRY_ZONES[asked] ? asked : (viewer ?? DEFAULT[locale]);
  const year = new Date(nowMs).getUTCFullYear();
  const groups = useMemo(() => dstGroups(COUNTRY_ZONES[country] ?? [], year), [country, year]);
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const collator = useMemo(() => new Intl.Collator(intl), [intl]);
  const options = useMemo(
    () =>
      Object.keys(COUNTRY_ZONES)
        .map((c) => [c, countryIn(c, locale)] as const)
        .sort((a, b) => collator.compare(a[1], b[1])),
    [locale, collator],
  );
  const name = countryIn(country, locale);
  const hm = (h: number, mi: number) => `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
  const date = (c: ClockChange, tz: string) => {
    const s = new Intl.DateTimeFormat(intl, { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(
      new Date(c.at.getTime() - 60_000),
    );
    return locale === 'fr' ? s.replace(/ 1 /, ' 1er ') : s;
  };

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      {viewerTz && <YourClocks tz={viewerTz} nowMs={nowMs} intl={intl} m={m} date={date} hm={hm} />}

      <label className="mt-8 block max-w-sm text-sm">
        <span className="text-muted">{m.country}</span>
        <select
          value={country}
          onChange={(e) => setSp({ country: e.target.value.toLowerCase() }, { replace: true })}
          className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base"
        >
          {options.map(([c, n]) => (
            <option key={c} value={c}>
              {n}
            </option>
          ))}
        </select>
      </label>

      <section aria-live="polite" className="mt-8 max-w-3xl">
        <h2 className="text-2xl">{name}</h2>
        {groups.every((g) => g.changes.length === 0) ? (
          <p className="mt-3 font-display text-2xl">{m.none(name)}</p>
        ) : (
          groups
            .filter((g) => g.changes.length)
            .map((g) => (
              <div key={g.zones.join()} className="mt-5 border-t border-border pt-3">
                {(groups.length > 1 || g.zones.length > 1) && (
                  <p className="text-sm text-muted">
                    {m.zone}: {byFame(g.zones).slice(0, 4).map(zoneLabel).join(', ')}
                    {g.zones.length > 4 ? ` … (${m.sameRules(g.zones.length)})` : ''}
                  </p>
                )}
                <ul className="mt-2 list-none space-y-2 p-0">
                  {g.changes.map((c) => {
                    const before = localTimeBefore(c);
                    const afterMin = before.hours * 60 + before.minutes + (c.to - c.from);
                    const after = hm(Math.floor((((afterMin % 1440) + 1440) % 1440) / 60), ((afterMin % 60) + 60) % 60);
                    const days = Math.ceil((c.at.getTime() - nowMs) / 86_400_000);
                    const past = c.at.getTime() < nowMs;
                    return (
                      <li key={c.at.getTime()} className={past ? 'text-muted' : ''}>
                        {(c.direction === 'forward' ? m.forward : m.back)(date(c, g.zones[0]!), hm(before.hours, before.minutes), after)}
                        {!past && days <= 60 && (
                          <span className="ml-2 rounded bg-surface-2 px-1.5 py-0.5 text-sm">
                            {days <= 0 ? m.today : m.nextChange(days)}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
        )}
        {groups.some((g) => g.changes.length) &&
          groups
            .filter((g) => !g.changes.length)
            .map((g) => g.zones.filter(ownZones(country, COUNTRY_ZONES)))
            .filter((z) => z.length)
            .map((z) => (
              <p key={z.join()} className="mt-5 border-t border-border pt-3">
                {m.noChangeZones(byFame(z).map(zoneLabel).join(', '))}
              </p>
            ))}
      </section>

      <section aria-labelledby="notes" className="mt-12 max-w-prose">
        <h2 id="notes" className="text-xl">
          {m.noteHeading}
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-6">
          {m.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}

/** The visitor's own time zone first: the next change, how far off, and what it does to sunrise and sunset. */
function YourClocks({
  tz,
  nowMs,
  intl,
  m,
  date,
  hm,
}: {
  tz: string;
  nowMs: number;
  intl: string;
  m: (typeof DST_MESSAGES)['en'];
  date: (c: ClockChange, tz: string) => string;
  hm: (h: number, mi: number) => string;
}) {
  const y = new Date(nowMs).getUTCFullYear();
  let next: ClockChange | undefined;
  try {
    next = [...clockChanges(tz, y), ...clockChanges(tz, y + 1)].find((c) => c.at.getTime() > nowMs);
  } catch {
    return null;
  }
  const label = tz.split('/').slice(1).join(' / ').replace(/_/g, ' ') || tz;
  if (!next)
    return (
      <section aria-labelledby="yours-heading" className="mt-8 max-w-3xl border-l-4 border-trace bg-surface px-5 py-5" id="your-clocks">
        <h2 id="yours-heading" className="text-sm font-medium text-muted">{m.yours(label)}</h2>
        <p className="mt-1 font-display text-2xl leading-snug">{m.yourNone}</p>
      </section>
    );
  const before = localTimeBefore(next);
  const afterMin = (((before.hours * 60 + before.minutes + next.to - next.from) % 1440) + 1440) % 1440;
  const afterH = hm(Math.floor(afterMin / 60), afterMin % 60);
  const days = Math.max(1, Math.ceil((next.at.getTime() - nowMs) / 86_400_000));
  const place = placeForTimeZone(tz);
  let shift: string | null = null;
  if (place) {
    const t = (d: Date | null) => (d ? new Intl.DateTimeFormat(intl, { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(d) : '—');
    const day = startOfLocalDay(new Date(next.at.getTime() + 12 * 3_600_000), tz);
    const prev = startOfLocalDay(new Date(next.at.getTime() - 12 * 3_600_000), tz);
    const a = sunDay(place.lat, place.lon, prev);
    const b = sunDay(place.lat, place.lon, day);
    if (a.sunrise && b.sunrise && a.sunset && b.sunset) shift = m.yourShift(place.name, t(a.sunrise), t(b.sunrise), t(a.sunset), t(b.sunset));
  }
  return (
    <section aria-labelledby="yours-heading" className="mt-8 max-w-3xl border-l-4 border-trace bg-surface px-5 py-5" id="your-clocks">
      <h2 id="yours-heading" className="text-sm font-medium text-muted">{m.yours(label)}</h2>
      <p className="mt-1 font-display text-2xl leading-snug">
        {(next.direction === 'forward' ? m.forward : m.back)(date(next, tz), hm(before.hours, before.minutes), afterH)}.
      </p>
      <p className="mt-2 font-medium">{m.nextChange(days)}.</p>
      {shift && <p className="mt-2">{shift}</p>}
    </section>
  );
}
