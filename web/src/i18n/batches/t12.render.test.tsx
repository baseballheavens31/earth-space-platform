import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import WaterCyclePage from '../../pages/WaterCyclePage';
import WindForecastPage from '../../pages/WindForecastPage';
import YellowstonePage from '../../pages/YellowstonePage';
import WidgetsPage from '../../pages/WidgetsPage';
import WebbImagesPage from '../../pages/WebbImagesPage';
import { T12_TWINS } from './t12';

afterEach(cleanup);
beforeEach(() => {
  // No network in tests: live sections show their error state, which must be translated too.
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.reject(new Error('offline'))),
  );
});

const PAGE = {
  '/water-cycle': WaterCyclePage,
  '/wind-forecast': WindForecastPage,
  '/yellowstone': YellowstonePage,
  '/widgets': WidgetsPage,
  '/webb-images': WebbImagesPage,
} as const;

const at = (path: string, Page: () => JSX.Element) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="*" element={<Page />} />
      </Routes>
    </MemoryRouter>,
  );

// English words that only an untranslated sentence would contain.
const ENGLISH = /\b(the|and|with|from|your|Try again|Loading|unavailable)\b/;

describe('translated pages of batch t12 render in their language', () => {
  for (const t of T12_TWINS)
    for (const l of ['es', 'pt', 'de', 'fr'] as const)
      it(t[l]!, async () => {
        at(t[l]!, PAGE[t.en as keyof typeof PAGE]);
        expect(screen.getByRole('heading', { level: 1 }).textContent).not.toMatch(ENGLISH);
        await waitFor(() => expect(document.body.textContent).not.toMatch(/Loading|Cargando|Carregando|wird geladen|Chargement/), { timeout: 3000 });
        // Proper names and ESA's English release texts aside, no English sentence is left on the page.
        const text = [...document.querySelectorAll('h1, h2, h3, p, li, th, td, button, label, dt, dd')]
          .filter((e) => !e.closest('[lang="en"]') && !e.querySelector('[lang="en"]'))
          .map((e) => e.textContent ?? '')
          .filter((s) => ENGLISH.test(s) && !/Old Faithful|Yellowstone Volcano Observatory|Water Science School|National Park Service|Volcano Hazards|Water cycle|Planetary Now|NASA JPL/.test(s));
        expect(text).toEqual([]);
      });
});

describe('computed sentences with data', () => {
  const json = (body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));

  it('wind: windiest hour in km/h, Beaufort name and compass point in Spanish', async () => {
    const start = Math.floor(Date.now() / 3_600_000) * 3_600_000 - 3 * 86_400_000;
    const time = Array.from({ length: 144 }, (_, i) => new Date(start + i * 3_600_000).toISOString().slice(0, 16));
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        json({
          hourly: {
            time,
            wind_speed_10m: time.map((_, i) => (i === 80 ? 40 : 10)),
            wind_gusts_10m: time.map((_, i) => (i === 80 ? 80 : 20)),
            wind_direction_10m: time.map(() => 315),
          },
        }),
      ),
    );
    at('/es/prevision-del-viento?lat=48.8566&lon=2.3522&name=Par%C3%ADs', WindForecastPage);
    await waitFor(() => expect(document.querySelector('#sum-heading')?.textContent).toMatch(/^Más viento: .+, 40 km\/h con rachas de 80$/));
    expect(document.querySelector('#sum-heading + p')?.textContent).toBe(
      'Viento del NO: brisa fresca (fuerza 5 en la escala de Beaufort). Rachas así de fuertes pueden derribar ramas y provocar cortes de luz.',
    );
  });

  it('Yellowstone: alert level and quake count in German', async () => {
    const now = Date.now();
    const quake = (i: number, mag: number, hoursAgo: number) => ({
      type: 'Feature',
      id: `uu${i}`,
      properties: { mag, place: '12 km NE of West Yellowstone, Montana', time: now - hoursAgo * 3_600_000, type: 'earthquake', magType: 'ml' },
      geometry: { type: 'Point', coordinates: [-110.9, 44.7, 7.2] },
    });
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) =>
        String(url).includes('getMonitoredVolcanoes')
          ? json([{ vnum: '325010', volcano_name: 'Yellowstone', alert_level: 'NORMAL', color_code: 'GREEN', sent_unixtime: 1_700_000_000 }])
          : json({ type: 'FeatureCollection', features: [quake(1, 2.4, 3), quake(2, 1.1, 30), quake(3, 0.8, 200)] }),
      ),
    );
    at('/de/yellowstone-vulkan', YellowstonePage);
    await waitFor(() => expect(document.querySelector('#sum-heading')?.textContent).toBe('Warnstufe: normal, Farbcode für die Luftfahrt: Grün'));
    expect(document.querySelector('#sum-heading + p')?.textContent).toBe(
      'Der Vulkan ist in seinem üblichen ruhigen Zustand und bricht nicht aus. 3 Erdbeben in den letzten 30 Tagen (2 in der letzten Woche), das stärkste mit Magnitude 2,4 vor 3 Stunden. Yellowstone hat normalerweise 1500 bis 2500 im Jahr.',
    );
    expect(screen.getAllByRole('listitem').some((li) => li.textContent === 'Magnitude 2,4, 12 km NO von West Yellowstone, Montana, vor 3 Stunden, 7 km tief.')).toBe(true);
  });
});
