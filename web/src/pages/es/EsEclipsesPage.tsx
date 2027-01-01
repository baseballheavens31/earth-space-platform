import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { eclipseSlug, upcomingLunarEclipses, upcomingSolarEclipses } from '@esi/core/eclipses';
import { PageHeader } from '../../components/PageHeader';
import { useNow } from '../../hooks/useNow';
import { usePageTitle } from '../../hooks/usePageTitle';
import { dateEs, useSpanish } from '../../lib/es';
import { EsNote } from './EsShared';
import { eclipseRegion, regionText } from '../../lib/eclipseRegions';

const SOLAR = { partial: 'parcial de Sol', annular: 'anular de Sol', total: 'total de Sol', hybrid: 'híbrido de Sol' } as const;
const LUNAR = { penumbral: 'penumbral de Luna', partial: 'parcial de Luna', total: 'total de Luna' } as const;
/** Hand-checked notes for eclipses Spanish speakers will look for. */
const NOTES: Record<string, string> = {
  '2027-02-06':
    'La franja del anillo de fuego cruza el sur de Chile y de Argentina y la costa de Uruguay. En el resto de Sudamérica se verá parcial: alrededor del 82 % del Sol cubierto en Buenos Aires, el 86 % en Montevideo y el 62 % en Santiago.',
  '2027-08-02':
    'La franja de totalidad cruza el sur de España (Cádiz y Málaga), el norte de Marruecos, Argelia, Túnez, Libia y Egipto, con más de seis minutos de totalidad cerca de Luxor. En el resto de España y gran parte de Europa y África se verá parcial.',
};

export default function EsEclipsesPage() {
  useSpanish();
  usePageTitle('Próximos eclipses de Sol y de Luna');
  const nowMs = useNow(60 * 60_000);
  const day = new Date(nowMs).toISOString().slice(0, 10);
  const list = useMemo(() => {
    const from = new Date(`${day}T00:00:00Z`);
    const until = from.getTime() + 5 * 365.25 * 86_400_000;
    return [
      ...upcomingSolarEclipses(from, 14).map((e) => ({ peak: e.peak, label: `Eclipse ${SOLAR[e.kind]}`, solar: true })),
      ...upcomingLunarEclipses(from, 14).map((e) => ({ peak: e.peak, label: `Eclipse ${LUNAR[e.kind]}`, solar: false })),
    ]
      .filter((e) => e.peak.getTime() < until)
      .sort((a, b) => a.peak.getTime() - b.peak.getTime());
  }, [day]);

  return (
    <div lang="es">
      <PageHeader
        crumbs={[{ label: 'Inicio', to: '/es' }, { label: 'Eclipses' }]}
        title="Próximos eclipses de Sol y de Luna"
        lede="Todos los eclipses de los próximos cinco años, con la fecha y la hora del máximo, y un enlace al mapa con las horas para tu ciudad."
      />
      <ul className="list-none divide-y divide-border p-0">
        {list.map((e) => {
          const slug = eclipseSlug(e.peak);
          return (
            <li key={slug} className="py-4">
              <p className="font-display text-xl">{e.label}</p>
              <p className="text-muted">
                <span className="first-letter:uppercase">{dateEs(e.peak, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, 'UTC')}</span>, máximo a las{' '}
                {dateEs(e.peak, { hour: '2-digit', minute: '2-digit' }, 'UTC')} UTC
              </p>
              {eclipseRegion(slug) && <p className="mt-1 max-w-prose text-sm">{regionText(eclipseRegion(slug)!, 'es').seenLabel} {regionText(eclipseRegion(slug)!, 'es').seen}.</p>}
              {NOTES[slug] && <p className="mt-2 max-w-prose">{NOTES[slug]}</p>}
              <p className="mt-1 text-sm">
                <Link to={`/es/eclipses/${slug}`} className="underline underline-offset-4">
                  Mapa, dónde se ve y horas locales
                </Link>
              </p>
            </li>
          );
        })}
      </ul>

      <section className="mt-12 max-w-prose">
        <h2 className="font-display text-2xl">Cómo mirar un eclipse sin peligro</h2>
        <p className="mt-3">
          Nunca mires al Sol directamente, ni con gafas de sol normales, prismáticos o el móvil: incluso un fino borde de Sol puede dañar la vista. Usa gafas de eclipse
          homologadas (norma ISO 12312-2) o proyecta la imagen a través de un agujero pequeño. Solo durante los minutos de totalidad de un eclipse total se puede mirar
          sin protección, y hay que volver a ponérsela en cuanto reaparece el Sol.
        </p>
        <p className="mt-3">Los eclipses de Luna se pueden mirar sin ninguna protección: se ven desde toda la mitad de la Tierra donde es de noche.</p>
        <p className="mt-3 text-sm text-muted">Cálculos astronómicos propios con la biblioteca Astronomy Engine, comprobados con las tablas de la NASA.</p>
      </section>
      <EsNote path="/es/eclipses" />
    </div>
  );
}
