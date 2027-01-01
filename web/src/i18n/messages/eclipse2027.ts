/**
 * The 2 August 2027 total solar eclipse hub: where totality goes, how long it lasts, and how often the sky has
 * been clear there at that moment (data/eclipse-2027-clouds.json). Safety lines reuse the reviewed eclipse texts.
 */
import type { Locale } from '../locales';

type Sort = 'path' | 'length' | 'clear';

export interface Eclipse2027Messages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  factsHeading: string;
  facts: {
    date: string;
    dateValue: string;
    longest: string;
    longestValue: (dur: string, place: string) => string;
    path: string;
    pathValue: string;
    time: string;
    timeValue: string;
  };
  tableHeading: string;
  tableIntro: string;
  sortLabel: string;
  sorts: Record<Sort, string>;
  cols: { place: string; country: string; time: string; length: string; clear: string };
  clearOf: (pct: string) => string;
  bestHeading: string;
  best: (list: string) => string;
  cautionsHeading: string;
  cautions: string[];
  safetyHeading: string;
  detailLink: string;
  methodHeading: string;
  method: string;
  climatologyNote: string;
  /** Link from the eclipse's own page to this hub. */
  hubLink: string;
  duration: (min: number, sec: number) => string;
  credit: string;
}

const en: Eclipse2027Messages = {
  path: '/eclipse-2027',
  home: 'Home',
  crumb: 'Eclipse of 2 August 2027',
  metaTitle: 'Total solar eclipse of 2 August 2027: where to see it',
  description:
    'Where the 2 August 2027 total eclipse is visible, how long totality lasts in 25 places from Spain to Somalia, and how often the sky has been clear there.',
  title: 'The total solar eclipse of 2 August 2027',
  lede: 'The longest total eclipse on land until 2114 crosses southern Spain, North Africa and Arabia. Here is how long totality lasts along the path, and how often the sky has been clear at that moment in the last 30 years.',
  factsHeading: 'At a glance',
  facts: {
    date: 'Date',
    dateValue: 'Monday 2 August 2027, in the morning',
    longest: 'Longest totality',
    longestValue: (d, p) => `${d}, near ${p}`,
    path: 'Path of totality',
    pathValue: 'Southern Spain and Gibraltar, northern Morocco, Algeria, Tunisia, Libya, Egypt, Saudi Arabia, Yemen and Somalia',
    time: 'Time of totality',
    timeValue: 'About 08:45 UTC in Spain to 11:00 UTC in Somalia',
  },
  tableHeading: 'Along the path',
  tableIntro:
    'Places inside the path of totality, with local time, length of totality and how often the sky has been mostly clear at that time of day in early August.',
  sortLabel: 'Sort by',
  sorts: { path: 'Along the path', length: 'Longest totality', clear: 'Clearest sky' },
  cols: { place: 'Place', country: 'Country', time: 'Totality (local time)', length: 'Totality', clear: 'Mostly clear' },
  clearOf: (p) => `${p} of days`,
  bestHeading: 'Best odds',
  best: (l) =>
    `Upper Egypt has both the longest totality and the clearest sky: ${l} were mostly clear at eclipse time on at least 95 days in 100. Southern Spain and northern Morocco are closer for European travellers, with clear mornings about three days in four.`,
  cautionsHeading: 'Before you plan a trip',
  cautions: [
    'In early August, Upper Egypt and Libya are often above 40 °C by midday. Totality comes in the morning, but carry water and shade.',
    'Parts of the path cross countries where governments advise against travel, including Libya, Yemen and Somalia. Check your own government’s travel advice before booking.',
  ],
  safetyHeading: 'Watching safely',
  detailLink: 'Map of the path, times for 200 cities and your own location',
  methodHeading: 'How the cloud odds are worked out',
  method:
    'For each place, the cloud cover at its moment of totality on every day from 26 July to 9 August, in each year from 1996 to 2025: 450 mornings. “Mostly clear” means 30% cloud cover or less. The data is the ERA5 reanalysis, a consistent reconstruction of past weather.',
  climatologyNote: 'This is climate, not a forecast. The real forecast becomes useful about a week before the eclipse.',
  hubLink: 'Planning a trip? Cloud odds and totality for 25 places along the path',
  duration: (m, s) => `${m} min ${s} s`,
  credit: 'Cloud data: ERA5 (Copernicus Climate Change Service) via Open-Meteo, CC BY 4.0. Eclipse times calculated with astronomy-engine. Durations are worked out for each town and can differ from NASA’s by a few seconds; NASA gives the longest totality as 6 min 23 s, near Luxor.',
};

