import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { T02_TWINS } from './t02';
import { T02_MESSAGES } from './t02Meta';
import DewPointPage from '../../pages/DewPointPage';
import CloudTypesPage from '../../pages/CloudTypesPage';
import ClimateNormalsPage from '../../pages/ClimateNormalsPage';
import DayNightMapPage from '../../pages/DayNightMapPage';
import CosmicTimelinePage from '../../pages/CosmicTimelinePage';
import CometsPage from '../../pages/CometsPage';
import DeepSkyTonightPage from '../../pages/DeepSkyTonightPage';
import DarkSkyPlacesPage from '../../pages/DarkSkyPlacesPage';
import DidYouFeelItPage from '../../pages/DidYouFeelItPage';
import CoralBleachingPage from '../../pages/CoralBleachingPage';

const PAGES: Record<string, () => JSX.Element> = {
  '/dew-point': DewPointPage, '/cloud-types': CloudTypesPage, '/climate-normals': ClimateNormalsPage, '/day-night-map': DayNightMapPage,
  '/cosmic-timeline': CosmicTimelinePage, '/comets': CometsPage, '/deep-sky-tonight': DeepSkyTonightPage, '/dark-sky-places': DarkSkyPlacesPage,
  '/did-you-feel-it': DidYouFeelItPage, '/coral-bleaching': CoralBleachingPage,
};
afterEach(cleanup);
beforeEach(() => { vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline')))); });

describe('batch t02 pages render in their language', () => {
  for (const t of T02_TWINS) for (const l of ['en', 'es', 'pt', 'de', 'fr'] as const) {
    it(`${t[l]}`, async () => {
      const P = PAGES[t.en]!;
      render(<MemoryRouter initialEntries={[`${t[l]}?place=madrid`]}><Routes><Route path={t[l]} element={<P />} /></Routes></MemoryRouter>);
      const msgs = Object.values(T02_MESSAGES).find((x) => x.en.path === t.en)!;
      await waitFor(() => expect(document.querySelector('h1')?.textContent).toBe(msgs[l].title));
      const text = document.body.textContent ?? '';
      expect(text).not.toMatch(/undefined|NaN|\[object/);
      // Offline in tests: pages that fetch show their error state, in the page's language.
      if (l !== 'en') expect(text).not.toMatch(/Try again|Loading|Questions people ask/);
    });
  }
});
