import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { QUIZZES, type Quiz } from '../data/quizzes';

const EXPLAINERS = [
  { to: '/learn/magnitude', title: 'Earthquake magnitude, explained', text: 'What the numbers mean and why each step is 32 times the energy.' },
  { to: '/seasons', title: 'Why we have seasons', text: 'Solstices, equinoxes and daylight through the year.' },
  { to: '/golden-hour', title: 'Why the sky is blue, and rainbows', text: 'Golden hour, sky colours and when to look for a rainbow.' },
  { to: '/ring-of-fire', title: 'The Ring of Fire', text: 'Why most earthquakes and volcanoes circle the Pacific.' },
  { to: '/el-nino', title: 'El Niño and La Niña', text: 'How the Pacific shifts weather around the world.' },
  { to: '/sky-chart', title: 'Find your way around the night sky', text: 'Constellations and planets for any time.' },
  { to: '/cloud-types', title: 'Cloud types', text: 'The ten main clouds, how high each floats and what weather it brings.' },
  { to: '/volcano-vei', title: 'How big was that eruption?', text: 'The Volcanic Explosivity Index, with famous eruptions on it.' },
  { to: '/water-cycle', title: 'The water cycle', text: 'Where Earth’s water is stored and how it moves.' },
  { to: '/carbon-cycle', title: 'The carbon cycle', text: 'Where our CO₂ goes: air, ocean, plants and rock.' },
  { to: '/earth-layers', title: 'Inside the Earth', text: 'Crust, mantle and core, how deep and how hot.' },
  { to: '/tectonic-plates', title: 'Tectonic plates', text: 'The plates, their boundaries and how fast they move.' },
  { to: '/blog', title: 'The blog: questions answered', text: 'Sleet, moon phases, Pluto, shooting stars and more, in plain language.' },
];

function QuizRunner({ quiz, onDone }: { quiz: Quiz; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const q = quiz.questions[i]!;

  useEffect(() => {
    headingRef.current?.focus();
  }, [i, finished]);

  const choose = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    if (k === q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (i + 1 < quiz.questions.length) {
      setI(i + 1);
      setPicked(null);
    } else setFinished(true);
  };
  const restart = () => {
    setI(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const n = quiz.questions.length;
    return (
      <div className="bg-surface px-5 py-6">
        <h3 ref={headingRef} tabIndex={-1} className="font-display text-2xl outline-none">
          You got {score} of {n}
        </h3>
        <p className="mt-2">
          {score === n ? 'Every one right.' : score >= n - 2 ? 'Nearly all of them.' : 'Have another go, or read more on the pages linked in the answers.'}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={restart} className="rounded-lg border border-border px-4 py-2 hover:border-accent">
            Try again
          </button>
          <button type="button" onClick={onDone} className="rounded-lg bg-accent px-4 py-2 font-medium text-on-accent hover:bg-accent-strong">
            Choose another quiz
          </button>
        </div>
      </div>
    );
  }

  const right = picked === q.answer;
  return (
    <div className="bg-surface px-5 py-6">
      <p className="text-sm text-muted">
        {quiz.title}, question {i + 1} of {quiz.questions.length}
      </p>
      <h3 ref={headingRef} tabIndex={-1} className="mt-2 font-display text-xl outline-none sm:text-2xl">
        {q.q}
      </h3>
      <ul className="mt-5 grid list-none gap-2 p-0">
        {q.options.map((o, k) => {
          const state = picked === null ? '' : k === q.answer ? 'border-[#2b9348] bg-[#2b9348]/10' : k === picked ? 'border-[#d7263d] bg-[#d7263d]/10' : 'opacity-70';
          return (
            <li key={o}>
              <button
                type="button"
                onClick={() => choose(k)}
                aria-disabled={picked !== null}
                className={`w-full rounded-lg border border-border px-4 py-3 text-left ${picked === null ? 'hover:border-accent' : ''} ${state}`}
              >
                {o}
                {picked !== null && k === q.answer && <span className="sr-only"> (correct answer)</span>}
                {picked !== null && k === picked && k !== q.answer && <span className="sr-only"> (your answer)</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite">
        {picked !== null && (
          <div className="mt-5">
            <p className="font-medium">{right ? 'Right.' : `Not quite. The answer is: ${q.options[q.answer]}.`}</p>
            <p className="mt-1 max-w-prose">{q.why}</p>
            {q.more && (
              <p className="mt-2">
                <Link to={q.more.to} className="underline underline-offset-4">
                  {q.more.label}
                </Link>
              </p>
            )}
            <button type="button" onClick={next} className="mt-4 rounded-lg bg-accent px-4 py-2 font-medium text-on-accent hover:bg-accent-strong">
              {i + 1 < quiz.questions.length ? 'Next question' : 'See your score'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LearnPage() {
  usePageTitle('Earth and space quizzes');
  const total = QUIZZES.reduce((n, q) => n + q.questions.length, 0);
  const [params, setParams] = useSearchParams();
  const quiz = QUIZZES.find((q) => q.id === params.get('quiz')) ?? null;
  const top = useRef<HTMLDivElement>(null);
  const pick = (id: string | null) => {
    setParams(id ? { quiz: id } : {}, { replace: false });
    top.current?.scrollIntoView({ block: 'start' });
  };

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Learn' }]}
        title="Earth and space quizzes"
        lede={`${QUIZZES.length} quizzes, ${total} questions: earthquakes, volcanoes, weather, climate, oceans, the Moon, planets, stars and spaceflight. Each answer says why and links to the page that explains it, often with live data for your place. Free, no sign-up.`}
      />

      <section aria-labelledby="quiz-heading" ref={top} className="scroll-mt-24">
        <h2 id="quiz-heading" className="font-display text-2xl">
          {quiz ? `Quiz: ${quiz.title}` : 'Pick a quiz'}
        </h2>
        {quiz ? (
          <div className="mt-5">
            <QuizRunner key={quiz.id} quiz={quiz} onDone={() => pick(null)} />
          </div>
        ) : (
          <ul className="mt-5 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {QUIZZES.map((q) => (
              <li key={q.id}>
                <button type="button" onClick={() => pick(q.id)} className="h-full w-full rounded-lg border border-border px-5 py-4 text-left hover:border-accent">
                  <span className="block font-display text-xl">{q.title}</span>
                  <span className="mt-1 block text-sm text-muted">{q.intro}</span>
                  <span className="mt-3 block text-sm">{q.questions.length} questions</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="explainers-heading" className="mt-14">
        <h2 id="explainers-heading" className="font-display text-2xl">
          Explainers
        </h2>
        <ul className="mt-5 grid list-none gap-x-10 gap-y-5 p-0 sm:grid-cols-2">
          {EXPLAINERS.map((e) => (
            <li key={e.to} className="border-t border-border pt-3">
              <Link to={e.to} className="font-medium underline underline-offset-4">
                {e.title}
              </Link>
              <p className="mt-1 text-sm text-muted">{e.text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-prose">
          Teaching a class? The <Link to="/for-teachers">earth and space science lesson plans</Link> turn these pages and the live maps into ready-to-use
          activities for grades 3 to 12, with discussion questions and NGSS codes.
        </p>
      </section>
    </div>
  );
}
