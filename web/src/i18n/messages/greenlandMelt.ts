/** Greenland ice sheet melt (/greenland-melt and twins). */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';

export interface GreenlandMessages {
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
  share: (year: number, pct: string, complete: boolean) => string;
  season: (year: number) => string;
  peak: (date: string, km2: string, pct: string) => string;
  july2012: string;
  notYet: (thisYear: number, year: number, through: string | null) => string;
  chartAria: (years: string) => string;
  median: string;
  record2012: string;
  thousands: (n: string) => string;
  unit: string;
  cmpHeading: string;
  cmpText: (to: string | null) => string;
  cmpAria: string;
  cols: { season: string; total: string; peak: string; share: string; days: string };
  whyHeading: string;
  why: string;
  credit: string;
  faq: Faq[];
}

const en: GreenlandMessages = {
  path: '/greenland-melt',
  metaTitle: 'Greenland ice sheet melt: this year against the average',
  description:
    'How much of the Greenland ice sheet is melting at the surface each day from April to October, against 2012’s record and the 1981–2010 median, from NSIDC.',
  home: 'Home',
  crumbParent: 'Climate',
  crumb: 'Greenland melt',
  title: 'Greenland ice sheet melt',
  lede: 'How much of Greenland’s ice sheet has melting at its surface each day of the melt season, April to October, compared with 2012’s record and the 1981 to 2010 median.',
  loading: 'Loading melt data…',
  unavailable: 'Melt data is unavailable',
  share: (y, p, c) => `${y}: ${p}% of ${c ? 'a normal season’s' : 'the usual'} melt${c ? '' : ' so far'}`,
  season: (y) => `${y} melt season`,
  peak: (d, k, p) => `Melting peaked on ${d}, across ${k} km², ${p}% of the ice sheet. `,
  july2012: 'In July 2012 surface melt briefly covered almost the whole ice sheet, the most in the satellite record.',
  notYet: (t, y, th) => `NSIDC has not yet published melt data for ${t}, so this shows ${y}, the latest season available${th ? `, with readings through ${th}` : ''}.`,
  chartAria: (y) => `Daily melt area for ${y}, 2012 and the 1981 to 2010 median, April to October`,
  median: '1981–2010 median',
  record2012: '2012 (record)',
  thousands: (n) => `${n}k`,
  unit: 'Area with surface melt, square kilometres.',
  cmpHeading: 'Seasons compared',
  cmpText: (to) => `Total melt adds up the melting area of every day ${to ? `to ${to}` : 'of the season'}, against the median season over the same days.`,
  cmpAria: 'Melt seasons compared, scrollable',
  cols: { season: 'Season', total: 'Total melt vs median', peak: 'Biggest melt day', share: 'Share of ice sheet', days: 'Days with 10%+ melting' },
  whyHeading: 'Why it matters',
  why: 'Greenland holds enough ice to raise sea level about 7 metres if it all melted. Surface melt is only part of the story: meltwater can refreeze, and glaciers also lose ice by calving into the sea. Since the 1990s Greenland has lost more ice each year than snowfall replaces, and it is one of the biggest sources of today’s sea level rise. See what a higher sea would cover on the [sea level rise map](/sea-level-rise-map).',
  credit:
    'Data: National Snow and Ice Data Center (NSIDC), Greenland Today, from passive microwave satellites. The median uses 1981–2010; early years had readings every other day, filled from the neighbouring days.',
  faq: [],
};

