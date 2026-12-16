/** Brand mark: a single seismograph burst on a baseline, matching the home page timeline. */
export function LogoMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <rect x="0.5" y="0.5" width="31" height="31" rx="7" fill="var(--color-paper)" />
      <path
        d="M3 16h7l2-5 2.5 13 3-19 2.5 15 2-7 1.5 3H29"
        fill="none"
        stroke="var(--color-trace)"
        strokeWidth="2.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
