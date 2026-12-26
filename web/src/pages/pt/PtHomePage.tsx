import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { usePageTitle } from '../../hooks/usePageTitle';
import { LocaleNote } from '../../i18n/LocaleNote';

const PAGES = [
  {
    to: '/pt/eclipses',
    title: 'Próximos eclipses',
    text: 'Todos os eclipses do Sol e da Lua dos próximos cinco anos, com horários para cidades do Brasil e para a sua localização.',
  },
];

export default function PtHomePage() {
  usePageTitle('A Terra e o espaço, ao vivo');
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Início', to: '/pt' }]}
        title="A Terra e o espaço, ao vivo"
        lede="Eclipses e o céu com cálculos próprios e dados oficiais, explicados em português."
      />
      <ul className="grid list-none gap-x-10 gap-y-8 p-0 sm:grid-cols-2">
        {PAGES.map((p) => (
          <li key={p.to} className="border-t border-border pt-3">
            <Link to={p.to} className="font-display text-2xl underline-offset-4 hover:underline">
              {p.title}
            </Link>
            <p className="mt-1 text-muted">{p.text}</p>
          </li>
        ))}
      </ul>
      <LocaleNote />
    </div>
  );
}
