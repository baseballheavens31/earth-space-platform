import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { COSMIC_EVENTS } from '../lib/batch4';
import { agoLabel as ago, calendarLabel as calendarText, lifeOnCalendar, toYearsAgo, yearsAgoAt } from '../lib/cosmicCalendar';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS_IN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
type Unit = 'years' | 'thousand' | 'million' | 'billion' | 'yearCE';

export default function CosmicTimelinePage() {
  usePageTitle('Cosmic timeline: the history of the universe in one year');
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
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Space', to: '/sky-tonight' }, { label: 'Cosmic timeline' }]}
        title="The history of the universe in one year"
        lede="Squeeze all 13.8 billion years since the Big Bang into a single calendar year, and the Sun forms in September, dinosaurs vanish on December 30, and all of recorded history fits in the last 12 seconds."
      />

      <div role="group" aria-label="Show times as" className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ['calendar', 'On a one-year calendar'],
            ['ago', 'In years ago'],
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
            <p className="mt-1">{e.label}</p>
            <p className="text-sm text-muted">{view === 'calendar' ? ago(e.yearsAgo) : calendarText(e.yearsAgo)}</p>
          </li>
        ))}
      </ol>

      <section aria-labelledby="convert-heading" className="mt-10 max-w-3xl">
        <h2 id="convert-heading" className="text-2xl">Put any moment on the calendar</h2>
        <form className="mt-4 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label htmlFor={ids.amount} className="block text-sm font-medium">Number</label>
            <input id={ids.amount} type="number" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 w-36 rounded-lg border border-border bg-transparent px-3 py-2" />
          </div>
          <div>
            <label htmlFor={ids.unit} className="block text-sm font-medium">Meaning</label>
            <select id={ids.unit} value={unit} onChange={(e) => setUnit(e.target.value as Unit)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
              <option value="years">years ago</option>
              <option value="thousand">thousand years ago</option>
              <option value="million">million years ago</option>
              <option value="billion">billion years ago</option>
              <option value="yearCE">a year (use minus for BCE)</option>
            </select>
          </div>
        </form>
        <p className="mt-3 text-lg" aria-live="polite">
          {converted === null ? (
            'Enter a time between now and the Big Bang, 13.8 billion years ago.'
          ) : (
            <>
              {ago(converted)} falls on <strong>{calendarText(converted)}</strong>.
            </>
          )}
        </p>

        <h3 className="mt-8 text-xl">What was happening on a calendar day?</h3>
        <form className="mt-3 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label htmlFor={ids.month} className="block text-sm font-medium">Month</label>
            <select id={ids.month} value={month} onChange={(e) => setMonth(Number(e.target.value))} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
              {MONTHS.map((m, i) => (
                <option key={m} value={i}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={ids.day} className="block text-sm font-medium">Day</label>
            <input id={ids.day} type="number" min={1} max={DAYS_IN[month]} value={day} onChange={(e) => setDay(Number(e.target.value))} className="mt-1 w-24 rounded-lg border border-border bg-transparent px-3 py-2" />
          </div>
          <div>
            <label htmlFor={ids.time} className="block text-sm font-medium">Time</label>
            <input id={ids.time} type="time" value={time} onChange={(e) => setTime(e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2" />
          </div>
        </form>
        <div className="mt-3" aria-live="polite">
          <p className="text-lg">
            {MONTHS[month]} {dayClamped} at {time || '00:00'} is <strong>{ago(back)}</strong>.
          </p>
          <p className="mt-1 text-muted">
            {before ? `Last thing on the list before it: ${before.label.charAt(0).toLowerCase() + before.label.slice(1)} (${calendarText(before.yearsAgo)}).` : ''}
            {after ? ` Next: ${after.label.charAt(0).toLowerCase() + after.label.slice(1)} (${calendarText(after.yearsAgo)}).` : ''}
          </p>
        </div>

        <h3 className="mt-8 text-xl">Your life on the cosmic calendar</h3>
        <form className="mt-3" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor={ids.age} className="block text-sm font-medium">Your age in years</label>
          <input id={ids.age} type="number" min={1} max={129} value={age} onChange={(e) => setAge(e.target.value)} className="mt-1 w-24 rounded-lg border border-border bg-transparent px-3 py-2" />
        </form>
        <p className="mt-3 text-lg" aria-live="polite">
          {life === null ? 'Enter an age between 1 and 129.' : <>Your {Math.round(ageN)} years take up the last <strong>{life.toFixed(2)} seconds</strong> of December 31.</>}
        </p>
      </section>

      <section className="mt-10 max-w-prose">
        <h2 className="text-2xl">How the calendar works</h2>
        <p className="mt-3">
          On this scale each day is about 38 million years, each hour 1.6 million years and each second about 440 years. Most of the year passes before Earth even
          exists: the Sun and planets do not form until early September. Complex animal life arrives in mid-December, and every human who has ever lived fits into
          the last few minutes of New Year’s Eve. Carl Sagan made the idea famous as the “cosmic calendar”.
        </p>
        <p className="mt-3">
          How do we know the ages? The age of the universe comes from the cosmic microwave background and the expansion of space; the age of the solar system
          from dating the oldest meteorites; and Earth’s history from radioactive dating of rocks and fossils.
        </p>
        <p className="mt-3">
          For distances rather than times, see <Link to="/light-travel-time">light travel time</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Ages rounded from NASA and the scientific literature; early dates carry uncertainties of tens to hundreds of millions of years.</p>
      </section>
    </div>
  );
}
