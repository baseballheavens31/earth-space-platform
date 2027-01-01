/** Recent rocket launches (/launch-history and twins). */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import { T05_PATHS } from '../batches/t05';

export interface LaunchHistoryMessages {
  path: string;
  metaTitle: string;
  description: string;
  crumbLaunches: string;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  yearCount: (n: number, year: number) => string;
  yearListed: (n: number, year: number) => string;
  /** The whole of a year that has ended. */
  yearTotal: (n: number, year: number) => string;
  /** The summary paragraph; `busiest` is already a list like "SpaceX (60), CASC (20)". */
  summary: (total: number, span: string, ok: number, failed: number, busiest: string) => string;
  pace: (perWeek: string, every: string) => string;
  hours: (n: number) => string;
  days: (n: string) => string;
  span: (from: string, to: string) => string;
  whoHeading: string;
  whoNote: (n: number) => string;
  byRocket: string;
  rocket: string;
  byCompany: string;
  company: string;
  cols: [string, string, string, string];
  scrollable: (title: string) => string;
  caption: (title: string) => string;
  sitesHeading: string;
  unknownSite: string;
  unknownCountry: string;
  everyHeading: string;
  launchedFrom: string;
  allCountries: (n: number) => string;
  launchCompany: string;
  allCompanies: string;
  outcome: string;
  anyOutcome: string;
  reachedOrbit: string;
  failedOption: (n: number) => string;
  noMatch: string;
  shown: (n: number) => string;
  outcomes: Record<string, string>;
  /** The line under each launch: date, company, site, then orbit and mission type when known. */
  line: (date: string, provider: string, site: string, orbit: string | null, type: string | null) => string;
  wentWrong: string;
  /** Mission types from Launch Library 2, in this language (unknown ones stay as they come). */
  types: Record<string, string>;
  /** Orbit types and what a success rate means; `small` gets the three failure-rate bounds already formatted as percentages. */
  orbits: {
    heading: string;
    intro: string;
    caption: string;
    cols: [string, string, string];
    rows: { name: string; height: string; what: string }[];
    ratesHeading: string;
    rates: string;
    small: (ten: string, fifty: string, threeHundred: string) => string;
  };
  aboutHeading: string;
  about: [string, string, string, string, string];
  credit: string;
  faq: Faq[];
}

const en: LaunchHistoryMessages = {
  path: T05_PATHS.launchHistory.en,
  metaTitle: 'Recent rocket launches worldwide and how they went',
  description:
    'The last 100 orbital launches worldwide, with this year’s total, success rates by rocket and company, and filters by country, company and outcome.',
  crumbLaunches: 'Launches',
  crumb: 'Launch history',
  title: 'Recent rocket launches',
  lede: 'The last 100 orbital launch attempts around the world: which rocket, who launched it, from where, what it carried and whether it reached orbit.',
  loading: 'Loading recent launches…',
  unavailable: 'Launch history is unavailable',
  yearCount: (n, y) => `${n} orbital launch attempts so far in ${y}`,
  yearListed: (n, y) => `${n} launches listed for ${y}`,
  yearTotal: (n, y) => `${n} orbital launch attempts in ${y}`,
  summary: (total, span, ok, failed, busiest) =>
    `Of the last ${total} attempts (${span}), ${ok} reached orbit${failed ? ` and ${failed} failed or only partly succeeded` : ''}. The busiest launchers were ${busiest}.`,
  pace: (w, every) => ` That is about ${w} launches a week, or one every ${every}.`,
  hours: (n) => `${n} hours`,
  days: (n) => `${n} days`,
  span: (a, b) => `${a} to ${b}`,
  whoHeading: 'Who launched, and how reliably',
  whoNote: (n) => `Over the last ${n} launches. A partial failure counts as a failure.`,
  byRocket: 'By rocket',
  rocket: 'Rocket',
  byCompany: 'By launch company',
  company: 'Company',
  cols: ['Launches', 'Reached orbit', 'Failed', 'Success'],
  scrollable: (t) => `${t}, scrollable`,
  caption: (t) => `${t}: launches, how many reached orbit, failures and success rate`,
  sitesHeading: 'Busiest launch sites',
  unknownSite: 'Unknown site',
  unknownCountry: 'Unknown',
  everyHeading: 'Every launch',
  launchedFrom: 'Launched from',
  allCountries: (n) => `All countries (${n})`,
  launchCompany: 'Launch company',
  allCompanies: 'All companies',
  outcome: 'Outcome',
  anyOutcome: 'Any outcome',
  reachedOrbit: 'Reached orbit',
  failedOption: (n) => `Failed or partly failed (${n})`,
  noMatch: 'No launches match these choices.',
  shown: (n) => `${n} ${n === 1 ? 'launch' : 'launches'} shown.`,
  outcomes: { Success: 'Success', Failure: 'Failure', 'Partial Failure': 'Partial failure' },
  line: (date, provider, site, orbit, type) => `${date}, ${provider}, ${site}${orbit ? `, to ${orbit}` : ''}${type ? `, ${type.toLowerCase()} mission` : ''}.`,
  wentWrong: ' What went wrong: ',
  types: {},
  orbits: {
    heading: 'Where the rockets go: orbit types',
    intro:
      'Each launch in the list gives its target orbit. Higher orbits take much more energy: a Falcon 9 can lift about 22.8 tonnes to low Earth orbit but about 8.3 tonnes to geostationary transfer orbit (both without recovering the booster), so the same rocket counts as a very different job depending on where it is going.',
    caption: 'Orbit types: how high they are and what uses them',
    cols: ['Orbit', 'Where it is', 'Used by'],
    rows: [
      {
        name: 'Low Earth Orbit (LEO)',
        height: 'About 160 to 2,000 km up; one lap in about 90 minutes at 400 km',
        what: 'The space stations, Starlink and most other satellite constellations',
      },
      {
        name: 'Sun-Synchronous Orbit (SSO)',
        height: 'About 500 to 800 km, tilted about 98° so it passes near both poles',
        what: 'Earth-imaging and weather satellites: each place is passed over at the same local time every day',
      },
      {
        name: 'Polar Orbit (PO)',
        height: 'Low orbits crossing both poles',
        what: 'Satellites that need to see the whole globe, including some spy and science satellites',
      },
      {
        name: 'Medium Earth Orbit (MEO)',
        height: '2,000 to 35,786 km; GPS flies at about 20,200 km, two laps a day',
        what: 'Navigation satellites: GPS, Galileo, GLONASS and BeiDou',
      },
      {
        name: 'Geostationary Transfer Orbit (GTO)',
        height: 'A long ellipse from a few hundred km up to about 35,786 km',
        what: 'A drop-off point: the satellite fires its own engine to circle at the top and become geostationary',
      },
      {
        name: 'Geostationary Orbit (GEO)',
        height: '35,786 km above the equator, one lap per day, so it hangs over one spot',
        what: 'Television, communications and weather satellites such as GOES',
      },
      {
        name: 'Lunar and heliocentric',
        height: 'Leaving Earth for the Moon or an orbit around the Sun',
        what: 'Moon landers and probes to planets and asteroids',
      },
    ],
    ratesHeading: 'What a success rate tells you',
    rates:
      'A launch counts as a success when the payload reaches the orbit it was meant for. A partial failure is a rocket that reaches space but leaves its payload in a lower or different orbit than planned, and it counts as a failure in the tables here. A failed booster landing does not count against a launch: the landing happens after the payload is on its way.',
    small: (a, b, c) =>
      `A perfect record over a few flights says less than it seems. If a rocket has flown 10 times without a failure, its true failure rate could still be as high as ${a} at 95% confidence; after 50 clean flights, as high as ${b}; after 300, about ${c}. A rough rule: divide 3 by the number of flights. New rockets also fail most often on their first few flights, so a young rocket’s record is best judged over its latest launches.`,
  },
  aboutHeading: 'About the list',
  about: [
    'Launch rates have soared: the world now attempts several orbital launches a week, most of them SpaceX Falcon 9 flights carrying Starlink satellites, followed by China’s Long March rockets. For what is coming up next, see ',
    'upcoming launches',
    ', and for what is in orbit now, ',
    'how crowded orbit is',
    '.',
  ],
  credit: 'Data: Launch Library 2 by The Space Devs, a community-maintained launch database, copied every 6 hours. Outcomes can be updated after a launch.',
  faq: [],
};

