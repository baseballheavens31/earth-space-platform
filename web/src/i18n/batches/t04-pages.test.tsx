import { describe, expect, it } from 'vitest';
import { render } from '../../entry-server';
import { T04_MESSAGES } from './t04Messages';
import { T04_WORDS } from './t04-shared';

const text = async (path: string) => {
  const html = await render(path);
  return html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
};
const plain = (s: string) => s.replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ');

describe('translation batch t04 pages', () => {
  it('render in their language with title, FAQ and no English chrome', async () => {
    for (const msgs of Object.values(T04_MESSAGES))
      for (const l of ['es', 'pt', 'de', 'fr'] as const) {
        const m = msgs[l] as { path: string; title: string; faq: { q: string }[] };
        const t = plain(await text(m.path));
        expect(t, m.path).toContain(plain(m.title));
        expect(t, m.path).toContain(T04_WORDS[l].faqHeading);
        expect(t, m.path).toContain(plain(m.faq[0]!.q));
        expect(t, m.path).not.toMatch(/undefined|NaN|Questions people ask|Try again/);
      }
  }, 120000);
});
