import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { COSMIC_EVENTS, cosmicCalendar } from '../lib/batch4';
import { agoLabel, calendarLabel, lifeOnCalendar, secondsBeforeMidnight, toYearsAgo, yearsAgoAt } from '../lib/cosmicCalendar';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { agoAfterVerb, agoIn, calendarIn, COSMIC_MESSAGES, dayIn, secondsIn } from '../i18n/messages/cosmicTimeline';
import { homeCrumb, LocalFaq } from '../i18n/batches/t02Shared';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS_IN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
type Unit = 'years' | 'thousand' | 'million' | 'billion' | 'yearCE';

export default function CosmicTimelinePage() {
  const { locale } = useI18n();
  const m = COSMIC_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(m.pageTitle);
  const ago = (y: number) => (locale === 'en' ? agoLabel(y) : agoIn(locale, y));
  const calendarText = (y: number) => (locale === 'en' ? calendarLabel(y) : calendarIn(locale, cosmicCalendar(y), secondsBeforeMidnight(y)));
  const label = (e: { label: string }) => m.events[e.label] ?? e.label;
  const monthNames = en
    ? MONTHS
    : MONTHS.map((_, i) => new Intl.DateTimeFormat(LOCALES[locale].intl, { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2026, i, 15)));
  const [view, setView] = useState<'calendar' | 'ago'>('calendar');
  const events = useMemo(() => [...COSMIC_EVENTS].sort((a, b) => b.yearsAgo - a.yearsAgo), []);
  const nowYear = new Date().getUTCFullYear();
  const ids = { amount: useId(), unit: useId(), month: useId(), day: useId(), time: useId(), age: useId() };
  const [amount, setAmount] = useState('66');
  const [unit, setUnit] = useState<Unit>('million');
  const [month, setMonth] = useState(11);
  const [day, setDay] = useState(25);
  const [time, setTime] = useState('12:00');
  const [age, setAge] = useState('30');

  const converted = amount.trim() === '' ? null : toYearsAgo(Number(amount), unit, nowYear);
  const dayClamped = Math.min(Math.max(1, Math.round(day) || 1), DAYS_IN[month]!);
  const [hh, mm] = /^\d{2}:\d{2}$/.test(time) ? time.split(':').map(Number) : [0, 0];
  const back = yearsAgoAt(month, dayClamped, hh, mm);
  const before = events.filter((e) => e.yearsAgo >= back).at(-1);
  const after = events.find((e) => e.yearsAgo < back);
  const ageN = Number(age);
  const life = Number.isFinite(ageN) && ageN > 0 && ageN < 130 ? lifeOnCalendar(ageN) : null;

  return (
    <div>
      <PageHeader
        crumbs={en ? [{ label: 'Home', to: '/' }, { label: 'Space', to: '/sky-tonight' }, { label: m.crumb }] : [homeCrumb(locale), { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />

      <div role="group" aria-label={m.showAs} className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ['calendar', m.onCalendar],
            ['ago', m.inYearsAgo],
          ] as const
        ).map(([k, label]) => (
          <button key={k} type="button" aria-pressed={view === k} onClick={() => setView(k)} className={`rounded-lg border px-3 py-1.5 ${view === k ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
            {label}
          </button>
        ))}
      </div>

      <ol className="mt-6 max-w-3xl list-none border-l-2 border-border p-0 pl-6">
        {events.map((e) => (
          <li key={e.label} className="relative pb-6">
            <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-trace" aria-hidden="true" />
            <p className="font-display text-xl">{view === 'calendar' ? calendarText(e.yearsAgo) : ago(e.yearsAgo)}</p>
            <p className="mt-1">{label(e)}</p>
            <p className="text-sm text-muted">{view === 'calendar' ? ago(e.yearsAgo) : calendarText(e.yearsAgo)}</p>
          </li>
        ))}
      </ol>

      <section aria-labelledby="convert-heading" className="mt-10 max-w-3xl">
        <h2 id="convert-heading" className="text-2xl">{m.convertHeading}</h2>
        <form className="mt-4 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label htmlFor={ids.amount} className="block text-sm font-medium">{m.number}</label>
            <input id={ids.amount} type="number" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 w-36 rounded-lg border border-border bg-transparent px-3 py-2" />
          </div>
          <div>
            <label htmlFor={ids.unit} className="block text-sm font-medium">{m.meaning}</label>
            <select id={ids.unit} value={unit} onChange={(e) => setUnit(e.target.value as Unit)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
              {(['years', 'thousand', 'million', 'billion', 'yearCE'] as const).map((u) => (
                <option key={u} value={u}>
                  {m.units[u]}
                </option>
              ))}
            </select>
          </div>
        </form>
        <p className="mt-3 text-lg" aria-live="polite">
          {converted === null ? (
            m.enterTime
          ) : (
            <>
              {m.fallsOn(ago(converted), calendarText(converted))[0]}
              <strong>{m.fallsOn(ago(converted), calendarText(converted))[1]}</strong>
              {m.fallsOn(ago(converted), calendarText(converted))[2]}
            </>
          )}
        </p>

        <h3 className="mt-8 text-xl">{m.dayHeading}</h3>
        <form className="mt-3 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label htmlFor={ids.month} className="block text-sm font-medium">{m.month}</label>
            <select id={ids.month} value={month} onChange={(e) => setMonth(Number(e.target.value))} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
              {monthNames.map((name, i) => (
                <option key={name} value={i}>{name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={ids.day} className="block text-sm font-medium">{m.day}</label>
            <input id={ids.day} type="number" min={1} max={DAYS_IN[month]} value={day} onChange={(e) => setDay(Number(e.target.value))} className="mt-1 w-24 rounded-lg border border-border bg-transparent px-3 py-2" />
          </div>
          <div>
            <label htmlFor={ids.time} className="block text-sm font-medium">{m.time}</label>
            <input id={ids.time} type="time" value={time} onChange={(e) => setTime(e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2" />
          </div>
        </form>
        <div className="mt-3" aria-live="polite">
          <p className="text-lg">
            {(() => {
              const [a, b, c] = en
                ? m.dayIs(`${MONTHS[month]} ${dayClamped}`, time || '00:00', ago(back))
                : m.dayIs(dayIn(locale, new Date(Date.UTC(2026, month, dayClamped))), time || '00:00', agoAfterVerb(locale, back));
              return (
                <>
                  {a}
                  <strong>{b}</strong>
                  {c}
                </>
              );
            })()}
          </p>
          <p className="mt-1 text-muted">
            {before ? m.before(label(before), calendarText(before.yearsAgo)) : ''}
            {after ? m.after(label(after), calendarText(after.yearsAgo)) : ''}
          </p>
        </div>

        <h3 className="mt-8 text-xl">{m.lifeHeading}</h3>
        <form className="mt-3" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor={ids.age} className="block text-sm font-medium">{m.ageLabel}</label>
          <input id={ids.age} type="number" min={1} max={129} value={age} onChange={(e) => setAge(e.target.value)} className="mt-1 w-24 rounded-lg border border-border bg-transparent px-3 py-2" />
        </form>
        <p className="mt-3 text-lg" aria-live="polite">
          {life === null
            ? m.agePrompt
            : (() => {
                const [a, b, c] = m.life(Math.round(ageN), en ? life.toFixed(2) : secondsIn(locale, life));
                return (
                  <>
                    {a}
                    <strong>{b}</strong>
                    {c}
                  </>
                );
              })()}
        </p>
      </section>

      <section className="mt-10 max-w-prose">
        <h2 className="text-2xl">{m.howHeading}</h2>
        <p className="mt-3">{m.how1}</p>
        <p className="mt-3">{m.how2}</p>
        <p className="mt-3">
          {m.how3[0]}
          <Link to="/light-travel-time">{m.how3[1]}</Link>
          {m.how3[2]}
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
