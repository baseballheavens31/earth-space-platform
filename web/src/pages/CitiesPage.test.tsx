import { describe, expect, it } from 'vitest';
import { render } from '../entry-server';

const text = async (path: string) => {
  const html = await render(path);
  return html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
};

describe('cities hub', () => {
  it('prerenders today’s times for the biggest cities, with the day they are for', async () => {
    const t = await text('/cities');
    expect(t).toMatch(/Sunrise and sunset today in the biggest cities Times for [A-Z][a-z]+ \d{1,2}, 20\d\d, in each city’s own time zone\./);
    expect(t).toMatch(/Tokyo , Japan \d{1,2}:\d\d [AP]M \d{1,2}:\d\d [AP]M \d+h \d\dm/);
    expect(t).toMatch(/All 998 cities/);
    const de = await text('/de/staedte');
    expect(de).toMatch(/Sonnenaufgang und -untergang heute in den größten Städten Zeiten für den \d{1,2}\. [A-Z]/);
    expect(de).toMatch(/Tokio , Japan \d{1,2}:\d\d \d\d:\d\d/);
  }, 60000);
});
