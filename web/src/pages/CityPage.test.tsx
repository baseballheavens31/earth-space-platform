import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import CityPage from './CityPage';
import CountryCitiesPage from './CountryCitiesPage';

afterEach(cleanup);
beforeEach(() => {
  // No network in tests: the weather and aurora tiles show their "not available" state.
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.reject(new Error('offline'))),
  );
});

const at = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/cities/:country/:slug" element={<CityPage />} />
        <Route path="/cities/:country" element={<CountryCitiesPage />} />
        <Route path="/es/ciudades/:country/:slug" element={<CityPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe('city page', () => {
  it('London: local time, clock change, twilight, weather tile and a day-by-day month', async () => {
    at('/cities/united-kingdom/london?month=2027-06');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('London: sunrise, sunset, Moon and sky');
    await waitFor(() =>
      expect(document.querySelector('#city-clock')?.textContent).toMatch(
        /^Local time: \d{1,2}:\d\d [AP]M, \w+day, \w+ \d+ \(UTC\+[01], (the same time as you|\d+ h( \d+ min)? (ahead of|behind) you)\)$/,
      ),
    );
    expect(document.querySelector('#city-clock-change')?.textContent).toMatch(
      /Clocks go (forward|back) on \w+ \d+, 20\d\d, at [12]:00 AM \(to [12]:00 AM\)\. Daylight saving time/,
    );
    expect(screen.getAllByText('First light').length).toBe(2);
    expect(screen.getAllByText('Solar noon').length).toBe(2);
    expect(screen.getByText(/than yesterday$/)).toBeTruthy();
    expect(screen.getByText(/^Next full moon /)).toBeTruthy();
    await waitFor(() => expect(document.querySelector('#city-weather')?.textContent).toMatch(/Not available right now/));
    const rows = document.querySelectorAll('#city-month tbody tr');
    expect(rows.length).toBe(30);
    // 21 June 2027 in London: sunrise 4:43 AM, sunset 9:21 PM (timeanddate.com), 16h 38m of daylight.
    const june21 = rows[20]!.textContent!;
    expect(june21).toMatch(/4:4\d AM \(4\d°\)/);
    expect(june21).toMatch(/9:2\d PM \(31\d°\)/);
    expect(june21).toMatch(/16 h 3\d min/);
    expect(screen.getByText(/^Days get (longer|shorter) by/)).toBeTruthy();
    expect(screen.getByText('What time zone is London in?')).toBeTruthy();
  });
  it('Tokyo: no clock changes', async () => {
    at('/cities/japan/tokyo');
    await waitFor(() =>
      expect(document.querySelector('#city-clock-change')?.textContent).toMatch(
        /^Tokyo does not change its clocks: the time stays the same all year\. Daylight saving time$/,
      ),
    );
    expect(document.querySelector('#city-clock')?.textContent).toMatch(/\(UTC\+9, [^)]*you\)$/);
  });
  it('Spanish page uses Spanish words for the new parts', async () => {
    at('/es/ciudades/spain/madrid');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Madrid: amanecer, atardecer, Luna y cielo');
    await waitFor(() => expect(document.querySelector('#city-clock')?.textContent).toMatch(/^Hora local: \d{1,2}:\d\d/));
    expect(screen.getAllByText('Primera luz').length).toBe(2);
    expect(screen.getByRole('heading', { name: 'Amanecer y atardecer en Madrid, día a día' })).toBeTruthy();
  });
});

describe('country page', () => {
  it('Japan: each city’s shortest to longest day, clocks now and questions', async () => {
    at('/cities/japan');
    const t = document.querySelector('#country-cities')!.textContent!;
    expect(t).toMatch(/Sapporo.*9h 0\dm – 15h 2\dm/);
    await waitFor(() =>
      expect(document.querySelector('#country-time-now')?.textContent).toMatch(
        /\d{1,2}:\d\d [AP]M \(UTC\+9\): .*Kobe, Kumamoto, Kyoto, Nagoya.*Tokyo, Yokohama$/,
      ),
    );
    expect(screen.getByText('Which city in Japan has the longest days?')).toBeTruthy();
    expect(screen.getByText('What time zone is Japan in?')).toBeTruthy();
  });
  it('United States: several clocks, east first', async () => {
    at('/cities/united-states');
    await waitFor(() => expect(document.querySelectorAll('#country-time-now li').length).toBeGreaterThanOrEqual(5));
    expect(document.querySelector('#country-time-now li')!.textContent).toMatch(/\(UTC−[45]\)/);
    expect(screen.getByText('What time zone is the United States in?')).toBeTruthy();
  });
});