const es: LaunchHistoryMessages = {
  path: T05_PATHS.launchHistory.es,
  metaTitle: 'Lanzamientos de cohetes recientes en el mundo y su resultado',
  description:
    'Los últimos 100 lanzamientos orbitales del mundo, con el total de este año, la tasa de éxito por cohete y empresa, y filtros por país, empresa y resultado.',
  crumbLaunches: 'Lanzamientos',
  crumb: 'Lanzamientos recientes',
  title: 'Lanzamientos de cohetes recientes',
  lede: 'Los últimos 100 intentos de lanzamiento orbital en todo el mundo: qué cohete, quién lo lanzó, desde dónde, qué llevaba y si llegó a la órbita.',
  loading: 'Cargando los lanzamientos recientes…',
  unavailable: 'El historial de lanzamientos no está disponible',
  yearCount: (n, y) => `${n} ${n === 1 ? 'intento' : 'intentos'} de lanzamiento orbital en lo que va de ${y}`,
  yearListed: (n, y) => `${n} ${n === 1 ? 'lanzamiento registrado' : 'lanzamientos registrados'} en ${y}`,
  yearTotal: (n, y) => `${n} ${n === 1 ? 'intento' : 'intentos'} de lanzamiento orbital en ${y}`,
  summary: (total, span, ok, failed, busiest) =>
    `De los últimos ${total} intentos (${span}), ${ok} ${ok === 1 ? 'llegó' : 'llegaron'} a la órbita${
      failed ? ` y ${failed} ${failed === 1 ? 'falló o solo tuvo éxito en parte' : 'fallaron o solo tuvieron éxito en parte'}` : ''
    }. Los que más lanzaron fueron ${busiest}.`,
  pace: (w, every) => ` Son unos ${w} lanzamientos por semana, o uno cada ${every}.`,
  hours: (n) => `${n} horas`,
  days: (n) => `${n} días`,
  span: (a, b) => `del ${a} al ${b}`,
  whoHeading: 'Quién lanzó y con qué fiabilidad',
  whoNote: (n) => `En los últimos ${n} lanzamientos. Un fallo parcial cuenta como fallo.`,
  byRocket: 'Por cohete',
  rocket: 'Cohete',
  byCompany: 'Por empresa de lanzamiento',
  company: 'Empresa',
  cols: ['Lanzamientos', 'Llegaron a la órbita', 'Fallidos', 'Éxito'],
  scrollable: (t) => `${t}, se desplaza hacia los lados`,
  caption: (t) => `${t}: lanzamientos, cuántos llegaron a la órbita, fallos y tasa de éxito`,
  sitesHeading: 'Bases de lanzamiento con más actividad',
  unknownSite: 'Base desconocida',
  unknownCountry: 'País desconocido',
  everyHeading: 'Todos los lanzamientos',
  launchedFrom: 'Lanzado desde',
  allCountries: (n) => `Todos los países (${n})`,
  launchCompany: 'Empresa de lanzamiento',
  allCompanies: 'Todas las empresas',
  outcome: 'Resultado',
  anyOutcome: 'Cualquier resultado',
  reachedOrbit: 'Llegó a la órbita',
  failedOption: (n) => `Fallo total o parcial (${n})`,
  noMatch: 'Ningún lanzamiento coincide con esta selección.',
  shown: (n) => `${n} ${n === 1 ? 'lanzamiento' : 'lanzamientos'} en la lista.`,
  outcomes: { Success: 'Éxito', Failure: 'Fallo', 'Partial Failure': 'Fallo parcial' },
  line: (date, provider, site, orbit, type) => `${date}, ${provider}, ${site}${orbit ? `, a órbita ${orbit}` : ''}${type ? `, misión: ${type}` : ''}.`,
  wentWrong: ' Qué falló (en inglés): ',
  types: {
    Communications: 'comunicaciones',
    'Earth Science': 'observación de la Tierra',
    'Test Flight': 'vuelo de prueba',
    'Government/Top Secret': 'gubernamental o secreta',
    Navigation: 'navegación',
    Resupply: 'reabastecimiento',
    'Human Exploration': 'vuelo tripulado',
    Tourism: 'turismo espacial',
    'Planetary Science': 'ciencia planetaria',
    Astrophysics: 'astrofísica',
    Heliophysics: 'heliofísica',
    'Robotic Exploration': 'exploración robótica',
    'Dedicated Rideshare': 'lanzamiento compartido',
    Technology: 'tecnología',
    'Lunar Exploration': 'exploración lunar',
    Biology: 'biología',
    Meteorology: 'meteorología',
    Unknown: 'desconocida',
  },
  orbits: {
    heading: 'Adónde van los cohetes: tipos de órbita',
    intro:
      'Cada lanzamiento de la lista indica su órbita de destino. Las órbitas más altas exigen mucha más energía: un Falcon 9 puede poner unas 22,8 toneladas en órbita baja, pero solo unas 8,3 toneladas en órbita de transferencia geoestacionaria (en ambos casos sin recuperar la primera etapa), así que el mismo cohete hace un trabajo muy distinto según adónde vaya.',
    caption: 'Tipos de órbita: a qué altura están y quién las usa',
    cols: ['Órbita', 'Dónde está', 'La usan'],
    rows: [
      {
        name: 'Órbita terrestre baja (LEO)',
        height: 'Entre unos 160 y 2000 km de altura; una vuelta en unos 90 minutos a 400 km',
        what: 'Las estaciones espaciales, Starlink y la mayoría de las demás constelaciones de satélites',
      },
      {
        name: 'Órbita heliosíncrona (SSO)',
        height: 'Entre unos 500 y 800 km, inclinada unos 98° para pasar cerca de los dos polos',
        what: 'Satélites de observación de la Tierra y meteorológicos: pasan sobre cada lugar a la misma hora local todos los días',
      },
      {
        name: 'Órbita polar (PO)',
        height: 'Órbitas bajas que cruzan los dos polos',
        what: 'Satélites que necesitan ver todo el planeta, entre ellos algunos satélites espía y científicos',
      },
      {
        name: 'Órbita terrestre media (MEO)',
        height: 'De 2000 a 35.786 km; el GPS vuela a unos 20.200 km y da dos vueltas al día',
        what: 'Satélites de navegación: GPS, Galileo, GLONASS y BeiDou',
      },
      {
        name: 'Órbita de transferencia geoestacionaria (GTO)',
        height: 'Una elipse alargada desde unos cientos de km hasta unos 35.786 km',
        what: 'Un punto de entrega: el satélite enciende su propio motor para circularizar la órbita en el punto más alto y volverse geoestacionario',
      },
      {
        name: 'Órbita geoestacionaria (GEO)',
        height: 'A 35.786 km sobre el ecuador, una vuelta al día, de modo que se queda sobre el mismo punto',
        what: 'Satélites de televisión, comunicaciones y meteorológicos como los GOES',
      },
      {
        name: 'Lunar y heliocéntrica',
        height: 'Salir de la Tierra hacia la Luna o hacia una órbita alrededor del Sol',
        what: 'Módulos de aterrizaje lunares y sondas hacia planetas y asteroides',
      },
    ],
    ratesHeading: 'Qué dice una tasa de éxito',
    rates:
      'Un lanzamiento cuenta como éxito cuando la carga útil llega a la órbita prevista. Un fallo parcial es un cohete que llega al espacio pero deja su carga en una órbita más baja o distinta de la prevista, y en las tablas de esta página cuenta como fallo. Un aterrizaje fallido de la primera etapa no cuenta en contra del lanzamiento: el aterrizaje ocurre cuando la carga ya va camino de su órbita.',
    small: (a, b, c) =>
      `Un historial perfecto en pocos vuelos dice menos de lo que parece. Si un cohete ha volado 10 veces sin fallos, su tasa real de fallos aún podría llegar al ${a} con un 95 % de confianza; tras 50 vuelos sin fallos, al ${b}; tras 300, alrededor del ${c}. Una regla aproximada: dividir 3 entre el número de vuelos. Además, los cohetes nuevos fallan sobre todo en sus primeros vuelos, así que el historial de un cohete joven se juzga mejor por sus últimos lanzamientos.`,
  },
  aboutHeading: 'Sobre la lista',
  about: [
    'El ritmo de lanzamientos se ha disparado: el mundo intenta ya varios lanzamientos orbitales por semana, la mayoría vuelos del Falcon 9 de SpaceX con satélites Starlink, seguidos de los cohetes chinos Larga Marcha. Para ver lo que viene, consulta ',
    'los próximos lanzamientos',
    ', y para lo que hay ahora en órbita, ',
    'lo abarrotada que está la órbita',
    '.',
  ],
  credit:
    'Datos: Launch Library 2, de The Space Devs, una base de datos de lanzamientos mantenida por la comunidad, copiada cada 6 horas. Los resultados pueden corregirse después de un lanzamiento. Los nombres de cohetes, misiones y bases se dejan como en la fuente.',
  faq: [
    {
      q: '¿Cuántos cohetes se lanzan cada año?',
      a: 'Últimamente, más de 200 lanzamientos orbitales al año en todo el mundo, más que nunca, con Estados Unidos y China a la cabeza. La página recoge los lanzamientos recientes y su resultado.',
    },
    {
      q: '¿Qué cohete es el que más se lanza?',
      a: 'El Falcon 9 de SpaceX, con mucha diferencia, casi siempre con satélites Starlink. Las tablas de arriba cuentan los últimos 100 lanzamientos por cohete y por empresa, con cuántos llegaron a la órbita.',
    },
  ],
};