const es: GreenlandMessages = {
  path: '/es/deshielo-de-groenlandia',
  metaTitle: 'Deshielo de Groenlandia: este año frente a la media',
  description:
    'Qué parte del manto de hielo de Groenlandia se derrite en superficie cada día de abril a octubre, frente al récord de 2012 y la mediana de 1981–2010 (NSIDC).',
  home: 'Inicio',
  crumbParent: 'Clima',
  crumb: 'Deshielo de Groenlandia',
  title: 'El deshielo de Groenlandia',
  lede: 'Qué parte del manto de hielo de Groenlandia tiene fusión en superficie cada día de la temporada de deshielo, de abril a octubre, comparada con el récord de 2012 y la mediana de 1981 a 2010.',
  loading: 'Cargando los datos de deshielo…',
  unavailable: 'Los datos de deshielo no están disponibles',
  share: (y, p, c) => (c ? `${y}: ${p} % del deshielo de una temporada normal` : `${y}: ${p} % del deshielo habitual hasta ahora`),
  season: (y) => `Temporada de deshielo de ${y}`,
  peak: (d, k, p) => `El deshielo alcanzó su máximo el ${d}, en ${k} km², el ${p} % del manto de hielo. `,
  july2012:
    'En julio de 2012 la fusión en superficie llegó a cubrir por poco tiempo casi todo el manto de hielo, el máximo del registro por satélite.',
  notYet: (t, y, th) =>
    `El NSIDC aún no ha publicado datos de deshielo de ${t}, así que aquí se muestra ${y}, la última temporada disponible${th ? `, con datos hasta el ${th}` : ''}.`,
  chartAria: (y) => `Superficie diaria con deshielo en ${y}, 2012 y la mediana de 1981 a 2010, de abril a octubre`,
  median: 'Mediana 1981–2010',
  record2012: '2012 (récord)',
  thousands: (n) => `${n} mil`,
  unit: 'Superficie con fusión en superficie, en kilómetros cuadrados.',
  cmpHeading: 'Temporadas comparadas',
  cmpText: (to) =>
    `El deshielo total suma la superficie que se derrite cada día ${to ? `hasta el ${to}` : 'de la temporada'}, frente a la temporada mediana en los mismos días.`,
  cmpAria: 'Temporadas de deshielo comparadas, con desplazamiento',
  cols: {
    season: 'Temporada',
    total: 'Deshielo total frente a la mediana',
    peak: 'Día de más deshielo',
    share: 'Parte del manto de hielo',
    days: 'Días con un 10 % o más en fusión',
  },
  whyHeading: 'Por qué importa',
  why: 'Groenlandia tiene hielo suficiente para subir el nivel del mar unos 7 metros si se derritiera todo. La fusión en superficie es solo una parte: el agua de deshielo puede volver a congelarse, y los glaciares también pierden hielo al desprender icebergs en el mar. Desde los años noventa, Groenlandia pierde cada año más hielo del que repone la nieve, y es una de las mayores fuentes de la subida actual del nivel del mar. Mira qué quedaría bajo el agua con un mar más alto en el [mapa de la subida del nivel del mar](/sea-level-rise-map).',
  credit:
    'Datos: National Snow and Ice Data Center (NSIDC), Greenland Today, a partir de satélites de microondas pasivas. La mediana usa 1981–2010; en los primeros años había datos cada dos días, completados con los días vecinos.',
  faq: [
    {
      q: '¿A qué velocidad se derrite Groenlandia?',
      a: 'El manto de hielo de Groenlandia pierde masa todos los años desde finales de los noventa, de media unos cientos de miles de millones de toneladas al año, lo que sube el nivel del mar algo menos de 1 mm al año. El gráfico compara el deshielo de esta temporada con la media.',
    },
    {
      q: '¿La fusión en superficie es lo mismo que la pérdida de hielo?',
      a: 'No. El gráfico cuenta la superficie que se está derritiendo un día concreto. Parte del agua de deshielo se vuelve a congelar en la nieve, y Groenlandia también pierde hielo donde los glaciares se rompen en el mar, así que una temporada de mucho deshielo y una gran pérdida de hielo suelen ir juntas, pero no siempre.',
    },
  ],
};

