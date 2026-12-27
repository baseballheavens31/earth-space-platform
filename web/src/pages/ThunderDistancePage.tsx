import { useEffect, useId, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { strikeKm, thunderRisk } from '../lib/thunder';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { THUNDER_MESSAGES } from '../i18n/messages/thunder';

const RISK_STYLE = { close: 'border-[#c7362b]', near: 'border-[#e08a1e]', far: 'border-border' } as const;
const num = (s: string) => {
  const n = Number(s.replace(',', '.'));
  return s.trim() !== '' && Number.isFinite(n) ? n : null;
};

export default function ThunderDistancePage() {
  const { locale, f } = useI18n();
  const m = THUNDER_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const id = useId();
  const fahrenheit = locale === 'en';
  const [seconds, setSeconds] = useState('');
  const [temp, setTemp] = useState(fahrenheit ? '60' : '15');
  const [started, setStarted] = useState<number | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (started == null) return;
    const t = setInterval(() => setTick(performance.now()), 100);
    return () => clearInterval(t);
  }, [started]);

  const tap = () => {
    if (started == null) {
      setStarted(performance.now());
      setTick(performance.now());
      setSeconds('');
    } else {
      setSeconds(((performance.now() - started) / 1000).toFixed(1));
      setStarted(null);
    }
  };

  const s = num(seconds);
  const t = num(temp);
  const tC = t == null ? 15 : fahrenheit ? ((t - 32) * 5) / 9 : t;
  const km = s != null && s > 0 && s <= 120 ? strikeKm(s, Math.max(-40, Math.min(50, tC))) : null;
  const risk = s != null && km != null ? thunderRisk(s) : null;
  const field = 'mt-1 block w-32 rounded-lg border border-border bg-surface px-3 py-2 text-lg tabular-nums';

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />

      <section aria-labelledby="timer" className="mt-6">
        <h2 id="timer" className="text-xl">
          {m.timerHeading}
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={tap}
            className="min-h-16 min-w-44 rounded-2xl bg-accent px-6 py-4 font-display text-2xl text-on-accent hover:bg-accent-strong"
          >
            {started == null ? m.flash : m.thunder}
          </button>
          {started != null && (
            <p className="font-display text-2xl tabular-nums" role="timer">
              {m.counting(f.num((tick - started) / 1000, 1))}
            </p>
          )}
          {(seconds || started != null) && (
            <button
              type="button"
              onClick={() => {
                setStarted(null);
                setSeconds('');
              }}
              className="rounded-lg border border-border px-4 py-2 hover:border-accent"
            >
              {m.reset}
            </button>
          )}
        </div>
      </section>

      <form className="mt-6 flex flex-wrap items-end gap-6" onSubmit={(e) => e.preventDefault()}>
        <label className="text-sm" htmlFor={`${id}-s`}>
          {m.secondsLabel}
          <input id={`${id}-s`} inputMode="decimal" value={seconds} onChange={(e) => setSeconds(e.target.value)} className={field} />
        </label>
        <label className="text-sm" htmlFor={`${id}-t`}>
          {m.tempLabel}
          <input id={`${id}-t`} inputMode="decimal" value={temp} onChange={(e) => setTemp(e.target.value)} className={field} />
        </label>
      </form>

      <section aria-live="polite" id="thunder-result" className="mt-8 max-w-prose">
        {km != null && risk && (
          <div className={`rounded-xl border-l-4 pl-4 ${RISK_STYLE[risk]}`}>
            <p className="font-display text-2xl">{m.away(f.num(km, 1), f.num(km / 1.609344, 1))}</p>
            <p className="mt-2 font-medium">{m.risk[risk]}</p>
          </div>
        )}
      </section>

      <section aria-labelledby="rule" className="mt-12 max-w-prose">
        <h2 id="rule" className="text-xl">
          {m.ruleHeading}
        </h2>
        <p className="mt-3">{m.rule}</p>
        <p className="mt-3">{m.ruleOfThumb}</p>
      </section>
      <section aria-labelledby="how" className="mt-10 max-w-prose">
        <h2 id="how" className="text-xl">
          {m.howHeading}
        </h2>
        <p className="mt-3">{m.how}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}
