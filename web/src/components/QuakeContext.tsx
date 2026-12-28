import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useEarthquakeFeed } from '../hooks/useEarthquakeFeed';
import { PlacePicker, usePlace } from './PlacePicker';
import { dayStats, nearby, topRegions } from '../lib/quakeContext';
import { countryName } from '../lib/cities';
import { countryIn } from '../i18n/cityLocale';
import { formats } from '../i18n/format';
import { LOCALES, type Locale } from '../i18n/locales';
import { cityName } from '../i18n/places';
import { QUAKE_CONTEXT_MESSAGES } from '../i18n/messages/quakeContext';

/** English country names → ISO codes, to show USGS region names in the page's language where they are countries. */
const CODES = (() => {
  const m = new Map<string, string>();
  for (let a = 65; a <= 90; a++)
    for (let b = 65; b <= 90; b++) {
      const code = String.fromCharCode(a, b);
      const n = countryName(code);
      if (n && n !== code) m.set(n, code);
    }
  return m;
})();

/** Is today normal, where the month's earthquakes were, and what was near the visitor's place. */
export function QuakeContext({ locale, nowMs, detailHref }: { locale: Locale; nowMs: number; detailHref?: (id: string) => string }) {
  const m = QUAKE_CONTEXT_MESSAGES[locale];
  const f = formats(locale);
  const month = useEarthquakeFeed('4.5', 'month');
  const { place, setPlace } = usePlace();
  const events = month.data?.events ?? [];
  const stats = useMemo(() => (events.length ? dayStats(events, nowMs) : null), [events, nowMs]);
  const regions = useMemo(() => topRegions(events, 6), [events]);
  const near = useMemo(() => nearby(events, place.lat, place.lon, 1000).slice(0, 5), [events, place.lat, place.lon]);
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const regionName = (r: string) => (locale === 'en' ? r : CODES.has(r) ? countryIn(CODES.get(r)!, locale) : r);
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const km = (x: number) => `${f.int(Math.round(x / 10) * 10)} km`;
  const when = (iso: string) => new Intl.DateTimeFormat(intl, { day: 'numeric', month: 'short' }).format(new Date(iso));

  if (!month.data) return month.loading ? <p className="mt-10 text-muted">{m.loading}</p> : null;
  return (
    <section id="quake-context" className="mt-12 grid gap-10 lg:grid-cols-3">
      {stats && (
        <div>
          <h2 className="text-2xl">{m.normalHeading}</h2>
          <p className="mt-3">{m.today(stats.today, f.int(Math.round(stats.avg)))}</p>
          <p className="mt-2 font-medium">{m.verdict[stats.verdict]}</p>
        </div>
      )}
      {regions.length > 0 && (
        <div>
          <h2 className="text-2xl">{m.regionsHeading}</h2>
          <ul className="mt-3 space-y-1">
            {regions.map((r) => (
              <li key={r.region} className="flex justify-between gap-4">
                <span>{regionName(r.region)}</span>
                <span className="text-sm text-muted tabular-nums">{m.regionLine(r.count, f.num(r.max, 1))}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div>
        <h2 className="text-2xl">{m.nearHeading(placeName)}</h2>
        <div className="mt-2">
          <PlacePicker place={place} setPlace={setPlace} now={new Date(nowMs)} />
        </div>
        {near.length === 0 ? (
          <p className="mt-3">{m.nearNone(km(1000))}</p>
        ) : (
          <ul id="quakes-near" className="mt-3 space-y-1">
            {near.map(({ e, km: d }) => (
              <li key={e.id}>
                {detailHref ? (
                  <Link to={detailHref(e.providerEventId)}>{m.nearLine(f.num(e.ext.magnitude ?? 0, 1), km(d), when(e.occurredAt))}</Link>
                ) : (
                  m.nearLine(f.num(e.ext.magnitude ?? 0, 1), km(d), when(e.occurredAt))
                )}
                <span className="block text-sm text-muted">{e.place}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-sm text-muted">{m.nearNote}</p>
      </div>
      <p className="text-sm text-muted lg:col-span-3">{m.credit}</p>
    </section>
  );
}
