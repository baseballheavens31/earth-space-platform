import { describe, expect, it } from 'vitest';
import { render } from '../entry-server';

const text = async (path: string) => {
  const html = await render(path);
  return html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
};

describe('constellation page', () => {
  it('shows tonight, the hop, the star table and deep-sky objects', async () => {
    const t = await text('/constellations/orion?place=new-york');
    expect(t).toMatch(/Orion constellation/);
    expect(t).toMatch(/Tonight from New York/);
    expect(t).toMatch(/594 square degrees, the 26th largest of the 88/);
    expect(t).toMatch(/Bordering constellations Eridanus , Gemini , Lepus , Monoceros , Taurus/);
    expect(t).toMatch(/Ptolemy’s Almagest/);
    expect(t).toMatch(/Rigel 0\.2 blue-white about 860 light years/);
    expect(t).toMatch(/M42 Orion Nebula/);
    // The famous ones start from the Belt, not from the brightest star.
    expect(t).toMatch(/How to find Orion Look for Orion’s Belt: three stars/);
    const cas = await text('/constellations/cassiopeia');
    expect(cas).toMatch(/Best evening month November/);
    expect(cas).toMatch(/five bright stars in a W/);
    expect(t).not.toMatch(/undefined|NaN|-0\.0/);
  }, 60000);
  it('handles faint and far-southern ones', async () => {
    const mensa = await text('/constellations/mensa');
    expect(mensa).toMatch(/None of its stars is brighter than magnitude 5/);
    const crux = await text('/constellations/crux?place=new-york');
    expect(crux).toMatch(/None of it rises from here\. It can be seen from south of 34° N\./);
    expect(crux).toMatch(/Jewel Box/);
    const lynx = await text('/constellations/lynx');
    expect(lynx).toMatch(/about 16° from Castor/);
  }, 60000);
  it('speaks the page’s language', async () => {
    const de = await text('/de/sternbilder/crux?place=new-york');
    expect(de).toMatch(/Benachbarte Sternbilder/);
    expect(de).toMatch(/Offener Sternhaufen/);
    expect(de).toMatch(/Heute Nacht von New York aus/);
    const fr = await text('/fr/constellations/ursa-minor?place=new-york');
    expect(fr).toMatch(/Constellations voisines/);
    expect(fr).toMatch(/ne se couche jamais/);
    expect(fr).toMatch(/Prolongez la ligne de Merak à Dubhe/);
    for (const t of [de, fr]) expect(t).not.toMatch(/undefined|NaN/);
  }, 60000);
});
