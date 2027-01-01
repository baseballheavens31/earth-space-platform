import { useId, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { lightDay, rainbowNow, shadowRatio, sunAltitude, type Window } from '@esi/core/light';
import { compassPoint } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { startOfLocalDay } from '../lib/places';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { GOLDEN_HOUR_MESSAGES, type GoldenHourMessages, type Point8, type WindowKey } from '../i18n/messages/goldenHour';
import { LocalFaq, Rich } from '../i18n/batches/t04-shared';
import { isPrerender, useReady } from '../lib/prerender';

/** The geometry of a rainbow: Sun behind, the point opposite the Sun, and the bow 42° around it. */
function RainbowDiagram({ d }: { d: GoldenHourMessages['diagram'] }) {
  const R = 150;
  const cx = 300;
  const cy = 210;
  const rad = (d: number) => (d * Math.PI) / 180;
  const colours = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#5e35b1'];
  return (
    <figure className="mt-6 max-w-2xl">
      <svg viewBox="0 0 600 260" role="img" aria-labelledby="bow-title bow-desc" className="w-full">
        <title id="bow-title">{d.title}</title>
        <desc id="bow-desc">{d.desc}</desc>
        <line x1="0" y1="190" x2="600" y2="190" stroke="currentColor" strokeOpacity="0.5" />
        <text x="8" y="184" fontSize="12" fill="currentColor" opacity="0.7">{d.horizon}</text>
        {colours.map((c, i) => (
          <path key={c} d={`M ${cx - (R - i * 4)} 190 A ${R - i * 4} ${R - i * 4} 0 0 1 ${cx + (R - i * 4)} 190`} fill="none" stroke={c} strokeWidth="4" opacity="0.9" />
        ))}
        <circle cx={cx} cy={cy} r="4" fill="currentColor" />
        <text x={cx + 8} y={cy + 16} fontSize="12" fill="currentColor">{d.antisolar}</text>
        <line x1={cx} y1={cy} x2={cx + R * Math.cos(rad(-60))} y2={cy + R * Math.sin(rad(-60))} stroke="currentColor" strokeDasharray="4 4" />
        <text x={cx + 30} y={cy - 70} fontSize="13" fill="currentColor">42°</text>
        <circle cx="530" cy="40" r="14" fill="#f5b700" />
        <text x="490" y="72" fontSize="12" fill="currentColor">{d.sunBehind}</text>
        <line x1="530" y1="40" x2={cx} y2={cy} stroke="#f5b700" strokeDasharray="2 5" opacity="0.8" />
      </svg>
      <figcaption className="mt-1 text-sm text-muted">{d.caption}</figcaption>
    </figure>
  );
}

export default function LightPage() {
  const { locale, f } = useI18n();
  const m = GOLDEN_HOUR_MESSAGES[locale];
  usePageTitle(locale === 'en' ? 'Golden hour, blue hour and rainbows today' : m.metaTitle);
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const tz = place.tz;
  // In the prerendered HTML too: for New York (or the address's place) on the build day (lib/prerender.ts).
  const mounted = useReady();
  const [sp, setSp] = useSearchParams();
  const dateId = useId();
  const picked = /^\d{4}-\d{2}-\d{2}$/.test(sp.get('d') ?? '') ? sp.get('d')! : null;
  const ymd = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? undefined }).format(d);
  const todayYmd = ymd(now);
  const chosen = picked && picked !== todayYmd ? picked : null;
  const dayStart = useMemo(() => {
    if (!chosen) return startOfLocalDay(now, tz);
    const [y, m, d] = chosen.split('-').map(Number) as [number, number, number];
    // Local noon of the chosen day, roughly, then back to that day's local midnight.
    return startOfLocalDay(new Date(Date.UTC(y, m - 1, d, 12) - (place.lon / 15) * 3_600_000), tz);
  }, [chosen, now, tz, place.lon]);
  const dayWord = chosen
    ? new Intl.DateTimeFormat(LOCALES[locale].intl, { timeZone: tz ?? undefined, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(dayStart.getTime() + 12 * 3_600_000))
    : null;
  const setDate = (v: string) => {
    const next = new URLSearchParams(sp);
    if (v && v !== todayYmd) next.set('d', v);
    else next.delete('d');
    setSp(next, { replace: true });
  };
  const day = useMemo(() => (mounted ? lightDay(place.lat, place.lon, dayStart) : null), [mounted, place.lat, place.lon, dayStart]);
  // "Right now" readings need the visitor's clock: never the build's moment in the prerendered HTML.
  const live = mounted && !isPrerender();
  const alt = live ? sunAltitude(place.lat, place.lon, now) : null;
  const shadow = alt !== null ? shadowRatio(alt) : null;
  const bow = live ? rainbowNow(place.lat, place.lon, now) : null;
  const t = (d: Date) => f.time(d, tz);
  const span = (w: Window | null) => (w ? m.span(t(w.start), t(w.end)) : m.noWindow(!!chosen));

  const rows: { label: string; w: Window | null; note: string }[] = day
    ? (['morningBlue', 'morningGolden', 'eveningGolden', 'eveningBlue'] as WindowKey[]).map((k) => ({ ...m.rows[k], w: day[k] }))
    : [];

  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : LOCALES[locale].prefix }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!day ? (
        <p className="mt-10 text-muted">{m.calculating(place.name)}</p>
      ) : (
        <>
          {alt !== null && (
            <section aria-labelledby="now-heading" className="mt-12">
              <h2 id="now-heading" className="text-3xl sm:text-4xl">
                {alt > 0
                  ? m.sunUp(f.int(Math.round(alt)), place.name, f.num(1.8 * shadow!, 1))
                  : m.sunDown(f.int(Math.round(Math.abs(alt))), place.name)}
              </h2>
            </section>
          )}

          <section aria-labelledby="windows-heading" className="mt-12">
            <h2 id="windows-heading" className="text-3xl">
              {m.dayHeading(dayWord)}
            </h2>
            <div className="mt-4 flex flex-wrap items-end gap-3">
              <label htmlFor={dateId} className="flex flex-col text-sm">
                {m.planDay}
                <input id={dateId} type="date" min="1900-01-01" max="2100-12-31" value={chosen ?? todayYmd} onChange={(e) => setDate(e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2 text-base" />
              </label>
              {chosen && (
                <button type="button" onClick={() => setDate('')} className="rounded-lg border border-border px-3 py-2">
                  {m.backToday}
                </button>
              )}
            </div>
            <ul className="mt-6 list-none space-y-4 p-0">
              {rows.map((r) => (
                <li key={r.label} className="grid gap-1 border-t border-border pt-3 sm:grid-cols-[14rem_12rem_minmax(0,1fr)] sm:gap-6">
                  <span className="font-display text-lg">{r.label}</span>
                  <span className="tabular-nums">{span(r.w)}</span>
                  <span className="text-muted">{r.note}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted">{m.windowsNote}</p>
          </section>

          <section aria-labelledby="rainbow-heading" className="mt-12">
            <h2 id="rainbow-heading" className="text-3xl">
              {m.rainbowHeading}
            </h2>
            <p className="mt-3 max-w-3xl text-lg">
              {day.rainbow.length === 0
                ? m.rainbowNone(!!chosen, place.name)
                : day.maxSunAltitude <= 42
                  ? m.rainbowAllDay(!!chosen, t(day.rainbow[0]!.start), t(day.rainbow[0]!.end))
                  : m.rainbowWindows(day.rainbow.map((w) => m.span(t(w.start), t(w.end))))}
            </p>
            {live && (
              <p className="mt-4 max-w-3xl border-l-4 border-trace bg-surface px-4 py-3">
                <strong className="font-medium">{m.rightNow}</strong>
                {bow
                  ? m.bowLook(
                      place.name,
                      compassPoint(bow.lookAzimuth) as Point8,
                      Math.round(bow.primaryTopDeg),
                      Math.max(1, Math.round(bow.primaryTopDeg / 10)),
                      Math.round(bow.secondaryTopDeg),
                    )
                  : alt !== null && alt >= 42
                    ? m.bowTooHigh(place.name, Math.round(alt))
                    : m.bowNight(place.name)}
              </p>
            )}
            <RainbowDiagram d={m.diagram} />
            <p className="mt-2 max-w-3xl text-muted">{m.rainbowNeed}</p>
          </section>
        </>
      )}

      <section aria-labelledby="more-heading" className="mt-16">
        <h2 id="more-heading" className="text-3xl">
          {m.moreHeading}
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {m.more.map((x) => (
            <div key={x.term} className="border-t border-border pt-4">
              <dt className="font-display text-xl">{x.term}</dt>
              <dd className="mt-1 text-muted">{x.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="colours-heading" className="mt-16 max-w-3xl">
        <h2 id="colours-heading" className="text-3xl">
          {m.coloursHeading}
        </h2>
        {m.colours.map((c) => (
          <p key={c} className="mt-3">
            <Rich text={c} locale={locale} />
          </p>
        ))}
        <h3 className="mt-8 font-display text-2xl">{m.roundHeading}</h3>
        <p className="mt-3">{m.round}</p>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        <Rich text={m.credit} locale={locale} />
      </p>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
