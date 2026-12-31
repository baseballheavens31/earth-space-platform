import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { inHurricaneSeason, ProviderError, parseStorms } from '@esi/core';
import { PageHeader } from '../../components/PageHeader';
import { ErrorState, LoadingBlock } from '../../components/States';
import { useNow } from '../../hooks/useNow';
import { usePageTitle } from '../../hooks/usePageTitle';
import { usePolled } from '../../hooks/usePolled';
import { fetchCached } from '../../lib/cache';
import { dateEs, useSpanish } from '../../lib/es';
import { EsNote } from './EsShared';

const BASIN: Record<string, string> = { Atlantic: 'Atlántico', 'Eastern Pacific': 'Pacífico oriental', 'Central Pacific': 'Pacífico central', Unknown: 'Cuenca desconocida' };
function strength(kt: number | null): string {
  if (kt == null) return 'Intensidad sin datos';
  if (kt >= 137) return 'Huracán de categoría 5';
  if (kt >= 113) return 'Huracán de categoría 4';
  if (kt >= 96) return 'Huracán de categoría 3';
  if (kt >= 83) return 'Huracán de categoría 2';
  if (kt >= 64) return 'Huracán de categoría 1';
  if (kt >= 34) return 'Tormenta tropical';
  return 'Depresión tropical';
}
const kmh = (kt: number | null) => (kt == null ? '—' : `${Math.round(kt * 1.852)} km/h`);
const DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];

export default function EsHuracanesPage() {
  useSpanish();
  usePageTitle('Huracanes y tormentas tropicales activos');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const q = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const c = await fetchCached('nhc-active-storms', signal).catch((e) => {
        throw e instanceof ProviderError ? e : new ProviderError('network', 'No pudimos cargar la lista de tormentas.');
      });
      return { fetchedAt: c.fetchedAt, storms: parseStorms(c.body) };
    }, []),
    15 * 60_000,
    'la lista de tormentas',
  );
  const season = inHurricaneSeason(now, 'Atlantic') || inHurricaneSeason(now, 'Eastern Pacific');
  const storms = q.data?.storms ?? [];

  return (
    <div lang="es">
      <PageHeader
        crumbs={[{ label: 'Inicio', to: '/es' }, { label: 'Huracanes' }]}
        title="Huracanes y tormentas tropicales activos"
        lede="Las tormentas que sigue ahora el Centro Nacional de Huracanes de EE. UU. (NHC) en el Atlántico, el Caribe, el golfo de México y el Pacífico oriental y central."
      />
      <p className="max-w-3xl border-l-4 border-trace-soft pl-5 text-muted">
        Si las autoridades ordenan evacuar, hazlo. Esta página resume los avisos del NHC y puede ir con retraso: sigue siempre a la protección civil y al servicio
        meteorológico de tu país.
      </p>

      {q.loading && <LoadingBlock label="Cargando tormentas…" />}
      {q.error && !q.data && <ErrorState title="La lista de tormentas no está disponible" message="Inténtalo de nuevo en unos minutos." onRetry={q.refresh} />}

      {q.data && storms.length === 0 && (
        <div className="mt-8 bg-surface px-5 py-6">
          <h2 className="font-display text-2xl">Ahora mismo no hay tormentas activas</h2>
          <p className="mt-2 max-w-prose">
            {season
              ? 'Es temporada de huracanes, pero el NHC no sigue ninguna tormenta en este momento.'
              : 'Fuera de temporada es lo normal. La temporada del Atlántico va del 1 de junio al 30 de noviembre, y la del Pacífico oriental empieza el 15 de mayo.'}
          </p>
        </div>
      )}

      {storms.length > 0 && (
        <ul className="mt-8 grid list-none gap-6 p-0 md:grid-cols-2">
          {storms.map((s) => (
            <li key={s.id} className="border-t-4 border-accent pt-3">
              <h2 className="font-display text-2xl">{s.name}</h2>
              <p className="text-muted">
                {strength(s.windKt)} · {BASIN[s.basin] ?? s.basin}
              </p>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-muted">Viento máximo sostenido</dt>
                <dd>{kmh(s.windKt)}</dd>
                <dt className="text-muted">Presión</dt>
                <dd>{s.pressureMb != null ? `${s.pressureMb} hPa` : '—'}</dd>
                <dt className="text-muted">Movimiento</dt>
                <dd>
                  {s.movementDir != null && s.movementMph != null
                    ? `Hacia el ${DIRS[Math.round(s.movementDir / 22.5) % 16]} a ${Math.round(s.movementMph * 1.609)} km/h`
                    : 'Casi estacionaria o sin datos'}
                </dd>
                <dt className="text-muted">Posición</dt>
                <dd>
                  {Math.abs(s.lat).toFixed(1).replace('.', ',')}° {s.lat >= 0 ? 'N' : 'S'}, {Math.abs(s.lon).toFixed(1).replace('.', ',')}° {s.lon >= 0 ? 'E' : 'O'}
                </dd>
                {s.lastUpdate && (
                  <>
                    <dt className="text-muted">Actualizado</dt>
                    <dd>{dateEs(new Date(s.lastUpdate), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</dd>
                  </>
                )}
              </dl>
              {s.hasWatchesWarnings && <p className="mt-2 font-medium">Hay avisos o vigilancias en vigor para zonas de tierra.</p>}
              {s.advisoryUrl && (
                <p className="mt-2 text-sm">
                  <a href={s.advisoryUrl} hrefLang="en" className="underline underline-offset-4" rel="noopener">
                    Aviso oficial del NHC (en inglés)
                  </a>
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="font-display text-2xl">Las categorías</h2>
        <p className="mt-3">
          Una tormenta tropical tiene vientos sostenidos de 63 km/h o más. A partir de 119 km/h es un huracán, que la escala Saffir-Simpson clasifica de la
          categoría 1 a la 5 (252 km/h o más). Desde la categoría 3 se habla de huracán mayor. El viento no es el único peligro: la marejada ciclónica y las
          inundaciones por lluvia causan la mayoría de las muertes.
        </p>
        <p className="mt-3">
          También puedes ver el{' '}
          <Link to="/hurricane-tracker" hrefLang="en" className="underline underline-offset-4">
            mapa con el cono de pronóstico
          </Link>{' '}
          y el{' '}
          <Link to="/hurricane-history" hrefLang="en" className="underline underline-offset-4">
            historial de huracanes cerca de tu ciudad
          </Link>{' '}
          (en inglés).
        </p>
        <p className="mt-3 text-sm text-muted">Fuente: Centro Nacional de Huracanes de EE. UU. (NOAA/NHC).</p>
      </section>
      <EsNote path="/es/huracanes" />
    </div>
  );
}
