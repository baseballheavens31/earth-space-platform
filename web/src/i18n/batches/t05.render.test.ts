import { describe, expect, it } from 'vitest';
import { render } from '../../entry-server';

const text = async (path: string) => {
  const html = await render(path);
  return html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
};

describe('t05 pages render in each language', () => {
  it('leap seconds', async () => {
    expect(await text('/leap-seconds')).toMatch(/How many leap seconds have you lived through\?/);
    const es = await text('/es/segundo-intercalar');
    expect(es).toMatch(/¿Cuántos segundos intercalares has vivido\?/);
    expect(es).toMatch(/Preguntas frecuentes/);
    expect(await text('/pt/segundo-bissexto')).toMatch(/Quantos segundos bissextos você já viveu\?/);
    expect(await text('/de/schaltsekunde')).toMatch(/Wie viele Schaltsekunden haben Sie erlebt\?/);
    const fr = await text('/fr/seconde-intercalaire');
    expect(fr).toMatch(/31 déc\. 2016/);
    for (const t of [es, fr]) expect(t).not.toMatch(/undefined|NaN|Leap second/);
  }, 60000);
});
