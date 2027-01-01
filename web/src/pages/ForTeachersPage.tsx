import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { LESSONS, subjectsOf, type GradeBand, type Lesson } from '../data/lessons';
import { PUBLIC_SITE_URL } from '../lib/config';

const TOPICS = [
  { id: 'earth', heading: 'Earth science lessons' },
  { id: 'space', heading: 'Space science lessons' },
] as const;
const BANDS: GradeBand[] = ['3–5', '6–8', '9–12'];

const site = PUBLIC_SITE_URL.replace(/\/$/, '');
const subjectId = (s: string) => `topic-${s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
const gradeText = (g: GradeBand[]) => `Grades ${g.join(', ')}`;
const timeText = (l: Lesson) => `${l.minutes} minutes${l.timing ? ` (${l.timing})` : ''}`;

/** The address of a page, shown only on paper, so a printed lesson still says where to go. */
function PrintUrl({ href }: { href: string }) {
  return <span className="hidden print:inline"> ({href.startsWith('/') ? `${site}${href}` : href})</span>;
}

function CopyLink({ id, title }: { id: string; title: string }) {
  const [said, setSaid] = useState('');
  const copy = async () => {
    const url = `${window.location.origin}/for-teachers#${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setSaid('Link copied.');
    } catch {
      setSaid(`Copy this link: ${url}`);
    }
  };
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 print:hidden">
      <a href={`#${id}`} className="text-sm">
        Link to this lesson<span className="sr-only">: {title}</span>
      </a>
      <button type="button" onClick={copy} className="rounded-lg border border-border px-3 py-1.5 text-sm hover:border-accent">
        Copy link<span className="sr-only"> to {title}</span>
      </button>
      <span aria-live="polite" className="text-sm text-muted">
        {said}
      </span>
    </span>
  );
}

