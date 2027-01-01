import { describe, expect, it } from 'vitest';
import { render } from '../../entry-server';

const text = async (path: string) => {
  // Load the page's code first (the route lookup does not read the query string).
  await render(path.split('?')[0]!);
  const html = await render(path);
  return html
    .slice(html.indexOf('<main'), html.indexOf('</main>'))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
};

describe('batch t07 pages render in their language', () => {
  it('Moon on your birthday', async () => {
    const es = await text('/es/fase-lunar-de-mi-cumpleanos?d=1990-06-15');
    if (process.env.T07_DUMP) console.log(es);
    expect(es).toMatch(/15 de junio de 1990: /);
    expect(es).toMatch(/Esta fecha cae \d+ días? (antes|después) de la luna (nueva|llena) del/);
    expect(es).toMatch(/Preguntas frecuentes/);
    const de = await text('/de/mondphase-geburtstag?d=2000-02-29');
    if (process.env.T07_DUMP) console.log(de);
    expect(de).toMatch(/29\. Februar 2000: /);
    expect(de).toMatch(/Der Mond war [\d.]+ km entfernt/);
    const en = await text('/moon-phase-on-my-birthday?d=1990-06-15');
    expect(en).toMatch(/June 15, 1990: /);
    expect(en).toMatch(/Born \d+ days? (after|before) the (new|full) Moon of/);
    for (const t of [es, de, en]) expect(t).not.toMatch(/undefined|NaN/);
  }, 60000);

  it('the nearest stars', async () => {
    const fr = await text('/fr/etoiles-les-plus-proches?place=paris');
    if (process.env.T07_DUMP) console.log(fr);
    expect(fr).toMatch(/Les 27, du plus proche au plus lointain/);
    expect(fr).toMatch(/Depuis Paris, vous pouvez en voir \d+ sans télescope/);
    const pt = await text('/pt/estrelas-mais-proximas?place=sao-paulo');
    if (process.env.T07_DUMP) console.log(pt);
    expect(pt).toMatch(/Alfa Centauri \(com Próxima\)/);
    const en = await text('/nearest-stars?place=new-york');
    expect(en).toMatch(/From New York you can see \d+ of them without a telescope/);
    for (const t of [fr, pt, en]) expect(t).not.toMatch(/undefined|NaN/);
  }, 60000);

  it('the other pages show their translated heading', async () => {
    const pages: [string, RegExp][] = [
      ['/pt/ceu-do-dia-que-nasci?d=1990-06-15&t=21:00&place=sao-paulo', /O céu noturno no dia do seu aniversário/],
      ['/de/sternenhimmel-diesen-monat', /Der Sternenhimmel diesen Monat/],
      ['/es/eclipses-pasados', /Eclipses pasados vistos desde mi ciudad/],
      ['/fr/conjonctions-planetaires', /Calendrier des conjonctions planétaires/],
      ['/es/capa-de-ozono', /El agujero de ozono, año a año/],
    ];
    for (const [p, re] of pages) {
      const t = await text(p);
      if (process.env.T07_DUMP) console.log(t);
      expect(t, p).toMatch(re);
      expect(t, p).not.toMatch(/undefined|NaN/);
    }
  }, 60000);
});
