import { useMemo } from 'react';
import { magneticField, WMM_VALID_TO } from '@esi/core/geomag';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { PLACES } from '../lib/places';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { MAG_DECLINATION_MESSAGES, type MagDeclinationMessages } from '../i18n/messages/magDeclination';
import { Rich, T06Faq, t06Crumbs } from '../i18n/batches/t06Ui';

function Compass({ declination, m }: { declination: number; m: MagDeclinationMessages }) {
  // True north straight up; magnetic north rotated by the declination.
  const a = (declination * Math.PI) / 180;
  const tip = (len: number) => [100 + len * Math.sin(a), 100 - len * Math.cos(a)];
  const [mx, my] = tip(78);
  return (
    <svg
      viewBox="0 0 200 200"
      className="h-48 w-48 shrink-0"
      role="img"
      aria-label={m.compassLabel(m.dir(declination))}
    >
      <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
      {[0, 90, 180, 270].map((d) => (
        <text
          key={d}
          x={100 + 80 * Math.sin((d * Math.PI) / 180)}
          y={104 - 80 * Math.cos((d * Math.PI) / 180)}
          textAnchor="middle"
          fontSize="12"
          fill="currentColor"
          opacity="0.6"
        >
          {m.nesw[d / 90]}
        </text>
      ))}
      <line x1="100" y1="100" x2="100" y2="30" stroke="currentColor" strokeWidth="2" strokeDasharray="5 4" />
      <line x1="100" y1="100" x2={mx} y2={my} stroke="var(--color-trace)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="100" cy="100" r="5" fill="currentColor" />
    </svg>
  );
}

export default function MagneticFieldPage() {
  const { locale } = useI18n();
  const m = MAG_DECLINATION_MESSAGES[locale];
  const dir = m.dir;
  usePageTitle(m.metaTitle);
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const field = useMemo(() => magneticField(place.lat, place.lon, 0, now), [place.lat, place.lon, now]);
  // Declination changes by fractions of a degree a year, so this table is safe in the prerendered page.
  const table = useMemo(() => PLACES.map((p) => ({ p, f: magneticField(p.lat, p.lon, 0, now) })), [now]);
  const outOfModel = now > WMM_VALID_TO;

  return (
    <div>
      <PageHeader
        crumbs={t06Crumbs(locale, [{ label: 'Home', to: '/' }, { label: 'Magnetic declination' }], m.crumb)}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="here-heading" className="mt-12 grid items-center gap-8 md:grid-cols-[auto_minmax(0,1fr)]">
        <Compass declination={field.declination} m={m} />
        <div>
          <h2 id="here-heading" className="text-3xl sm:text-4xl">
            {m.heading(placeName, dir(field.declination))}
          </h2>
          <p className="mt-3 max-w-3xl text-lg text-muted">{m.drift(field.declinationPerYear, field.inclination, field.f)}</p>
          <p className="mt-3 max-w-3xl text-sm text-muted">{m.toTrue(field.declination >= 0, Math.abs(field.declination))}</p>
          {outOfModel && <p className="mt-3 text-sm font-medium">{m.expires}</p>}
        </div>
      </section>

      <section aria-labelledby="use-heading" className="mt-14 max-w-prose" id="correct-bearing">
        <h2 id="use-heading" className="text-3xl">
          {m.useHeading(placeName)}
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-5">
          <li>{m.mapToCompass(field.declination < 0, Math.abs(field.declination), Math.round((((90 - field.declination) % 360) + 360) % 360))}</li>
          <li>{m.compassToMap(field.declination >= 0, Math.abs(field.declination))}</li>
          <li>{m.offCourse(Math.abs(field.declination))}</li>
          <li>{m.tenYears(dir(field.declination + field.declinationPerYear * 10))}</li>
        </ul>
      </section>

      <section aria-labelledby="world-heading" className="mt-16">
        <h2 id="world-heading" className="text-3xl">
          {m.worldHeading}
        </h2>
        <div className="mt-6 overflow-x-auto" role="region" aria-label={m.region} tabIndex={0}>
          <table className="w-full min-w-[32rem] text-left">
            <caption className="sr-only">{m.caption}</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">
                  {m.cols.place}
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  {m.cols.points}
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  {m.cols.dip}
                </th>
                <th scope="col" className="py-2 font-medium">
                  {m.cols.strength}
                </th>
              </tr>
            </thead>
            <tbody>
              {table.map(({ p, f }) => (
                <tr key={p.id} className="border-t border-border">
                  <th scope="row" className="py-2 pr-4 font-medium">
                    {cityName(p.name, locale)}
                  </th>
                  <td className="py-2 pr-4 tabular-nums">{dir(f.declination)}</td>
                  <td className="py-2 pr-4 tabular-nums">{m.dipCell(f.inclination)}</td>
                  <td className="py-2 tabular-nums">{m.strengthCell(f.f)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="why-heading" className="mt-16">
        <h2 id="why-heading" className="text-3xl">
          {m.whyHeading}
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {m.why.map((w) => (
            <div key={w.title} className="border-t border-border pt-4">
              <dt className="font-display text-xl">{w.title}</dt>
              <dd className="mt-1 text-muted">
                <Rich text={w.text} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        {m.creditPre}
        <a href="https://www.ncei.noaa.gov/products/world-magnetic-model" target="_blank" rel="noreferrer">
          {m.creditLink}
        </a>
        {m.creditPost}
      </p>
      <T06Faq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
