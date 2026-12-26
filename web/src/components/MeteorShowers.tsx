import { useMemo } from 'react';
import { showerViewing, upcomingShowerPeaks } from '@esi/core/meteors';
import type { Place } from '../lib/places';
import { LOCALES } from '../i18n/locales';
import { METEOR_MESSAGES, showerName } from '../i18n/messages/meteors';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';

export function MeteorShowers({ place, now }: { place: Place; now: Date }) {
  const { locale, f } = useI18n();
  const m = METEOR_MESSAGES[locale];
  const intl = LOCALES[locale].intl;
  const h24 = locale === 'en' ? {} : { hourCycle: 'h23' as const };
  const tz = place.tz;
  const fmtNight = (d: Date) =>
    new Intl.DateTimeFormat(intl, { timeZone: tz ?? undefined, weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }).format(
      d,
    );
  const fmtTime = (d: Date) =>
    new Intl.DateTimeFormat(intl, {
      timeZone: tz ?? undefined,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      ...h24,
    }).format(d);
  const monthDay = (md: string) =>
    new Intl.DateTimeFormat(intl, { timeZone: 'UTC', month: 'short', day: 'numeric' }).format(new Date(`2001-${md}T12:00:00Z`));
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const day = now.toISOString().slice(0, 10);
  const rows = useMemo(
    () => upcomingShowerPeaks(new Date(`${day}T00:00:00Z`)).map((p) => ({ p, v: showerViewing(p, place.lat, place.lon) })),
    [day, place.lat, place.lon],
  );
  return (
    <>
      <p className="mt-2 max-w-3xl text-muted">{m.listIntro}</p>
      <ol className="mt-6 list-none space-y-5 p-0">
        {rows.map(({ p, v }) => (
          <li key={p.shower.code} className="grid gap-1 border-t border-border pt-4 sm:grid-cols-[15rem_minmax(0,1fr)] sm:gap-6">
            <div>
              <h3 className="font-display text-xl">{showerName(p.shower.name, locale)}</h3>
              <p className="text-sm text-muted">{m.peak(fmtNight(p.peak))}</p>
            </div>
            <div>
              {v.maxRadiantAltitude <= 0 ? (
                <p className="text-muted">{m.neverRises(placeName)}</p>
              ) : !v.best ? (
                <p className="text-muted">{m.notDark(placeName)}</p>
              ) : (
                <p>
                  {m.best(fmtTime(v.best.time), Math.round(v.best.radiantAltitude))}
                  <strong>{m.perHour(v.darkSkyRate)}</strong>
                  {m.inDark}
                  {v.maxRadiantAltitude < 30 && m.lowRadiant}
                </p>
              )}
              <p className="mt-1 text-sm text-muted">
                {m.moonAtPeak(f.pct(p.moonFraction), p.moonInterference)}
                {v.best ? (v.best.moonUp ? m.moonUp : m.moonSet) : ''}
                {m.active(monthDay(p.shower.activity[0]), monthDay(p.shower.activity[1]))}
                {m.debris(p.shower.speedKms, m.parents[p.shower.parent] ?? p.shower.parent)}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-6 max-w-3xl text-sm text-muted">
        {m.listCredit}{' '}
        <a href="https://www.imo.net/resources/calendar/" target="_blank" rel="noreferrer">
          {m.listCreditLink}
        </a>
        {m.listCreditRest}
      </p>
    </>
  );
}
