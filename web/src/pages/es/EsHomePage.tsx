import { TodayHereBlock } from '../../components/TodayHere';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { usePageTitle } from '../../hooks/usePageTitle';
import { useSpanish } from '../../lib/es';
import { EsNote } from './EsShared';
import { T13_CARDS } from '../../i18n/batches/t13';
import { T12_CARDS } from '../../i18n/batches/t12';
import { T14_CARDS } from '../../i18n/batches/t14';
import { monthOfDate, monthPath } from '../../lib/monthRoundup';
import { T09_HUB } from '../../i18n/batches/t09';
import { T10_HUB } from '../../i18n/batches/t10';
import { T11_HOME } from '../../i18n/batches/t11';
import { T07_HOME } from '../../i18n/batches/t07';
import { T06_HUB } from '../../i18n/batches/t06';
import { T04_HUB } from '../../i18n/batches/t04';
import { T02_HUB } from '../../i18n/batches/t02';
import { T05_HUB } from '../../i18n/batches/t05';
import { T03_HUB } from '../../i18n/batches/t03';
import { T01_HOME } from '../../i18n/batches/t01';

const PAGES = [
  {
    to: '/es/terremotos',
    title: 'Terremotos hoy',
    text: 'Los sismos de magnitud 4,5 o más en el mundo en las últimas 24 horas y la última semana, en directo.',
  },
  {
    to: '/es/luna',
    title: 'Fase lunar y luna llena',
    text: 'Cómo está la Luna hoy y las fechas de las próximas lunas llenas, con las superlunas.',
  },
  {
    to: '/es/fase-lunar-hoy',
    title: 'Fase lunar hoy',
    text: 'Cómo se ve la Luna esta noche, cuándo sale y se pone y cuándo es la próxima luna llena.',
  },
  {
    to: '/es/mareas',
    title: 'Mareas',
    text: 'Pleamares y bajamares estimadas para tres días en cualquier costa del mundo.',
  },
  {
    to: '/es/calidad-del-aire',
    title: 'Calidad del aire',
    text: 'El índice de calidad del aire ahora y en los próximos cuatro días en cualquier lugar del mundo.',
  },
  {
    to: '/es/el-tiempo',
    title: 'El tiempo',
    text: 'El tiempo ahora, hora a hora y para los próximos 7 días en cualquier lugar del mundo.',
  },
  {
    to: '/es/mejor-epoca-para-viajar',
    title: 'Mejor época para viajar',
    text: 'Los meses con el tiempo más agradable en cualquier lugar, con las medias de cada mes.',
  },
  {
    to: '/es/probabilidad-de-nieve-en-navidad',
    title: '¿Nieve en Navidad?',
    text: 'Cuántas veces hubo nieve en el suelo en Navidad, o en cualquier fecha, en los últimos 30 años.',
  },
  {
    to: '/es/prevision-arcoiris',
    title: 'Previsión de arcoíris',
    text: 'Las horas de esta semana en que es posible ver un arcoíris, y hacia dónde mirar.',
  },
  {
    to: '/es/distancia-de-una-tormenta',
    title: '¿A qué distancia está la tormenta?',
    text: 'Cronometra del relámpago al trueno y sabrás a qué distancia cayó el rayo.',
  },
  {
    to: '/es/sensacion-termica',
    title: 'Sensación térmica',
    text: 'Calcula el enfriamiento por viento y el índice de calor, con avisos de congelación y de calor.',
  },
  {
    to: '/es/tender-la-ropa',
    title: 'Previsión para tender la ropa',
    text: 'Si hoy es buen día para tender fuera, y las mejores horas sin lluvia.',
  },
  {
    to: '/es/temperatura-del-mar',
    title: 'Temperatura del mar',
    text: 'A qué temperatura está hoy el agua en cualquier costa, y las olas de la semana.',
  },
  {
    to: '/es/que-es-esa-luz-en-el-cielo',
    title: '¿Qué es esa luz en el cielo?',
    text: 'Planeta, estrella o satélite: lo más brillante sobre tu horizonte ahora y hacia dónde mirar.',
  },
  {
    to: '/es/salida-y-puesta-de-la-luna',
    title: 'Salida y puesta de la Luna',
    text: 'A qué hora sale y se pone la Luna cada día del mes, y por qué punto del horizonte.',
  },
  {
    to: '/es/calendario-lunar',
    title: 'Calendario lunar',
    text: 'La fase de la Luna para cada día del mes, con la hora exacta de las cuatro fases principales.',
  },
  {
    to: '/es/prevision-atardecer',
    title: 'Previsión del atardecer',
    text: 'Si las nubes se teñirán de color al ponerse el sol, para las próximas siete tardes.',
  },
  {
    to: '/es/riesgo-desastres-naturales',
    title: 'Riesgo de desastres naturales',
    text: 'Cómo se compara el riesgo de terremotos, inundaciones, tornados y otras 15 amenazas en un lugar de EE. UU. con el resto del país.',
  },
  {
    to: '/es/cambio-climatico-local',
    title: 'Cómo ha cambiado mi clima',
    text: 'Cuánto se ha calentado tu lugar desde 1950, año a año, y cómo han cambiado los días de calor y de helada.',
  },
  {
    to: '/es/polen',
    title: 'Previsión de polen',
    text: 'El polen de árboles, gramíneas y malezas previsto para los próximos cuatro días, en toda Europa.',
  },
  {
    to: '/es/cambio-de-hora',
    title: 'Cambio de hora',
    text: 'Cuándo se adelantan y se atrasan los relojes en cada país, este año y el próximo.',
  },
  {
    to: '/es/heladas',
    title: 'Fechas de heladas',
    text: 'Cuándo suele llegar la última helada de primavera y la primera de otoño donde estás, con 30 años de datos.',
  },
  {
    to: '/es/eclipse-2027',
    title: 'Eclipse total de 2027',
    text: 'El eclipse del 2 de agosto de 2027: dónde verlo, cuánto dura la totalidad y las probabilidades de cielo despejado.',
  },
  {
    to: '/es/constelaciones',
    title: 'Constelaciones',
    text: 'Las 88 constelaciones: cuándo ver cada una, sus estrellas más brillantes y un mapa de cada figura.',
  },
  { to: '/es/ciudades', title: 'Ciudades', text: 'Amanecer, atardecer, la Luna y los próximos eclipses en 989 ciudades del mundo.' },
  {
    to: monthPath(monthOfDate(new Date()), 'es'),
    title: 'Este mes en la Tierra y en el cielo',
    text: 'Fases de la Luna, lluvias de estrellas y eclipses del mes, con los terremotos más fuertes y la temperatura del planeta.',
  },
  { to: '/es/eclipses', title: 'Próximos eclipses', text: 'Todos los eclipses de Sol y de Luna de los próximos años y dónde se verán.' },
  {
    to: '/es/huracanes',
    title: 'Huracanes activos',
    text: 'Las tormentas tropicales y huracanes que sigue ahora el Centro Nacional de Huracanes de EE. UU.',
  },
  {
    to: '/es/lluvias-de-estrellas',
    title: 'Lluvias de estrellas',
    text: 'Cuándo llega al máximo cada lluvia de estrellas y a qué hora mirar desde donde estás.',
  },
  {
    to: '/es/amanecer-y-atardecer',
    title: 'Salida y puesta del sol',
    text: 'La hora de salida y puesta del sol y la duración del día para cada día del mes en tu ciudad.',
  },
  {
    to: '/es/auroras',
    title: 'Auroras',
    text: 'La probabilidad de ver una aurora esta noche y cómo está el campo magnético de la Tierra.',
  },
  // translation batches
  ...T14_CARDS.es,
  ...T13_CARDS.es,
  ...T12_CARDS.es,
  ...T09_HUB.es,
  ...T10_HUB.es,
  ...T11_HOME.es,
  ...T07_HOME.es,
  ...T06_HUB.es,
  ...T04_HUB.es,
  ...T02_HUB.es,
  ...T05_HUB.es,
  ...T03_HUB.es,
  ...T01_HOME('es'),
];

export default function EsHomePage() {
  useSpanish();
  usePageTitle('La Tierra y el espacio, en directo');
  return (
    <div lang="es">
      <PageHeader
        crumbs={[{ label: 'Inicio', to: '/es' }]}
        title="La Tierra y el espacio, en directo"
        lede="Terremotos, la Luna, eclipses, huracanes, lluvias de estrellas y auroras con datos oficiales y actualizados, explicados en español."
      />
      <TodayHereBlock />
      <h2 className="mt-14 text-2xl sm:text-3xl">Todas las páginas</h2>
      <ul className="mt-6 grid list-none gap-x-10 gap-y-8 p-0 sm:grid-cols-2">
        {PAGES.map((p) => (
          <li key={p.to} className="border-t border-border pt-3">
            <Link to={p.to} className="font-display text-2xl underline-offset-4 hover:underline">
              {p.title}
            </Link>
            <p className="mt-1 text-muted">{p.text}</p>
          </li>
        ))}
      </ul>
      <EsNote path="/es" />
    </div>
  );
}
