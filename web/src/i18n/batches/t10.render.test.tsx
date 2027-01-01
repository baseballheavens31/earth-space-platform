import { describe, expect, it } from 'vitest';
import { render } from '../../entry-server';
import { T10_PAGES } from './t10Messages';

describe('batch t10 pages render', () => {
  it('draws each translated page with its own heading and language', async () => {
    for (const msgs of T10_PAGES)
      for (const l of ['en', 'es', 'pt', 'de', 'fr'] as const) {
        const html = await render(msgs[l].path);
        const title = (msgs[l] as unknown as { title: string }).title;
        expect(html, msgs[l].path).toContain(title.replace(/&/g, '&amp;').replace(/'/g, '&#x27;'));
      }
  }, 120_000);
});
