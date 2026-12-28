import type { ReactNode } from 'react';
import { ParentLink } from '../lib/pageLinks';
import { Breadcrumbs, type Crumb } from './Breadcrumbs';

/** One header for every inner page: breadcrumbs, a display-face title and a short lede. */
export function PageHeader({
  crumbs,
  title,
  lede,
  children,
}: {
  crumbs: Crumb[];
  title: ReactNode;
  lede?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="pb-8 pt-2">
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-4 max-w-4xl text-4xl leading-[1.05] sm:text-6xl">{title}</h1>
      {lede && <div className="mt-4 max-w-2xl text-lg text-muted">{lede}</div>}
      <ParentLink />
      {children}
    </header>
  );
}
