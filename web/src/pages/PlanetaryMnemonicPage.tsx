import { useEffect, useId, useMemo, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { useI18n } from '../i18n/useLocale';
import { twinFor } from '../i18n/twins';
import type { Locale } from '../i18n/locales';
import { MNEMONIC_MESSAGES, type MnemonicMessages } from '../i18n/messages/mnemonic';
import { homePath, intlOf, listOf, SiteLink } from '../i18n/batches/t08Util';

/** Distance from the Sun in AU, planets in order. */
const AU = [0.39, 0.72, 1, 1.52, 5.2, 9.58, 19.2, 30.05];

/** The initial each word must start with: the first letter of each planet's name in this language. */
const lettersOf = (m: MnemonicMessages) => m.names.map((n) => n[0]!.toUpperCase());
const check = (m: MnemonicMessages, words: string[]) => lettersOf(m).map((l, i) => (words[i] ?? '').trim().toUpperCase().startsWith(l));
const random = (m: MnemonicMessages) => m.bank.map((list) => list[Math.floor(Math.random() * list.length) % list.length]!);
const joined = (locale: Locale, names: string[]) => (locale === 'en' ? names.join(', ') : listOf(locale, names));

function Maker({ m }: { m: MnemonicMessages }) {
  const base = useId();
  const letters = lettersOf(m);
  const [words, setWords] = useState<string[]>(m.bank.map((l) => l[0]!));
  const [copied, setCopied] = useState(false);
  const ok = check(m, words);
  const all = ok.every(Boolean);
  const sentence = words.map((w) => w.trim()).join(' ');
  return (
    <section aria-labelledby="maker-heading" className="mt-12">
      <h2 id="maker-heading" className="text-3xl">
        {m.makerHeading}
      </h2>
      <p className="mt-2 max-w-3xl text-muted">{m.makerIntro}</p>
      <div className="mt-5 grid max-w-4xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {m.names.map((p, i) => (
          <label key={p} htmlFor={`${base}-${i}`} className="block">
            <span className="text-sm text-muted">
              {p} · {letters[i]}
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
              {m.bank[i]!.map((w) => (
                <option key={w} value={w} />
              ))}
            </datalist>
            {!ok[i] && <span className="text-sm text-[#b3261e]">{m.needsLetter(letters[i]!)}</span>}
          </label>
        ))}
      </div>
      <p className="mt-5 font-display text-2xl" id="my-mnemonic" aria-live="polite">
        {all ? m.quote(sentence) : m.incomplete}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setWords(random(m));
            setCopied(false);
          }}
          className="rounded-lg border border-border px-4 py-2 hover:border-accent"
        >
          {m.surprise}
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
          {copied ? m.copied : m.copy}
        </button>
      </div>
    </section>
  );
}

function Quiz({ m, locale }: { m: MnemonicMessages; locale: Locale }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [pool, setPool] = useState<string[]>([...m.names]);
  // Shuffle in the browser only, so the prerendered page and the first render match.
  useEffect(() => setPool([...m.names].sort(() => Math.random() - 0.5)), [m]);
  const done = picked.length === m.names.length;
  const right = done && picked.every((p, i) => p === m.names[i]);
  return (
    <section aria-labelledby="quiz-heading" className="mt-12">
      <h2 id="quiz-heading" className="text-3xl">
        {m.quizHeading}
      </h2>
      <p className="mt-2 text-muted">{m.quizIntro}</p>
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
      <ol className="mt-4 flex list-none flex-wrap gap-2 p-0" id="quiz-answer" aria-label={m.yourOrder}>
        {picked.map((p, i) => (
          <li
            key={p}
            className={`rounded-full px-3 py-1 ${done ? (p === m.names[i] ? 'bg-[#d8f0dc] text-[#14532d]' : 'bg-[#fbe0dd] text-[#7f1d1d]') : 'bg-surface'}`}
          >
            {i + 1}. {p}
          </li>
        ))}
      </ol>
      {done && (
        <p className="mt-3 font-medium" id="quiz-result" aria-live="polite">
          {right ? m.allRight : m.notQuite(joined(locale, m.names))}
        </p>
      )}
      {picked.length > 0 && (
        <button type="button" onClick={() => setPicked([])} className="mt-3 text-accent underline">
          {m.startAgain}
        </button>
      )}
    </section>
  );
}

export default function PlanetaryMnemonicPage() {
  const { locale } = useI18n();
  const m = MNEMONIC_MESSAGES[locale];
  usePageTitle(m.tab);
  const classic = m.classics[0]!;
  // Each word of the best-known mnemonic beside its planet; punctuation after a word is not part of it.
  const rows = useMemo(() => classic.text.split(' ').map((w, i) => ({ w: w.replace(/[,:;.]$/, ''), p: m.names[i]!, i })), [classic, m]);
  const auText = (au: number) => au.toLocaleString(intlOf(locale));
  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: homePath(locale) },
          { label: m.planets, to: twinFor('/planets', locale) ?? '/planets' },
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />

      <section aria-labelledby="classic-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="classic-heading" className="text-sm font-medium text-muted">
          {m.classicHeading}
        </h2>
        <p className="mt-1 font-display text-3xl">{classic.text}</p>
        <p className="mt-2">{m.classicExplain}</p>
      </section>

      <section aria-labelledby="words-heading" className="mt-10">
        <h2 id="words-heading" className="text-3xl">
          {m.wordsHeading}
        </h2>
        <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={m.wordsScroll}>
          <table className="w-full min-w-[30rem] text-left" id="words-table">
            <thead className="text-sm text-muted">
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pr-4 font-normal">
                  {m.cols.word}
                </th>
                <th scope="col" className="py-2 pr-4 font-normal">
                  {m.cols.planet}
                </th>
                <th scope="col" className="py-2 font-normal">
                  {m.cols.distance}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ w, p, i }) => (
                <tr key={p} className="border-b border-border/60">
                  <td className="py-2 pr-4">
                    <strong>{w[0]}</strong>
                    {w.slice(1)}
                  </td>
                  <th scope="row" className="py-2 pr-4 text-left font-medium">
                    {i + 1}. {p}
                  </th>
                  <td className="py-2 tabular-nums">{m.au(auText(AU[i]!), i === 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="more-heading" className="mt-10 max-w-3xl">
        <h2 id="more-heading" className="text-3xl">
          {m.moreHeading}
        </h2>
        <ul className="mt-4 list-none space-y-4 p-0">
          {m.classics.map((c) => (
            <li key={c.text} className="border-t border-border pt-3">
              <p className="font-display text-xl">{c.text}</p>
              <p className="text-sm text-muted">{c.note}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4">
          {m.dwarfBefore}
          <em>{m.dwarf}</em>
          {m.dwarfAfter}
        </p>
      </section>

      <Maker key={locale} m={m} />
      <Quiz key={locale} m={m} locale={locale} />

      <section aria-labelledby="why-heading" className="mt-14 max-w-prose">
        <h2 id="why-heading" className="text-3xl">
          {m.whyHeading}
        </h2>
        <p className="mt-3">{m.why}</p>
        <p className="mt-6">
          {m.seeBefore}
          <SiteLink to="/planetary-positions" locale={locale}>
            {m.positionsLink}
          </SiteLink>
          {m.seeMid}
          <SiteLink to="/planetary-alignment" locale={locale}>
            {m.alignmentLink}
          </SiteLink>
          {m.seeMid2}
          <SiteLink to="/planets" locale={locale}>
            {m.planetsLink}
          </SiteLink>
          {m.seeEnd}
        </p>
      </section>
    </div>
  );
}