const pt: LaunchHistoryMessages = {
  path: T05_PATHS.launchHistory.pt,
  metaTitle: 'Lançamentos de foguetes recentes no mundo e como foram',
  description:
    'Os últimos 100 lançamentos orbitais do mundo, com o total deste ano, a taxa de sucesso por foguete e empresa, e filtros por país, empresa e resultado.',
  crumbLaunches: 'Lançamentos',
  crumb: 'Lançamentos recentes',
  title: 'Lançamentos de foguetes recentes',
  lede: 'As últimas 100 tentativas de lançamento orbital no mundo: qual foguete, quem lançou, de onde, o que levava e se chegou à órbita.',
  loading: 'Carregando os lançamentos recentes…',
  unavailable: 'O histórico de lançamentos não está disponível',
  yearCount: (n, y) => `${n} ${n === 1 ? 'tentativa' : 'tentativas'} de lançamento orbital até agora em ${y}`,
  yearListed: (n, y) => `${n} ${n === 1 ? 'lançamento registrado' : 'lançamentos registrados'} em ${y}`,
  yearTotal: (n, y) => `${n} ${n === 1 ? 'tentativa' : 'tentativas'} de lançamento orbital em ${y}`,
  summary: (total, span, ok, failed, busiest) =>
    `Das últimas ${total} tentativas (${span}), ${ok} ${ok === 1 ? 'chegou' : 'chegaram'} à órbita${
      failed ? ` e ${failed} ${failed === 1 ? 'falhou ou só deu certo em parte' : 'falharam ou só deram certo em parte'}` : ''
    }. Quem mais lançou: ${busiest}.`,
  pace: (w, every) => ` São cerca de ${w} lançamentos por semana, ou um a cada ${every}.`,
  hours: (n) => `${n} horas`,
  days: (n) => `${n} dias`,
  span: (a, b) => `de ${a} a ${b}`,
  whoHeading: 'Quem lançou, e com que confiabilidade',
  whoNote: (n) => `Nos últimos ${n} lançamentos. Uma falha parcial conta como falha.`,
  byRocket: 'Por foguete',
  rocket: 'Foguete',
  byCompany: 'Por empresa de lançamento',
  company: 'Empresa',
  cols: ['Lançamentos', 'Chegaram à órbita', 'Falharam', 'Sucesso'],
  scrollable: (t) => `${t}, role para o lado`,
  caption: (t) => `${t}: lançamentos, quantos chegaram à órbita, falhas e taxa de sucesso`,
  sitesHeading: 'Bases de lançamento mais movimentadas',
  unknownSite: 'Base desconhecida',
  unknownCountry: 'País desconhecido',
  everyHeading: 'Todos os lançamentos',
  launchedFrom: 'Lançado de',
  allCountries: (n) => `Todos os países (${n})`,
  launchCompany: 'Empresa de lançamento',
  allCompanies: 'Todas as empresas',
  outcome: 'Resultado',
  anyOutcome: 'Qualquer resultado',
  reachedOrbit: 'Chegou à órbita',
  failedOption: (n) => `Falha total ou parcial (${n})`,
  noMatch: 'Nenhum lançamento corresponde a essa seleção.',
  shown: (n) => `${n} ${n === 1 ? 'lançamento' : 'lançamentos'} na lista.`,
  outcomes: { Success: 'Sucesso', Failure: 'Falha', 'Partial Failure': 'Falha parcial' },
  line: (date, provider, site, orbit, type) => `${date}, ${provider}, ${site}${orbit ? `, para órbita ${orbit}` : ''}${type ? `, missão: ${type}` : ''}.`,
  wentWrong: ' O que deu errado (em inglês): ',
  types: {
    Communications: 'comunicações',
    'Earth Science': 'observação da Terra',
    'Test Flight': 'voo de teste',
    'Government/Top Secret': 'governamental ou secreta',
    Navigation: 'navegação',
    Resupply: 'reabastecimento',
    'Human Exploration': 'voo tripulado',
    Tourism: 'turismo espacial',
    'Planetary Science': 'ciência planetária',
    Astrophysics: 'astrofísica',
    Heliophysics: 'heliofísica',
    'Robotic Exploration': 'exploração robótica',
    'Dedicated Rideshare': 'lançamento compartilhado',
    Technology: 'tecnologia',
    'Lunar Exploration': 'exploração lunar',
    Biology: 'biologia',
    Meteorology: 'meteorologia',
    Unknown: 'desconhecida',
  },
  orbits: {
    heading: 'Para onde vão os foguetes: tipos de órbita',
    intro:
      'Cada lançamento da lista informa a órbita de destino. Órbitas mais altas exigem muito mais energia: um Falcon 9 consegue levar cerca de 22,8 toneladas à órbita baixa, mas só cerca de 8,3 toneladas à órbita de transferência geoestacionária (nos dois casos sem recuperar o primeiro estágio), então o mesmo foguete faz um trabalho bem diferente dependendo do destino.',
    caption: 'Tipos de órbita: a que altura ficam e quem as usa',
    cols: ['Órbita', 'Onde fica', 'Usada por'],
    rows: [
      {
        name: 'Órbita terrestre baixa (LEO)',
        height: 'Entre cerca de 160 e 2.000 km de altitude; uma volta em cerca de 90 minutos a 400 km',
        what: 'As estações espaciais, a Starlink e a maioria das outras constelações de satélites',
      },
      {
        name: 'Órbita heliossíncrona (SSO)',
        height: 'Entre cerca de 500 e 800 km, inclinada cerca de 98° para passar perto dos dois polos',
        what: 'Satélites de observação da Terra e meteorológicos: passam sobre cada lugar no mesmo horário local todos os dias',
      },
      {
        name: 'Órbita polar (PO)',
        height: 'Órbitas baixas que cruzam os dois polos',
        what: 'Satélites que precisam ver o planeta inteiro, incluindo alguns satélites espiões e científicos',
      },
      {
        name: 'Órbita terrestre média (MEO)',
        height: 'De 2.000 a 35.786 km; o GPS voa a cerca de 20.200 km, com duas voltas por dia',
        what: 'Satélites de navegação: GPS, Galileo, GLONASS e BeiDou',
      },
      {
        name: 'Órbita de transferência geoestacionária (GTO)',
        height: 'Uma elipse alongada de algumas centenas de km até cerca de 35.786 km',
        what: 'Um ponto de entrega: o satélite liga o próprio motor para circularizar a órbita no ponto mais alto e se tornar geoestacionário',
      },
      {
        name: 'Órbita geoestacionária (GEO)',
        height: 'A 35.786 km acima do equador, uma volta por dia, por isso fica parado sobre o mesmo ponto',
        what: 'Satélites de televisão, comunicações e meteorologia, como os GOES',
      },
      {
        name: 'Lunar e heliocêntrica',
        height: 'Saindo da Terra rumo à Lua ou a uma órbita ao redor do Sol',
        what: 'Módulos de pouso lunar e sondas para planetas e asteroides',
      },
    ],
    ratesHeading: 'O que uma taxa de sucesso diz',
    rates:
      'Um lançamento conta como sucesso quando a carga útil chega à órbita planejada. Uma falha parcial é um foguete que chega ao espaço, mas deixa a carga numa órbita mais baixa ou diferente da planejada, e ela conta como falha nas tabelas desta página. Um pouso malsucedido do primeiro estágio não conta contra o lançamento: o pouso acontece quando a carga já está a caminho.',
    small: (a, b, c) =>
      `Um histórico perfeito em poucos voos diz menos do que parece. Se um foguete voou 10 vezes sem falhas, a taxa real de falhas ainda pode chegar a ${a} com 95% de confiança; depois de 50 voos sem falhas, a ${b}; depois de 300, a cerca de ${c}. Uma regra prática: divida 3 pelo número de voos. Foguetes novos também falham mais nos primeiros voos, então o histórico de um foguete novo é mais bem avaliado pelos lançamentos mais recentes.`,
  },
  aboutHeading: 'Sobre a lista',
  about: [
    'O ritmo de lançamentos disparou: o mundo já tenta vários lançamentos orbitais por semana, a maioria voos do Falcon 9 da SpaceX com satélites Starlink, seguidos dos foguetes chineses Longa Marcha. Para saber o que vem por aí, veja ',
    'os próximos lançamentos',
    ', e para o que está em órbita agora, ',
    'quão lotada está a órbita',
    '.',
  ],
  credit:
    'Dados: Launch Library 2, da The Space Devs, uma base de dados de lançamentos mantida pela comunidade, copiada a cada 6 horas. Os resultados podem ser atualizados depois de um lançamento. Os nomes de foguetes, missões e bases ficam como na fonte.',
  faq: [
    {
      q: 'Quantos foguetes são lançados por ano?',
      a: 'Ultimamente, mais de 200 lançamentos orbitais por ano no mundo, mais do que nunca, com Estados Unidos e China na frente. A página lista os lançamentos recentes e o resultado de cada um.',
    },
    {
      q: 'Qual foguete é o mais lançado?',
      a: 'O Falcon 9 da SpaceX, com folga, quase sempre levando satélites Starlink. As tabelas acima contam os últimos 100 lançamentos por foguete e por empresa, com quantos chegaram à órbita.',
    },
  ],
};

