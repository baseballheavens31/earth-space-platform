import { useId } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { npf, pixelPitch, rule500, SENSORS } from '../lib/batch5';
import { exposureTable, TARGETS, trailPixels } from '../lib/starTrails';

export default function AstrophotographyPage() {
  usePageTitle('500 rule and NPF rule calculator for star photos');
  const [sp, setSp] = useSearchParams();
  const ids = { s: useId(), f: useId(), n: useId(), mp: useId(), d: useId(), t: useId() };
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
  const trail500 = ok ? trailPixels(t500, focal, pitch, dec) : 0;
  const trailNpf = ok ? trailPixels(tNpf, focal, pitch, dec) : 0;
  const rows = ok ? exposureTable(sensor, mp, fNum, dec) : [];
  const target = TARGETS.find((x) => x.dec === dec);
  const secs = (t: number) => (t < 10 ? t.toFixed(1) : String(Math.round(t)));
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
        <div>
          <label htmlFor={ids.t} className="block text-sm font-medium">Aiming at</label>
          <select id={ids.t} value={target?.id ?? ''} onChange={(e) => { const x = TARGETS.find((y) => y.id === e.target.value); if (x) set('d', String(x.dec)); }} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2">
            {!target && <option value="">Your own declination</option>}
            {TARGETS.map((x) => (
              <option key={x.id} value={x.id}>{x.label}</option>
            ))}
          </select>
        </div>
        {field(ids.d, 'Declination (°)', 'd', dec, 5, -90)}
      </form>
      <p className="mt-2 text-sm text-muted">Stars near the celestial equator (declination 0°) move fastest, so 0° gives the safest time; stars near the poles barely move. Pick a target or type its declination.</p>

      {ok && (
        <section aria-labelledby="res-heading" className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="res-heading" className="text-lg text-muted">NPF rule (sharp at full size)</h2>
            <p className="mt-1 font-display text-5xl tabular-nums">{tNpf < 10 ? tNpf.toFixed(1) : Math.round(tNpf)} s</p>
            <p className="mt-2 text-sm">Pixel pitch about {pitch.toFixed(1)} µm. Stars move about {trailNpf.toFixed(1)} pixels, little enough to stay round at full size.</p>
          </div>
          <div className="border-l-4 border-border bg-surface px-5 py-5">
            <h2 className="text-lg text-muted">500 rule (fine for small prints and phones)</h2>
            <p className="mt-1 font-display text-5xl tabular-nums">{t500 < 10 ? t500.toFixed(1) : Math.round(t500)} s</p>
            <p className="mt-2 text-sm">Equivalent focal length {Math.round(focal * sensor.crop)} mm. Stars move about {trail500.toFixed(1)} pixels{trail500 > 4 ? ': short lines when you zoom in' : ''}.</p>
          </div>
        </section>
      )}

      {ok && (
        <section aria-labelledby="lens-heading" className="mt-10">
          <h2 id="lens-heading" className="text-2xl">Every lens on this camera</h2>
          <p className="mt-2 max-w-prose text-sm text-muted">
            Longest exposures at f/{fNum} for {sensor.label.split(' (')[0]}, {mp} megapixels, aiming at declination {dec}°. The last column shows why the 500 rule trails:
            it lets stars drift the same number of pixels whatever the lens.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-[28rem] text-left tabular-nums">
              <caption className="sr-only">Longest exposure by focal length</caption>
              <thead>
                <tr className="border-b border-border text-sm text-muted">
                  <th scope="col" className="py-2 pr-6 font-medium">Lens</th>
                  <th scope="col" className="py-2 pr-6 font-medium">NPF rule</th>
                  <th scope="col" className="py-2 pr-6 font-medium">500 rule</th>
                  <th scope="col" className="py-2 font-medium">Drift at 500 rule</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.focalMm} className={`border-b border-border ${r.focalMm === focal ? 'font-semibold' : ''}`}>
                    <th scope="row" className="py-2 pr-6 font-normal">
                      <button type="button" onClick={() => set('f', String(r.focalMm))} className="underline decoration-dotted underline-offset-4 hover:text-accent" aria-label={`Use ${r.focalMm} mm`}>
                        {r.focalMm} mm
                      </button>
                    </th>
                    <td className="py-2 pr-6">{secs(r.npfS)} s</td>
                    <td className="py-2 pr-6">{secs(r.rule500S)} s</td>
                    <td className="py-2">{r.trail500Px.toFixed(1)} px</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
        <p className="mt-3">
          Need longer than the table allows? Stack many short frames in free software, or use a star tracker, which turns the camera with the sky and allows minutes
          per frame. For star trails, do the opposite: aim at the pole star and take frames back to back for an hour or more.
        </p>
        <p className="mt-3 text-sm text-muted">
          Formulas: 500 ÷ (focal length × crop factor); simplified NPF (35 × N + 30 × p) ÷ f, divided by cos(declination). Drift: the sky turns 15.04″ a second
          (times cos declination), and each pixel covers 206.3 × p ÷ f arcseconds. Pixel size assumes a 3:2 sensor. Both rules are guides; test on your own camera.
        </p>
      </section>
    </div>
  );
}
