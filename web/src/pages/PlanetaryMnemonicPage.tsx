import { useEffect, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { CLASSICS, checkMnemonic, inOrder, LETTERS, PLANETS, randomMnemonic, WORD_BANK } from '../lib/mnemonic';

const AU: Record<string, number> = {
  Mercury: 0.39,
  Venus: 0.72,
  Earth: 1,
  Mars: 1.52,
  Jupiter: 5.2,
  Saturn: 9.58,
  Uranus: 19.2,
  Neptune: 30.05,
};

function Maker() {
  const base = useId();
  const [words, setWords] = useState<string[]>(WORD_BANK.map((l) => l[0]!));
  const [copied, setCopied] = useState(false);
  const ok = checkMnemonic(words);
  const all = ok.every(Boolean);
  const sentence = words.map((w) => w.trim()).join(' ');
  return (
    <section aria-labelledby="maker-heading" className="mt-12">
      <h2 id="maker-heading" className="text-3xl">
        Make your own planet mnemonic
      </h2>
      <p className="mt-2 max-w-3xl text-muted">
        Type a word for each planet, starting with its letter, or press “Surprise me” for a random one. Silly ones are easier to remember.
      </p>
      <div className="mt-5 grid max-w-4xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PLANETS.map((p, i) => (
          <label key={p} htmlFor={`${base}-${i}`} className="block">
            <span className="text-sm text-muted">
              {p} · {LETTERS[i]}
            </span>
            <input
              id={`${base}-${i}`}
              list={`${base}-list-${i}`}
              value={words[i]}
              onChange={(e) => {
                const next = [...words];
                next[i] = e.target.value;
                setWords(next);
                setCopied(false);
              }}
              aria-invalid={!ok[i]}
              className={`mt-1 w-full rounded-lg border bg-transparent px-3 py-2 ${ok[i] ? 'border-border' : 'border-[#b3261e]'}`}
            />
            <datalist id={`${base}-list-${i}`}>
              {WORD_BANK[i]!.map((w) => (
                <option key={w} value={w} />
              ))}
            </datalist>
            {!ok[i] && <span className="text-sm text-[#b3261e]">Needs to start with {LETTERS[i]}</span>}
          </label>
        ))}
      </div>
      <p className="mt-5 font-display text-2xl" id="my-mnemonic" aria-live="polite">
        {all ? `“${sentence}”` : 'Every word needs the right first letter.'}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setWords(randomMnemonic());
            setCopied(false);
          }}
          className="rounded-lg border border-border px-4 py-2 hover:border-accent"
        >
          Surprise me
        </button>
        <button
          type="button"
          disabled={!all}
          onClick={() => {
            navigator.clipboard?.writeText(sentence).then(
              () => setCopied(true),
              () => setCopied(false),
            );
          }}
          className="rounded-lg border border-border px-4 py-2 hover:border-accent disabled:opacity-50"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </section>
  );
}

function Quiz() {
  const [picked, setPicked] = useState<string[]>([]);
  const [pool, setPool] = useState<string[]>([...PLANETS]);
  // Shuffle in the browser only, so the prerendered page and the first render match.
  useEffect(() => setPool([...PLANETS].sort(() => Math.random() - 0.5)), []);
  const done = picked.length === PLANETS.length;
  const right = done && inOrder(picked);
  return (
    <section aria-labelledby="quiz-heading" className="mt-12">
      <h2 id="quiz-heading" className="text-3xl">
        Test yourself
      </h2>
      <p className="mt-2 text-muted">Tap the planets in order, starting with the one nearest the Sun.</p>
      <div className="mt-4 flex flex-wrap gap-2" id="quiz-pool">
        {pool
          .filter((p) => !picked.includes(p))
          .map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPicked([...picked, p])}
              className="rounded-full border border-border px-4 py-2 hover:border-accent"
            >
              {p}
            </button>
          ))}
      </div>
      <ol className="mt-4 flex list-none flex-wrap gap-2 p-0" id="quiz-answer" aria-label="Your order">
        {picked.map((p, i) => (
          <li
            key={p}
            className={`rounded-full px-3 py-1 ${done ? (p === PLANETS[i] ? 'bg-[#d8f0dc] text-[#14532d]' : 'bg-[#fbe0dd] text-[#7f1d1d]') : 'bg-surface'}`}
          >
            {i + 1}. {p}
          </li>
        ))}
      </ol>
      {done && (
        <p className="mt-3 font-medium" id="quiz-result" aria-live="polite">
          {right ? 'All eight in the right order.' : `Not quite: the order is ${PLANETS.join(', ')}.`}
        </p>
      )}
      {picked.length > 0 && (
        <button type="button" onClick={() => setPicked([])} className="mt-3 text-accent underline">
          Start again
        </button>
      )}
    </section>
  );
}