const es: Eclipse2027Messages = {
  path: '/es/eclipse-2027',
  home: 'Inicio',
  crumb: 'Eclipse del 2 de agosto de 2027',
  metaTitle: 'Eclipse total de Sol del 2 de agosto de 2027: dónde verlo',
  description:
    'Dónde se ve el eclipse total del 2 de agosto de 2027, cuánto dura la totalidad en 25 lugares de España a Somalia y con qué frecuencia ha estado despejado allí.',
  title: 'El eclipse total de Sol del 2 de agosto de 2027',
  lede: 'El eclipse total más largo sobre tierra hasta 2114 cruza el sur de España, el norte de África y Arabia. Aquí está cuánto dura la totalidad a lo largo de la franja y con qué frecuencia ha estado despejado el cielo en ese momento en los últimos 30 años.',
  factsHeading: 'En resumen',
  facts: {
    date: 'Fecha',
    dateValue: 'Lunes 2 de agosto de 2027, por la mañana',
    longest: 'Totalidad más larga',
    longestValue: (d, p) => `${d}, cerca de ${p}`,
    path: 'Franja de totalidad',
    pathValue: 'Sur de España y Gibraltar, norte de Marruecos, Argelia, Túnez, Libia, Egipto, Arabia Saudí, Yemen y Somalia',
    time: 'Hora de la totalidad',
    timeValue: 'Hacia las 08:45 UTC en España y las 11:00 UTC en Somalia',
  },
  tableHeading: 'A lo largo de la franja',
  tableIntro:
    'Lugares dentro de la franja de totalidad, con la hora local, la duración de la totalidad y con qué frecuencia el cielo ha estado casi despejado a esa hora a principios de agosto.',
  sortLabel: 'Ordenar por',
  sorts: { path: 'Según la franja', length: 'Totalidad más larga', clear: 'Cielo más despejado' },
  cols: { place: 'Lugar', country: 'País', time: 'Totalidad (hora local)', length: 'Totalidad', clear: 'Casi despejado' },
  clearOf: (p) => `${p} de los días`,
  bestHeading: 'Las mejores probabilidades',
  best: (l) =>
    `El Alto Egipto tiene a la vez la totalidad más larga y el cielo más despejado: ${l} estuvieron casi despejados a la hora del eclipse al menos 95 días de cada 100. El sur de España y el norte de Marruecos quedan más cerca para quien viaja desde Europa, con mañanas despejadas unas tres de cada cuatro veces.`,
  cautionsHeading: 'Antes de planear el viaje',
  cautions: [
    'A principios de agosto, el Alto Egipto y Libia superan a menudo los 40 °C a mediodía. La totalidad es por la mañana, pero lleva agua y busca sombra.',
    'Parte de la franja cruza países a los que los gobiernos desaconsejan viajar, como Libia, Yemen y Somalia. Consulta las recomendaciones de viaje de tu gobierno antes de reservar.',
  ],
  safetyHeading: 'Cómo verlo sin peligro',
  detailLink: 'Mapa de la franja, horas para 200 ciudades y tu propia ubicación',
  methodHeading: 'Cómo se calculan las probabilidades de nubes',
  method:
    'Para cada lugar, la nubosidad en su momento de totalidad cada día del 26 de julio al 9 de agosto, en cada año de 1996 a 2025: 450 mañanas. «Casi despejado» significa un 30 % de nubes o menos. Los datos son el reanálisis ERA5, una reconstrucción coherente del tiempo pasado.',
  climatologyNote: 'Esto es el clima, no un pronóstico. El pronóstico real empieza a ser útil una semana antes del eclipse.',
  hubLink: '¿Planeas un viaje? Probabilidad de nubes y totalidad en 25 lugares de la franja',
  duration: (m, s) => `${m} min ${s} s`,
  credit:
    'Datos de nubes: ERA5 (Servicio de Cambio Climático de Copernicus) vía Open-Meteo, CC BY 4.0. Horas del eclipse calculadas con astronomy-engine. La duración se calcula para cada ciudad y puede diferir unos segundos de la de la NASA, que da como totalidad más larga 6 min 23 s, cerca de Luxor.',
};

