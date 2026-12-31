import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { SolarFlares } from '../components/SolarFlares';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { SWPC_IMAGES_BASE } from '../lib/config';

// GOES SUVI channels: wavelength in tenths of a nanometre, as SWPC names the folders.
const CHANNELS = [
  { id: '094', nm: '9.4 nm', temp: 'about 6 million °C', shows: 'The hottest flaring plasma: flares flash brightest here.' },
  { id: '131', nm: '13.1 nm', temp: '400,000 and 10 million °C', shows: 'Flares and the cool base of the corona.' },
  { id: '171', nm: '17.1 nm', temp: 'about 600,000 °C', shows: 'Loops of plasma tracing the Sun’s magnetic field.' },
  { id: '195', nm: '19.5 nm', temp: 'about 1.5 million °C', shows: 'Active regions bright, coronal holes dark: the best overall view.' },
  { id: '284', nm: '28.4 nm', temp: 'about 2 million °C', shows: 'The hot corona, with coronal holes standing out.' },
  { id: '304', nm: '30.4 nm', temp: 'about 50,000 °C', shows: 'The chromosphere: prominences and filaments, cooler gas held up by magnetism.' },
] as const;

function SunPic({ ch, stamp }: { ch: (typeof CHANNELS)[number]; stamp: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className="rounded-2xl border border-border bg-surface p-3">
      {failed ? (
        <div className="flex aspect-square items-center justify-center rounded-full bg-black text-sm text-white">Image unavailable</div>
      ) : (
        <img
          src={`${SWPC_IMAGES_BASE}/animations/suvi/primary/${ch.id}/latest.png?t=${stamp}`}
          alt={`The Sun at ${ch.nm} from NOAA’s GOES SUVI imager. ${ch.shows}`}
          width={512}
          height={512}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="aspect-square w-full rounded-full bg-black object-cover"
        />
      )}
      <figcaption className="mt-3">
        <span className="font-medium">{ch.nm}</span> <span className="text-sm text-muted">({ch.temp})</span>
        <span className="block text-sm">{ch.shows}</span>
      </figcaption>
    </figure>
  );
}

export default function SunTodayPage() {
  usePageTitle('The Sun today: live images in six colours of ultraviolet');
  const nowMs = useNow(15 * 60_000);
  const stamp = Math.floor(nowMs / (15 * 60_000));
  const clockMs = useNow(60_000);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Aurora and space weather', to: '/aurora-forecast' }, { label: 'The Sun today' }]}
        title="The Sun today"
        lede="The Sun right now in six colours of extreme ultraviolet light from NOAA’s GOES weather satellite, each showing gas at a different temperature, from the 50,000-degree chromosphere to flares at 6 million degrees."
      />

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {CHANNELS.map((c) => (
          <SunPic key={c.id} ch={c} stamp={stamp} />
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">Images update about every four minutes; this page refreshes them every 15. Colours are added to show the different wavelengths: ultraviolet light is invisible to the eye.</p>

      <section aria-labelledby="flares-heading" className="mt-12">
        <h2 id="flares-heading" className="text-2xl">
          How active is the Sun today?
        </h2>
        <p className="mt-2 max-w-3xl text-muted">
          Flares show as sudden bright flashes in the 9.4 and 13.1 nm pictures above. GOES also measures the Sun’s X-rays every minute, which is how flares are
          graded: A, B and C are small, M is medium and X is the largest. M and X flares can black out shortwave radio on the sunlit side of Earth.
        </p>
        <SolarFlares nowMs={clockMs} />
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What you are looking at</h2>
        <p className="mt-3">
          Ultraviolet light from the Sun cannot get through our air, so these pictures come from a camera in orbit, the Solar Ultraviolet Imager on GOES. Each
          wavelength is given off by iron atoms at a particular temperature, so each picture shows a different layer of the Sun’s atmosphere.
        </p>
        <p className="mt-3">
          Bright, tangled patches are active regions over sunspots, where solar flares erupt. Dark patches are coronal holes, where the Sun’s magnetic field opens
          into space and fast solar wind streams out; when one faces Earth, auroras often follow a few days later.
        </p>
        <p className="mt-3">
          Never look at the Sun directly or through binoculars or a telescope without a proper solar filter: it can blind you in seconds.
        </p>
        <p className="mt-3">
          See how active the Sun is over years on the <Link to="/solar-cycle">solar cycle tracker</Link>, what flares do to radio on the{' '}
          <Link to="/radio-blackout">radio blackout map</Link>, and what it all means for Earth on <Link to="/aurora-forecast">aurora and space weather</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Images: NOAA GOES-R Solar Ultraviolet Imager (SUVI); X-rays and flare list: GOES X-Ray Sensor; both via the NOAA Space Weather Prediction Center.</p>
      </section>
    </div>
  );
}
