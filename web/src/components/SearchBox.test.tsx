import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SearchBox } from './SearchBox';

afterEach(cleanup);

describe('SearchBox', () => {
  it('fetches the page index on first use and then finds pages', async () => {
    render(
      <MemoryRouter>
        <SearchBox />
      </MemoryRouter>,
    );
    const input = screen.getByRole('combobox');
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'wind chill' } });
    const hits = await screen.findAllByText(/Feels-like temperature/i, undefined, { timeout: 20_000 });
    expect(hits.length).toBeGreaterThan(0);
    expect(screen.getByRole('listbox').textContent).toMatch(/Page/);
  }, 30_000);
});