const pt: Eclipse2027Messages = {
  path: '/pt/eclipse-2027',
  home: 'Início',
  crumb: 'Eclipse de 2 de agosto de 2027',
  metaTitle: 'Eclipse solar total de 2 de agosto de 2027: onde ver',
  description:
    'Onde o eclipse total de 2 de agosto de 2027 é visível, quanto dura a totalidade em 25 lugares da Espanha à Somália e com que frequência o céu esteve limpo lá.',
  title: 'O eclipse solar total de 2 de agosto de 2027',
  lede: 'O eclipse total mais longo sobre a terra até 2114 cruza o sul da Espanha, o norte da África e a Arábia. Aqui está quanto dura a totalidade ao longo da faixa e com que frequência o céu esteve limpo nesse momento nos últimos 30 anos.',
  factsHeading: 'Resumo',
  facts: {
    date: 'Data',
    dateValue: 'Segunda-feira, 2 de agosto de 2027, de manhã',
    longest: 'Totalidade mais longa',
    longestValue: (d, p) => `${d}, perto de ${p}`,
    path: 'Faixa de totalidade',
    pathValue: 'Sul da Espanha e Gibraltar, norte do Marrocos, Argélia, Tunísia, Líbia, Egito, Arábia Saudita, Iêmen e Somália',
    time: 'Horário da totalidade',
    timeValue: 'Por volta das 08:45 UTC na Espanha até as 11:00 UTC na Somália',
  },
  tableHeading: 'Ao longo da faixa',
  tableIntro:
    'Lugares dentro da faixa de totalidade, com o horário local, a duração da totalidade e com que frequência o céu esteve quase limpo nesse horário no início de agosto.',
  sortLabel: 'Ordenar por',
  sorts: { path: 'Ao longo da faixa', length: 'Totalidade mais longa', clear: 'Céu mais limpo' },
  cols: { place: 'Lugar', country: 'País', time: 'Totalidade (horário local)', length: 'Totalidade', clear: 'Quase limpo' },
  clearOf: (p) => `${p} dos dias`,
  bestHeading: 'As melhores chances',
  best: (l) =>
    `O Alto Egito tem ao mesmo tempo a totalidade mais longa e o céu mais limpo: ${l} ficaram quase limpos no horário do eclipse em pelo menos 95 de cada 100 dias. O sul da Espanha e o norte do Marrocos ficam mais perto para quem vem da Europa, com manhãs limpas em cerca de três de cada quatro dias.`,
  cautionsHeading: 'Antes de planejar a viagem',
  cautions: [
    'No início de agosto, o Alto Egito e a Líbia passam muitas vezes dos 40 °C ao meio-dia. A totalidade é de manhã, mas leve água e procure sombra.',
    'Parte da faixa cruza países para os quais os governos desaconselham viagens, como Líbia, Iêmen e Somália. Consulte as recomendações de viagem do seu governo antes de reservar.',
  ],
  safetyHeading: 'Como ver com segurança',
  detailLink: 'Mapa da faixa, horários para 200 cidades e para a sua localização',
  methodHeading: 'Como as chances de nuvens são calculadas',
  method:
    'Para cada lugar, a cobertura de nuvens no seu momento de totalidade em cada dia de 26 de julho a 9 de agosto, em cada ano de 1996 a 2025: 450 manhãs. “Quase limpo” significa 30% de nuvens ou menos. Os dados são a reanálise ERA5, uma reconstrução coerente do tempo passado.',
  climatologyNote: 'Isto é clima, não previsão. A previsão de verdade passa a ser útil cerca de uma semana antes do eclipse.',
  hubLink: 'Planejando uma viagem? Chances de nuvens e totalidade em 25 lugares da faixa',
  duration: (m, s) => `${m} min ${s} s`,
  credit:
    'Dados de nuvens: ERA5 (Serviço de Mudanças Climáticas Copernicus) via Open-Meteo, CC BY 4.0. Horários do eclipse calculados com astronomy-engine. A duração é calculada para cada cidade e pode diferir alguns segundos da NASA, que dá como totalidade mais longa 6 min 23 s, perto de Luxor.',
};

