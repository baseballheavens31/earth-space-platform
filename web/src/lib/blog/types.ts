/** One blog post: a plain-language explainer that answers one question and links into the live tools. */
export interface BlogSource {
  label: string;
  url: string;
}

export interface BlogPost {
  /** Address after /blog/: the main keyword, lowercase and hyphenated. Permanent once published. */
  slug: string;
  /** Search title (under about 60 characters). */
  title: string;
  /** The heading on the page. */
  h1: string;
  /** Search description (about 150 characters). */
  description: string;
  /** The answer in one or two sentences, shown first. */
  answer: string;
  /** The body in a small markdown: "## Heading", paragraphs, "- " bullets, "1. " steps, [links](/path). */
  body: string;
  faq: { q: string; a: string }[];
  /** Live pages on this site that answer the reader's next question. */
  tools: { to: string; label: string; why: string }[];
  sources: BlogSource[];
  /** Other posts' slugs. */
  related: string[];
  /** Extra words site search should match. */
  also: string[];
  topic: 'Weather' | 'Moon' | 'Sky' | 'Space';
  published: string; // YYYY-MM-DD
  checked: string; // YYYY-MM-DD, when the facts were last checked
}
