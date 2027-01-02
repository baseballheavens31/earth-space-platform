import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { BLOG_INDEX_META, POSTS, postPath, type BlogPost } from '../lib/blog';

const TOPICS: BlogPost['topic'][] = ['Weather', 'Moon', 'Sky', 'Space'];

export default function BlogIndexPage() {
  usePageTitle(BLOG_INDEX_META.title);
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Blog' }]}
        title="Sky and weather, explained"
        lede="Short, plain answers to the questions people ask about the Moon, the planets, shooting stars and winter weather. Each one is checked against NASA, NOAA or the IAU and links to the live tool that shows it for your place."
      />
      {TOPICS.map((topic) => {
        const posts = POSTS.filter((p) => p.topic === topic);
        if (!posts.length) return null;
        const id = `topic-${topic.toLowerCase()}`;
        return (
          <section key={topic} aria-labelledby={id} className="mt-10">
            <h2 id={id} className="text-3xl">
              {topic}
            </h2>
            <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((p) => (
                <li key={p.slug} className="rounded-2xl border border-border bg-surface p-5">
                  <Link to={postPath(p)} className="font-display text-xl">
                    {p.h1}
                  </Link>
                  <p className="mt-2 text-sm text-muted">{p.answer}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