const de: Eclipse2027Messages = {
  path: '/de/sonnenfinsternis-2027',
  home: 'Startseite',
  crumb: 'Sonnenfinsternis am 2. August 2027',
  metaTitle: 'Totale Sonnenfinsternis am 2. August 2027: wo man sie sieht',
  description:
    'Wo die totale Sonnenfinsternis am 2. August 2027 zu sehen ist, wie lange die Totalität an 25 Orten von Spanien bis Somalia dauert und wie oft es dort klar war.',
  title: 'Die totale Sonnenfinsternis am 2. August 2027',
  lede: 'Die längste totale Finsternis über Land bis 2114 zieht über Südspanien, Nordafrika und Arabien. Hier steht, wie lange die Totalität entlang des Pfads dauert und wie oft der Himmel in diesem Moment in den letzten 30 Jahren klar war.',
  factsHeading: 'Auf einen Blick',
  facts: {
    date: 'Datum',
    dateValue: 'Montag, 2. August 2027, vormittags',
    longest: 'Längste Totalität',
    longestValue: (d, p) => `${d}, bei ${p}`,
    path: 'Totalitätszone',
    pathValue: 'Südspanien und Gibraltar, Nordmarokko, Algerien, Tunesien, Libyen, Ägypten, Saudi-Arabien, Jemen und Somalia',
    time: 'Zeit der Totalität',
    timeValue: 'Etwa 08:45 UTC in Spanien bis 11:00 UTC in Somalia',
  },
  tableHeading: 'Entlang des Pfads',
  tableIntro:
    'Orte in der Totalitätszone mit Ortszeit, Dauer der Totalität und wie oft der Himmel zu dieser Tageszeit Anfang August überwiegend klar war.',
  sortLabel: 'Sortieren nach',
  sorts: { path: 'Entlang des Pfads', length: 'Längste Totalität', clear: 'Klarster Himmel' },
  cols: { place: 'Ort', country: 'Land', time: 'Totalität (Ortszeit)', length: 'Totalität', clear: 'Überwiegend klar' },
  clearOf: (p) => `${p} der Tage`,
  bestHeading: 'Die besten Chancen',
  best: (l) =>
    `Oberägypten hat zugleich die längste Totalität und den klarsten Himmel: ${l} waren zur Finsterniszeit an mindestens 95 von 100 Tagen überwiegend klar. Südspanien und Nordmarokko liegen für Reisende aus Europa näher, mit klaren Vormittagen an etwa drei von vier Tagen.`,
  cautionsHeading: 'Bevor Sie eine Reise planen',
  cautions: [
    'Anfang August sind es in Oberägypten und Libyen mittags oft über 40 °C. Die Totalität ist vormittags, aber sorgen Sie für Wasser und Schatten.',
    'Teile des Pfads führen durch Länder, für die Regierungen von Reisen abraten, darunter Libyen, Jemen und Somalia. Prüfen Sie vor der Buchung die Reisehinweise Ihres Landes.',
  ],
  safetyHeading: 'Sicher beobachten',
  detailLink: 'Karte des Pfads, Zeiten für 200 Städte und Ihren eigenen Standort',
  methodHeading: 'Wie die Wolkenchancen berechnet werden',
  method:
    'Für jeden Ort die Bewölkung im Moment seiner Totalität an jedem Tag vom 26. Juli bis 9. August in jedem Jahr von 1996 bis 2025: 450 Vormittage. „Überwiegend klar“ heißt 30 % Bewölkung oder weniger. Die Daten stammen aus der ERA5-Reanalyse, einer einheitlichen Rekonstruktion des vergangenen Wetters.',
  climatologyNote: 'Das ist Klima, keine Vorhersage. Die echte Vorhersage wird etwa eine Woche vor der Finsternis brauchbar.',
  hubLink: 'Reise geplant? Wolkenchancen und Totalität an 25 Orten entlang des Pfads',
  duration: (m, s) => `${m} Min. ${s} s`,
  credit:
    'Wolkendaten: ERA5 (Copernicus-Dienst zur Überwachung des Klimawandels) über Open-Meteo, CC BY 4.0. Finsterniszeiten berechnet mit astronomy-engine. Die Dauer wird für jeden Ort berechnet und kann um einige Sekunden von den Angaben der NASA abweichen; die NASA nennt als längste Totalität 6 Min. 23 s bei Luxor.',
};

