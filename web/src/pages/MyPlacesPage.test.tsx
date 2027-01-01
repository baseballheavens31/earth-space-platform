import { describe, expect, it } from 'vitest';
import { render } from '../entry-server';

describe('/my-places prerender', () => {
  it('has the title, the reading state (saved places live only in the browser) and its questions', async () => {
    const html = await render('/my-places');
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    expect(main).toContain('My places');
    expect(main).toContain('Reading your saved places');
    expect(main).toContain('How do I save a place?');
    expect(main).not.toMatch(/undefined|NaN/);
  }, 60000);
});

describe('/my-places in the browser', () => {
  it('shows a card per saved place; one failing source does not blank the card; arrows reorder', async () => {
    const { cleanup, fireEvent, render: mount, screen, waitFor } = await import('@testing-library/react');
    const { MemoryRouter } = await import('react-router-dom');
    const { default: MyPlacesPage } = await import('./MyPlacesPage');
    const { createElement } = await import('react');
    localStorage.setItem(
      'esi-saved-places',
      JSON.stringify([
        { id: 'new-york', name: 'New York', lat: 40.7128, lon: -74.006 },
        { name: 'Cabin', lat: 61.2, lon: 10.4 },
      ]),
    );
    const realFetch = globalThis.fetch;
    const realIO = (window as { IntersectionObserver?: unknown }).IntersectionObserver;
    delete (window as { IntersectionObserver?: unknown }).IntersectionObserver;
    const json = (b: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(b), { status }));
    globalThis.fetch = ((url: string) => {
      const u = String(url);
      if (u.includes('aurora_at')) return json({ message: 'down' }, 500);
      if (u.includes('/v1/forecast'))
        return json({
          timezone: 'Europe/Oslo',
          current: { time: '2027-01-10T13:15', temperature_2m: 6.4, weather_code: 61 },
          hourly: { time: ['2027-01-10T13:00'], temperature_2m: [6], precipitation_probability: [0], weather_code: [61] },
          daily: {
            time: ['2027-01-10'],
            weather_code: [61],
            temperature_2m_max: [8],
            temperature_2m_min: [2],
            precipitation_sum: [0],
            precipitation_probability_max: [0],
            wind_speed_10m_max: [0],
            uv_index_max: [1],
          },
        });
      if (u.includes('/alerts/active')) return json({ type: 'FeatureCollection', features: [] });
      if (u.includes('summary')) return json({ type: 'FeatureCollection', metadata: { generated: Date.now(), title: 'test' }, features: [] });
      return json({}, 404);
    }) as typeof fetch;
    try {
      mount(createElement(MemoryRouter, { initialEntries: ['/my-places'] }, createElement(MyPlacesPage)));
      await screen.findByText('2 saved places');
      await waitFor(() => expect(document.querySelectorAll('article[data-place-card]').length).toBe(2));
      await waitFor(() => expect(screen.getAllByText(/Today: high 8 °C \(46 °F\), low 2 °C \(36 °F\)/)).toHaveLength(2));
      await waitFor(() => expect(screen.getAllByText(/Could not be loaded/).length).toBe(2)); // the aurora row of each card
      expect(screen.getByText('No active National Weather Service alerts.')).toBeTruthy();
      expect(screen.getByText(/US only: this site shows National Weather Service alerts/)).toBeTruthy();
      await waitFor(() => expect(screen.getAllByText(/0 in the past 24 hours, 0 in the past 7 days/)).toHaveLength(2));
      // The custom place takes the forecast's time zone into its links.
      await waitFor(() => expect(document.querySelector('a[href="/world-weather?lat=61.2&lon=10.4&name=Cabin&tz=Europe%2FOslo"]')).toBeTruthy());
      fireEvent.click(screen.getByRole('button', { name: 'Move Cabin up' }));
      await waitFor(() => expect(document.querySelector('article[data-place-card]')!.getAttribute('data-place-card')).toBe('Cabin'));
      expect(JSON.parse(localStorage.getItem('esi-saved-places')!)[0].name).toBe('Cabin');
      expect(screen.getByText(/Cabin moved to place 1 of 2, now the default/)).toBeTruthy();
      expect(document.activeElement?.getAttribute('aria-label')).toBe('Move Cabin down');
      fireEvent.click(screen.getAllByRole('button', { name: 'Remove Cabin from saved places' })[0]!);
      await waitFor(() => expect(document.querySelectorAll('article[data-place-card]').length).toBe(1));
      fireEvent.click(screen.getAllByRole('button', { name: 'Remove New York from saved places' })[0]!);
      await screen.findByText('No saved places yet');
    } finally {
      globalThis.fetch = realFetch;
      if (realIO) (window as { IntersectionObserver?: unknown }).IntersectionObserver = realIO;
      localStorage.clear();
      cleanup();
    }
  }, 60000);
});
