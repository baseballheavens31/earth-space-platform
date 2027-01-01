import { afterEach, describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PlacePicker, usePlace } from './PlacePicker';
import { formatClock } from '../lib/places';

function Probe() {
  const { place, setPlace } = usePlace();
  const now = new Date('2027-01-01T12:06:00Z');
  return createElement(
    'div',
    null,
    createElement(PlacePicker, { place, setPlace, now }),
    createElement('p', { 'data-testid': 'clock' }, `${place.tz ?? 'none'} ${formatClock(now, place.tz)}`),
  );
}

const mount = (url: string) => render(createElement(MemoryRouter, { initialEntries: [url] }, createElement(Probe)));

afterEach(cleanup);

describe('custom places get a time zone from their coordinates', () => {
  it('?lat=9.10&lon=7.45&name=Abuja shows Abuja time (Africa/Lagos), labelled with the city it came from', async () => {
    mount('/wildfires?lat=9.10&lon=7.45&name=Abuja');
    await waitFor(() => expect(screen.getByTestId('clock').textContent).toBe('Africa/Lagos 1:06 PM'));
    expect(screen.getByText(/Times are in/).textContent).toContain('(Africa/Lagos), the time zone of Abuja, the nearest city we know.');
    expect(screen.getByText(/Times are in/).textContent).not.toContain('your device');
  });

  it('a mid-ocean point says its offset is approximate', async () => {
    mount('/wildfires?lat=0&lon=-30');
    await waitFor(() => expect(screen.getByTestId('clock').textContent).toBe('Etc/GMT+2 10:06 AM'));
    expect(screen.getByText(/Times are in/).textContent).toContain('UTC−2, approximate (from longitude, with no city nearby)');
  });

  it('a zone passed in the address (city pages) is kept as it is', async () => {
    mount('/wildfires?lat=9.10&lon=7.45&name=Abuja&tz=Europe/London');
    expect(screen.getByTestId('clock').textContent).toBe('Europe/London 12:06 PM');
    expect(screen.getByText(/Times are in/).textContent).not.toContain('nearest city');
  });
});
