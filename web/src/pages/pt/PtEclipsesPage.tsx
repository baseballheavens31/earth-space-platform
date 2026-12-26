import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { eclipseSlug, upcomingLunarEclipses, upcomingSolarEclipses } from '@esi/core/eclipses';
import { PageHeader } from '../../components/PageHeader';
import { useNow } from '../../hooks/useNow';
import { usePageTitle } from '../../hooks/usePageTitle';
import { eclipseTitle } from '../../lib/eclipseRoutes';
import { LocaleNote } from '../../i18n/LocaleNote';
import { formats } from '../../i18n/format';

const f = formats('pt');
/** Hand-checked notes for eclipses Brazilians will look for (coverage from the site's own calculation). */
const NOTES: Record<string, string> = {
  '2027-02-06':
    'Cai no sábado de Carnaval. A faixa do anel de fogo cruza o sul do Chile e da Argentina e o litoral do Uruguai, e toca o extremo sul do Brasil. No resto do país o eclipse é parcial: cerca de 84% do Sol coberto no Rio de Janeiro, 78% em São Paulo e 83% em Porto Alegre.',
  '2027-08-02': 'O eclipse total mais longo do século em terra firme, sobre o sul da Espanha, o norte da África e o Egito. Não é visível do Brasil.',
};

export default function PtEclipsesPage() {
  usePageTitle('Próximos eclipses do Sol e da Lua');
  const nowMs = useNow(60 * 60_000);
  const day = new Date(nowMs).toISOString().slice(0, 10);
  const list = useMemo(() => {
    const from = new Date(`${day}T00:00:00Z`);
    const until = from.getTime() + 5 * 365.25 * 86_400_000;
    return [
      ...upcomingSolarEclipses(from, 14).map((e) => ({ peak: e.peak, label: eclipseTitle('solar', e.kind, e.peak, 'pt') })),
      ...upcomingLunarEclipses(from, 14).map((e) => ({ peak: e.peak, label: eclipseTitle('lunar', e.kind, e.peak, 'pt') })),
    ]
      .filter((e) => e.peak.getTime() < until)
      .sort((a, b) => a.peak.getTime() - b.peak.getTime());
  }, [day]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Início', to: '/pt' }, { label: 'Eclipses' }]}
        title="Próximos eclipses do Sol e da Lua"
        lede="Todos os eclipses dos próximos cinco anos, com a data e o horário do máximo e uma página para cada um com o mapa e os horários para a sua cidade."
      />
      <ul className="list-none divide-y divide-border p-0">
        {list.map((e) => {
          const slug = eclipseSlug(e.peak);
          return (
            <li key={slug} className="py-4">
              <Link to={`/pt/eclipses/${slug}`} className="font-display text-xl underline-offset-4 hover:underline">
                {e.label}
              </Link>
              <p className="text-muted">
                {f.utcDate(e.peak)}, máximo às {f.utcTime(e.peak)}
              </p>
              {NOTES[slug] && <p className="mt-2 max-w-prose">{NOTES[slug]}</p>}
            </li>
          );
        })}
      </ul>

      <section className="mt-12 max-w-prose">
        <h2 className="font-display text-2xl">Como observar um eclipse com segurança</h2>
        <p className="mt-3">
          Nunca olhe diretamente para o Sol, nem com óculos de sol comuns, binóculos ou o celular: até uma borda fina de Sol pode danificar a
          visão. Use óculos de eclipse que atendam à norma ISO 12312-2 ou projete a imagem por um furinho. Só durante os minutos de totalidade de
          um eclipse total é seguro olhar sem proteção, e é preciso colocá-la de volta assim que o Sol reaparece.
        </p>
        <p className="mt-3">Eclipses da Lua podem ser vistos sem nenhuma proteção, de toda a metade da Terra onde é noite.</p>
        <p className="mt-3 text-sm text-muted">Cálculos astronômicos próprios com a biblioteca Astronomy Engine, conferidos com as tabelas da NASA.</p>
      </section>
      <LocaleNote />
    </div>
  );
}
