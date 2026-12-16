import { useId, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Share2 } from 'lucide-react';
import { compareMagnitudes, energyJoules, energyTonsTnt, formatEnergyJoules, formatRatio, formatTntTons, magnitudeClass } from '@esi/core';

interface Parsed {
  value: number | null;
  error: string | null;
  warning: string | null;
}

export function parseMagnitudeInput(raw: string): Parsed {
  const s = raw.trim();
  if (s === '') return { value: null, error: 'Enter a magnitude, for example 6.5.', warning: null };
  const n = Number(s);
  if (!Number.isFinite(n)) return { value: null, error: 'Enter a number, for example 6.5.', warning: null };
  if (n < 0) return { value: null, error: 'Use a magnitude of 0 or higher in this calculator.', warning: null };
  if (n > 10)
    return { value: null, error: 'Enter a magnitude of 10 or less. Larger values are not meaningful on this scale.', warning: null };
  return {
    value: n,
    error: null,
    warning: n > 9.5 ? 'The largest earthquake ever recorded was about magnitude 9.5, so this value is hypothetical.' : null,
  };
}

function clampParam(v: string | null, fallback: string): string {
  return v !== null && v.length <= 6 ? v : fallback;
}

export function MagnitudeCalculator() {
  const id = useId();
  const [sp, setSp] = useSearchParams();
  const [a, setA] = useState(() => clampParam(sp.get('a'), '7.0'));
  const [b, setB] = useState(() => clampParam(sp.get('b'), '6.0'));
  const [copied, setCopied] = useState<'ok' | 'failed' | null>(null);

  const pa = useMemo(() => parseMagnitudeInput(a), [a]);
  const pb = useMemo(() => parseMagnitudeInput(b), [b]);

  function sync(nextA: string, nextB: string) {
    const next = new URLSearchParams(sp);
    next.set('a', nextA);
    next.set('b', nextB);
    setSp(next, { replace: true });
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied('ok');
    } catch {
      setCopied('failed');
    }
    setTimeout(() => setCopied(null), 3000);
  }

  const ready = pa.value !== null && pb.value !== null;
  const cmp = ready ? compareMagnitudes(pa.value as number, pb.value as number) : null;

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id={`${id}-a`}
          label="Earthquake A: magnitude"
          help="Moment magnitude, usually between 2 and 9.5."
          value={a}
          onChange={(v) => {
            setA(v);
            sync(v, b);
          }}
          parsed={pa}
        />
        <Field
          id={`${id}-b`}
          label="Earthquake B: magnitude"
          help="The earthquake to compare against."
          value={b}
          onChange={(v) => {
            setB(v);
            sync(a, v);
          }}
          parsed={pb}
        />
      </div>

      <div aria-live="polite" className="mt-5">
        {cmp && pa.value !== null && pb.value !== null ? (
          <div>
            <p className="text-lg font-semibold">{headline(pa.value, pb.value, cmp.energyRatio, cmp.amplitudeRatio)}</p>

            <div className="mt-4 overflow-x-auto" role="region" aria-label="Energy comparison table, scrollable" tabIndex={0}>
              <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
                <caption className="sr-only">Estimated energy for each earthquake</caption>
                <thead className="text-muted">
                  <tr>
                    <th scope="col" className="py-2 pr-4 font-medium">
                      Earthquake
                    </th>
                    <th scope="col" className="py-2 pr-4 font-medium">
                      Class
                    </th>
                    <th scope="col" className="py-2 pr-4 font-medium">
                      Radiated energy
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Energy for scale
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: 'A', m: pa.value },
                    { name: 'B', m: pb.value },
                  ].map((r) => (
                    <tr key={r.name} className="border-t border-border">
                      <th scope="row" className="py-2 pr-4 font-normal">
                        {r.name}: M{r.m.toFixed(1)}
                      </th>
                      <td className="py-2 pr-4">{magnitudeClass(r.m).label}</td>
                      <td className="py-2 pr-4 tabular-nums">{formatEnergyJoules(energyJoules(r.m))}</td>
                      <td className="py-2">about {formatTntTons(energyTonsTnt(r.m))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {(pa.warning || pb.warning) && <p className="mt-3 text-sm text-warn">{pa.warning ?? pb.warning}</p>}
          </div>
        ) : (
          <p className="text-muted">Enter two valid magnitudes to see the comparison.</p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={share}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm hover:border-accent"
        >
          {copied === 'ok' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
          {copied === 'ok' ? 'Link copied' : 'Copy link to this comparison'}
        </button>
        {copied === 'failed' && (
          <span role="status" className="text-sm text-muted">
            Could not copy automatically. Copy the address from your browser bar.
          </span>
        )}
      </div>

      <details className="mt-5 text-sm">
        <summary className="cursor-pointer text-accent">How this is calculated, and its limits</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
          <li>Ground-motion amplitude ratio = 10 raised to the magnitude difference.</li>
          <li>
            Radiated energy uses the Gutenberg-Richter relation log10(E) = 1.5 × M + 4.8, with E in joules, so the energy ratio is 10 raised
            to 1.5 times the difference.
          </li>
          <li>One ton of TNT is taken as 4.184 × 10^9 joules. The TNT figure is only a way to picture the scale.</li>
          <li>
            This compares sources, not damage. Shaking at a place depends on depth, distance, local geology and how buildings are built. A
            deep magnitude 7 can shake less than a shallow magnitude 6.
          </li>
          <li>
            Energy is an approximation and applies best to moment magnitude. Other magnitude types can differ for the same earthquake.
          </li>
        </ul>
      </details>
    </div>
  );
}

function headline(a: number, b: number, energy: number, amp: number): string {
  if (a === b) return `Earthquakes of the same magnitude (M${a.toFixed(1)}) release the same amount of energy.`;
  const [big, small] = a > b ? [a, b] : [b, a];
  const e = a > b ? energy : 1 / energy;
  const m = a > b ? amp : 1 / amp;
  return `A magnitude ${big.toFixed(1)} earthquake releases about ${formatRatio(e)} times more energy than a magnitude ${small.toFixed(
    1,
  )} earthquake, and its ground motion is about ${formatRatio(m)} times larger.`;
}

function Field({
  id,
  label,
  help,
  value,
  onChange,
  parsed,
}: {
  id: string;
  label: string;
  help: string;
  value: string;
  onChange: (v: string) => void;
  parsed: Parsed;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={parsed.error ? true : undefined}
        aria-describedby={`${id}-help${parsed.error ? ` ${id}-err` : ''}`}
        className={`mt-1 w-full rounded-lg border bg-bg px-3 py-2 tabular-nums ${parsed.error ? 'border-danger' : 'border-border'}`}
      />
      <p id={`${id}-help`} className="mt-1 text-xs text-muted">
        {help}
      </p>
      {parsed.error && (
        <p id={`${id}-err`} className="mt-1 text-sm text-danger">
          {parsed.error}
        </p>
      )}
    </div>
  );
}
