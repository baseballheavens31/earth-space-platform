import { Fragment, type ReactNode } from 'react';
import { richText } from '../PageFaq';

/** "**bold**" inside a line, then [links](/path) through the FAQ's link renderer. */
function inline(s: string): ReactNode[] {
  return s.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{richText(part)}</Fragment>,
  );
}

type Block = { kind: 'h2'; text: string } | { kind: 'p'; text: string } | { kind: 'ul' | 'ol'; items: string[] };

/** The small markdown a post body is written in: "## " headings, paragraphs, "- " bullets and "1. " steps. */
export function parseBody(src: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of src.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const last = blocks[blocks.length - 1];
    if (line.startsWith('## ')) blocks.push({ kind: 'h2', text: line.slice(3) });
    else if (/^- /.test(line)) {
      if (last?.kind === 'ul') last.items.push(line.slice(2));
      else blocks.push({ kind: 'ul', items: [line.slice(2)] });
    } else if (/^\d+\. /.test(line)) {
      const text = line.replace(/^\d+\. /, '');
      if (last?.kind === 'ol') last.items.push(text);
      else blocks.push({ kind: 'ol', items: [text] });
    } else blocks.push({ kind: 'p', text: line });
  }
  return blocks;
}

/** A heading's id, so sections can be linked to. */
export const headingId = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export function BlogBody({ body }: { body: string }) {
  return (
    <div className="max-w-prose space-y-4 text-lg leading-relaxed">
      {parseBody(body).map((b, i) => {
        if (b.kind === 'h2')
          return (
            <h2 key={i} id={headingId(b.text)} className="!mt-10 text-3xl">
              {b.text}
            </h2>
          );
        if (b.kind === 'p') return <p key={i}>{inline(b.text)}</p>;
        const List = b.kind === 'ul' ? 'ul' : 'ol';
        return (
          <List key={i} className={`space-y-2 pl-6 ${b.kind === 'ul' ? 'list-disc' : 'list-decimal'}`}>
            {b.items.map((it, j) => (
              <li key={j}>{inline(it)}</li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
