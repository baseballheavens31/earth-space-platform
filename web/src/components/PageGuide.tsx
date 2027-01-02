import { BlogBody } from './blog/BlogBody';
import { PAGE_GUIDES } from '../lib/pageGuides';

/** A reading guide under a live-data page (English pages): how to read the numbers and what to do. */
export function PageGuide({ path }: { path: string }) {
  const g = PAGE_GUIDES[path];
  if (!g) return null;
  return (
    <section aria-labelledby="page-guide" className="mt-14">
      <h2 id="page-guide" className="max-w-prose text-3xl">
        {g.heading}
      </h2>
      <div className="mt-4 [&_h2]:!text-2xl">
        <BlogBody body={g.body} />
      </div>
    </section>
  );
}
