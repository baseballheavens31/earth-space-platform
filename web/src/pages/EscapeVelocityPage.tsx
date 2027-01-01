import { useId } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import {
  altitudeForEscape,
  BODIES,
  bodyById,
  EARTH_MASS_KG,
  escapeAt,
  escapeKms,
  formatPeriod,
  formatSmallKm,
  gmFromKg,
  kmsToKmh,
  kmsToMph,
  orbitKms,
} from '../lib/escapeVelocity';
import { AU_KM, MU_SUN } from '../lib/marsTravel';

const n = (v: number, d = 0) => v.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
/** km/s with sensible decimals: 617.7, 11.19, 0.52, 0.0113. */
const kms = (v: number) => (v >= 100 ? n(v, 1) : v >= 1 ? n(v, 2) : v >= 0.1 ? n(v, 3) : n(v, 4));
const round3 = (v: number) => {
  const p = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(v, 1))) - 2);
  return Math.round(v / p) * p;
};
const GROUPS = [
  ['sun', 'The Sun'],
  ['planet', 'Planets'],
  ['moon', 'Moons'],
  ['dwarf', 'Dwarf planets'],
] as const;

export default function EscapeVelocityPage() {
  usePageTitle('Escape velocity calculator: Earth, Moon, planets, any mass');
  const [sp, setSp] = useSearchParams();
  const ids = { b: useId(), h: useId(), m: useId(), mu: useId(), r: useId() };
  const set = (k: string, v: string) => {
    const x = new URLSearchParams(sp);
    if (v) x.set(k, v);
    else x.delete(k);
    setSp(x, { replace: true });
  };
  const bodyId = sp.get('b') === 'custom' ? 'custom' : (bodyById(sp.get('b') ?? '')?.id ?? 'earth');
  const custom = bodyId === 'custom';
  const num = (k: string, d: number) => {
    const v = Number(sp.get(k) ?? d);
    return Number.isFinite(v) ? v : d;
  };
  const altitude = Math.max(0, num('h', 0));
  const massUnit = sp.get('mu') === 'kg' ? 'kg' : 'earth';
  const massVal = num('m', 1);
  const radiusVal = num('r', 6371);
  const earth = bodyById('earth')!;
  const validCustom = massVal > 0 && radiusVal > 0;
  const body = custom
    ? { name: 'your body', gm: massUnit === 'kg' ? gmFromKg(massVal) : gmFromKg(massVal * EARTH_MASS_KG), radiusKm: radiusVal }
    : bodyById(bodyId)!;
  const ok = !custom || validCustom;
  const r = ok ? escapeAt(body.gm, body.radiusKm, altitude) : null;
  const where = altitude > 0 ? `${n(altitude)} km above ${custom ? 'its surface' : `the surface of ${body.name.replace(/^The /, 'the ')}`}` : `at the surface of ${custom ? 'your body' : body.name.replace(/^The /, 'the ')}`;
  const earthV = escapeKms(earth.gm, earth.radiusKm);
  const issV = escapeAt(earth.gm, 6371, 420);
  const lowEarth = altitudeForEscape(earth.gm, earth.radiusKm, orbitKms(earth.gm, earth.radiusKm))!;
  const fromSun = escapeKms(MU_SUN, AU_KM);
  const input = 'mt-1 rounded-lg border border-border bg-transparent px-3 py-2';

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Planets', to: '/planets' }, { label: 'Escape velocity calculator' }]}
        title="Escape velocity calculator"
        lede="The speed needed to coast away from the Sun, a planet, a moon or any mass you type, from its surface or any height above it, with the orbit speed and orbit time at the same height."
      />

      <section aria-labelledby="answer-heading" className="border-l-4 border-trace bg-surface px-5 py-4">
        <h2 id="answer-heading" className="text-xl">
          Earth’s escape velocity is {n(earthV, 1)} km/s: about {n(round3(kmsToMph(earthV)))} mph or {n(round3(kmsToKmh(earthV)))} km/h.
        </h2>
        <p className="mt-2">
          That is the speed something must have, at the surface and with no more engine, to leave Earth for good (ignoring the air). It
          is √2 times the speed of an orbit at the same height, so it does not depend on the mass of the thing leaving, only on the mass
          and size of what it leaves.
        </p>
      </section>

      <form className="mt-8 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={ids.b} className="block text-sm font-medium">
            Body
          </label>
          <select id={ids.b} value={bodyId} onChange={(e) => set('b', e.target.value === 'earth' ? '' : e.target.value)} className={input}>
            {GROUPS.map(([g, label]) => (
              <optgroup key={g} label={label}>
                {BODIES.filter((b) => b.group === g).map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </optgroup>
            ))}
            <option value="custom">Any mass and radius…</option>
          </select>
        </div>
        {custom && (
          <>
            <div>
              <label htmlFor={ids.m} className="block text-sm font-medium">
                Mass
              </label>
              <input id={ids.m} type="number" inputMode="decimal" min={0} step="any" value={massVal} onChange={(e) => set('m', e.target.value)} className={`${input} w-36`} />
            </div>
            <div>
              <label htmlFor={ids.mu} className="block text-sm font-medium">
                Mass in
              </label>
              <select id={ids.mu} value={massUnit} onChange={(e) => set('mu', e.target.value === 'kg' ? 'kg' : '')} className={input}>
                <option value="earth">Earth masses</option>
                <option value="kg">kilograms</option>
              </select>
            </div>
            <div>
              <label htmlFor={ids.r} className="block text-sm font-medium">
                Radius (km)
              </label>
              <input id={ids.r} type="number" inputMode="decimal" min={0} step="any" value={radiusVal} onChange={(e) => set('r', e.target.value)} className={`${input} w-32`} />
            </div>
          </>
        )}
        <div>
          <label htmlFor={ids.h} className="block text-sm font-medium">
            Height above the surface (km)
          </label>
          <input id={ids.h} type="number" inputMode="decimal" min={0} step="any" value={altitude} onChange={(e) => set('h', e.target.value === '0' ? '' : e.target.value)} className={`${input} w-32`} />
        </div>
      </form>
      {custom && <p className="mt-2 text-sm text-muted">For masses in kilograms you can type numbers like 7.35e22 (the Moon).</p>}

      <section aria-labelledby="res-heading" aria-live="polite" className="mt-6">
        <h2 id="res-heading" className="text-xl">
          {r ? `Escape velocity ${where}: ${kms(r.escape)} km/s` : 'Type a mass and a radius above zero.'}
        </h2>
        {r && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                ['Escape velocity', `${kms(r.escape)} km/s`, `${n(round3(kmsToMph(r.escape)))} mph · ${n(round3(kmsToKmh(r.escape)))} km/h`],
                ['Speed of a circular orbit', `${kms(r.orbit)} km/s`, `${n(round3(kmsToMph(r.orbit)))} mph, if nothing (air, mountains) is in the way`],
                ['Time for one orbit', formatPeriod(r.periodMin), `${n(r.r)} km from the centre`],
                ['Pull of gravity', `${n(r.gravity, r.gravity < 1 ? 3 : 2)} m/s²`, `${n(r.gravity / 9.80665, 2)} times Earth’s surface gravity`],
                ['Black hole size', formatSmallKm(r.blackHoleKm), 'Squeezed this small, not even light could escape'],
              ] as [string, string, string][]
            ).map(([label, v, note]) => (
              <div key={label} className="rounded-2xl border border-border bg-surface px-5 py-4">
                <h3 className="text-sm text-muted">{label}</h3>
                <p className="mt-1 text-2xl tabular-nums">{v}</p>
                <p className="mt-1 text-sm">{note}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="table-heading" className="mt-10">
        <h2 id="table-heading" className="text-2xl">
          Escape velocity of the Sun, planets and moons
        </h2>
        <div className="mt-4 overflow-x-auto" role="region" aria-label="Escape velocities, scrolls sideways" tabIndex={0}>
          <table className="w-full min-w-[40rem] text-left">
            <caption className="sr-only">Escape velocity, orbit speed and surface gravity of the Sun, the planets, big moons and dwarf planets</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">Body</th>
                <th scope="col" className="py-2 pr-4 font-medium">Escape velocity</th>
                <th scope="col" className="py-2 pr-4 font-medium">In mph</th>
                <th scope="col" className="py-2 pr-4 font-medium">Orbit speed at the surface</th>
                <th scope="col" className="py-2 font-medium">Gravity vs Earth</th>
              </tr>
            </thead>
            <tbody>
              {BODIES.map((b) => {
                const e = escapeAt(b.gm, b.radiusKm);
                return (
                  <tr key={b.id} className="border-t border-border">
                    <th scope="row" className="py-3 pr-4 font-normal">
                      <button
                        type="button"
                        onClick={() => {
                          set('b', b.id === 'earth' ? '' : b.id);
                          document.getElementById('res-heading')?.scrollIntoView({ block: 'center' });
                        }}
                        aria-label={`${b.name}: show in the calculator`}
                        className="text-left underline underline-offset-4 hover:text-accent"
                      >
                        {b.name}
                      </button>
                    </th>
                    <td className="py-3 pr-4 tabular-nums">{kms(e.escape)} km/s</td>
                    <td className="py-3 pr-4 tabular-nums">{n(round3(kmsToMph(e.escape)))}</td>
                    <td className="py-3 pr-4 tabular-nums">{kms(e.orbit)} km/s</td>
                    <td className="py-3 tabular-nums">{e.gravity < 0.098 ? Number((e.gravity / 9.80665).toPrecision(2)).toString() : n(e.gravity / 9.80665, e.gravity < 0.98 ? 3 : 2)}×</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">
          Planets are measured at the equator (for the giant planets, where the air pressure is the same as at sea level on Earth); moons
          and dwarf planets at their average radius.
        </p>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">The formula</h2>
        <p className="mt-3">
          Escape velocity is v = √(2GM / r), where G is the gravitational constant (6.674 × 10⁻¹¹ m³ kg⁻¹ s⁻²), M the mass of the body
          and r the distance from its centre. At that speed an object’s energy of motion exactly matches the energy gravity would take
          back on the way out, so it slows forever but never stops or falls back. Farther from the centre the speed needed drops: about{' '}
          {n(lowEarth)} km up, Earth’s escape velocity is down to the {kms(orbitKms(earth.gm, earth.radiusKm))} km/s of an orbit at the
          surface.
        </p>
        <h2 className="mt-8 text-2xl">Do rockets reach escape velocity?</h2>
        <p className="mt-3">
          Only those leaving Earth for the Moon or beyond, and not at the ground. Rockets climb above the air first, where escape velocity
          is a little lower, and keep firing. A spacecraft in orbit, like the space station about 420 km up at {kms(issV.orbit)} km/s
          going round every {formatPeriod(issV.periodMin)}, is still held by Earth; it needs about {kms(issV.escape - issV.orbit)} km/s
          more to break free.
        </p>
        <h2 className="mt-8 text-2xl">Leaving the solar system</h2>
        <p className="mt-3">
          Leaving Earth is not leaving the Sun. At Earth’s distance the Sun’s escape velocity is {kms(fromSun)} km/s, but Earth already
          carries everything around the Sun at about 29.8 km/s, so a probe launched in the same direction needs the rest. Voyager 1 and 2
          made it with help from the pull of the giant planets; see where they are on <Link to="/spacecraft">where is Voyager now</Link>.
        </p>
        <h2 className="mt-8 text-2xl">How we work it out</h2>
        <p className="mt-3">
          We use each body’s GM (the gravitational constant times its mass, which is known far more precisely than either alone) and
          radius from NASA’s planetary fact sheets and JPL’s solar system data, and the formulas above. Air resistance and the spin of the
          body are left out. For your own weight on each world see <Link to="/planet-weight-age">your weight on other planets</Link>, for
          the trip itself <Link to="/how-long-to-get-to-mars">how long it takes to get to Mars</Link>, and for the next rockets going up the{' '}
          <Link to="/rocket-launch-schedule">rocket launch schedule</Link>.
        </p>
      </section>
    </div>
  );
}
