import { describe, expect, it } from 'vitest';
import { cometBrightnessWords, cometView, parseSbdbComets, type CometElements } from '../src/astronomy/comets';

// 1P/Halley, 1986 apparition (JPL elements): perihelion 9 Feb 1986, closest to Earth 11 Apr 1986 at 0.42 AU.
const halley: CometElements = {
  name: '1P/Halley', designation: '1P', q: 0.5871, e: 0.96714, i: 162.2627, node: 58.4201, peri: 111.3325, tp: 2446470.9598, M1: 5.5, K1: 8,
};

describe('comet positions', () => {
  it('puts Halley 0.59 AU from the Sun at perihelion', () => {
    expect(cometView(halley, new Date('1986-02-09T11:00Z')).sunAu).toBeCloseTo(0.587, 2);
  });
  it('finds Halley closest to Earth around 11 April 1986, about 0.42 AU', () => {
    let best = { d: 9, t: '' };
    for (let day = 0; day < 90; day += 1) {
      const t = new Date(Date.UTC(1986, 2, 1) + day * 86_400_000);
      const d = cometView(halley, t).earthAu;
      if (d < best.d) best = { d, t: t.toISOString().slice(0, 10) };
    }
    expect(best.d).toBeCloseTo(0.42, 1);
    expect(['1986-04-10', '1986-04-11', '1986-04-12']).toContain(best.t);
  });
  it('places Halley in Sagittarius or Scorpius in late March 1986, south of the celestial equator', () => {
    const v = cometView(halley, new Date('1986-03-25T00:00Z'));
    expect(['Sagittarius', 'Scorpius', 'Ophiuchus', 'Capricornus']).toContain(v.constellation);
    expect(v.dec).toBeLessThan(-20);
  });
});

describe('SBDB table', () => {
  it('reads rows and skips broken ones', () => {
    const rows = parseSbdbComets({
      fields: ['full_name', 'pdes', 'e', 'q', 'i', 'om', 'w', 'tp', 'M1', 'K1'],
      data: [
        ['   24P/Schaumasse', '24P', '0.7079', '1.185', '11.50', '78.29', '58.48', '2461049.05', '14.6', '8.'],
        ['  bad', 'x', null, '1', '1', '1', '1', '1', null, null],
      ],
    });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ name: '24P/Schaumasse', q: 1.185, M1: 14.6, K1: 8 });
  });
  it('words brightness plainly', () => {
    expect(cometBrightnessWords(3)).toMatch(/naked eye/);
    expect(cometBrightnessWords(13)).toMatch(/large telescope/);
  });
});
