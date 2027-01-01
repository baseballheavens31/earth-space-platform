/**
 * Batch t03: the translated pages with their data loaded (fetch answered from small fixtures), so the
 * sentences they work out from the data are checked in every language.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import type { ComponentType } from 'react';
import { MemoryRouter } from 'react-router-dom';
import ElNinoPage from '../../pages/ElNinoPage';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

type Route = [RegExp, unknown];
/** Answers fetch from the first route whose pattern matches the address. */
function serve(routes: Route[]) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      const hit = routes.find(([re]) => re.test(url));
      if (!hit) return new Response('not found', { status: 404 });
      return new Response(JSON.stringify(hit[1]), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }),
  );
}
const cached = (id: string, body: unknown) => [{ dataset_id: id, source_url: 'test', fetched_at: new Date().toISOString(), body }];

async function page(Page: ComponentType, path: string, ready: RegExp) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Page />
    </MemoryRouter>,
  );
  await screen.findAllByText(ready, undefined, { timeout: 4000 }).catch((e) => { console.log("BODY:", document.body.textContent); throw e; });
  return document.body.textContent!.replace(/\s+/g, ' ');
}

const ONI = ['SEAS YR TOTAL ANOM', ' DJF 2016 29.0 2.5', ' JFM 2016 28.6 2.1', ' SON 2026 27.4 0.9', ' OND 2026 27.6 1.2', ' NDJ 2026 27.7 1.3']
  .map((l) => l.replace(/ (\d{4}) /, '  $1   '))
  .join('\n');
const WEEKLY = ['02DEC2026     24.9 1.9     27.0 1.6     28.1 1.4     29.5 0.7', '09DEC2026     25.0 1.8     27.1 1.6     28.2 1.6     29.6 0.8'].join('\n');
const DISCUSSION =
  '<p>ENSO Alert System Status: <a href="#">El Niño Advisory</a></p><p><strong>Synopsis: El Niño is expected to continue into spring.</strong></p><p>issued by CLIMATE PREDICTION CENTER 11 December 2026</p>';
const ENSO = cached('cpc-enso', { oni: ONI, weekly: WEEKLY, discussion: DISCUSSION });

describe('El Niño page in each language', () => {
  const cases: [string, RegExp, RegExp[]][] = [
    ['/el-nino', /Strong El Niño/, [/NOAA status: El Niño Advisory\./, /\+1\.6 °C/, /Dec–Feb 2016/]],
    ['/es/fenomeno-el-nino', /El Niño fuerte/, [/Estado según la NOAA: aviso de El Niño\./, /\+1,6 °C/, /11 de diciembre de 2026/, /dic–feb 2016/]],
    ['/pt/fenomeno-el-nino', /El Niño forte/, [/Status da NOAA: alerta de El Niño\./, /em inglês/, /\(agora\)/]],
    ['/de/el-nino', /Starker El Niño/, [/Status laut NOAA: El-Niño-Warnung\./, /11\. Dezember 2026/, /Die stärksten El-Niño-Episoden/]],
    ['/fr/el-nino', /El Niño fort/, [/Statut selon la NOAA : alerte El Niño\./, /déc\.–févr\. 2016/, /Questions fréquentes/]],
  ];
  for (const [path, ready, want] of cases)
    it(path, async () => {
      serve([[/provider_cache/, ENSO]]);
      const t = await page(ElNinoPage, path, ready);
      for (const w of want) expect(t).toMatch(w);
      expect(t).not.toMatch(/undefined|NaN/);
    });
});
