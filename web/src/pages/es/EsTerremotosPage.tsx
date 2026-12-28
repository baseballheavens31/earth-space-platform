import { useMemo, useState } from 'react';
import { QuakeContext } from '../../components/QuakeContext';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { ErrorState, LoadingBlock } from '../../components/States';
import { useEarthquakeFeed } from '../../hooks/useEarthquakeFeed';
import { usePageTitle } from '../../hooks/usePageTitle';
import { dateEs, placeEs, useSpanish } from '../../lib/es';
import { EsNote } from './EsShared';

const tz = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : undefined;
const magColor = (m: number) => (m >= 7 ? '#c81d25' : m >= 6 ? '#e4572e' : m >= 5 ? '#f28c28' : '#f2c40f');

export default function EsTerremotosPage() {
  useSpanish();
  usePageTitle('Terremotos hoy en el mundo');
  const [period, setPeriod] = useState<'day' | 'week'>('day');
  const feed = useEarthquakeFeed('4.5', period);
  const events = useMemo(
    () => [...(feed.data?.events ?? [])].sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt)),
    [feed.data],
  );
  const strongest = events.reduce<(typeof events)[number] | null>(
    (a, b) => ((b.ext.magnitude ?? 0) > (a?.ext.magnitude ?? -1) ? b : a),
    null,
  );
  const fmt = (iso: string) => dateEs(new Date(iso), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }, tz);
  const mag = (m: number | null) => (m == null ? '—' : m.toLocaleString('es', { minimumFractionDigits: 1, maximumFractionDigits: 1 }));

  return (
    <div lang="es">
      <PageHeader
        crumbs={[{ label: 'Inicio', to: '/es' }, { label: 'Terremotos' }]}
        title="Terremotos hoy en el mundo"
        lede="Todos los sismos de magnitud 4,5 o más registrados por el Servicio Geológico de EE. UU. (USGS), actualizados cada pocos minutos. Las horas están en tu zona horaria."
      />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Periodo">
        {(['day', 'week'] as const).map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={period === p}
            onClick={() => setPeriod(p)}
            className={`rounded-full border px-4 py-1.5 text-sm ${period === p ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
          >
            {p === 'day' ? 'Últimas 24 horas' : 'Últimos 7 días'}
          </button>
        ))}
      </div>

      {feed.loading && <LoadingBlock label="Cargando terremotos…" />}
      {feed.error && !feed.data && (
        <ErrorState
          title="Los datos de terremotos no están disponibles"
          message="No pudimos conectar con el USGS. Inténtalo de nuevo en un momento."
          onRetry={feed.refresh}
        />
      )}

      {feed.data && (
        <>
          <dl className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-2">
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Terremotos de magnitud 4,5 o más</dt>
              <dd className="mt-1 font-display text-3xl">{events.length}</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">El más fuerte</dt>
              <dd className="mt-1 font-display text-3xl">{strongest ? `Magnitud ${mag(strongest.ext.magnitude)}` : 'Ninguno'}</dd>
              {strongest && <dd className="text-sm text-muted">{placeEs(strongest.place)}</dd>}
            </div>
          </dl>
          <h2 className="mt-12 font-display text-2xl">Lista, del más reciente al más antiguo</h2>
          <ul className="mt-4 list-none divide-y divide-border p-0">
            {events.map((e) => (
              <li key={e.id} className="flex items-center gap-4 py-3">
                <span
                  className="w-14 shrink-0 rounded-md py-1 text-center font-display text-lg text-black"
                  style={{ background: magColor(e.ext.magnitude ?? 0) }}
                >
                  {mag(e.ext.magnitude)}
                </span>
                <span className="min-w-0">
                  <span className="block">{placeEs(e.place)}</span>
                  <span className="block text-sm text-muted">
                    {fmt(e.occurredAt)}
                    {e.location.depthKm != null && ` · ${Math.round(e.location.depthKm)} km de profundidad`}
                    {e.ext.tsunamiFlag && ' · zona oceánica: consulta los avisos de tsunami oficiales'}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      <QuakeContext locale="es" nowMs={Date.now()} detailHref={(id) => `/earthquakes/${id}`} />

      <section className="mt-12 max-w-prose">
        <h2 className="font-display text-2xl">Cómo leer la magnitud</h2>
        <p className="mt-3">
          La magnitud mide la energía liberada. Cada punto más es unas 32 veces más energía: un terremoto de magnitud 7 libera unas 1.000
          veces más que uno de magnitud 5. Lo que se siente en un lugar depende también de la distancia y la profundidad: un sismo poco
          profundo y cercano sacude mucho más.
        </p>
        <p className="mt-3">
          En el mundo hay de media unos 15 terremotos de magnitud 7 o más al año. Nadie puede predecir el día y el lugar de uno concreto. Si
          notas un temblor fuerte, sigue las indicaciones de protección civil de tu país. También puedes ver{' '}
          <Link to="/earthquakes" hrefLang="en" className="underline underline-offset-4">
            el mapa en inglés
          </Link>
          .
        </p>
        <p className="mt-3 text-sm text-muted">
          Fuente: Servicio Geológico de EE. UU. (USGS). Los nombres de lugares aparecen como los da el USGS.
        </p>
      </section>
      <EsNote path="/es/terremotos" />
    </div>
  );
}
