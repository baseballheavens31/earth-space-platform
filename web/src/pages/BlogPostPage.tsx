import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { BlogBody } from '../components/blog/BlogBody';
import { usePageTitle } from '../hooks/usePageTitle';
import { BLOG_PATH, postBySlug, postPath } from '../lib/blog';
import NotFound from './NotFound';

const dateText = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));

export default function BlogPostPage() {
  const { slug = '' } = useParams();
  const post = postBySlug(slug);
  usePageTitle(post ? post.title : null);
  if (!post) return <NotFound />;
  const related = post.related.map(postBySlug).filter((p) => p !== undefined);

  return (
    <article>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Blog', to: BLOG_PATH }, { label: post.h1.replace(/\?$/, '') }]}
        title={post.h1}
      >
        <p className="mt-4 text-sm text-muted">
          {post.topic} · Published <time dateTime={post.published}>{dateText(post.published)}</time>
          {post.checked !== post.published && (
            <>
              {' '}
              · Facts checked <time dateTime={post.checked}>{dateText(post.checked)}</time>
            </>
          )}
        </p>
      </PageHeader>

      <section aria-labelledby="quick-answer" className="max-w-prose rounded-2xl border border-border bg-surface px-5 py-4">
        <h2 id="quick-answer" className="text-sm font-semibold uppercase tracking-wide text-muted">
          Quick answer
        </h2>
        <p className="mt-2 text-xl leading-relaxed">{post.answer}</p>
      </section>

      <div className="mt-8">
        <BlogBody body={post.body} />
      </div>

      <section aria-labelledby="try-live" className="mt-12 max-w-prose">
        <h2 id="try-live" className="text-3xl">
          See it live
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {post.tools.map((t) => (
            <li key={t.to} className="rounded-2xl border border-border bg-surface px-4 py-3">
              <Link to={t.to} className="font-semibold">
                {t.label}
              </Link>
              <p className="mt-1 text-sm text-muted">{t.why}</p>
            </li>
          ))}
        </ul>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="more-posts" className="mt-12 max-w-prose">
          <h2 id="more-posts" className="text-3xl">
            Keep reading
          </h2>
          <ul className="mt-4 space-y-2">
            {related.map((r) => (
              <li key={r.slug}>
                <Link to={postPath(r)}>{r.h1}</Link>
              </li>
            ))}
            <li>
              <Link to={BLOG_PATH}>Every post on the blog</Link>
            </li>
          </ul>
        </section>
      )}

      <section aria-labelledby="post-sources" className="mt-12 max-w-prose text-sm text-muted">
        <h2 id="post-sources" className="text-xl text-text">
          Sources
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {post.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3">
          Facts last checked {dateText(post.checked)}. Spotted something out of date? See <Link to="/methodology">how we source our data</Link>.
        </p>
      </section>
    </article>
  );
}
