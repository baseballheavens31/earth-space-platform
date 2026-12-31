import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { WORLDS } from '../lib/batch4';
import { sunFrom } from '../lib/batch8';
import { formatSpan, sunArcmin, sunriseSeconds, sunVsFullMoon } from '../lib/planetSunrise';

// Average distance from the Sun (AU) and what the sky does at sunrise; sky descriptions from NASA mission imagery and models.
// rises: where the Sun comes up; Venus, Uranus and Pluto spin backwards compared with their orbits.
const SKIES: Record<string, { au: number; sky: string; solidSurface: boolean; rises: 'east' | 'west' }> = {
  mercury: {
    au: 0.387,
    sky: 'No air, so the sky stays black even at noon. The Sun creeps up so slowly that sunrise takes many hours, and in some places it rises, sinks back below the horizon and rises again, because near the Sun Mercury’s orbit briefly outruns its spin.',
    solidSurface: true,
    rises: 'east',
  },
  venus: { au: 0.723, sky: 'Thick clouds hide the Sun completely: a dim orange glow spreads across the sky. The Sun rises in the west, because Venus spins backwards.', solidSurface: true, rises: 'west' },
  earth: { au: 1.0, sky: 'Air scatters blue light, so the day sky is blue and sunrises turn orange and red.', solidSurface: true, rises: 'east' },
  moon: {
    au: 1.0,
    sky: 'No air, so the Sun rises into a black sky with the stars still out, and Earth hangs almost still in the same spot of the near side’s sky. Daylight then lasts about two weeks.',
    solidSurface: true,
    rises: 'east',
  },
  mars: { au: 1.524, sky: 'Fine dust makes the day sky butterscotch, but sunrises and sunsets glow blue around the Sun, as NASA’s rovers have photographed.', solidSurface: true, rises: 'east' },
  jupiter: { au: 5.2, sky: 'No surface: from the cloud tops, a small bright Sun would rise every 10 hours over hazy bands of cloud.', solidSurface: false, rises: 'east' },
  saturn: { au: 9.58, sky: 'No surface: from the cloud tops, the rings would arch across a pale sky as a tiny Sun rises every 10.7 hours.', solidSurface: false, rises: 'east' },
  uranus: { au: 19.2, sky: 'Tipped on its side, parts of Uranus get 42 years of daylight followed by 42 years of night.', solidSurface: false, rises: 'west' },
  neptune: { au: 30.1, sky: 'The Sun is a dazzling point of light, still several hundred times brighter than our full Moon.', solidSurface: false, rises: 'east' },
  pluto: {
    au: 39.5,
    sky: 'NASA’s New Horizons found layers of blue haze high above Pluto. Even at noon the light is only about as bright as dusk on Earth, and Pluto’s big moon Charon hangs fixed in the sky over one side of the planet.',
    solidSurface: true,
    rises: 'west',
  },
};

const hours = (h: number) => (h > 48 ? `${(h / 24).toFixed(0)} Earth days` : `${h.toFixed(1)} hours`);

