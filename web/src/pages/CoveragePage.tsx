import { Link } from 'react-router-dom';
import { CheckCircle2, CircleDashed, CircleDot } from 'lucide-react';
import { DIVISIONS, type Division } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';

const PHASES: Record<number, string> = {
  1: 'Phase 1: core platform',
  2: 'Phase 2: first functional divisions',
  3: 'Phase 3: intelligence layer',
  4: 'Phase 4: scientific expansion',
  5: 'Phase 5: advanced capabilities',
  7: 'Phase 7: continuous improvement',
};

function StatusLabel({ d }: { d: Division }) {
  if (d.status === 'live') {
    return (
      <span className="inline-flex items-center gap-1.5 text-ok">
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Live
      </span>
    );
  }
  if (d.status === 'partial') {
    return (
      <span className="inline-flex items-center gap-1.5 text-accent">
        <CircleDot className="h-4 w-4" aria-hidden="true" /> Partly live
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-muted">
      <CircleDashed className="h-4 w-4" aria-hidden="true" /> Planned
    </span>
  );
}

export default function CoveragePage() {
  usePageTitle('What is covered today');
  const available = DIVISIONS.filter((d) => d.status !== 'planned');
  const planned = DIVISIONS.filter((d) => d.status === 'planned');

  return (
    <div className="max-w-6xl">
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Coverage' }]}
        title="What is covered today"
        lede={
          <>
            The platform is designed around {DIVISIONS.length} scientific divisions and is being built one at a time, with real data for
            each. This page is the honest status: nothing listed as live here is simulated.
          </>
        }
      />

      <section aria-labelledby="board-heading">
        <h2 id="board-heading" className="sr-only">
          All divisions at a glance
        </h2>
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-5">
          {DIVISIONS.map((d) => (
            <li key={d.slug}>
              <a
                href={`#${d.slug}`}
                className={`flex h-full flex-col justify-between rounded-md p-3 no-underline ${
                  d.status === 'planned'
                    ? 'border border-dashed border-border text-muted hover:border-muted hover:text-text'
                    : 'paper text-[#0a1020] hover:text-[#0a1020]'
                }`}
              >
                <span className="text-sm">{d.number}</span>
                <span className="mt-3 block font-display text-[1.05rem] leading-tight">{d.name.split(',')[0]}</span>
                <span className={`mt-2 text-xs ${d.status === 'planned' ? '' : 'font-bold text-trace'}`}>
                  {d.status === 'live' ? 'Live' : d.status === 'partial' ? 'Partly live' : `Planned, phase ${d.targetPhase}`}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      <h2 className="mt-14 text-3xl">Available now</h2>
      <ul className="mt-4">
        {available.map((d) => (
          <li key={d.slug} id={d.slug} className="scroll-mt-24 border-t border-border py-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-2xl">
                {d.number}. {d.name}
              </h3>
              <StatusLabel d={d} />
            </div>
            <p className="mt-1 text-muted">{d.summary}</p>
            <p className="mt-2 text-sm">What you can do now:</p>
            <ul className="list-disc pl-5 text-sm text-muted">
              {d.liveFeatures.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            {d.href && (
              <p className="mt-2">
                <Link to={d.href}>Open</Link>
              </p>
            )}
            <p className="mt-2 text-xs text-muted">
              Not yet part of this division: the rest of its planned scope (see the roadmap phase below for when it is targeted).
            </p>
          </li>
        ))}
      </ul>

      <h2 className="mt-14 text-3xl">Planned, not available yet</h2>
      <p className="mt-1 text-sm text-muted">
        Phases are targets, not promises. Each division ships only when it can show real, sourced data.
      </p>
      <div
        className="mt-3 overflow-x-auto rounded-xl border border-border"
        role="region"
        aria-label="Planned divisions table, scrollable"
        tabIndex={0}
      >
        <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
          <caption className="sr-only">Planned scientific divisions and their target roadmap phase</caption>
          <thead className="bg-surface-2 text-muted">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                Division
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Status
              </th>
              <th scope="col" className="px-3 py-2 font-medium">
                Target
              </th>
            </tr>
          </thead>
          <tbody>
            {planned.map((d) => (
              <tr key={d.slug} id={d.slug} className="scroll-mt-24 border-t border-border bg-surface align-top">
                <th scope="row" className="px-3 py-2 font-normal">
                  <span className="font-medium">
                    {d.number}. {d.name}
                  </span>
                  <span className="block text-muted">{d.summary}</span>
                </th>
                <td className="px-3 py-2">
                  <StatusLabel d={d} />
                </td>
                <td className="px-3 py-2 text-muted">{PHASES[d.targetPhase] ?? `Phase ${d.targetPhase}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