const de: LaunchHistoryMessages = {
  path: T05_PATHS.launchHistory.de,
  metaTitle: 'Letzte Raketenstarts weltweit und wie sie ausgingen',
  description:
    'Die letzten 100 Orbitalstarts weltweit, mit der Zahl für dieses Jahr, Erfolgsquoten nach Rakete und Firma und Filtern nach Land, Firma und Ergebnis.',
  crumbLaunches: 'Raketenstarts',
  crumb: 'Letzte Raketenstarts',
  title: 'Die letzten Raketenstarts',
  lede: 'Die letzten 100 Orbitalstartversuche weltweit: welche Rakete, wer sie gestartet hat, von wo, was sie an Bord hatte und ob sie die Umlaufbahn erreicht hat.',
  loading: 'Letzte Raketenstarts werden geladen…',
  unavailable: 'Die Startliste ist nicht verfügbar',
  yearCount: (n, y) => `${n} ${n === 1 ? 'Orbitalstartversuch' : 'Orbitalstartversuche'} bisher im Jahr ${y}`,
  yearListed: (n, y) => `${n} ${n === 1 ? 'Start' : 'Starts'} für ${y} erfasst`,
  yearTotal: (n, y) => `${n} ${n === 1 ? 'Orbitalstartversuch' : 'Orbitalstartversuche'} im Jahr ${y}`,
  summary: (total, span, ok, failed, busiest) =>
    `Von den letzten ${total} Versuchen (${span}) ${ok === 1 ? 'erreichte 1' : `erreichten ${ok}`} die Umlaufbahn${
      failed ? `, ${failed} ${failed === 1 ? 'schlug ganz oder teilweise fehl' : 'schlugen ganz oder teilweise fehl'}` : ''
    }. Am häufigsten starteten ${busiest}.`,
  pace: (w, every) => ` Das sind etwa ${w} Starts pro Woche, einer alle ${every}.`,
  hours: (n) => `${n} Stunden`,
  days: (n) => `${n} Tage`,
  span: (a, b) => `${a} bis ${b}`,
  whoHeading: 'Wer gestartet hat, und wie zuverlässig',
  whoNote: (n) => `In den letzten ${n} Starts. Ein Teilerfolg zählt als Fehlschlag.`,
  byRocket: 'Nach Rakete',
  rocket: 'Rakete',
  byCompany: 'Nach Startanbieter',
  company: 'Firma',
  cols: ['Starts', 'Im Orbit', 'Fehlschläge', 'Erfolg'],
  scrollable: (t) => `${t}, seitlich scrollbar`,
  caption: (t) => `${t}: Starts, wie viele die Umlaufbahn erreichten, Fehlschläge und Erfolgsquote`,
  sitesHeading: 'Startplätze mit den meisten Starts',
  unknownSite: 'Unbekannter Startplatz',
  unknownCountry: 'Unbekanntes Land',
  everyHeading: 'Alle Starts',
  launchedFrom: 'Gestartet von',
  allCountries: (n) => `Alle Länder (${n})`,
  launchCompany: 'Startanbieter',
  allCompanies: 'Alle Firmen',
  outcome: 'Ergebnis',
  anyOutcome: 'Jedes Ergebnis',
  reachedOrbit: 'Umlaufbahn erreicht',
  failedOption: (n) => `Ganz oder teilweise fehlgeschlagen (${n})`,
  noMatch: 'Kein Start passt zu dieser Auswahl.',
  shown: (n) => `${n} ${n === 1 ? 'Start' : 'Starts'} angezeigt.`,
  outcomes: { Success: 'Erfolg', Failure: 'Fehlschlag', 'Partial Failure': 'Teilweiser Fehlschlag' },
  line: (date, provider, site, orbit, type) => `${date}, ${provider}, ${site}${orbit ? `, Ziel: ${orbit}` : ''}${type ? `, Mission: ${type}` : ''}.`,
  wentWrong: ' Was schiefging (auf Englisch): ',
  types: {
    Communications: 'Kommunikation',
    'Earth Science': 'Erdbeobachtung',
    'Test Flight': 'Testflug',
    'Government/Top Secret': 'staatlich oder geheim',
    Navigation: 'Navigation',
    Resupply: 'Versorgungsflug',
    'Human Exploration': 'bemannter Flug',
    Tourism: 'Weltraumtourismus',
    'Planetary Science': 'Planetenforschung',
    Astrophysics: 'Astrophysik',
    Heliophysics: 'Sonnenphysik',
    'Robotic Exploration': 'Robotische Erkundung',
    'Dedicated Rideshare': 'Sammelstart',
    Technology: 'Technologie',
    'Lunar Exploration': 'Mondforschung',
    Biology: 'Biologie',
    Meteorology: 'Meteorologie',
    Unknown: 'unbekannt',
  },
  orbits: {
    heading: 'Wohin die Raketen fliegen: Bahntypen',
    intro:
      'Zu jedem Start in der Liste ist die Zielbahn angegeben. Höhere Bahnen kosten viel mehr Energie: Eine Falcon 9 kann etwa 22,8 Tonnen in eine niedrige Erdumlaufbahn bringen, aber nur etwa 8,3 Tonnen in eine geostationäre Transferbahn (beides ohne Bergung der Erststufe). Dieselbe Rakete leistet also je nach Ziel eine ganz andere Arbeit.',
    caption: 'Bahntypen: wie hoch sie liegen und wer sie nutzt',
    cols: ['Bahn', 'Wo sie liegt', 'Genutzt von'],
    rows: [
      {
        name: 'Niedrige Erdumlaufbahn (LEO)',
        height: 'Etwa 160 bis 2.000 km hoch; eine Runde in etwa 90 Minuten bei 400 km',
        what: 'Die Raumstationen, Starlink und die meisten anderen Satellitenkonstellationen',
      },
      {
        name: 'Sonnensynchrone Umlaufbahn (SSO)',
        height: 'Etwa 500 bis 800 km, um etwa 98° geneigt, sodass sie nahe an beiden Polen vorbeiführt',
        what: 'Erdbeobachtungs- und Wettersatelliten: Sie überfliegen jeden Ort täglich zur selben Ortszeit',
      },
      {
        name: 'Polare Umlaufbahn (PO)',
        height: 'Niedrige Bahnen über beide Pole hinweg',
        what: 'Satelliten, die den ganzen Globus sehen müssen, darunter einige Spionage- und Forschungssatelliten',
      },
      {
        name: 'Mittlere Erdumlaufbahn (MEO)',
        height: '2.000 bis 35.786 km; GPS fliegt in etwa 20.200 km Höhe, zwei Runden pro Tag',
        what: 'Navigationssatelliten: GPS, Galileo, GLONASS und BeiDou',
      },
      {
        name: 'Geostationäre Transferbahn (GTO)',
        height: 'Eine lange Ellipse von einigen hundert km bis etwa 35.786 km Höhe',
        what: 'Eine Zwischenstation: Der Satellit zündet sein eigenes Triebwerk, um am höchsten Punkt in eine Kreisbahn einzuschwenken und geostationär zu werden',
      },
      {
        name: 'Geostationäre Umlaufbahn (GEO)',
        height: '35.786 km über dem Äquator, eine Runde pro Tag, sodass der Satellit über einem Punkt stillzustehen scheint',
        what: 'Fernseh-, Kommunikations- und Wettersatelliten wie GOES',
      },
      {
        name: 'Mond- und heliozentrische Bahnen',
        height: 'Abflug von der Erde zum Mond oder in eine Bahn um die Sonne',
        what: 'Mondlandefähren und Sonden zu Planeten und Asteroiden',
      },
    ],
    ratesHeading: 'Was eine Erfolgsquote aussagt',
    rates:
      'Ein Start gilt als Erfolg, wenn die Nutzlast die vorgesehene Umlaufbahn erreicht. Ein teilweiser Fehlschlag ist eine Rakete, die zwar den Weltraum erreicht, ihre Nutzlast aber in einer niedrigeren oder anderen Bahn als geplant absetzt; in den Tabellen hier zählt er als Fehlschlag. Eine misslungene Landung der Erststufe zählt nicht gegen den Start: Die Landung findet statt, wenn die Nutzlast schon unterwegs ist.',
    small: (a, b, c) =>
      `Eine makellose Bilanz nach wenigen Flügen sagt weniger aus, als es scheint. Ist eine Rakete 10-mal ohne Fehlschlag geflogen, könnte ihre wahre Fehlschlagquote bei einem Konfidenzniveau von 95 % immer noch bis zu ${a} betragen; nach 50 fehlerfreien Flügen bis zu ${b}; nach 300 etwa ${c}. Als Faustregel: 3 durch die Zahl der Flüge teilen. Neue Raketen versagen zudem am häufigsten bei ihren ersten Flügen, daher beurteilt man die Bilanz einer jungen Rakete am besten anhand ihrer letzten Starts.`,
  },
  aboutHeading: 'Zur Liste',
  about: [
    'Die Zahl der Starts ist stark gestiegen: Weltweit gibt es inzwischen mehrere Orbitalstarts pro Woche, die meisten davon Flüge der Falcon 9 von SpaceX mit Starlink-Satelliten, gefolgt von Chinas Langer-Marsch-Raketen. Was als Nächstes startet, steht bei ',
    'den nächsten Raketenstarts',
    '; was gerade im Orbit ist, bei ',
    'wie voll die Umlaufbahnen sind',
    '.',
  ],
  credit:
    'Daten: Launch Library 2 von The Space Devs, eine von der Community gepflegte Startdatenbank, alle 6 Stunden kopiert. Ergebnisse können nach einem Start noch korrigiert werden. Namen von Raketen, Missionen und Startplätzen stehen wie in der Quelle.',
  faq: [
    {
      q: 'Wie viele Raketen werden pro Jahr gestartet?',
      a: 'Zuletzt mehr als 200 Orbitalstarts pro Jahr weltweit, so viele wie nie zuvor, angeführt von den USA und China. Die Seite listet die letzten Starts und ihr Ergebnis.',
    },
    {
      q: 'Welche Rakete startet am häufigsten?',
      a: 'Mit großem Abstand die Falcon 9 von SpaceX, meist mit Starlink-Satelliten. Die Tabellen oben zählen die letzten 100 Starts nach Rakete und Firma, mit der Zahl der Starts, die die Umlaufbahn erreichten.',
    },
  ],
};