const pt: GreenlandMessages = {
  path: '/pt/degelo-da-groenlandia',
  metaTitle: 'Degelo da Groenlândia: este ano comparado com a média',
  description:
    'Quanto do manto de gelo da Groenlândia derrete na superfície a cada dia de abril a outubro, comparado com o recorde de 2012 e a mediana de 1981–2010 (NSIDC).',
  home: 'Início',
  crumbParent: 'Clima',
  crumb: 'Degelo da Groenlândia',
  title: 'O degelo da Groenlândia',
  lede: 'Quanto do manto de gelo da Groenlândia tem derretimento na superfície a cada dia da temporada de degelo, de abril a outubro, comparado com o recorde de 2012 e a mediana de 1981 a 2010.',
  loading: 'Carregando os dados de degelo…',
  unavailable: 'Os dados de degelo estão indisponíveis',
  share: (y, p, c) => (c ? `${y}: ${p}% do degelo de uma temporada normal` : `${y}: ${p}% do degelo habitual até agora`),
  season: (y) => `Temporada de degelo de ${y}`,
  peak: (d, k, p) => `O derretimento chegou ao máximo em ${d}, em ${k} km², ${p}% do manto de gelo. `,
  july2012: 'Em julho de 2012 o derretimento na superfície chegou a cobrir por pouco tempo quase todo o manto de gelo, o máximo do registro por satélite.',
  notYet: (t, y, th) =>
    `O NSIDC ainda não publicou dados de degelo de ${t}, então aqui aparece ${y}, a última temporada disponível${th ? `, com dados até ${th}` : ''}.`,
  chartAria: (y) => `Área diária com derretimento em ${y}, 2012 e a mediana de 1981 a 2010, de abril a outubro`,
  median: 'Mediana 1981–2010',
  record2012: '2012 (recorde)',
  thousands: (n) => `${n} mil`,
  unit: 'Área com derretimento na superfície, em quilômetros quadrados.',
  cmpHeading: 'Temporadas comparadas',
  cmpText: (to) =>
    `O degelo total soma a área derretendo em cada dia ${to ? `até ${to}` : 'da temporada'}, comparada com a temporada mediana nos mesmos dias.`,
  cmpAria: 'Temporadas de degelo comparadas, com rolagem',
  cols: {
    season: 'Temporada',
    total: 'Degelo total vs. mediana',
    peak: 'Dia de maior degelo',
    share: 'Parte do manto de gelo',
    days: 'Dias com 10% ou mais derretendo',
  },
  whyHeading: 'Por que isso importa',
  why: 'A Groenlândia tem gelo suficiente para elevar o nível do mar em cerca de 7 metros se todo ele derretesse. O derretimento na superfície é só parte da história: a água do degelo pode congelar de novo, e as geleiras também perdem gelo ao soltar icebergs no mar. Desde os anos 1990 a Groenlândia perde a cada ano mais gelo do que a neve repõe, e é uma das maiores fontes da atual elevação do nível do mar. Veja o que um mar mais alto cobriria no [mapa da elevação do nível do mar](/sea-level-rise-map).',
  credit:
    'Dados: National Snow and Ice Data Center (NSIDC), Greenland Today, a partir de satélites de micro-ondas passivas. A mediana usa 1981–2010; nos primeiros anos havia leituras a cada dois dias, completadas com os dias vizinhos.',
  faq: [
    {
      q: 'Com que rapidez a Groenlândia está derretendo?',
      a: 'O manto de gelo da Groenlândia perde massa todos os anos desde o fim dos anos 1990, em média algumas centenas de bilhões de toneladas por ano, o que eleva o nível do mar em pouco menos de 1 mm por ano. O gráfico mostra o degelo desta temporada comparado com a média.',
    },
    {
      q: 'Derretimento na superfície é o mesmo que perda de gelo?',
      a: 'Não. O gráfico conta a área em que a superfície está derretendo num dado dia. Parte da água do degelo congela de novo na neve, e a Groenlândia também perde gelo onde as geleiras se partem no mar, então uma grande temporada de degelo e uma grande perda de gelo costumam andar juntas, mas nem sempre.',
    },
  ],
};

