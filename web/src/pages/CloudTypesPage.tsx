import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { CLOUDS, type CloudType } from '../lib/batch9';

const LEVEL_Y: Record<CloudType['level'], number> = { High: 40, Middle: 110, Low: 175, Towering: 110 };

function CloudSketch({ c }: { c: CloudType }) {
  // Simple shapes to show each type's form and height; not to scale.
  const y = LEVEL_Y[c.level];
  const shapes: Record<string, JSX.Element> = {
    cirrus: <path d="M20,30 q40,-20 90,0 M40,42 q40,-18 85,-2" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />,
    cirrocumulus: <g fill="#fff">{Array.from({ length: 18 }, (_, i) => <circle key={i} cx={20 + (i % 9) * 12} cy={28 + Math.floor(i / 9) * 10} r="4" />)}</g>,
    cirrostratus: <rect x="10" y="22" width="130" height="16" rx="8" fill="#fff" fillOpacity="0.5" />,
    altocumulus: <g fill="#e8edf3">{Array.from({ length: 10 }, (_, i) => <circle key={i} cx={22 + (i % 5) * 26} cy={98 + Math.floor(i / 5) * 18} r="10" />)}</g>,
    altostratus: <rect x="5" y="95" width="140" height="28" rx="6" fill="#b9c3cf" />,
    nimbostratus: <g><rect x="0" y="140" width="150" height="50" fill="#6b7685" /><path d="M20,192 l-6,14 M50,192 l-6,14 M80,192 l-6,14 M110,192 l-6,14" stroke="#9fb3c8" strokeWidth="2" /></g>,
    stratocumulus: <g fill="#c7cfd9">{Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={18 + i * 30} cy="172" rx="16" ry="10" />)}</g>,
    stratus: <rect x="0" y="168" width="150" height="20" fill="#aab4c0" />,
    cumulus: <path d="M35,190 h80 a18,18 0 0 0 -6,-28 a22,22 0 0 0 -38,-12 a18,18 0 0 0 -30,14 a14,14 0 0 0 -6,26 z" fill="#fff" />,
    cumulonimbus: <path d="M35,200 h80 q4,-40 -6,-80 q-4,-30 -10,-55 l38,-22 h-110 l34,22 q-10,30 -14,60 q-10,40 -12,75 z" fill="#dfe5ec" />,
  };
  return (
    <svg viewBox="0 0 150 210" className="h-36 w-28 shrink-0 rounded-lg bg-gradient-to-b from-[#3d7cc9] to-[#a9cdf0]" aria-hidden="true">
      <g transform={`translate(0,${c.id === 'cumulonimbus' ? 0 : 0})`}>{shapes[c.id]}</g>
      <title>{`${c.name} at about ${y}`}</title>
    </svg>
  );
}

function shuffle<T>(xs: T[], seed: number): T[] {
  const a = [...xs];
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export default function CloudTypesPage() {
  usePageTitle('Cloud types guide and quiz: name the clouds in your sky');
  const [round, setRound] = useState(1);
  const [answer, setAnswer] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, tries: 0 });
  const q = useMemo(() => {
    const target = shuffle(CLOUDS, round * 7 + 3)[0]!;
    const options = shuffle([target, ...shuffle(CLOUDS.filter((c) => c.id !== target.id), round * 13)].slice(0, 4), round * 31);
    return { target, options };
  }, [round]);
  const pick = (id: string) => {
    if (answer) return;
    setAnswer(id);
    setScore((s) => ({ right: s.right + (id === q.target.id ? 1 : 0), tries: s.tries + 1 }));
  };

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Cloud types' }]}
        title="Cloud types: a guide and a quiz"
        lede="The ten main kinds of cloud recognized by the World Meteorological Organization, how high each floats, how to spot it and what weather it usually brings. Then test yourself."
      />

      <section aria-labelledby="guide-heading" className="mt-8">
        <h2 id="guide-heading" className="text-2xl">The ten cloud types</h2>
        <ul className="mt-4 grid list-none gap-4 p-0 md:grid-cols-2">
          {CLOUDS.map((c) => (
            <li key={c.id} className="flex gap-4 rounded-2xl border border-border bg-surface p-4">
              <CloudSketch c={c} />
              <div>
                <h3 className="text-xl">{c.name}</h3>
                <p className="text-sm text-muted">{c.level} clouds, {c.height}</p>
                <p className="mt-2">{c.looks}</p>
                <p className="mt-1 text-sm"><strong>Weather:</strong> {c.means}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="quiz-heading" className="mt-12 max-w-2xl rounded-2xl border border-border bg-surface p-5">
        <h2 id="quiz-heading" className="text-2xl">Quiz: which cloud is this?</h2>
        <p className="mt-3 text-lg">“{q.target.looks}”</p>
        <div role="group" aria-label="Answers" className="mt-4 grid gap-2 sm:grid-cols-2">
          {q.options.map((o) => {
            const state = answer ? (o.id === q.target.id ? 'right' : o.id === answer ? 'wrong' : '') : '';
            return (
              <button key={o.id} type="button" onClick={() => pick(o.id)} aria-disabled={!!answer} className={`rounded-lg border px-4 py-2 text-left ${state === 'right' ? 'border-[#1e7b3a] bg-[#1e7b3a] text-white' : state === 'wrong' ? 'border-[#c0271a] bg-[#c0271a] text-white' : 'border-border hover:border-accent'}`}>
                {o.name}
              </button>
            );
          })}
        </div>
        <p aria-live="polite" className="mt-3 min-h-[1.5rem]">
          {answer && (answer === q.target.id ? `Right! ${q.target.name}: ${q.target.means}` : `It’s ${q.target.name}. ${q.target.means}`)}
        </p>
        <div className="mt-3 flex items-center gap-4">
          <button type="button" onClick={() => { setAnswer(null); setRound((r) => r + 1); }} className="rounded-lg border border-border px-4 py-2 hover:border-accent">
            Next question
          </button>
          <span className="text-sm text-muted">Score: {score.right} of {score.tries}</span>
        </div>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading the sky</h2>
        <p className="mt-3">
          Cloud names combine a few Latin words: cirrus (curl of hair) for high wispy clouds, cumulus (heap) for puffy ones, stratus (layer) for sheets, and nimbus
          (rain) for rain clouds; alto means middle-level. Watching how clouds change over a few hours tells you more than any single look: high cirrus thickening
          into altostratus means a front is coming; cumulus building taller by midday warns of storms.
        </p>
        <p className="mt-3">
          Check what the clouds mean today on the <Link to="/weather">forecast</Link> and <Link to="/radar">radar</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Cloud types from the WMO International Cloud Atlas. Drawings are simple sketches, not to scale.</p>
      </section>
    </div>
  );
}
