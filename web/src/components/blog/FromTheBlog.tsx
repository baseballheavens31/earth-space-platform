import { Link } from 'react-router-dom';
import { POSTS, postPath } from '../../lib/blog';

/** On a tool page, the blog posts that explain its subject (posts list the tools they link to). English pages only. */
export function FromTheBlog({ path }: { path: string }) {
  const posts = POSTS.filter((p) => p.tools.some((t) => t.to === path)).slice(0, 4);
  if (!posts.length) return null;
  return (
    <section aria-labelledby="from-the-blog" className="mt-12 max-w-prose">
      <h2 id="from-the-blog" className="text-2xl">
        Explained on the blog
      </h2>
      <ul className="mt-3 space-y-2">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link to={postPath(p)}>{p.h1}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
