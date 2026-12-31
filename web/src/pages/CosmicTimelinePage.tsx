import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { AGE_OF_UNIVERSE, cosmicCalendar, COSMIC_EVENTS } from '../lib/batch4';

function ago(y: number): string {
  if (y >= 1e9) return `${(y / 1e9).toFixed(y % 1e9 === 0 ? 0 : 1)} billion years ago`;
  if (y >= 1e6) return `${Math.round(y / 1e6)} million years ago`;
  return `${Math.round(y).toLocaleString('en-US')} years ago`;
}

function calendarText(yearsAgo: number): string {
  const d = cosmicCalendar(yearsAgo);
  const secondsBeforeMidnight = (yearsAgo / AGE_OF_UNIVERSE) * 365 * 86_400;
  const day = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(d);
  if (secondsBeforeMidnight < 60) return `December 31, ${secondsBeforeMidnight < 1 ? 'a fraction of a second' : `${Math.round(secondsBeforeMidnight)} seconds`} before midnight`;
  if (secondsBeforeMidnight < 86_400) {
    const t = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(d);
    return `December 31 at ${t}`;
  }
  return day;
}

export default function CosmicTimelinePage() {
  usePageTitle('Cosmic timeline: the history of the universe in one year');
  const [view, setView] = useState<'calendar' | 'ago'>('calendar');
  const events = useMemo(() => [...COSMIC_EVENTS].sort((a, b) => b.yearsAgo - a.yearsAgo), []);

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