export default function SunriseOtherPlanetsPage() {
  usePageTitle('What does sunrise look like on other planets?');
  const rows = WORLDS.filter((w) => SKIES[w.id]).map((w) => ({
    w,
    ...SKIES[w.id]!,
    sun: sunFrom(SKIES[w.id]!.au),
    riseSec: sunriseSeconds(SKIES[w.id]!.au, w.dayHours),
  }));
  const pct = (v: number) => (v >= 1 ? `${v.toFixed(1)}×` : `${(v * 100).toFixed(v < 0.01 ? 2 : 0)}%`);
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'The planets', to: '/planets' }, { label: 'Sunrise on other planets' }]}
        title="What does sunrise look like on other planets?"
        lede="How big and bright the Sun would look from each planet, how long a day lasts, and what colour the sky turns, worked out from each planet’s distance and what spacecraft have seen."
      />

      <section aria-labelledby="compare-heading" className="mt-8">
        <h2 id="compare-heading" className="text-2xl">Sunrise on each world at a glance</h2>
        <div className="mt-3 overflow-x-auto" role="region" aria-label="Sunrise comparison, scrolls sideways on small screens" tabIndex={0}>
          <table className="w-full min-w-[44rem] text-left">
            <caption className="sr-only">The Sun’s size and brightness, sunrise length, direction and day length on each world</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-3 font-medium">World</th>
                <th scope="col" className="py-2 pr-3 font-medium">Sun’s width</th>
                <th scope="col" className="py-2 pr-3 font-medium">Sunlight vs Earth</th>
                <th scope="col" className="py-2 pr-3 font-medium">Sunrise lasts</th>
                <th scope="col" className="py-2 pr-3 font-medium">Rises in the</th>
                <th scope="col" className="py-2 font-medium">Sunrise to sunrise</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ w, sun, riseSec, rises }) => (
                <tr key={w.id} className="border-t border-border">
                  <th scope="row" className="py-2 pr-3 font-normal">{w.name}</th>
                  <td className="py-2 pr-3 tabular-nums">{sunArcmin(SKIES[w.id]!.au) >= 10 ? Math.round(sunArcmin(SKIES[w.id]!.au)) : sunArcmin(SKIES[w.id]!.au).toFixed(1)}′ ({pct(sun.vsEarth)})</td>
                  <td className="py-2 pr-3 tabular-nums">{pct(sun.brightness)}</td>
                  <td className="py-2 pr-3 tabular-nums">{formatSpan(riseSec)}</td>
                  <td className="py-2 pr-3">{rises}</td>
                  <td className="py-2 tabular-nums">{hours(w.dayHours)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 max-w-prose text-sm text-muted">
          Width in arcminutes (′); the Sun is about 32′ across from Earth. “Sunrise lasts” is how long the whole disc takes to clear the horizon seen from the
          equator, from the Sun’s width and the length of a day; farther from the equator the Sun rises at a slant and takes longer. On Earth, air bends the
          light and adds a little.
        </p>
      </section>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {rows.map(({ w, sky, sun, solidSurface, riseSec }) => (
          <section key={w.id} aria-labelledby={`${w.id}-h`} className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center gap-4">
              <svg viewBox="0 0 100 100" className="h-20 w-20 shrink-0 rounded-full bg-black" aria-hidden="true">
                <circle cx="50" cy="50" r={Math.max(1.2, 18 * sun.vsEarth)} fill="#fff6d5" />
              </svg>
              <div>
                <h2 id={`${w.id}-h`} className="text-xl">{w.name}</h2>
                <p className="text-sm text-muted">
                  Sun {sun.vsEarth >= 1 ? `${sun.vsEarth.toFixed(1)}×` : `${(sun.vsEarth * 100).toFixed(0)}% as`} wide, {sun.brightness >= 1 ? `${sun.brightness.toFixed(1)}× as bright` : `${(sun.brightness * 100).toFixed(sun.brightness < 0.01 ? 2 : 0)}% as bright`} as from Earth
                </p>
              </div>
            </div>
            <p className="mt-3">{sky}</p>
            <p className="mt-2 text-sm text-muted">
              Sunrise to sunrise: {hours(w.dayHours)}
              {solidSurface ? '' : ' (cloud tops)'}. The Sun’s disc takes {formatSpan(riseSec)} to rise at the equator
              {w.id === 'earth' || w.id === 'moon' ? '' : `, and shines like ${Math.round(sunVsFullMoon(SKIES[w.id]!.au)).toLocaleString('en-US')} of our full Moons`}.
            </p>
          </section>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">The small discs show the Sun’s size to scale, against Earth’s Sun drawn at a fixed size.</p>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Why skies differ</h2>
        <p className="mt-3">
          The colour of a sky depends on what the air is made of and what floats in it. Earth’s nitrogen and oxygen scatter blue light. On Mars, dust grains about the
          size of cigarette smoke scatter red light across the sky but let blue light through near the Sun, so the colours of Earth’s sky are swapped.
        </p>
        <p className="mt-3">
          Compare your <Link to="/planet-weight-age">weight and age on other planets</Link>, and see sunrise here on <Link to="/sunrise-sunset">sunrise and sunset times</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Sun sizes and brightness from average orbital distance (the Moon’s is Earth’s); day lengths from NASA’s Planetary Fact Sheet. The full Moon taken as 14 magnitudes fainter than the Sun.</p>
      </section>
    </div>
  );
}