const fr: LaunchHistoryMessages = {
  path: T05_PATHS.launchHistory.fr,
  metaTitle: 'Lancements de fusées récents dans le monde et leur résultat',
  description:
    'Les 100 derniers lancements orbitaux dans le monde, avec le total de l’année, le taux de réussite par fusée et par entreprise, et des filtres par pays et résultat.',
  crumbLaunches: 'Lancements',
  crumb: 'Lancements récents',
  title: 'Lancements de fusées récents',
  lede: 'Les 100 dernières tentatives de lancement orbital dans le monde : quelle fusée, qui l’a lancée, d’où, ce qu’elle emportait et si elle a atteint l’orbite.',
  loading: 'Chargement des lancements récents…',
  unavailable: 'L’historique des lancements est indisponible',
  yearCount: (n, y) => `${n} ${n === 1 ? 'tentative' : 'tentatives'} de lancement orbital depuis le début de ${y}`,
  yearListed: (n, y) => `${n} ${n <= 1 ? 'lancement répertorié' : 'lancements répertoriés'} en ${y}`,
  yearTotal: (n, y) => `${n} ${n <= 1 ? 'tentative' : 'tentatives'} de lancement orbital en ${y}`,
  summary: (total, span, ok, failed, busiest) =>
    `Sur les ${total} dernières tentatives (${span}), ${ok} ${ok <= 1 ? 'a atteint' : 'ont atteint'} l’orbite${
      failed ? ` et ${failed} ${failed === 1 ? 'a échoué ou n’a réussi qu’en partie' : 'ont échoué ou n’ont réussi qu’en partie'}` : ''
    }. Les lanceurs les plus actifs : ${busiest}.`,
  pace: (w, every) => ` Soit environ ${w} lancements par semaine, un lancement ${every}.`,
  hours: (n) => `toutes les ${n} heures`,
  days: (n) => `tous les ${n} jours`,
  span: (a, b) => `du ${a} au ${b}`,
  whoHeading: 'Qui a lancé, et avec quelle fiabilité',
  whoNote: (n) => `Sur les ${n} derniers lancements. Un échec partiel compte comme un échec.`,
  byRocket: 'Par fusée',
  rocket: 'Fusée',
  byCompany: 'Par entreprise de lancement',
  company: 'Entreprise',
  cols: ['Lancements', 'En orbite', 'Échecs', 'Réussite'],
  scrollable: (t) => `${t}, défilement horizontal`,
  caption: (t) => `${t} : lancements, nombre ayant atteint l’orbite, échecs et taux de réussite`,
  sitesHeading: 'Sites de lancement les plus actifs',
  unknownSite: 'Site inconnu',
  unknownCountry: 'Pays inconnu',
  everyHeading: 'Tous les lancements',
  launchedFrom: 'Lancé depuis',
  allCountries: (n) => `Tous les pays (${n})`,
  launchCompany: 'Entreprise de lancement',
  allCompanies: 'Toutes les entreprises',
  outcome: 'Résultat',
  anyOutcome: 'Tous les résultats',
  reachedOrbit: 'Orbite atteinte',
  failedOption: (n) => `Échec total ou partiel (${n})`,
  noMatch: 'Aucun lancement ne correspond à ces choix.',
  shown: (n) => `${n} ${n <= 1 ? 'lancement affiché' : 'lancements affichés'}.`,
  outcomes: { Success: 'Réussite', Failure: 'Échec', 'Partial Failure': 'Échec partiel' },
  line: (date, provider, site, orbit, type) => `${date}, ${provider}, ${site}${orbit ? `, vers l’orbite ${orbit}` : ''}${type ? `, mission : ${type}` : ''}.`,
  wentWrong: ' Ce qui n’a pas marché (en anglais) : ',
  types: {
    Communications: 'télécommunications',
    'Earth Science': 'observation de la Terre',
    'Test Flight': 'vol d’essai',
    'Government/Top Secret': 'gouvernementale ou secrète',
    Navigation: 'navigation',
    Resupply: 'ravitaillement',
    'Human Exploration': 'vol habité',
    Tourism: 'tourisme spatial',
    'Planetary Science': 'planétologie',
    Astrophysics: 'astrophysique',
    Heliophysics: 'héliophysique',
    'Robotic Exploration': 'exploration robotique',
    'Dedicated Rideshare': 'lancement groupé',
    Technology: 'technologie',
    'Lunar Exploration': 'exploration lunaire',
    Biology: 'biologie',
    Meteorology: 'météorologie',
    Unknown: 'inconnue',
  },
  orbits: {
    heading: 'Où vont les fusées : les types d’orbite',
    intro:
      'Chaque lancement de la liste indique son orbite visée. Les orbites plus hautes demandent beaucoup plus d’énergie : une Falcon 9 peut placer environ 22,8 tonnes en orbite basse, mais seulement environ 8,3 tonnes en orbite de transfert géostationnaire (dans les deux cas sans récupérer le premier étage) ; la même fusée fait donc un travail très différent selon sa destination.',
    caption: 'Types d’orbite : à quelle altitude elles se trouvent et qui les utilise',
    cols: ['Orbite', 'Où elle se trouve', 'Utilisée par'],
    rows: [
      {
        name: 'Orbite terrestre basse (LEO)',
        height: 'Entre environ 160 et 2 000 km d’altitude ; un tour en environ 90 minutes à 400 km',
        what: 'Les stations spatiales, Starlink et la plupart des autres constellations de satellites',
      },
      {
        name: 'Orbite héliosynchrone (SSO)',
        height: 'Environ 500 à 800 km, inclinée d’environ 98° pour passer près des deux pôles',
        what: 'Satellites d’observation de la Terre et météorologiques : ils survolent chaque lieu à la même heure locale chaque jour',
      },
      {
        name: 'Orbite polaire (PO)',
        height: 'Orbites basses qui passent au-dessus des deux pôles',
        what: 'Satellites qui doivent voir tout le globe, dont certains satellites espions et scientifiques',
      },
      {
        name: 'Orbite terrestre moyenne (MEO)',
        height: 'De 2 000 à 35 786 km ; le GPS vole à environ 20 200 km et fait deux tours par jour',
        what: 'Satellites de navigation : GPS, Galileo, GLONASS et BeiDou',
      },
      {
        name: 'Orbite de transfert géostationnaire (GTO)',
        height: 'Une longue ellipse de quelques centaines de km jusqu’à environ 35 786 km',
        what: 'Un point de dépôt : le satellite allume son propre moteur pour circulariser son orbite au point le plus haut et devenir géostationnaire',
      },
      {
        name: 'Orbite géostationnaire (GEO)',
        height: 'À 35 786 km au-dessus de l’équateur, un tour par jour, si bien que le satellite reste au-dessus du même point',
        what: 'Satellites de télévision, de télécommunications et météorologiques comme GOES',
      },
      {
        name: 'Orbites lunaires et héliocentriques',
        height: 'Quitter la Terre pour la Lune ou pour une orbite autour du Soleil',
        what: 'Atterrisseurs lunaires et sondes vers les planètes et les astéroïdes',
      },
    ],
    ratesHeading: 'Ce que dit un taux de réussite',
    rates:
      'Un lancement compte comme une réussite quand la charge utile atteint l’orbite prévue. Un échec partiel, c’est une fusée qui atteint l’espace mais laisse sa charge sur une orbite plus basse ou différente de celle prévue ; il compte comme un échec dans les tableaux de cette page. Un atterrissage raté du premier étage ne compte pas contre le lancement : l’atterrissage a lieu quand la charge utile est déjà en route.',
    small: (a, b, c) =>
      `Un bilan parfait sur quelques vols en dit moins qu’il n’y paraît. Si une fusée a volé 10 fois sans échec, son vrai taux d’échec pourrait encore atteindre ${a} avec un niveau de confiance de 95 % ; après 50 vols sans faute, ${b} ; après 300, environ ${c}. Règle approximative : divisez 3 par le nombre de vols. Les fusées neuves échouent aussi surtout lors de leurs premiers vols : le bilan d’une jeune fusée se juge donc mieux sur ses derniers lancements.`,
  },
  aboutHeading: 'À propos de la liste',
  about: [
    'Le rythme des lancements s’est envolé : le monde tente désormais plusieurs lancements orbitaux par semaine, pour la plupart des Falcon 9 de SpaceX emportant des satellites Starlink, suivis des fusées chinoises Longue Marche. Pour la suite, voir ',
    'les prochains lancements',
    ', et pour ce qui est en orbite aujourd’hui, ',
    'l’encombrement de l’orbite',
    '.',
  ],
  credit:
    'Données : Launch Library 2 de The Space Devs, une base de données de lancements tenue par la communauté, copiée toutes les 6 heures. Les résultats peuvent être corrigés après un lancement. Les noms des fusées, missions et sites restent ceux de la source.',
  faq: [
    {
      q: 'Combien de fusées sont lancées chaque année ?',
      a: 'Ces dernières années, plus de 200 lancements orbitaux par an dans le monde, plus que jamais, États-Unis et Chine en tête. La page liste les lancements récents et leur résultat.',
    },
    {
      q: 'Quelle fusée est la plus lancée ?',
      a: 'La Falcon 9 de SpaceX, de très loin, le plus souvent avec des satellites Starlink. Les tableaux ci-dessus comptent les 100 derniers lancements par fusée et par entreprise, avec le nombre ayant atteint l’orbite.',
    },
  ],
};

