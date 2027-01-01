import { useId, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Share2 } from 'lucide-react';
import { compareMagnitudes, energyJoules, energyTonsTnt, formatEnergyJoules, formatRatio, formatTntTons, magnitudeClass } from '@esi/core';
import { MAGNITUDE_CALC_EN, type MagnitudeCalculatorWords } from '../i18n/messages/magnitude';

interface Parsed {
  value: number | null;
  error: string | null;
  warning: string | null;
}

export function parseMagnitudeInput(raw: string, w: MagnitudeCalculatorWords = MAGNITUDE_CALC_EN): Parsed {
  const s = w.commaDecimal ? raw.trim().replace(',', '.') : raw.trim();
  if (s === '') return { value: null, error: w.errEmpty, warning: null };
  const n = Number(s);
  if (!Number.isFinite(n)) return { value: null, error: w.errNumber, warning: null };
  if (n < 0) return { value: null, error: w.errNegative, warning: null };
  if (n > 10) return { value: null, error: w.errTooBig, warning: null };
  return {
    value: n,
    error: null,
    warning: n > 9.5 ? w.warnHypothetical : null,
  };
}

/** Number formats for the calculator in a language other than English (English keeps the core formats). */
function localFormats(w: MagnitudeCalculatorWords, intl: string) {
  const nf = (n: number, d: number) => new Intl.NumberFormat(intl, { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
  const sci = (x: number) => {
    const exp = Math.floor(Math.log10(x));
    return `${nf(x / Math.pow(10, exp), 1)} × 10^${exp}`;
  };
  return {
    mag: (m: number) => nf(m, 1),
    ratio: (r: number) => (!Number.isFinite(r) ? w.notDefined : r === 1 ? '1' : r >= 1e6 || r < 1e-3 ? sci(r) : r >= 100 ? nf(Math.round(r), 0) : nf(r, r >= 10 ? 1 : 2)),
    joules: (j: number) => (!Number.isFinite(j) ? w.notDefined : `${sci(j)} J`),
    tnt: (t: number) =>
      !Number.isFinite(t)
        ? w.notDefined
        : t < 1
          ? w.tnt.kg(nf(t * 1000, 0))
          : t < 1000
            ? w.tnt.t(nf(t, t < 10 ? 1 : 0))
            : t < 1e6
              ? w.tnt.kt(nf(t / 1000, t < 1e4 ? 1 : 0))
              : t < 1e9
                ? w.tnt.mt(nf(t / 1e6, t < 1e7 ? 1 : 0))
                : w.tnt.gt(nf(t / 1e9, 1)),
  };
}
const EN_FORMATS = { mag: (m: number) => m.toFixed(1), ratio: formatRatio, joules: formatEnergyJoules, tnt: formatTntTons };

function clampParam(v: string | null, fallback: string): string {
  return v !== null && v.length <= 6 ? v : fallback;
}

/** `words` and `intl`: the page's language (English by default). */
export function MagnitudeCalculator({ words: w = MAGNITUDE_CALC_EN, intl = 'en-US' }: { words?: MagnitudeCalculatorWords; intl?: string } = {}) {
  const id = useId();
  const fmt = useMemo(() => (w === MAGNITUDE_CALC_EN ? EN_FORMATS : localFormats(w, intl)), [w, intl]);
  const [sp, setSp] = useSearchParams();
  const [a, setA] = useState(() => clampParam(sp.get('a'), '7.0'));
  const [b, setB] = useState(() => clampParam(sp.get('b'), '6.0'));
  const [copied, setCopied] = useState<'ok' | 'failed' | null>(null);

  const pa = useMemo(() => parseMagnitudeInput(a, w), [a, w]);
  const pb = useMemo(() => parseMagnitudeInput(b, w), [b, w]);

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
          label={w.labelA}
          help={w.helpA}
          value={a}
          onChange={(v) => {
            setA(v);
            sync(v, b);
          }}
          parsed={pa}
        />
        <Field
          id={`${id}-b`}
          label={w.labelB}
          help={w.helpB}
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
            <p className="text-lg font-semibold">{headline(pa.value, pb.value, cmp.energyRatio, cmp.amplitudeRatio, w, fmt)}</p>

            <div className="mt-4 overflow-x-auto" role="region" aria-label={w.tableRegion} tabIndex={0}>
              <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
                <caption className="sr-only">{w.tableCaption}</caption>
                <thead className="text-muted">
                  <tr>
                    <th scope="col" className="py-2 pr-4 font-medium">
                      {w.cols[0]}
                    </th>
                    <th scope="col" className="py-2 pr-4 font-medium">
                      {w.cols[1]}
                    </th>
                    <th scope="col" className="py-2 pr-4 font-medium">
                      {w.cols[2]}
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      {w.cols[3]}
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
                        {r.name}: M{fmt.mag(r.m)}
                      </th>
                      <td className="py-2 pr-4">{w.classes[magnitudeClass(r.m).id as keyof MagnitudeCalculatorWords['classes']] ?? magnitudeClass(r.m).label}</td>
                      <td className="py-2 pr-4 tabular-nums">{fmt.joules(energyJoules(r.m))}</td>
                      <td className="py-2">{w.about(fmt.tnt(energyTonsTnt(r.m)))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {(pa.warning || pb.warning) && <p className="mt-3 text-sm text-warn">{pa.warning ?? pb.warning}</p>}
          </div>
        ) : (
          <p className="text-muted">{w.prompt}</p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={share}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm hover:border-accent"
        >
          {copied === 'ok' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
          {copied === 'ok' ? w.copied : w.copy}
        </button>
        {copied === 'failed' && (
          <span role="status" className="text-sm text-muted">
            {w.copyFailed}
          </span>
        )}
      </div>

      <details className="mt-5 text-sm">
        <summary className="cursor-pointer text-accent">{w.howSummary}</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
          {w.how.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}

function headline(a: number, b: number, energy: number, amp: number, w: MagnitudeCalculatorWords, fmt: typeof EN_FORMATS): string {
  if (a === b) return w.same(fmt.mag(a));
  const [big, small] = a > b ? [a, b] : [b, a];
  const e = a > b ? energy : 1 / energy;
  const m = a > b ? amp : 1 / amp;
  return w.compare(fmt.mag(big), fmt.mag(small), fmt.ratio(e), fmt.ratio(m));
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
