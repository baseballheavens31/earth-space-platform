import type { ReactNode } from 'react';
import { CONTACT_EMAIL } from '../../lib/config';

/** Date these pages last changed in substance. Update it with any change to what they say. */
export const LEGAL_UPDATED = '26 December 2026';

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-10 max-w-prose">
      <h2 id={id} className="text-2xl">
        {title}
      </h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

/** "Write to …" sentence, or nothing while there is no mailbox. */
export function ContactLine({ before }: { before: string }) {
  if (!CONTACT_EMAIL) return null;
  return (
    <p>
      {before} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
    </p>
  );
}

export function Updated() {
  return <p className="mt-12 text-sm text-muted">Last updated {LEGAL_UPDATED}.</p>;
}
