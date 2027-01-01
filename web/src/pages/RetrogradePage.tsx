import { useEffect, useId, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { richText } from '../components/PageFaq';
import { usePageTitle } from '../hooks/usePageTitle';
import { retrogradeAt, retrogradeLoops, type Loop } from '../lib/retrogradeLoops';
import { dateFormat, listWords, planetName } from '../i18n/batches/t09Words';
import { constellationName } from '../i18n/constellationNames';
import { LocaleNote } from '../i18n/LocaleNote';
import { RETROGRADE_MESSAGES } from '../i18n/messages/retrograde';
import { useI18n } from '../i18n/useLocale';
import { cityName } from '../i18n/places';
import { PrerenderNote } from '../components/PlacePicker';
import { isPrerender, PRERENDER_PLACE } from '../lib/prerender';

const DAY = 86_400_000;

export default function RetrogradePage() {
  const { locale, f } = useI18n();
  const m = RETROGRADE_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const [nowMs] = useState(() => Date.now());
  // Worked out in the prerendered HTML too (for the build day, in New York's zone: lib/prerender.ts); in the
  // browser a moment after the first paint, in the visitor's own zone.
  const [list, setList] = useState<Loop[] | null>(() => (isPrerender() ? retrogradeLoops(new Date(nowMs), 730) : null));
  const zone = isPrerender() ? (PRERENDER_PLACE.tz ?? undefined) : undefined;
  const [sp, setSp] = useSearchParams();
  const dateId = useId();
  useEffect(() => {
    const id = setTimeout(() => setList((had) => had ?? retrogradeLoops(new Date(nowMs), 730)), 30);
    return () => clearTimeout(id);
  }, [nowMs]);
  const month = locale === 'en' ? ('short' as const) : ('long' as const);
  const fmt = useMemo(() => dateFormat(locale, { month, day: 'numeric', year: 'numeric', timeZone: zone }), [locale, month, zone]);
  const fmtT = useMemo(() => dateFormat(locale, { month, day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: zone }), [locale, month, zone]);
  const pn = (r: Loop) => planetName(r.planet, locale);
  const planets = (rs: Loop[]) => listWords(locale, rs.map(pn));
  const current = (list ?? []).filter((r) => r.start.getTime() <= nowMs && r.end.getTime() > nowMs);
  const upcoming = (list ?? []).filter((r) => r.start.getTime() > nowMs);
  const mercury = upcoming.filter((r) => r.planet === 'Mercury').slice(0, 3);

  // Check any date: noon local time on the chosen day.
  const picked = /^\d{4}-\d{2}-\d{2}$/.test(sp.get('d') ?? '') ? sp.get('d')! : '';
  const [checked, setChecked] = useState<{ ymd: string; loops: Loop[] } | null>(null);
  useEffect(() => {
    if (!picked) return setChecked(null);
    const [y, mo, d] = picked.split('-').map(Number) as [number, number, number];
    if (y < 1900 || y > 2100) return setChecked(null);
    const id = setTimeout(() => setChecked({ ymd: picked, loops: retrogradeAt(new Date(y, mo - 1, d, 12)) }), 10);
    return () => clearTimeout(id);
  }, [picked]);
  const setDate = (v: string) => {
    const next = new URLSearchParams(sp);
    if (v) next.set('d', v);
    else next.delete('d');
    setSp(next, { replace: true });
  };
  const pickedWord = useMemo(() => {
    if (!picked) return '';
    const [y, mo, d] = picked.split('-').map(Number) as [number, number, number];
    const s = dateFormat(locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })(new Date(y, mo - 1, d, 12));
    return locale === 'en' ? s : s.charAt(0).toUpperCase() + s.slice(1);
  }, [picked, locale]);
  const tzName = zone ?? (typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '');

  const detail = (r: Loop) =>
    m.detail(r.days, f.num(r.backDeg, 1), constellationName(r.conAbbr, locale) ?? r.constellation, r.middleKind, fmt(r.middle));

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: 'Home', to: '/' }, { label: 'The planets', to: '/planets' }, { label: 'Retrograde dates' }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />

      <PrerenderNote place={cityName(PRERENDER_PLACE.name, locale)} now={new Date(nowMs)} tz={zone ?? null} className="mt-6 text-sm text-muted" />
      {!list && <p className="mt-6">{m.working}</p>}
      {list && (
        <>
          <section aria-labelledby="now-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="now-heading" className="text-2xl">
              {current.length ? m.nowHeading(planets(current)) : m.noneNow}
            </h2>
            {current.length > 0 && (
              <ul className="mt-2 list-none p-0">
                {current.map((r) => (
                  <li key={r.planet} className="mt-1">
                    <span className="font-medium">{pn(r)}</span>
                    {m.since(fmt(r.start), fmtT(r.end), Math.max(1, Math.ceil((r.end.getTime() - nowMs) / DAY)))}
                  </li>
                ))}
              </ul>
            )}
            {mercury[0] && (
              <p className="mt-3">
                {m.nextMercury}
                <span className="font-medium">{m.range(fmt(mercury[0].start), fmt(mercury[0].end))}</span>
                {mercury.length > 1 && m.then(listWords(locale, mercury.slice(1).map((r) => m.range(fmt(r.start), fmt(r.end))), ' and '))}.
              </p>
            )}
          </section>

          <section aria-labelledby="check-heading" className="mt-10">
            <h2 id="check-heading" className="text-2xl">{m.checkHeading}</h2>
            <p className="mt-2 max-w-prose">{m.checkIntro}</p>
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <label htmlFor={dateId} className="flex flex-col text-sm">
                {m.date}
                <input id={dateId} type="date" min="1900-01-01" max="2100-12-31" value={picked} onChange={(e) => setDate(e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2 text-base" />
              </label>
              {picked && (
                <button type="button" onClick={() => setDate('')} className="rounded-lg border border-border px-3 py-2">
                  {m.clear}
                </button>
              )}
            </div>
            <div aria-live="polite" className="mt-4 max-w-3xl">
              {checked && checked.ymd === picked && (
                <>
                  <p className="text-lg">
                    {m.onDate(pickedWord, checked.loops.length ? planets(checked.loops) : null)}
                  </p>
                  {checked.loops.length > 0 && (
                    <ul className="mt-2 list-none p-0">
                      {checked.loops.map((r) => (
                        <li key={r.planet} className="border-t border-border py-2">
                          <span className="font-medium">{pn(r)}</span>: {m.range(fmt(r.start), fmt(r.end))}. <span className="text-muted">{detail(r)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          </section>

          <section aria-labelledby="up-heading" className="mt-10">
            <h2 id="up-heading" className="text-2xl">{m.upHeading}</h2>
            <ul className="mt-3 max-w-3xl list-none p-0">
              {upcoming.map((r) => (
                <li key={`${r.planet}-${r.start.getTime()}`} className="grid gap-1 border-t border-border py-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
                  <span className="font-medium">{pn(r)}</span>
                  <span>
                    <span className="tabular-nums">{m.range(fmtT(r.start), fmtT(r.end))}</span>
                    <span className="block text-sm text-muted">{detail(r)}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-muted">{m.tzNote(tzName)}</p>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whyHeading}</h2>
        {m.why.map((para) => (
          <p key={para.slice(0, 24)} className="mt-3">
            {richText(para)}
          </p>
        ))}
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