export const LAUNCH_HISTORY_MESSAGES: Record<Locale, LaunchHistoryMessages> = { en, es, pt, de, fr };

/** Launch Library 2 country names and their ISO codes, so translated pages can name the country in their language. */
export const LL2_COUNTRY_CODES: Record<string, string> = {
  'United States of America': 'US',
  'United States': 'US',
  USA: 'US',
  China: 'CN',
  "People's Republic of China": 'CN',
  Russia: 'RU',
  'Russian Federation': 'RU',
  Kazakhstan: 'KZ',
  'French Guiana': 'GF',
  France: 'FR',
  India: 'IN',
  Japan: 'JP',
  'New Zealand': 'NZ',
  'South Korea': 'KR',
  'Republic of Korea': 'KR',
  'North Korea': 'KP',
  "Democratic People's Republic of Korea": 'KP',
  Iran: 'IR',
  'Islamic Republic of Iran': 'IR',
  Israel: 'IL',
  Australia: 'AU',
  Brazil: 'BR',
  Norway: 'NO',
  Sweden: 'SE',
  'United Kingdom': 'GB',
  Germany: 'DE',
  Spain: 'ES',
  Italy: 'IT',
  Canada: 'CA',
  Mexico: 'MX',
  Kenya: 'KE',
  'Marshall Islands': 'MH',
};