const de: GreenlandMessages = {
  path: '/de/groenland-eisschmelze',
  metaTitle: 'Grönland-Eisschmelze: dieses Jahr im Vergleich zum Mittel',
  description:
    'Wie viel des grönländischen Eisschilds von April bis Oktober täglich an der Oberfläche schmilzt, im Vergleich zum Rekord 2012 und zum Median 1981–2010 (NSIDC).',
  home: 'Startseite',
  crumbParent: 'Klima',
  crumb: 'Grönland-Eisschmelze',
  title: 'Die Eisschmelze in Grönland',
  lede: 'Wie viel des grönländischen Eisschilds an jedem Tag der Schmelzsaison von April bis Oktober an der Oberfläche schmilzt, im Vergleich zum Rekordjahr 2012 und zum Median von 1981 bis 2010.',
  loading: 'Schmelzdaten werden geladen …',
  unavailable: 'Die Schmelzdaten sind nicht verfügbar',
  share: (y, p, c) => (c ? `${y}: ${p} % der Schmelze einer normalen Saison` : `${y}: bisher ${p} % der üblichen Schmelze`),
  season: (y) => `Schmelzsaison ${y}`,
  peak: (d, k, p) => `Am stärksten war die Schmelze am ${d} auf ${k} km², ${p} % des Eisschilds. `,
  july2012: 'Im Juli 2012 schmolz kurzzeitig fast der gesamte Eisschild an der Oberfläche, so viel wie nie zuvor in den Satellitendaten.',
  notYet: (t, y, th) =>
    `Das NSIDC hat noch keine Schmelzdaten für ${t} veröffentlicht; gezeigt wird daher ${y}, die letzte verfügbare Saison${th ? `, mit Messungen bis ${th}` : ''}.`,
  chartAria: (y) => `Tägliche Schmelzfläche für ${y}, 2012 und den Median 1981 bis 2010, April bis Oktober`,
  median: 'Median 1981–2010',
  record2012: '2012 (Rekord)',
  thousands: (n) => `${n} Tsd.`,
  unit: 'Fläche mit Oberflächenschmelze in Quadratkilometern.',
  cmpHeading: 'Die Saisons im Vergleich',
  cmpText: (to) =>
    `Die Gesamtschmelze addiert die Schmelzfläche jedes Tages ${to ? `bis ${to}` : 'der Saison'} und vergleicht sie mit der Mediansaison an denselben Tagen.`,
  cmpAria: 'Schmelzsaisons im Vergleich, scrollbar',
  cols: {
    season: 'Saison',
    total: 'Gesamtschmelze zum Median',
    peak: 'Stärkster Schmelztag',
    share: 'Anteil am Eisschild',
    days: 'Tage mit 10 %+ Schmelze',
  },
  whyHeading: 'Warum das wichtig ist',
  why: 'Grönland enthält so viel Eis, dass der Meeresspiegel um etwa 7 Meter stiege, wenn alles schmölze. Die Oberflächenschmelze ist nur ein Teil davon: Schmelzwasser kann wieder gefrieren, und Gletscher verlieren auch Eis, indem sie ins Meer kalben. Seit den 1990er-Jahren verliert Grönland jedes Jahr mehr Eis, als Schneefall ersetzt, und ist eine der größten Ursachen des heutigen Meeresspiegelanstiegs. Was ein höheres Meer überfluten würde, zeigt die [Karte zum Meeresspiegelanstieg](/sea-level-rise-map).',
  credit:
    'Daten: National Snow and Ice Data Center (NSIDC), Greenland Today, aus passiven Mikrowellensatelliten. Der Median bezieht sich auf 1981–2010; in den ersten Jahren gab es nur jeden zweiten Tag Messungen, die Lücken sind aus den Nachbartagen gefüllt.',
  faq: [
    {
      q: 'Wie schnell schmilzt Grönland?',
      a: 'Der grönländische Eisschild verliert seit Ende der 1990er-Jahre jedes Jahr an Masse, im Mittel einige hundert Milliarden Tonnen pro Jahr; das hebt den Meeresspiegel um knapp 1 mm pro Jahr. Die Grafik zeigt die Schmelze dieser Saison im Vergleich zum Mittel.',
    },
    {
      q: 'Ist Oberflächenschmelze dasselbe wie Eisverlust?',
      a: 'Nein. Die Grafik zählt die Fläche, auf der die Oberfläche an einem Tag schmilzt. Ein Teil des Schmelzwassers gefriert im Schnee wieder, und Grönland verliert auch dort Eis, wo Gletscher ins Meer abbrechen. Eine starke Schmelzsaison und ein großer Eisverlust fallen daher meist, aber nicht immer zusammen.',
    },
  ],
};

