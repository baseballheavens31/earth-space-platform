/** Exoplanets (/exoplanets and twins), with the planetary systems strip (components/PlanetSystems.tsx). */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';

/** sizeClass() in lib/serverCopies gives these English words. */
export type SizeWord = 'size unknown' | 'Earth-size' | 'super-Earth' | 'Neptune-like' | 'gas giant';

export interface ExoplanetMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  crumbParent: string;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  sumHeading: (planets: string, stars: string) => string;
  newest: (n: number, s: string) => string;
  mostTransit: string;
  findLabel: string;
  findPlaceholder: string;
  noMatch: (text: string) => string;
  /** Archive discovery method names ("Transit", "Radial Velocity"…); unknown ones stay as the archive gives them. */
  methods: Record<string, string>;
  size: Record<SizeWord, string>;
  width: (r: string) => string;
  yearHours: (n: string) => string;
  yearDays: (n: string) => string;
  lightYears: (n: string) => string;
  distanceUnknown: string;
  found: (year: number, method: string) => string;
  nearHeading: string;
  earthHeading: string;
  earthTemp: (c: string) => string;
  earthNote: string;
  yearHeading: string;
  howHeading: string;
  bySize: string;
  aboutHeading: string;
  about: string;
  credit: string;
  systems: {
    heading: string;
    intro: (multi: string, inMulti: string, total: string) => string;
    none: string;
    solarSystem: string;
    planets: (n: number) => string;
    lightYears: (n: string) => string;
    hours: (n: string) => string;
    days: (n: string) => string;
    years: (n: string) => string;
    ticks: [string, string, string, string, string, string];
    strip: (label: string, words: string) => string;
    aYearOf: (name: string, year: string) => string;
    noOrbits: string;
    /** Mercury to Neptune. */
    solarNames: string[];
    axis: string;
    note: string;
  };
  faq: Faq[];
}

const en: ExoplanetMessages = {
  path: '/exoplanets',
  metaTitle: 'Exoplanets: every confirmed planet beyond the Solar System',
  description:
    'Every planet found around other stars: how many, how they were found, the nearest, the planetary systems with the most planets and the rocky, temperate few.',
  home: 'Home',
  crumbParent: 'Solar system',
  crumb: 'Exoplanets',
  title: 'Planets around other stars',
  lede: 'Every confirmed exoplanet, updated weekly from NASA’s Exoplanet Archive: how many there are, how they were found, the nearest ones, and the few that might be rocky and temperate.',
  loading: 'Loading the exoplanet list…',
  unavailable: 'The exoplanet list is unavailable',
  sumHeading: (p, s) => `${p} confirmed planets around ${s} stars`,
  newest: (_n, s) => `${s} have been confirmed so far this year. `,
  mostTransit: 'Most were found by watching a star dim as a planet passes in front of it.',
  findLabel: 'Find a planet or star',
  findPlaceholder: 'for example TRAPPIST-1 or Kepler-452',
  noMatch: (t) => `No confirmed planets match “${t}”.`,
  methods: {},
  size: { 'size unknown': 'size unknown', 'Earth-size': 'Earth-size', 'super-Earth': 'super-Earth', 'Neptune-like': 'Neptune-like', 'gas giant': 'gas giant' },
  width: (r) => ` (${r} × Earth’s width)`,
  yearHours: (n) => `a year of ${n} hours`,
  yearDays: (n) => `a year of ${n} days`,
  lightYears: (n) => `${n} light years away`,
  distanceUnknown: 'distance unknown',
  found: (y, m) => `found ${y} by ${m.toLowerCase()}`,
  nearHeading: 'Nearest',
  earthHeading: 'Rocky-sized and temperate',
  earthTemp: (c) => `, about ${c}°C before any greenhouse warming`,
  earthNote: '0.5 to 1.6 times Earth’s width with an estimated temperature of −90°C to 40°C. Nobody yet knows whether any has air or water.',
  yearHeading: 'Confirmed each year',
  howHeading: 'How they were found',
  bySize: 'By size',
  aboutHeading: 'About the list',
  about:
    'The first planets around a Sun-like star were confirmed in 1995. Space telescopes such as Kepler and TESS have since found thousands by the dips in starlight as planets cross their stars; others show up as a wobble in the star’s motion. Small planets far from their stars are the hardest to find, so the list is weighted toward big planets in tight orbits. See how far their light has travelled with the [light travel time](/light-travel-time) tool.',
  credit:
    'This research has made use of the NASA Exoplanet Archive, which is operated by the California Institute of Technology, under contract with NASA under the Exoplanet Exploration Program. Values are the archive’s composite parameters.',
  systems: {
    heading: 'Planetary systems with the most planets',
    intro: (m, i, t) =>
      `${m} stars are known to have more than one planet, holding ${i} of the ${t} confirmed planets. Each line below is one planetary system, laid out by how long each planet takes to go round its star, with the Solar System on top for comparison. Dot size shows the planet’s width.`,
    none: 'No star in the current list has three or more confirmed planets.',
    solarSystem: 'The Solar System',
    planets: (n) => `${n} planets`,
    lightYears: (n) => `${n} light years away`,
    hours: (n) => `${n} hours`,
    days: (n) => `${n} days`,
    years: (n) => `${n} years`,
    ticks: ['1 day', '10 days', '100 days', '1 year', '10 years', '100 years'],
    strip: (l, w) => `${l}: ${w}.`,
    aYearOf: (n, y) => `${n}, a year of ${y}`,
    noOrbits: 'orbits not measured',
    solarNames: ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'],
    axis: 'Time to go once round the star (log scale)',
    note: 'Most known systems are packed far tighter than ours: whole families of planets circle closer to their star than Mercury does to the Sun. That is partly real and partly because close-in planets are the easiest to find, so these systems may have more planets farther out.',
  },
  faq: [],
};

