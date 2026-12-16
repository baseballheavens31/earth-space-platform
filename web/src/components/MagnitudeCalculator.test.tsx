import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MagnitudeCalculator, parseMagnitudeInput } from './MagnitudeCalculator';

// vitest globals are off, so testing-library's automatic cleanup is not registered.
afterEach(cleanup);

function renderAt(search: string) {
  return render(
    <MemoryRouter initialEntries={[`/learn/magnitude${search}`]}>
      <MagnitudeCalculator />
    </MemoryRouter>,
  );
}

describe('parseMagnitudeInput', () => {
  it('accepts valid values and warns above the largest recorded earthquake', () => {
    expect(parseMagnitudeInput('6.5')).toMatchObject({ value: 6.5, error: null, warning: null });
    expect(parseMagnitudeInput('9.8').warning).toMatch(/hypothetical/);
  });
  it('explains what is wrong instead of failing silently', () => {
    expect(parseMagnitudeInput('').error).toMatch(/Enter a magnitude/);
    expect(parseMagnitudeInput('abc').error).toMatch(/Enter a number/);
    expect(parseMagnitudeInput('-1').error).toMatch(/0 or higher/);
    expect(parseMagnitudeInput('11').error).toMatch(/10 or less/);
  });
});

describe('MagnitudeCalculator', () => {
  it('states the energy and amplitude ratio in plain language for a shared link', () => {
    renderAt('?a=7&b=5');
    expect(screen.getByText(/magnitude 7\.0 earthquake releases about 1,000 times more energy than a magnitude 5\.0/i)).toBeTruthy();
    expect(screen.getByText(/ground motion is about 100 times larger/i)).toBeTruthy();
  });

  it('flips the sentence when A is smaller than B', () => {
    renderAt('?a=5&b=7');
    expect(screen.getByText(/magnitude 7\.0 earthquake releases about 1,000 times more energy than a magnitude 5\.0/i)).toBeTruthy();
  });

  it('shows a labelled error and withholds results for invalid input', () => {
    renderAt('?a=banana&b=6');
    expect(screen.getByText(/Enter a number, for example 6\.5\./)).toBeTruthy();
    expect(screen.getByText(/Enter two valid magnitudes/)).toBeTruthy();
  });

  it('connects labels to inputs', () => {
    renderAt('');
    expect(screen.getByLabelText(/Earthquake A: magnitude/)).toBeTruthy();
    expect(screen.getByLabelText(/Earthquake B: magnitude/)).toBeTruthy();
  });
});