const fr: GreenlandMessages = {
  path: '/fr/fonte-du-groenland',
  metaTitle: 'Fonte du Groenland : cette année comparée à la moyenne',
  description:
    'La part de la calotte glaciaire du Groenland qui fond en surface chaque jour d’avril à octobre, face au record de 2012 et à la médiane 1981–2010 (NSIDC).',
  home: 'Accueil',
  crumbParent: 'Climat',
  crumb: 'Fonte du Groenland',
  title: 'La fonte de la calotte du Groenland',
  lede: 'La part de la calotte glaciaire du Groenland qui fond en surface chaque jour de la saison de fonte, d’avril à octobre, comparée au record de 2012 et à la médiane de 1981 à 2010.',
  loading: 'Chargement des données de fonte…',
  unavailable: 'Les données de fonte sont indisponibles',
  share: (y, p, c) => (c ? `${y} : ${p} % de la fonte d’une saison normale` : `${y} : ${p} % de la fonte habituelle jusqu’ici`),
  season: (y) => `Saison de fonte ${y}`,
  peak: (d, k, p) => `La fonte a culminé le ${d}, sur ${k} km², soit ${p} % de la calotte. `,
  july2012: 'En juillet 2012, la fonte de surface a brièvement touché presque toute la calotte, un record dans les données satellite.',
  notYet: (t, y, th) =>
    `Le NSIDC n’a pas encore publié de données de fonte pour ${t} : voici donc ${y}, la dernière saison disponible${th ? `, avec des relevés jusqu’au ${th}` : ''}.`,
  chartAria: (y) => `Surface en fonte chaque jour en ${y}, en 2012 et médiane 1981 à 2010, d’avril à octobre`,
  median: 'Médiane 1981–2010',
  record2012: '2012 (record)',
  thousands: (n) => `${n} k`,
  unit: 'Surface en fonte, en kilomètres carrés.',
  cmpHeading: 'Les saisons comparées',
  cmpText: (to) =>
    `La fonte totale additionne la surface en fonte de chaque jour ${to ? `jusqu’au ${to}` : 'de la saison'}, comparée à la saison médiane sur les mêmes jours.`,
  cmpAria: 'Saisons de fonte comparées, défilable',
  cols: {
    season: 'Saison',
    total: 'Fonte totale par rapport à la médiane',
    peak: 'Jour de plus forte fonte',
    share: 'Part de la calotte',
    days: 'Jours avec 10 % ou plus en fonte',
  },
  whyHeading: 'Pourquoi c’est important',
  why: 'Le Groenland contient assez de glace pour faire monter le niveau de la mer d’environ 7 mètres si tout fondait. La fonte de surface n’est qu’une partie de l’histoire : l’eau de fonte peut regeler, et les glaciers perdent aussi de la glace en vêlant dans la mer. Depuis les années 1990, le Groenland perd chaque année plus de glace que la neige n’en apporte, et c’est l’une des plus grandes sources de la montée actuelle du niveau de la mer. Voyez ce qu’une mer plus haute recouvrirait sur la [carte de la montée des eaux](/sea-level-rise-map).',
  credit:
    'Données : National Snow and Ice Data Center (NSIDC), Greenland Today, d’après des satellites à micro-ondes passives. La médiane porte sur 1981–2010 ; les premières années n’avaient de relevés qu’un jour sur deux, complétés à partir des jours voisins.',
  faq: [
    {
      q: 'À quelle vitesse le Groenland fond-il ?',
      a: 'La calotte du Groenland perd de la masse chaque année depuis la fin des années 1990, en moyenne quelques centaines de milliards de tonnes par an, ce qui élève le niveau de la mer d’un peu moins de 1 mm par an. Le graphique compare la fonte de cette saison à la moyenne.',
    },
    {
      q: 'La fonte de surface est-elle la même chose que la perte de glace ?',
      a: 'Non. Le graphique compte la surface qui fond un jour donné. Une partie de l’eau de fonte regèle dans la neige, et le Groenland perd aussi de la glace là où les glaciers se brisent dans la mer : une forte saison de fonte et une forte perte de glace vont donc en général ensemble, mais pas toujours.',
    },
  ],
};

export const GREENLAND_MESSAGES: Record<Locale, GreenlandMessages> = { en, es, pt, de, fr };