const es: ExoplanetMessages = {
  path: '/es/exoplanetas',
  metaTitle: 'Exoplanetas: los planetas confirmados fuera del sistema solar',
  description:
    'Todos los planetas descubiertos alrededor de otras estrellas: cuántos hay, cómo se encontraron, los más cercanos y los pocos rocosos y templados.',
  home: 'Inicio',
  crumbParent: 'Sistema solar',
  crumb: 'Exoplanetas',
  title: 'Planetas alrededor de otras estrellas',
  lede: 'Todos los exoplanetas confirmados, actualizados cada semana desde el NASA Exoplanet Archive: cuántos hay, cómo se encontraron, los más cercanos y los pocos que podrían ser rocosos y templados.',
  loading: 'Cargando la lista de exoplanetas…',
  unavailable: 'La lista de exoplanetas no está disponible',
  sumHeading: (p, s) => `${p} planetas confirmados alrededor de ${s} estrellas`,
  newest: (n, s) => (n === 1 ? 'En lo que va de año se ha confirmado 1. ' : `En lo que va de año se han confirmado ${s}. `),
  mostTransit: 'La mayoría se descubrieron al ver cómo una estrella se atenúa cuando un planeta pasa por delante.',
  findLabel: 'Busca un planeta o una estrella',
  findPlaceholder: 'por ejemplo TRAPPIST-1 o Kepler-452',
  noMatch: (t) => `Ningún planeta confirmado coincide con «${t}».`,
  methods: {
    Transit: 'tránsito',
    'Radial Velocity': 'velocidad radial',
    Microlensing: 'microlente gravitacional',
    Imaging: 'imagen directa',
    'Transit Timing Variations': 'variaciones en el tiempo de tránsito',
    'Eclipse Timing Variations': 'variaciones en el tiempo de eclipse',
    'Orbital Brightness Modulation': 'modulación del brillo orbital',
    'Pulsar Timing': 'cronometraje de púlsares',
    Astrometry: 'astrometría',
    'Pulsation Timing Variations': 'variaciones en el tiempo de pulsación',
    'Disk Kinematics': 'cinemática del disco',
  },
  size: {
    'size unknown': 'tamaño desconocido',
    'Earth-size': 'del tamaño de la Tierra',
    'super-Earth': 'supertierra',
    'Neptune-like': 'parecido a Neptuno',
    'gas giant': 'gigante gaseoso',
  },
  width: (r) => ` (${r} veces el diámetro de la Tierra)`,
  yearHours: (n) => `un año de ${n} horas`,
  yearDays: (n) => `un año de ${n} días`,
  lightYears: (n) => `a ${n} años luz`,
  distanceUnknown: 'distancia desconocida',
  found: (y, m) => `descubierto en ${y} por ${m}`,
  nearHeading: 'Los más cercanos',
  earthHeading: 'De tamaño rocoso y templados',
  earthTemp: (c) => `, unos ${c} °C sin contar el efecto invernadero`,
  earthNote:
    'Entre 0,5 y 1,6 veces el diámetro de la Tierra, con una temperatura estimada de −90 °C a 40 °C. Nadie sabe aún si alguno tiene aire o agua.',
  yearHeading: 'Confirmados cada año',
  howHeading: 'Cómo se descubrieron',
  bySize: 'Por tamaño',
  aboutHeading: 'Sobre la lista',
  about:
    'Los primeros planetas alrededor de una estrella como el Sol se confirmaron en 1995. Desde entonces, telescopios espaciales como Kepler y TESS han encontrado miles por las pequeñas caídas de luz cuando los planetas pasan por delante de su estrella; otros se delatan por un vaivén en el movimiento de la estrella. Los planetas pequeños y alejados de su estrella son los más difíciles de encontrar, así que en la lista abundan los planetas grandes en órbitas cerradas. Mira cuánto ha viajado su luz con la herramienta del [tiempo que tarda la luz](/light-travel-time).',
  credit:
    'Esta investigación ha utilizado el NASA Exoplanet Archive, gestionado por el California Institute of Technology por contrato con la NASA dentro del Exoplanet Exploration Program. Los valores son los parámetros combinados del archivo.',
  systems: {
    heading: 'Los sistemas planetarios con más planetas',
    intro: (m, i, t) =>
      `Se conocen ${m} estrellas con más de un planeta, que reúnen ${i} de los ${t} planetas confirmados. Cada línea es un sistema planetario, ordenado según lo que tarda cada planeta en dar la vuelta a su estrella, con el sistema solar arriba para comparar. El tamaño del punto indica el diámetro del planeta.`,
    none: 'Ninguna estrella de la lista actual tiene tres o más planetas confirmados.',
    solarSystem: 'El sistema solar',
    planets: (n) => `${n} planetas`,
    lightYears: (n) => `a ${n} años luz`,
    hours: (n) => `${n} horas`,
    days: (n) => `${n} días`,
    years: (n) => `${n} años`,
    ticks: ['1 día', '10 días', '100 días', '1 año', '10 años', '100 años'],
    strip: (l, w) => `${l}: ${w}.`,
    aYearOf: (n, y) => `${n}, un año de ${y}`,
    noOrbits: 'órbitas sin medir',
    solarNames: ['Mercurio', 'Venus', 'Tierra', 'Marte', 'Júpiter', 'Saturno', 'Urano', 'Neptuno'],
    axis: 'Tiempo en dar una vuelta a la estrella (escala logarítmica)',
    note: 'La mayoría de los sistemas conocidos están mucho más apretados que el nuestro: familias enteras de planetas giran más cerca de su estrella que Mercurio del Sol. En parte es real y en parte se debe a que los planetas cercanos son los más fáciles de encontrar, así que estos sistemas podrían tener más planetas más lejos.',
  },
  faq: [
    {
      q: '¿Cuántos exoplanetas se han descubierto?',
      a: 'Más de 6000 planetas confirmados alrededor de otras estrellas; la cifra de arriba se actualiza desde el NASA Exoplanet Archive. Miles de candidatos más esperan confirmación.',
    },
    {
      q: '¿Cómo se descubren los exoplanetas?',
      a: 'Sobre todo con el método de tránsito, una pequeñísima caída de la luz de una estrella cuando un planeta pasa por delante, y con el de velocidad radial, el vaivén de una estrella causado por la atracción de un planeta. Unos pocos se han fotografiado directamente.',
    },
    {
      q: '¿Hemos encontrado otra Tierra?',
      a: 'Varios planetas tienen más o menos el tamaño de la Tierra y giran donde podría haber agua líquida, como algunos de TRAPPIST-1 y Próxima Centauri b, pero no se sabe de ninguno con una atmósfera como la terrestre ni con vida.',
    },
  ],
};

