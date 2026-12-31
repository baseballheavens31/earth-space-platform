import { useId } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { npf, pixelPitch, rule500, SENSORS } from '../lib/batch5';

export default function AstrophotographyPage() {
  usePageTitle('500 rule and NPF rule calculator for star photos');
  const [sp, setSp] = useSearchParams();
  const ids = { s: useId(), f: useId(), n: useId(), mp: useId(), d: useId() };
  const sensor = SENSORS.find((s) => s.id === sp.get('s')) ?? SENSORS[0];
  const focal = Number(sp.get('f') ?? '24');
  const fNum = Number(sp.get('n') ?? '2.8');
  const mp = Number(sp.get('mp') ?? '24');
  const dec = Number(sp.get('d') ?? '0');
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    n.set(k, v);
    setSp(n, { replace: true });
  };
  const ok = focal > 0 && fNum > 0 && mp > 0;
  const pitch = ok ? pixelPitch(sensor.widthMm, mp) : 0;
  const t500 = ok ? rule500(focal, sensor.crop) : 0;
  const tNpf = ok ? npf(focal, fNum, pitch, dec) : 0;
  const field = (id: string, label: string, k: string, value: number, step: number, min: number) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <input id={id} type="number" inputMode="decimal" step={step} min={min} value={Number.isFinite(value) ? value : ''} onChange={(e) => set(k, e.target.value)} className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2" />
    </div>
  );

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Stargazing', to: '/stargazing-forecast' }, { label: 'Astrophotography calculator' }]}
        title="500 rule and NPF rule calculator"
        lede="The longest exposure you can use for sharp stars without a tracking mount, from your camera, lens and aperture, by the quick 500 rule and the more accurate NPF rule."
      />

      <form className="mt-6 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={ids.s} className="block text-sm font-medium">Camera sensor</label>
          <select id={ids.s} value={sensor.id} onChange={(e) => set('s', e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
            {SENSORS.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
        {field(ids.f, 'Focal length (mm)', 'f', focal, 1, 1)}
        {field(ids.n, 'Aperture (f-number)', 'n', fNum, 0.1, 0.5)}
        {field(ids.mp, 'Megapixels', 'mp', mp, 1, 1)}
        {field(ids.d, 'Aiming at declination (°)', 'd', dec, 5, -90)}
      </form>
      <p className="mt-2 text-sm text-muted">Declination: 0° for the celestial equator (Orion’s belt, the Milky Way core is about −29°), up to 90° at the pole star. Leave at 0 if unsure; it gives the safest time.</p>

      {ok && (
        <section aria-labelledby="res-heading" className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="res-heading" className="text-lg text-muted">NPF rule (sharp at full size)</h2>
            <p className="mt-1 font-display text-5xl tabular-nums">{tNpf < 10 ? tNpf.toFixed(1) : Math.round(tNpf)} s</p>
            <p className="mt-2 text-sm">Pixel pitch about {pitch.toFixed(1)} µm.</p>
          </div>
          <div className="border-l-4 border-border bg-surface px-5 py-5">
            <h2 className="text-lg text-muted">500 rule (fine for small prints and phones)</h2>
            <p className="mt-1 font-display text-5xl tabular-nums">{t500 < 10 ? t500.toFixed(1) : Math.round(t500)} s</p>
            <p className="mt-2 text-sm">Equivalent focal length {Math.round(focal * sensor.crop)} mm.</p>
          </div>
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Which rule to trust</h2>
        <p className="mt-3">
          Earth turns, so stars drift across your frame and smear into short lines if the shutter stays open too long. The 500 rule dates from film and ignores how
          small modern pixels are, so on a high-resolution camera it gives trails you can see when you zoom in. The NPF rule, devised by Frédéric Michaud of the
          Société Astronomique de France, includes pixel size and aperture and is the better guide for sharp stars.
        </p>
        <p className="mt-3">
          Start at the NPF time with the lens wide open and ISO 1600 to 6400, focus on a bright star using live view, and use a two-second timer so pressing the
          button doesn’t shake the camera. For a dark sky and the Milky Way, check the <Link to="/stargazing-forecast">stargazing forecast</Link> and <Link to="/moon-calendar">moon calendar</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Formulas: 500 ÷ (focal length × crop factor); simplified NPF (35 × N + 30 × p) ÷ f, divided by cos(declination). Both are guides; test on your own camera.</p>
      </section>
    </div>
  );
}
