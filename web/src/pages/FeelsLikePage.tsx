import { useId, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { cToF, coldLevel, fToC, heatIndexC, heatLevel, windChill } from '../lib/feelsLike';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { FEELS_LIKE_MESSAGES } from '../i18n/messages/feelsLike';

type Units = 'metric' | 'imperial';
const num = (s: string) => {
  const n = Number(s.replace(',', '.'));
  return s.trim() !== '' && Number.isFinite(n) ? n : null;
};

export default function FeelsLikePage() {
  const { locale, f } = useI18n();
  const m = FEELS_LIKE_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const id = useId();
  const [units, setUnits] = useState<Units>(locale === 'en' ? 'imperial' : 'metric');
  const [temp, setTemp] = useState(locale === 'en' ? '20' : '-5');
  const [wind, setWind] = useState(locale === 'en' ? '15' : '25');
  const [rh, setRh] = useState('60');

  const switchUnits = (u: Units) => {
    if (u === units) return;
    const t = num(temp),
      w = num(wind);
    if (t != null) setTemp(String(Math.round(u === 'imperial' ? cToF(t) : fToC(t))));
    if (w != null) setWind(String(Math.round(u === 'imperial' ? w / 1.609344 : w * 1.609344)));
    setUnits(u);
  };

  const t = num(temp),
    w = num(wind),
    h = num(rh);
  const tC = t == null ? null : units === 'imperial' ? fToC(t) : t;
  const wK = w == null ? null : units === 'imperial' ? w * 1.609344 : w;
  const wc = tC != null && wK != null ? windChill(tC, wK) : null;
  const hi = tC != null && h != null && h >= 0 && h <= 100 ? heatIndexC(tC, h) : null;
  const shown = (c: number) => (units === 'imperial' ? `${f.int(Math.round(cToF(c)))} °F` : `${f.int(Math.round(c))} °C`);
  const field = 'mt-1 w-32 rounded-lg border border-border bg-surface px-3 py-2 text-lg tabular-nums';

  let result: { value: number; why: string; note: string | null } | null = null;
  const inRange = tC != null && tC >= -60 && tC <= 50;
  if (tC != null && inRange) {
    if (tC <= 10 && wc != null) {
      const lv = coldLevel(wc);
      result = { value: wc, why: m.byWind, note: lv ? m.cold[lv] : null };
    } else if (hi != null) {
      const lv = heatLevel(cToF(hi));
      result = { value: hi, why: m.byHeat, note: lv ? m.heat[lv] : null };
    }
  }
  const explain = tC == null ? null : !inRange ? m.outOfRange : result ? null : tC <= 10 ? m.calmNote : tC < 26.7 ? m.same : null;

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <form className="mt-6 flex flex-wrap items-end gap-6" onSubmit={(e) => e.preventDefault()}>
        <fieldset>
          <legend className="text-sm">{m.unitsLabel}</legend>
          <div className="mt-1 flex gap-1.5">
            {(['metric', 'imperial'] as const).map((u) => (
              <button
                key={u}
                type="button"
                aria-pressed={units === u}
                onClick={() => switchUnits(u)}
                className={`rounded-full border px-3 py-1.5 text-sm ${units === u ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
              >
                {m[u]}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="text-sm" htmlFor={`${id}-t`}>
          {m.tempLabel} ({units === 'imperial' ? '°F' : '°C'})
          <input id={`${id}-t`} inputMode="decimal" value={temp} onChange={(e) => setTemp(e.target.value)} className={`${field} block`} />
        </label>
        <label className="text-sm" htmlFor={`${id}-w`}>
          {m.windLabel} ({units === 'imperial' ? 'mph' : 'km/h'})
          <input id={`${id}-w`} inputMode="decimal" value={wind} onChange={(e) => setWind(e.target.value)} className={`${field} block`} />
        </label>
        <label className="text-sm" htmlFor={`${id}-h`}>
          {m.humidityLabel}
          <input id={`${id}-h`} inputMode="decimal" value={rh} onChange={(e) => setRh(e.target.value)} className={`${field} block`} />
        </label>
      </form>

      <section aria-live="polite" id="feels-result" className="mt-8 max-w-prose">
        {result && (
          <>
            <p className="font-display text-4xl">{m.feelsLike(shown(result.value))}</p>
            <p className="mt-2">{result.why}</p>
            {result.note && <p className="mt-2 font-medium">{result.note}</p>}
          </>
        )}
        {explain && <p className="font-display text-xl">{explain}</p>}
      </section>

      <section aria-labelledby="how" className="mt-12 max-w-prose">
        <h2 id="how" className="text-xl">
          {m.howHeading}
        </h2>
        <p className="mt-3">{m.how}</p>
        <p className="mt-3">{m.limits}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}
