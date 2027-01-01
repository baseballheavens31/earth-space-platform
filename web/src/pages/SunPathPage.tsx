import { useMemo } from 'react';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { noonAltitude, panelTilt, sunAt } from '../lib/batch5';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { SUN_PATH_MESSAGES, type SunDay } from '../i18n/messages/sunPath';
import { CARDINALS, dt } from '../i18n/messages/t10Shared';
import { cityName } from '../i18n/places';
import { TwinLink } from '../i18n/batches/t10Ui';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The Sun's track across the sky on one date, as (azimuth, altitude) every 10 minutes while it is up. */
function track(lat: number, lon: number, dateUtcMidnight: number, lonOffsetMs: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let m = 0; m < 1440; m += 10) {
    const s = sunAt(lat, lon, new Date(dateUtcMidnight - lonOffsetMs + m * 60_000));
    if (s.alt > -1) pts.push([s.az, Math.max(0, s.alt)]);
  }
  return pts;
}

export default function SunPathPage() {
  const { locale } = useI18n();
  const msg = SUN_PATH_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(msg.metaTitle);
  const nowMs = useNow(30 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const y = now.getUTCFullYear();
  // Shift by longitude so each day's track covers local daytime.
  const lonOffset = (place.lon / 15) * 3_600_000;
  // North of the equator the noon Sun is in the south, so the chart is centred on south.
  const south = place.lat >= 0;
  const days = useMemo(
    () => [
      { key: 'june' as SunDay, d: Date.UTC(y, 5, 21), color: '#e0a63a' },
      { key: 'equinox' as SunDay, d: Date.UTC(y, 2, 20), color: '#5aa469' },
      { key: 'december' as SunDay, d: Date.UTC(y, 11, 21), color: '#4f6fd8' },
      { key: 'today' as SunDay, d: Date.UTC(y, now.getUTCMonth(), now.getUTCDate()), color: '#c0271a' },
    ].map((x) => ({ ...x, label: msg.days[x.key], pts: track(place.lat, place.lon, x.d, lonOffset) })),
    [place.lat, place.lon, y, now, lonOffset, msg],
  );
  const W = 720, H = 300;
  // Centre the chart on the direction the Sun is at noon: south in the north, north in the south.
  const centre = south ? 180 : 0;
  const x = (az: number) => (((az - centre + 540) % 360) / 360) * W;
  const yy = (alt: number) => H - (alt / 90) * H;
  const tilt = panelTilt(place.lat);
  const monthly = MONTHS.map((m, i) => ({
    m: en ? m : dt(locale, { month: 'short', timeZone: 'UTC' }, new Date(Date.UTC(y, i, 15))),
    alt: noonAltitude(place.lat, new Date(Date.UTC(y, i, 21))),
  }));
  const placeName = en || place.id === 'custom' ? place.name : cityName(place.name, locale);
  const [cE, cN, cS, cW] = [CARDINALS[locale][1], CARDINALS[locale][0], CARDINALS[locale][2], CARDINALS[locale][3]];
  const nowSun = sunAt(place.lat, place.lon, now);

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: msg.home, to: en ? '/' : `/${locale}` },
          ...(msg.parent ? [{ label: msg.parent, to: '/golden-hour' }] : []),
          { label: msg.crumb },
        ]}
        title={msg.title}
        lede={msg.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <figure className="mt-8">
        <svg viewBox={`0 0 ${W} ${H + 30}`} className="w-full max-w-3xl" role="img" aria-label={msg.aria}>
          {[15, 30, 45, 60, 75].map((a) => (
            <g key={a}>
              <line x1="0" x2={W} y1={yy(a)} y2={yy(a)} className="stroke-border" strokeDasharray="3 4" />
              <text x="4" y={yy(a) - 3} className="fill-muted text-[11px]">{a}°</text>
            </g>
          ))}
          <line x1="0" x2={W} y1={H} y2={H} className="stroke-border" />
          {(south ? [cE, cS, cW] : [cW, cN, cE]).map((c, i) => (
            <text key={c} x={(W / 4) * (i + 1)} y={H + 20} textAnchor="middle" className="fill-current text-[14px]">{c}</text>
          ))}
          {days.map((d) => (
            <polyline key={d.key} points={d.pts.map(([az, alt]) => `${x(az).toFixed(1)},${yy(alt).toFixed(1)}`).join(' ')} fill="none" stroke={d.color} strokeWidth={d.key === 'today' ? 3 : 2} strokeDasharray={d.key === 'today' ? '6 4' : undefined} />
          ))}
          {nowSun.alt > 0 && <circle cx={x(nowSun.az)} cy={yy(nowSun.alt)} r="8" fill="#ffcf4d" stroke="#c0271a" strokeWidth="2" />}
        </svg>
        <figcaption className="mt-2 flex flex-wrap gap-4 text-sm">
          {days.map((d) => (
            <span key={d.key} className="inline-flex items-center gap-1.5">
              <span className="inline-block h-1 w-5" style={{ background: d.color }} aria-hidden="true" />
              {d.label}
            </span>
          ))}
          {nowSun.alt > 0 && <span>{msg.sunNow}</span>}
        </figcaption>
      </figure>

      <section aria-labelledby="panel-heading" className="mt-10 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="panel-heading" className="text-2xl">
          {msg.panelHeading(placeName)}
        </h2>
        <ul className="mt-3 list-disc pl-5">
          <li>
            {msg.fixed[0]}
            <strong>{tilt.yearRound}°</strong>
            {msg.fixed[1](south)}
          </li>
          <li>{msg.winter(tilt.winter)}</li>
          <li>{msg.summer(tilt.summer)}</li>
        </ul>
        <p className="mt-3 text-sm text-muted">{msg.rules}</p>
      </section>

      <section aria-labelledby="noon-heading" className="mt-10">
        <h2 id="noon-heading" className="text-2xl">
          {msg.noonHeading}
        </h2>
        <ul className="mt-3 grid max-w-2xl list-none grid-cols-3 gap-2 p-0 sm:grid-cols-6">
          {monthly.map((r) => (
            <li key={r.m} className="rounded-lg border border-border px-2 py-2 text-center">
              <span className="block text-sm text-muted">{r.m}</span>
              <span className="font-display text-xl tabular-nums">{Math.round(r.alt)}°</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted">{msg.on21st}</p>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{msg.readingHeading}</h2>
        <p className="mt-3">{msg.reading1}</p>
        <p className="mt-3">
          {msg.reading2[0]}
          <TwinLink to="/sunrise-sunset" locale={locale}>
            {msg.reading2[1]}
          </TwinLink>
          {msg.reading2[2]}
          <TwinLink to="/shadow-length" locale={locale}>
            {msg.reading2[3]}
          </TwinLink>
          {msg.reading2[4]}
        </p>
        <p className="mt-3 text-sm text-muted">{msg.credit}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