const pt: ExoplanetMessages = {
  path: '/pt/exoplanetas',
  metaTitle: 'Exoplanetas: todos os planetas confirmados fora do Sistema Solar',
  description:
    'Todos os planetas descobertos em volta de outras estrelas: quantos são, como foram encontrados, os mais próximos e os poucos rochosos e temperados.',
  home: 'Início',
  crumbParent: 'Sistema Solar',
  crumb: 'Exoplanetas',
  title: 'Planetas em volta de outras estrelas',
  lede: 'Todos os exoplanetas confirmados, atualizados toda semana pelo NASA Exoplanet Archive: quantos são, como foram encontrados, os mais próximos e os poucos que podem ser rochosos e temperados.',
  loading: 'Carregando a lista de exoplanetas…',
  unavailable: 'A lista de exoplanetas está indisponível',
  sumHeading: (p, s) => `${p} planetas confirmados em volta de ${s} estrelas`,
  newest: (n, s) => (n === 1 ? 'Um foi confirmado até agora neste ano. ' : `${s} foram confirmados até agora neste ano. `),
  mostTransit: 'A maioria foi encontrada observando uma estrela perder um pouco de brilho quando um planeta passa na frente dela.',
  findLabel: 'Procure um planeta ou uma estrela',
  findPlaceholder: 'por exemplo TRAPPIST-1 ou Kepler-452',
  noMatch: (t) => `Nenhum planeta confirmado corresponde a “${t}”.`,
  methods: {
    Transit: 'trânsito',
    'Radial Velocity': 'velocidade radial',
    Microlensing: 'microlente gravitacional',
    Imaging: 'imagem direta',
    'Transit Timing Variations': 'variações no tempo de trânsito',
    'Eclipse Timing Variations': 'variações no tempo de eclipse',
    'Orbital Brightness Modulation': 'modulação do brilho orbital',
    'Pulsar Timing': 'cronometragem de pulsares',
    Astrometry: 'astrometria',
    'Pulsation Timing Variations': 'variações no tempo de pulsação',
    'Disk Kinematics': 'cinemática do disco',
  },
  size: {
    'size unknown': 'tamanho desconhecido',
    'Earth-size': 'do tamanho da Terra',
    'super-Earth': 'superterra',
    'Neptune-like': 'parecido com Netuno',
    'gas giant': 'gigante gasoso',
  },
  width: (r) => ` (${r} vezes o diâmetro da Terra)`,
  yearHours: (n) => `um ano de ${n} horas`,
  yearDays: (n) => `um ano de ${n} dias`,
  lightYears: (n) => `a ${n} anos-luz`,
  distanceUnknown: 'distância desconhecida',
  found: (y, m) => `descoberto em ${y} por ${m}`,
  nearHeading: 'Os mais próximos',
  earthHeading: 'De tamanho rochoso e temperados',
  earthTemp: (c) => `, cerca de ${c} °C sem contar o efeito estufa`,
  earthNote:
    'Entre 0,5 e 1,6 vez o diâmetro da Terra, com temperatura estimada de −90 °C a 40 °C. Ninguém sabe ainda se algum deles tem ar ou água.',
  yearHeading: 'Confirmados a cada ano',
  howHeading: 'Como foram encontrados',
  bySize: 'Por tamanho',
  aboutHeading: 'Sobre a lista',
  about:
    'Os primeiros planetas em volta de uma estrela parecida com o Sol foram confirmados em 1995. Desde então, telescópios espaciais como o Kepler e o TESS encontraram milhares pelas pequenas quedas de luz quando os planetas passam na frente das suas estrelas; outros aparecem como um balanço no movimento da estrela. Planetas pequenos e longe das suas estrelas são os mais difíceis de achar, então a lista tem mais planetas grandes em órbitas apertadas. Veja quanto a luz deles viajou com a ferramenta do [tempo de viagem da luz](/light-travel-time).',
  credit:
    'Esta pesquisa utilizou o NASA Exoplanet Archive, operado pelo California Institute of Technology sob contrato com a NASA no âmbito do Exoplanet Exploration Program. Os valores são os parâmetros combinados do arquivo.',
  systems: {
    heading: 'Os sistemas planetários com mais planetas',
    intro: (m, i, t) =>
      `${m} estrelas têm mais de um planeta conhecido, somando ${i} dos ${t} planetas confirmados. Cada linha abaixo é um sistema planetário, organizado pelo tempo que cada planeta leva para dar a volta na sua estrela, com o Sistema Solar no alto para comparação. O tamanho do ponto mostra o diâmetro do planeta.`,
    none: 'Nenhuma estrela da lista atual tem três ou mais planetas confirmados.',
    solarSystem: 'O Sistema Solar',
    planets: (n) => `${n} planetas`,
    lightYears: (n) => `a ${n} anos-luz`,
    hours: (n) => `${n} horas`,
    days: (n) => `${n} dias`,
    years: (n) => `${n} anos`,
    ticks: ['1 dia', '10 dias', '100 dias', '1 ano', '10 anos', '100 anos'],
    strip: (l, w) => `${l}: ${w}.`,
    aYearOf: (n, y) => `${n}, um ano de ${y}`,
    noOrbits: 'órbitas não medidas',
    solarNames: ['Mercúrio', 'Vênus', 'Terra', 'Marte', 'Júpiter', 'Saturno', 'Urano', 'Netuno'],
    axis: 'Tempo para dar uma volta na estrela (escala logarítmica)',
    note: 'A maioria dos sistemas conhecidos é muito mais compacta que o nosso: famílias inteiras de planetas giram mais perto da sua estrela do que Mercúrio do Sol. Isso é em parte real e em parte porque os planetas próximos são os mais fáceis de achar, então esses sistemas podem ter mais planetas mais longe.',
  },
  faq: [
    {
      q: 'Quantos exoplanetas já foram descobertos?',
      a: 'Mais de 6.000 planetas confirmados em volta de outras estrelas; o número acima é atualizado pelo NASA Exoplanet Archive. Outros milhares de candidatos aguardam confirmação.',
    },
    {
      q: 'Como os exoplanetas são descobertos?',
      a: 'Principalmente pelo método de trânsito, uma queda minúscula na luz de uma estrela quando um planeta passa na frente dela, e pelo de velocidade radial, o balanço de uma estrela causado pela atração de um planeta. Alguns poucos foram fotografados diretamente.',
    },
    {
      q: 'Já encontramos outra Terra?',
      a: 'Vários planetas têm mais ou menos o tamanho da Terra e giram onde poderia existir água líquida, como alguns de TRAPPIST-1 e Proxima Centauri b, mas não se conhece nenhum com uma atmosfera como a da Terra nem com vida.',
    },
  ],
};

