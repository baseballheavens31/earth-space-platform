import { useId, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { richText } from '../components/PageFaq';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { compass8, shadowLength, sunAt } from '../lib/batch5';
import { localMidnight } from '../lib/localDate';
import { heightByRatio, heightFromShadow, shadowTable, solarNoon } from '../lib/shadowDay';
import { compassShort, dateFormat } from '../i18n/batches/t09Words';
import { LocaleNote } from '../i18n/LocaleNote';
import { SHADOW_LENGTH_MESSAGES } from '../i18n/messages/shadowLength';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';

type Unit = 'ft' | 'm';

export default function ShadowLengthPage() {
  const { locale, f } = useI18n();
  const ms = SHADOW_LENGTH_MESSAGES[locale];
  usePageTitle(ms.metaTitle);
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [sp, setSp] = useSearchParams();
  // English defaults to feet, every other language to meters; ?u= picks the other one.
  const unit: Unit = locale === 'en' ? (sp.get('u') === 'm' ? 'm' : 'ft') : sp.get('u') === 'ft' ? 'ft' : 'm';
  const [height, setHeight] = useState<number | null>(null);
  const shown = height ?? (unit === 'm' ? 1.8 : 6);
  const [minutes, setMinutes] = useState<number | null>(null);
  const [measured, setMeasured] = useState('');
  const [refH, setRefH] = useState('');
  const [refS, setRefS] = useState('');
  const hId = useId(), tId = useId(), dId = useId(), uId = useId(), mId = useId(), rhId = useId(), rsId = useId();
  const tz = place.tz ?? null;
  const ymd = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? undefined }).format(d);
  const todayYmd = ymd(now);
  const picked = /^\d{4}-\d{2}-\d{2}$/.test(sp.get('d') ?? '') ? sp.get('d')! : null;
  const chosen = picked && picked !== todayYmd ? picked : null;
  const dayStart = useMemo(() => {
    const [y, m, d] = (chosen ?? todayYmd).split('-').map(Number) as [number, number, number];
    return localMidnight(y, m, d, tz).getTime();
  }, [chosen, todayYmd, tz]);
  const setParam = (k: string, v: string | null) => {
    const next = new URLSearchParams(sp);
    if (v) next.set(k, v);
    else next.delete(k);
    setSp(next, { replace: true });
  };
  const setDate = (v: string) => {
    setParam('d', v && v !== todayYmd ? v : null);
    if (v && v !== todayYmd && minutes === null) setMinutes(12 * 60);
    if (!v || v === todayYmd) setMinutes(null);
  };
  const nowMin = Math.max(0, Math.min(1439, Math.round((nowMs - dayStart) / 60_000)));
  const atNow = minutes === null && !chosen;
  const t = atNow ? now : new Date(dayStart + (minutes ?? 12 * 60) * 60_000);
  const sun = sunAt(place.lat, place.lon, t);
  const len = shadowLength(shown, sun.alt);
  const fmt = dateFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone: tz ?? undefined });
  const dayWord = chosen ? dateFormat(locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: tz ?? undefined })(new Date(dayStart + 12 * 3_600_000)) : null;
  const rows = useMemo(() => shadowTable(place.lat, place.lon, new Date(dayStart)), [place.lat, place.lon, dayStart]);
  const noon = useMemo(() => solarNoon(place.lat, place.lon, new Date(dayStart)), [place.lat, place.lon, dayStart]);
  const noonRatio = shadowLength(1, noon.alt);
  const valid = shown > 0 && shown < 10_000;
  const num = (v: number) => (v < 100 ? f.num(v, 1) : f.int(Math.round(v)));
  const deg = (v: number) => f.num(v, 1);
  const ratio = (v: number) => f.num(v, 2);
  const dir = (az: number) => compassShort(compass8(az), locale);
  const shownText = locale === 'en' ? String(shown) : f.num(shown, Number.isInteger(shown) ? 0 : shown * 10 === Math.round(shown * 10) ? 1 : 2);
  const word = ms.unitWord(shown, unit);
  const plural = ms.unitPlural(unit);
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const swapUnit = (u: Unit) => {
    if (u === unit) return;
    if (height !== null) setHeight(Number((u === 'm' ? height * 0.3048 : height / 0.3048).toFixed(2)));
    const usual: Unit = locale === 'en' ? 'ft' : 'm';
    setParam('u', u === usual ? null : u);
  };
  const m = Number(measured), rh = Number(refH), rs = Number(refS);
  const fromSun = measured ? heightFromShadow(m, sun.alt) : null;
  const fromRatio = measured && refH && refS ? heightByRatio(m, rh, rs) : null;

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: 'Home', to: '/' }, { label: 'Light and rainbows', to: '/golden-hour' }, { label: 'Shadow length' }]
            : [{ label: ms.home, to: `/${locale}` }, { label: ms.crumb }]
        }
        title={ms.title}
        lede={ms.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <form className="mt-6 flex flex-wrap items-end gap-6" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={hId} className="block text-sm font-medium">{ms.heightLabel(plural)}</label>
          <input id={hId} type="number" inputMode="decimal" min={0.1} step={0.1} value={shown} onChange={(e) => setHeight(Number(e.target.value))} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
        <div>
          <label htmlFor={uId} className="block text-sm font-medium">{ms.units}</label>
          <select id={uId} value={unit} onChange={(e) => swapUnit(e.target.value as Unit)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
            <option value="ft">{ms.feet}</option>
            <option value="m">{ms.meters}</option>
          </select>
        </div>
        <div>
          <label htmlFor={dId} className="block text-sm font-medium">{ms.date}</label>
          <input id={dId} type="date" min="1900-01-01" max="2100-12-31" value={chosen ?? todayYmd} onChange={(e) => setDate(e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
        <div className="min-w-[16rem] flex-1">
          <label htmlFor={tId} className="block text-sm font-medium">{ms.time(fmt(t), atNow)}</label>
          <input id={tId} type="range" min={0} max={1439} step={5} value={atNow ? nowMin : (minutes ?? 720)} onChange={(e) => setMinutes(Number(e.target.value))} className="mt-2 w-full" />
        </div>
        {!atNow && (
          <button type="button" onClick={() => { setMinutes(null); setParam('d', null); }} className="rounded-lg border border-border px-4 py-2 hover:border-accent">
            {ms.backToNow}
          </button>
        )}
      </form>

      <section aria-labelledby="sum-heading" aria-live="polite" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="sum-heading" className="text-2xl">
          {!valid ? ms.enterHeight : len === null ? ms.sunDown : ms.casts(shownText, word, num(len), locale === 'en' ? word : ms.unitWord(len, unit))}
        </h2>
        <p className="mt-2">
          {ms.sunLine(
            dayWord,
            fmt(t),
            deg(sun.alt),
            sun.alt >= 0,
            dir(sun.az),
            String(Math.round(sun.az)),
            len !== null ? { dir: dir(sun.az + 180), az: String(Math.round((sun.az + 180) % 360)), ratio: ratio(len / shown) } : null,
          )}
        </p>
        <p className="mt-2 text-sm text-muted">
          {noonRatio !== null
            ? ms.noonLine(!!dayWord, fmt(noon.time), deg(noon.alt), ratio(noonRatio), num(shown * noonRatio), plural)
            : ms.noNoon(!!dayWord)}
        </p>
      </section>

      <section aria-labelledby="table-heading" className="mt-10">
        <h2 id="table-heading" className="text-2xl">{ms.tableHeading(dayWord)}</h2>
        <p className="mt-2 text-sm text-muted">{ms.tableFor(shownText, word, placeName)}</p>
        <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={ms.tableRegion}>
          <table className="min-w-[30rem] text-left tabular-nums">
            <caption className="sr-only">{ms.caption}</caption>
            <thead>
              <tr className="border-b border-border text-sm text-muted">
                <th scope="col" className="py-2 pr-6 font-medium">{ms.cols.time}</th>
                <th scope="col" className="py-2 pr-6 font-medium">{ms.cols.alt}</th>
                <th scope="col" className="py-2 pr-6 font-medium">{ms.cols.shadow}</th>
                <th scope="col" className="py-2 pr-6 font-medium">{ms.cols.ratio}</th>
                <th scope="col" className="py-2 font-medium">{ms.cols.points}</th>
              </tr>
            </thead>
            <tbody>
              {rows
                .filter((r) => r.ratio !== null)
                .map((r) => (
                  <tr key={r.time.getTime()} className="border-b border-border">
                    <th scope="row" className="py-2 pr-6 font-normal">{fmt(r.time)}</th>
                    <td className="py-2 pr-6">{deg(r.alt)}°</td>
                    <td className="py-2 pr-6">{num(shown * r.ratio!)} {ms.unitShort(unit)}</td>
                    <td className="py-2 pr-6">{ratio(r.ratio!)}</td>
                    <td className="py-2">{dir(r.az + 180)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="measure-heading" className="mt-10 max-w-prose">
        <h2 id="measure-heading" className="text-2xl">{ms.measureHeading}</h2>
        <p className="mt-2">{ms.measureIntro}</p>
        <form className="mt-4 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label htmlFor={mId} className="block text-sm font-medium">{ms.itsShadow(plural)}</label>
            <input id={mId} type="number" inputMode="decimal" min={0} step={0.1} value={measured} onChange={(e) => setMeasured(e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
          </div>
          <div>
            <label htmlFor={rhId} className="block text-sm font-medium">{ms.knownHeight(plural)}</label>
            <input id={rhId} type="number" inputMode="decimal" min={0} step={0.1} value={refH} onChange={(e) => setRefH(e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
          </div>
          <div>
            <label htmlFor={rsId} className="block text-sm font-medium">{ms.knownShadow(plural)}</label>
            <input id={rsId} type="number" inputMode="decimal" min={0} step={0.1} value={refS} onChange={(e) => setRefS(e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
          </div>
        </form>
        <div aria-live="polite" className="mt-4">
          {measured && <p>{fromSun !== null ? ms.fromSun(fmt(t), deg(sun.alt), num(fromSun), plural) : ms.tooLow}</p>}
          {fromRatio !== null && <p className="mt-1">{ms.fromRatio(num(fromRatio), plural)}</p>}
        </div>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{ms.howHeading}</h2>
        {ms.how.map((para) => (
          <p key={para.slice(0, 24)} className="mt-3">
            {richText(para)}
          </p>
        ))}
        <p className="mt-3 text-sm text-muted">{ms.credit}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
