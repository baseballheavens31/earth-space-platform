import { useId } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { scope } from '../lib/batch8';
import { BARLOWS, eyepieceTable, fitsInView, jupiterVsMoon, lightGrasp, minUsefulPower } from '../lib/eyepieces';

export default function TelescopeCalculatorPage() {
  usePageTitle('Telescope calculator: magnification, field of view and limits');
  const [sp, setSp] = useSearchParams();
  const ids = { a: useId(), f: useId(), e: useId(), v: useId(), b: useId() };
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
  const barlow = BARLOWS.includes(Number(sp.get('b'))) ? Number(sp.get('b')) : 1;
  const s = scope(ap, fl * barlow, ep, afov);
  const native = fl / ap;
  const rows = eyepieceTable(ap, fl, afov, barlow);
  const fits = fitsInView(s.trueFovDeg);
  const jup = jupiterVsMoon(s.magnification);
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
        <div>
          <label htmlFor={ids.b} className="block text-sm font-medium">Barlow lens</label>
          <select id={ids.b} value={barlow} onChange={(e) => set('b', e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
            {BARLOWS.map((b) => (
              <option key={b} value={b}>{b === 1 ? 'None' : `${b}×`}</option>
            ))}
          </select>
        </div>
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
            ['Focal ratio', `f/${native.toFixed(1)}`, `${native < 6 ? 'Fast: wide views, good for galaxies and clusters.' : native > 10 ? 'Slow: narrow, high-power views of planets and the Moon.' : 'All-round.'}${barlow > 1 ? ` f/${s.focalRatio.toFixed(1)} with the Barlow.` : ''}`],
            ['Light grasp', `${Math.round(lightGrasp(ap)).toLocaleString('en-US')}×`, 'As much light as that many dark-adapted eyes.'],
            ['Useful power range', `${Math.ceil(minUsefulPower(ap))}× to ${s.maxUseful}×`, 'Below the lowest, light spills past your pupil; above the highest, views go soft.'],
          ] as [string, string, string][]
        ).map(([label, v, note]) => (
          <div key={label} className="rounded-2xl border border-border bg-surface px-5 py-4">
            <h3 className="text-sm text-muted">{label}</h3>
            <p className="mt-1 font-display text-3xl tabular-nums">{v}</p>
            <p className="mt-1 text-sm">{note}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="fit-heading" className="mt-10 max-w-prose">
        <h2 id="fit-heading" className="text-2xl">What fits in the view</h2>
        <ul className="mt-3 space-y-1">
          {fits.map((t) => (
            <li key={t.name}>
              <span className="font-medium">{t.name}</span> (about {t.deg >= 0.1 ? `${t.deg}°` : `${Math.round(t.deg * 60 * 10) / 10}′`} across): {t.fits ? 'fits whole' : 'too big to see whole; you will look at part of it'}
            </li>
          ))}
        </ul>
        <p className="mt-3">
          At {Math.round(s.magnification)}×, Jupiter (about 45″ across at its closest) looks {jup >= 1.1 ? `${jup.toFixed(1)} times as wide as` : jup >= 0.9 ? 'about as wide as' : `${Math.round(jup * 100)}% as wide as`} the
          full Moon does to your naked eye.
        </p>
      </section>

      <section aria-labelledby="set-heading" className="mt-10">
        <h2 id="set-heading" className="text-2xl">Every eyepiece on this telescope</h2>
        <p className="mt-2 max-w-prose text-sm text-muted">Common eyepiece sizes with a {afov}° apparent field{barlow > 1 ? ` and the ${barlow}× Barlow` : ''}. Pick one to use it above.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-[34rem] text-left tabular-nums">
            <caption className="sr-only">Magnification, field and exit pupil for each eyepiece</caption>
            <thead>
              <tr className="border-b border-border text-sm text-muted">
                <th scope="col" className="py-2 pr-6 font-medium">Eyepiece</th>
                <th scope="col" className="py-2 pr-6 font-medium">Power</th>
                <th scope="col" className="py-2 pr-6 font-medium">True field</th>
                <th scope="col" className="py-2 pr-6 font-medium">Exit pupil</th>
                <th scope="col" className="py-2 font-medium">Good for</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.eyepieceMm} className={`border-b border-border ${r.eyepieceMm === ep ? 'font-semibold' : ''}`}>
                  <th scope="row" className="py-2 pr-6 font-normal">
                    <button type="button" onClick={() => set('e', String(r.eyepieceMm))} className="underline decoration-dotted underline-offset-4 hover:text-accent" aria-label={`Use ${r.eyepieceMm} mm eyepiece`}>
                      {r.eyepieceMm} mm
                    </button>
                  </th>
                  <td className="py-2 pr-6">{Math.round(r.magnification)}×</td>
                  <td className="py-2 pr-6">{r.trueFovDeg.toFixed(2)}°</td>
                  <td className="py-2 pr-6">{r.exitPupilMm.toFixed(1)} mm</td>
                  <td className="py-2">{r.use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
        <p className="mt-3 text-sm text-muted">Rules of thumb: maximum useful power 2× aperture in mm, lowest useful power aperture ÷ 7; light grasp (aperture ÷ 7 mm)²; a Barlow multiplies the focal length; limiting magnitude 7.7 + 5 log₁₀(aperture in cm); Dawes limit 116 ÷ aperture in mm.</p>
      </section>
    </div>
  );
}