const de: ExoplanetMessages = {
  path: '/de/exoplaneten',
  metaTitle: 'Exoplaneten: alle bestätigten Planeten fern der Sonne',
  description:
    'Alle Planeten, die um andere Sterne gefunden wurden: wie viele es sind, wie man sie fand, die nächsten und die wenigen felsigen, gemäßigten.',
  home: 'Startseite',
  crumbParent: 'Sonnensystem',
  crumb: 'Exoplaneten',
  title: 'Planeten um andere Sterne',
  lede: 'Alle bestätigten Exoplaneten, wöchentlich aktualisiert aus dem NASA Exoplanet Archive: wie viele es gibt, wie sie gefunden wurden, die nächstgelegenen und die wenigen, die felsig und gemäßigt sein könnten.',
  loading: 'Die Exoplanetenliste wird geladen …',
  unavailable: 'Die Exoplanetenliste ist nicht verfügbar',
  sumHeading: (p, s) => `${p} bestätigte Planeten um ${s} Sterne`,
  newest: (n, s) => (n === 1 ? 'In diesem Jahr wurde bisher einer bestätigt. ' : `In diesem Jahr wurden bisher ${s} bestätigt. `),
  mostTransit: 'Die meisten wurden entdeckt, weil ein Stern schwächer wurde, als ein Planet vor ihm vorbeizog.',
  findLabel: 'Planet oder Stern suchen',
  findPlaceholder: 'zum Beispiel TRAPPIST-1 oder Kepler-452',
  noMatch: (t) => `Kein bestätigter Planet passt zu „${t}“.`,
  methods: {
    Transit: 'Transitmethode',
    'Radial Velocity': 'Radialgeschwindigkeitsmethode',
    Microlensing: 'Mikrolinseneffekt',
    Imaging: 'direkte Abbildung',
    'Transit Timing Variations': 'Transitzeitvariationen',
    'Eclipse Timing Variations': 'Bedeckungszeitvariationen',
    'Orbital Brightness Modulation': 'orbitale Helligkeitsmodulation',
    'Pulsar Timing': 'Pulsar-Timing',
    Astrometry: 'Astrometrie',
    'Pulsation Timing Variations': 'Pulsationszeitvariationen',
    'Disk Kinematics': 'Scheibenkinematik',
  },
  size: {
    'size unknown': 'Größe unbekannt',
    'Earth-size': 'erdgroß',
    'super-Earth': 'Supererde',
    'Neptune-like': 'neptunähnlich',
    'gas giant': 'Gasriese',
  },
  width: (r) => ` (${r}-facher Erddurchmesser)`,
  yearHours: (n) => `ein Jahr dauert ${n} Stunden`,
  yearDays: (n) => `ein Jahr dauert ${n} Tage`,
  lightYears: (n) => `${n} Lichtjahre entfernt`,
  distanceUnknown: 'Entfernung unbekannt',
  found: (y, m) => `${y} entdeckt (${m})`,
  nearHeading: 'Die nächsten',
  earthHeading: 'Felsig groß und gemäßigt',
  earthTemp: (c) => `, etwa ${c} °C ohne Treibhauseffekt`,
  earthNote:
    '0,5- bis 1,6-facher Erddurchmesser bei einer geschätzten Temperatur von −90 °C bis 40 °C. Ob einer davon Luft oder Wasser hat, weiß noch niemand.',
  yearHeading: 'Bestätigt pro Jahr',
  howHeading: 'Wie sie gefunden wurden',
  bySize: 'Nach Größe',
  aboutHeading: 'Über die Liste',
  about:
    '1995 wurden die ersten Planeten um einen sonnenähnlichen Stern bestätigt. Seitdem haben Weltraumteleskope wie Kepler und TESS Tausende an den winzigen Helligkeitseinbrüchen entdeckt, wenn Planeten vor ihrem Stern vorbeiziehen; andere verraten sich durch ein Taumeln des Sterns. Kleine Planeten weit weg von ihrem Stern sind am schwersten zu finden, deshalb überwiegen in der Liste große Planeten auf engen Bahnen. Wie weit ihr Licht unterwegs war, zeigt die [Lichtlaufzeit](/light-travel-time).',
  credit:
    'Diese Arbeit nutzt das NASA Exoplanet Archive, betrieben vom California Institute of Technology im Auftrag der NASA im Rahmen des Exoplanet Exploration Program. Die Werte sind die kombinierten Parameter des Archivs.',
  systems: {
    heading: 'Planetensysteme mit den meisten Planeten',
    intro: (m, i, t) =>
      `Von ${m} Sternen ist mehr als ein Planet bekannt; zusammen haben sie ${i} der ${t} bestätigten Planeten. Jede Zeile unten ist ein Planetensystem, angeordnet nach der Zeit, die jeder Planet für einen Umlauf um seinen Stern braucht, zum Vergleich oben das Sonnensystem. Die Punktgröße zeigt den Durchmesser des Planeten.`,
    none: 'Kein Stern in der aktuellen Liste hat drei oder mehr bestätigte Planeten.',
    solarSystem: 'Das Sonnensystem',
    planets: (n) => `${n} Planeten`,
    lightYears: (n) => `${n} Lichtjahre entfernt`,
    hours: (n) => `${n} Stunden`,
    days: (n) => `${n} Tage`,
    years: (n) => `${n} Jahre`,
    ticks: ['1 Tag', '10 Tage', '100 Tage', '1 Jahr', '10 Jahre', '100 Jahre'],
    strip: (l, w) => `${l}: ${w}.`,
    aYearOf: (n, y) => `${n}, ein Jahr dauert ${y}`,
    noOrbits: 'Umlaufzeiten nicht gemessen',
    solarNames: ['Merkur', 'Venus', 'Erde', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptun'],
    axis: 'Dauer eines Umlaufs um den Stern (logarithmische Skala)',
    note: 'Die meisten bekannten Systeme sind viel enger gepackt als unseres: Ganze Planetenfamilien kreisen näher um ihren Stern als Merkur um die Sonne. Das ist teils echt, teils liegt es daran, dass nahe Planeten am leichtesten zu finden sind; weiter draußen könnten diese Systeme also noch mehr Planeten haben.',
  },
  faq: [
    {
      q: 'Wie viele Exoplaneten wurden entdeckt?',
      a: 'Über 6000 bestätigte Planeten um andere Sterne; die Zahl oben wird aus dem NASA Exoplanet Archive aktualisiert. Tausende weitere Kandidaten warten auf ihre Bestätigung.',
    },
    {
      q: 'Wie findet man Exoplaneten?',
      a: 'Meist mit der Transitmethode, einem winzigen Helligkeitsabfall eines Sterns, wenn ein Planet vor ihm vorbeizieht, und mit der Radialgeschwindigkeitsmethode, dem Taumeln eines Sterns durch die Anziehung eines Planeten. Einige wenige wurden direkt fotografiert.',
    },
    {
      q: 'Haben wir eine zweite Erde gefunden?',
      a: 'Mehrere Planeten sind etwa so groß wie die Erde und kreisen dort, wo flüssiges Wasser möglich wäre, etwa einige um TRAPPIST-1 und Proxima Centauri b. Von keinem ist aber eine erdähnliche Atmosphäre oder Leben bekannt.',
    },
  ],
};

const fr: ExoplanetMessages = {
  path: '/fr/exoplanetes',
  metaTitle: 'Exoplanètes : les planètes confirmées hors du Système solaire',
  description:
    'Toutes les planètes découvertes autour d’autres étoiles : combien, comment on les a trouvées, les plus proches et les rares planètes rocheuses et tempérées.',
  home: 'Accueil',
  crumbParent: 'Système solaire',
  crumb: 'Exoplanètes',
  title: 'Des planètes autour d’autres étoiles',
  lede: 'Toutes les exoplanètes confirmées, mises à jour chaque semaine depuis le NASA Exoplanet Archive : combien il y en a, comment on les a trouvées, les plus proches et les rares qui pourraient être rocheuses et tempérées.',
  loading: 'Chargement de la liste des exoplanètes…',
  unavailable: 'La liste des exoplanètes est indisponible',
  sumHeading: (p, s) => `${p} planètes confirmées autour de ${s} étoiles`,
  newest: (n, s) => (n === 1 ? 'Une a été confirmée depuis le début de l’année. ' : `${s} ont été confirmées depuis le début de l’année. `),
  mostTransit: 'La plupart ont été trouvées en voyant une étoile faiblir quand une planète passe devant elle.',
  findLabel: 'Chercher une planète ou une étoile',
  findPlaceholder: 'par exemple TRAPPIST-1 ou Kepler-452',
  noMatch: (t) => `Aucune planète confirmée ne correspond à « ${t} ».`,
  methods: {
    Transit: 'transit',
    'Radial Velocity': 'vitesse radiale',
    Microlensing: 'microlentille gravitationnelle',
    Imaging: 'imagerie directe',
    'Transit Timing Variations': 'variations du temps de transit',
    'Eclipse Timing Variations': 'variations du temps d’éclipse',
    'Orbital Brightness Modulation': 'modulation de luminosité orbitale',
    'Pulsar Timing': 'chronométrage de pulsar',
    Astrometry: 'astrométrie',
    'Pulsation Timing Variations': 'variations du temps de pulsation',
    'Disk Kinematics': 'cinématique du disque',
  },
  size: {
    'size unknown': 'taille inconnue',
    'Earth-size': 'de la taille de la Terre',
    'super-Earth': 'super-Terre',
    'Neptune-like': 'semblable à Neptune',
    'gas giant': 'géante gazeuse',
  },
  width: (r) => ` (${r} fois le diamètre de la Terre)`,
  yearHours: (n) => `une année de ${n} heures`,
  yearDays: (n) => `une année de ${n} jours`,
  lightYears: (n) => `à ${n} années-lumière`,
  distanceUnknown: 'distance inconnue',
  found: (y, m) => `découverte en ${y} par ${m}`,
  nearHeading: 'Les plus proches',
  earthHeading: 'De taille rocheuse et tempérées',
  earthTemp: (c) => `, environ ${c} °C sans effet de serre`,
  earthNote:
    'De 0,5 à 1,6 fois le diamètre de la Terre, avec une température estimée entre −90 °C et 40 °C. Personne ne sait encore si l’une d’elles a de l’air ou de l’eau.',
  yearHeading: 'Confirmées chaque année',
  howHeading: 'Comment on les a trouvées',
  bySize: 'Par taille',
  aboutHeading: 'À propos de la liste',
  about:
    'Les premières planètes autour d’une étoile semblable au Soleil ont été confirmées en 1995. Depuis, des télescopes spatiaux comme Kepler et TESS en ont trouvé des milliers grâce aux baisses de lumière quand les planètes passent devant leur étoile ; d’autres se trahissent par une oscillation de l’étoile. Les petites planètes éloignées de leur étoile sont les plus difficiles à détecter : la liste compte donc surtout de grosses planètes sur des orbites serrées. Voyez le chemin parcouru par leur lumière avec l’outil [temps de trajet de la lumière](/light-travel-time).',
  credit:
    'Cette recherche utilise le NASA Exoplanet Archive, exploité par le California Institute of Technology sous contrat avec la NASA dans le cadre de l’Exoplanet Exploration Program. Les valeurs sont les paramètres combinés de l’archive.',
  systems: {
    heading: 'Les systèmes planétaires qui comptent le plus de planètes',
    intro: (m, i, t) =>
      `${m} étoiles ont plus d’une planète connue ; elles réunissent ${i} des ${t} planètes confirmées. Chaque ligne ci-dessous est un système planétaire, disposé selon le temps que met chaque planète à faire le tour de son étoile, avec le Système solaire en haut pour comparer. La taille du point indique le diamètre de la planète.`,
    none: 'Aucune étoile de la liste actuelle n’a trois planètes confirmées ou plus.',
    solarSystem: 'Le Système solaire',
    planets: (n) => `${n} planètes`,
    lightYears: (n) => `à ${n} années-lumière`,
    hours: (n) => `${n} heures`,
    days: (n) => `${n} jours`,
    years: (n) => `${n} ans`,
    ticks: ['1 jour', '10 jours', '100 jours', '1 an', '10 ans', '100 ans'],
    strip: (l, w) => `${l} : ${w}.`,
    aYearOf: (n, y) => `${n}, une année de ${y}`,
    noOrbits: 'orbites non mesurées',
    solarNames: ['Mercure', 'Vénus', 'Terre', 'Mars', 'Jupiter', 'Saturne', 'Uranus', 'Neptune'],
    axis: 'Temps pour faire une fois le tour de l’étoile (échelle logarithmique)',
    note: 'La plupart des systèmes connus sont bien plus serrés que le nôtre : des familles entières de planètes tournent plus près de leur étoile que Mercure du Soleil. C’est en partie réel, en partie parce que les planètes proches sont les plus faciles à trouver ; ces systèmes ont donc peut-être d’autres planètes plus loin.',
  },
  faq: [
    {
      q: 'Combien d’exoplanètes a-t-on découvertes ?',
      a: 'Plus de 6 000 planètes confirmées autour d’autres étoiles ; le chiffre ci-dessus est mis à jour depuis le NASA Exoplanet Archive. Des milliers d’autres candidates attendent d’être confirmées.',
    },
    {
      q: 'Comment découvre-t-on les exoplanètes ?',
      a: 'Surtout par la méthode des transits, une infime baisse de la lumière d’une étoile quand une planète passe devant, et par celle des vitesses radiales, l’oscillation d’une étoile due à l’attraction d’une planète. Quelques-unes ont été photographiées directement.',
    },
    {
      q: 'A-t-on trouvé une autre Terre ?',
      a: 'Plusieurs planètes ont à peu près la taille de la Terre et tournent là où de l’eau liquide pourrait exister, comme certaines autour de TRAPPIST-1 et Proxima Centauri b, mais on n’en connaît aucune avec une atmosphère semblable à celle de la Terre ni avec de la vie.',
    },
  ],
};

export const EXOPLANET_MESSAGES: Record<Locale, ExoplanetMessages> = { en, es, pt, de, fr };