const fr: Eclipse2027Messages = {
  path: '/fr/eclipse-2027',
  home: 'Accueil',
  crumb: 'Éclipse du 2 août 2027',
  metaTitle: 'Éclipse totale de Soleil du 2 août 2027 : où la voir',
  description:
    'Où voir l’éclipse totale du 2 août 2027, la durée de la totalité en 25 lieux de l’Espagne à la Somalie et la fréquence d’un ciel dégagé à ce moment-là.',
  title: 'L’éclipse totale de Soleil du 2 août 2027',
  lede: 'La plus longue éclipse totale sur la terre ferme jusqu’en 2114 traverse le sud de l’Espagne, l’Afrique du Nord et l’Arabie. Voici la durée de la totalité le long de la bande et la fréquence d’un ciel dégagé à ce moment-là ces 30 dernières années.',
  factsHeading: 'En bref',
  facts: {
    date: 'Date',
    dateValue: 'Lundi 2 août 2027, le matin',
    longest: 'Totalité la plus longue',
    longestValue: (d, p) => `${d}, près de ${p}`,
    path: 'Bande de totalité',
    pathValue: 'Sud de l’Espagne et Gibraltar, nord du Maroc, Algérie, Tunisie, Libye, Égypte, Arabie saoudite, Yémen et Somalie',
    time: 'Heure de la totalité',
    timeValue: 'Vers 08:45 UTC en Espagne jusqu’à 11:00 UTC en Somalie',
  },
  tableHeading: 'Le long de la bande',
  tableIntro:
    'Lieux situés dans la bande de totalité, avec l’heure locale, la durée de la totalité et la fréquence d’un ciel plutôt dégagé à cette heure-là début août.',
  sortLabel: 'Trier par',
  sorts: { path: 'Le long de la bande', length: 'Totalité la plus longue', clear: 'Ciel le plus dégagé' },
  cols: { place: 'Lieu', country: 'Pays', time: 'Totalité (heure locale)', length: 'Totalité', clear: 'Plutôt dégagé' },
  clearOf: (p) => `${p} des jours`,
  bestHeading: 'Les meilleures chances',
  best: (l) =>
    `La Haute-Égypte réunit la totalité la plus longue et le ciel le plus dégagé : ${l} étaient plutôt dégagés à l’heure de l’éclipse au moins 95 jours sur 100. Le sud de l’Espagne et le nord du Maroc sont plus proches pour qui part d’Europe, avec des matinées dégagées environ trois fois sur quatre.`,
  cautionsHeading: 'Avant de prévoir un voyage',
  cautions: [
    'Début août, la Haute-Égypte et la Libye dépassent souvent 40 °C à midi. La totalité a lieu le matin, mais prévoyez de l’eau et de l’ombre.',
    'Une partie de la bande traverse des pays où les gouvernements déconseillent de se rendre, dont la Libye, le Yémen et la Somalie. Consultez les conseils aux voyageurs de votre pays avant de réserver.',
  ],
  safetyHeading: 'Observer en toute sécurité',
  detailLink: 'Carte de la bande, heures pour 200 villes et pour votre position',
  methodHeading: 'Comment les chances de nuages sont calculées',
  method:
    'Pour chaque lieu, la couverture nuageuse au moment de sa totalité chaque jour du 26 juillet au 9 août, pour chaque année de 1996 à 2025 : 450 matinées. « Plutôt dégagé » signifie 30 % de nuages ou moins. Les données sont la réanalyse ERA5, une reconstitution cohérente du temps passé.',
  climatologyNote: 'Il s’agit de climat, pas d’une prévision. La vraie prévision devient utile environ une semaine avant l’éclipse.',
  hubLink: 'Vous préparez un voyage ? Chances de nuages et totalité en 25 lieux de la bande',
  duration: (m, s) => `${m} min ${s} s`,
  credit:
    'Données nuageuses : ERA5 (service Copernicus concernant le changement climatique) via Open-Meteo, CC BY 4.0. Heures de l’éclipse calculées avec astronomy-engine. Les durées sont calculées pour chaque ville et peuvent différer de quelques secondes de celles de la NASA, qui donne 6 min 23 s pour la plus longue totalité, près de Louxor.',
};

export const ECLIPSE_2027_MESSAGES: Record<Locale, Eclipse2027Messages> = { en, es, pt, de, fr };