function LessonBlock({ l }: { l: Lesson }) {
  const h = `${l.id}-h`;
  return (
    <article id={l.id} aria-labelledby={h} className="lesson mt-6 scroll-mt-24 border-t-4 border-accent bg-surface px-5 py-5 print:border print:border-black print:bg-transparent">
      <h4 id={h} className="font-display text-2xl">
        {l.title}
      </h4>
      <p className="mt-1 text-muted">
        {gradeText(l.grades)} · {timeText(l)}
      </p>
      <p className="mt-3 max-w-prose">{l.aim}</p>

      <div className="mt-5 grid gap-6 lg:grid-cols-2 print:block">
        <div>
          <h5 className="font-semibold">Pages to open</h5>
          <ul className="mt-2 space-y-1">
            {l.pages.map((p) => (
              <li key={p.path}>
                <Link to={p.path}>{p.label.charAt(0).toUpperCase() + p.label.slice(1)}</Link>
                <PrintUrl href={p.path} />
              </li>
            ))}
            {l.outside && (
              <li>
                <a href={l.outside.href} target="_blank" rel="noreferrer">
                  {l.outside.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <PrintUrl href={l.outside.href} />
              </li>
            )}
          </ul>

          <h5 className="mt-5 font-semibold">Activity</h5>
          <ol className="mt-2 list-decimal space-y-2 pl-6">
            {l.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
        <div className="print:mt-5">
          <h5 className="font-semibold">Questions to discuss or check</h5>
          <ul className="mt-2 list-disc space-y-2 pl-6">
            {l.questions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>

          {l.standards.length > 0 && (
            <>
              <h5 className="mt-5 font-semibold">Supports (NGSS)</h5>
              <ul className="mt-2 space-y-1">
                {l.standards.map((s) => (
                  <li key={s.code}>
                    <strong className="font-semibold">{s.code}</strong>: {s.gist}
                  </li>
                ))}
              </ul>
            </>
          )}

          {l.note && <p className="mt-5 border-l-4 border-border pl-4 text-sm">{l.note}</p>}
        </div>
      </div>
      <div className="mt-5">
        <CopyLink id={l.id} title={l.title} />
      </div>
    </article>
  );
}

export default function ForTeachersPage() {
  usePageTitle('Earth and space science lesson plans');
  const [band, setBand] = useState<GradeBand | 'all'>('all');
  const filterId = useId();
  const shown = (l: Lesson) => band === 'all' || l.grades.includes(band);
  const count = LESSONS.filter(shown).length;

  return (
    <div className="teacher-lessons">
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'For teachers' }]}
        title="Earth and space science lesson plans"
        lede="Ready-to-use lessons for grades 3 to 12 that put the site’s live maps, data and calculators to work in class: earthquakes, volcanoes, water, weather, oceans, the Moon, seasons, planets, stars, the space station and eclipses."
      />

      <section aria-labelledby="start-h" className="max-w-prose">
        <h2 id="start-h" className="font-display text-3xl">
          Before you start
        </h2>
        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li>
            Free, with no sign-up, no accounts and no ads. Everything runs in the web browser, so it works on school laptops, Chromebooks and tablets with
            nothing to install.
          </li>
          <li>
            Pages ask for a place. Students can pick your town from the list instead of sharing their location. The site asks for no names or email addresses
            (see <Link to="/privacy">privacy</Link>).
          </li>
          <li>
            The data comes from the agencies that measure it, mostly USGS, NOAA, the National Weather Service and NASA. Each page names its source, and the{' '}
            <Link to="/methodology">sources page</Link> lists them all.
          </li>
          <li>
            Live data changes by the hour: this week’s largest earthquake or tonight’s space station pass will differ from what you saw while planning.
            Open the pages on the day of the lesson, and ask students to write down the date and time of what they read.
          </li>
          <li>
            Each lesson links to the pages that explain the science, so the lessons do not repeat it. The times are a guide for one class period; the NGSS
            codes are the performance expectations a lesson can help with, described in our own words.
          </li>
        </ul>
        <p className="mt-4 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-border px-4 py-2 hover:border-accent"
          >
            Print the lessons shown
          </button>{' '}
          <span className="text-sm text-muted">Each lesson prints as its own block, with page addresses written out.</span>
        </p>
      </section>

      <fieldset className="mt-10 print:hidden">
        <legend id={filterId} className="font-semibold">
          Show lessons for
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {(['all', ...BANDS] as const).map((b) => (
            <label
              key={b}
              className={`cursor-pointer rounded-lg border px-4 py-2 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 ${band === b ? 'border-accent bg-surface-2' : 'border-border'}`}
            >
              <input type="radio" name="grade-band" value={b} checked={band === b} onChange={() => setBand(b)} className="sr-only" />
              {b === 'all' ? 'All grades' : `Grades ${b}`}
            </label>
          ))}
        </div>
        <p aria-live="polite" className="mt-2 text-sm text-muted">
          {count} {count === 1 ? 'lesson' : 'lessons'} shown.
        </p>
      </fieldset>

      <nav aria-label="Lessons on this page" className="mt-8 grid gap-6 md:grid-cols-2 print:hidden">
        {TOPICS.map((t) => (
          <div key={t.id}>
            <p className="font-semibold">{t.heading}</p>
            <ul className="mt-2 space-y-1">
              {LESSONS.filter((l) => l.topic === t.id && shown(l)).map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`}>{l.title}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {TOPICS.map((t) => {
        const subjects = subjectsOf(t.id).filter((s) => LESSONS.some((l) => l.subject === s && shown(l)));
        if (!subjects.length) return null;
        return (
          <section key={t.id} aria-labelledby={`${t.id}-lessons-h`} className="mt-14">
            <h2 id={`${t.id}-lessons-h`} className="font-display text-3xl">
              {t.heading}
            </h2>
            {subjects.map((s) => (
              <section key={s} aria-labelledby={subjectId(s)} className="mt-8">
                <h3 id={subjectId(s)} className="text-xl text-muted">
                  {s}
                </h3>
                {LESSONS.filter((l) => l.subject === s && shown(l)).map((l) => (
                  <LessonBlock key={l.id} l={l} />
                ))}
              </section>
            ))}
          </section>
        );
      })}

      <p className="mt-12 max-w-prose print:mt-6">
        More to explore with a class: the <Link to="/learn">quizzes and explainers</Link>, with every answer explained, and the{' '}
        <Link to="/month">month-by-month round-up</Link> of sky events and big earthquakes.
      </p>
    </div>
  );
}