export default function PlanetaryMnemonicPage() {
  usePageTitle('Planetary mnemonic: remember the planets in order');
  const rows = useMemo(() => CLASSICS[0]!.text.split(' ').map((w, i) => ({ w, p: PLANETS[i]! })), []);
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'The planets', to: '/planets' }, { label: 'Planetary mnemonic' }]}
        title="Planetary mnemonic"
        lede="Sentences that help you remember the eight planets in order from the Sun, what each word stands for, a maker for your own, and a quick test."
      />

      <section aria-labelledby="classic-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="classic-heading" className="text-sm font-medium text-muted">
          The one most people learn
        </h2>
        <p className="mt-1 font-display text-3xl">My Very Educated Mother Just Served Us Nachos</p>
        <p className="mt-2">
          Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune. The first letter of each word is the first letter of a planet, in
          order from the Sun.
        </p>
      </section>

      <section aria-labelledby="words-heading" className="mt-10">
        <h2 id="words-heading" className="text-3xl">
          The words in the mnemonic and their planets
        </h2>
        <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Mnemonic words and planets, scrolls sideways">
          <table className="w-full min-w-[30rem] text-left" id="words-table">
            <thead className="text-sm text-muted">
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pr-4 font-normal">
                  Word
                </th>
                <th scope="col" className="py-2 pr-4 font-normal">
                  Planet
                </th>
                <th scope="col" className="py-2 font-normal">
                  Distance from the Sun
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ w, p }, i) => (
                <tr key={p} className="border-b border-border/60">
                  <td className="py-2 pr-4">
                    <strong>{w[0]}</strong>
                    {w.slice(1)}
                  </td>
                  <th scope="row" className="py-2 pr-4 text-left font-medium">
                    {i + 1}. {p}
                  </th>
                  <td className="py-2 tabular-nums">
                    {AU[p]} AU{p === 'Earth' ? ' (about 93 million miles)' : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="more-heading" className="mt-10 max-w-3xl">
        <h2 id="more-heading" className="text-3xl">
          Other planet mnemonics
        </h2>
        <ul className="mt-4 list-none space-y-4 p-0">
          {CLASSICS.map((c) => (
            <li key={c.text} className="border-t border-border pt-3">
              <p className="font-display text-xl">{c.text}</p>
              <p className="text-sm text-muted">{c.note}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4">
          With the dwarf planets as well, in order from the Sun (Mercury, Venus, Earth, Mars, Ceres, Jupiter, Saturn, Uranus, Neptune,
          Pluto, Haumea, Makemake, Eris), try: <em>My Very Eager Mouse Chased Juicy Strawberries Under Noisy Purple Hats Making Echoes</em>.
        </p>
      </section>

      <Maker />
      <Quiz />

      <section aria-labelledby="why-heading" className="mt-14 max-w-prose">
        <h2 id="why-heading" className="text-3xl">
          Why there is no Pluto any more
        </h2>
        <p className="mt-3">
          In 2006 the International Astronomical Union defined a planet as a body that orbits the Sun, is round, and has cleared other
          objects from its path. Pluto shares its zone with many other icy bodies, so it became a dwarf planet, and “nine pizzas” became
          “nachos”.
        </p>
        <p className="mt-6">
          See where the planets are today on <Link to="/planetary-positions">planetary positions</Link>, when several line up on{' '}
          <Link to="/planetary-alignment">planetary alignment</Link>, and facts about each on <Link to="/planets">the planets</Link>.
        </p>
      </section>
    </div>
  );
}
