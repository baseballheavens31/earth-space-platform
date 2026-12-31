import { useId } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { scope } from '../lib/batch8';

export default function TelescopeCalculatorPage() {
  usePageTitle('Telescope calculator: magnification, field of view and limits');
  const [sp, setSp] = useSearchParams();
  const ids = { a: useId(), f: useId(), e: useId(), v: useId() };
  const num = (k: string, d: number) => {
    const v = Number(sp.get(k) ?? d);
    return Number.isFinite(v) && v > 0 ? v : d;
  };
  const ap = num('a', 130), fl = num('f', 650), ep = num('e', 25), afov = num('v', 52);
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    n.set(k, v);
    setSp(n, { replace: true });
  };
  const s = scope(ap, fl, ep, afov);
  const tooHigh = s.magnification > s.maxUseful;
  const field = (id: string, label: string, k: string, v: number) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <input id={id} type="number" inputMode="decimal" min={1} value={v} onChange={(e) => set(k, e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
    </div>
  );
  const fov = s.trueFovDeg;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Stargazing', to: '/stargazing-forecast' }, { label: 'Telescope calculator' }]}
        title="Telescope calculator"
        lede="Enter your telescope and eyepiece to get the magnification, how much sky you will see, the faintest stars it can show and the most power worth using."
      />

      <form className="mt-6 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
        {field(ids.a, 'Aperture (mm)', 'a', ap)}
        {field(ids.f, 'Telescope focal length (mm)', 'f', fl)}
        {field(ids.e, 'Eyepiece focal length (mm)', 'e', ep)}
        {field(ids.v, 'Eyepiece apparent field (°)', 'v', afov)}
      </form>
      <p className="mt-2 text-sm text-muted">Both focal lengths are printed on the tube and eyepiece. Plössl eyepieces are usually about 50°; wide-field ones 68° to 82°.</p>

      <section aria-labelledby="res-heading" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <h2 id="res-heading" className="sr-only">Results</h2>
        {(
          [
            ['Magnification', `${Math.round(s.magnification)}×`, tooHigh ? `More than this telescope can use (about ${s.maxUseful}× at best).` : 'The power with this eyepiece.'],
            ['True field of view', `${fov.toFixed(2)}°`, fov >= 0.5 ? `Fits ${(fov / 0.5).toFixed(1)} full Moons across.` : `About ${Math.round((fov / 0.5) * 100)}% of the full Moon’s width.`],
            ['Exit pupil', `${s.exitPupilMm.toFixed(1)} mm`, s.exitPupilMm > 7 ? 'Wider than a dark-adapted pupil: some light is wasted.' : s.exitPupilMm < 0.5 ? 'Very small: views will look dim and blurry.' : '2 to 4 mm is ideal for most viewing.'],
            ['Faintest stars', `magnitude ${s.limitingMag.toFixed(1)}`, 'Under a dark sky; about 6 with the naked eye.'],
            ['Finest detail', `${s.dawesArcsec.toFixed(2)}″`, 'The Dawes limit: the closest double stars it can split in steady air.'],
            ['Focal ratio', `f/${s.focalRatio.toFixed(1)}`, s.focalRatio < 6 ? 'Fast: wide views, good for galaxies and clusters.' : s.focalRatio > 10 ? 'Slow: narrow, high-power views of planets and the Moon.' : 'All-round.'],
          ] as [string, string, string][]
        ).map(([label, v, note]) => (
          <div key={label} className="rounded-2xl border border-border bg-surface px-5 py-4">
            <h3 className="text-sm text-muted">{label}</h3>
            <p className="mt-1 font-display text-3xl tabular-nums">{v}</p>
            <p className="mt-1 text-sm">{note}</p>
          </div>
        ))}
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Aperture matters most</h2>
        <p className="mt-3">
          A telescope’s power to show faint things and fine detail comes from its aperture, the width of its main lens or mirror. Magnification only enlarges what
          the aperture collects, and the air above you rarely allows more than about 250×. Start with a low-power eyepiece to find objects, then switch up.
        </p>
        <p className="mt-3">
          Find targets on <Link to="/deep-sky-tonight">deep-sky objects tonight</Link> and the <Link to="/planets">planets</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Rules of thumb: maximum useful power 2× aperture in mm; limiting magnitude 7.7 + 5 log₁₀(aperture in cm); Dawes limit 116 ÷ aperture in mm.</p>
      </section>
    </div>
  );
}
