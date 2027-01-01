/** Fireballs (/fireballs and twins): big meteors seen by US government sensors. */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';
import type { FireballSort } from '../../lib/fireballsNear';

/** compassWord() in lib/darkSkySearch gives these. */
export type Dir8 = 'north' | 'northeast' | 'east' | 'southeast' | 'south' | 'southwest' | 'west' | 'northwest';

export interface FireballMessages {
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
  noPlace: string;
  ns: [string, string];
  ew: [string, string];
  tons: (n: string, one: boolean) => string;
  kilotons: (n: string) => string;
  sumHeading: (n: string, since: string) => string;
  latest: (date: string, where: string, alt: string | null, energy: string) => string;
  delay: string;
  average: (perYear: string, days: string) => string;
  mapLoading: string;
  mapAria: (n: string) => string;
  mapNote: string;
  nearHeading: string;
  /** "to the northeast" as the sentence needs it after a distance. */
  dir: Record<Dir8, string>;
  closest: (place: string, km: string, dir: string, date: string, energy: string) => string;
  within: (n: number, s: string) => string;
  nearRow: (km: string, dir: string, date: string, energy: string, alt: string | null, where: string) => string;
  noneLocated: string;
  nearNote: string;
  bigHeading: string;
  bigRow: (date: string, energy: string, where: string, speed: string | null) => string;
  allHeading: string;
  year: string;
  latestYear: (y: string) => string;
  allYears: string;
  sortBy: string;
  sorts: Record<FireballSort, string>;
  count: (n: number, s: string, year: string | null, max: string | null) => string;
  tableAria: string;
  caption: (year: string | null) => string;
  cols: { date: string; where: string; height: string; speed: string; energy: string };
  tableNote: string;
  perYearHeading: string;
  /** Shown without the live reports too (so in the prerendered page): what each column means. */
  readHeading: string;
  read: string;
  aboutHeading: string;
  about: string;
  credit: string;
  faq: Faq[];
}

const en: FireballMessages = {
  path: '/fireballs',
  metaTitle: 'Fireballs: big meteors seen by US government sensors',
  description:
    'Bright fireballs seen by US government sensors since 1988: the ones nearest you, every report by year, and how high, fast and powerful each explosion was.',
  home: 'Home',
  crumbParent: 'Asteroids',
  crumb: 'Fireballs',
  title: 'Fireballs',
  lede: 'Meteors bright enough to be caught by US government sensors as they blaze through the atmosphere, with where they were, how high, how fast and how much energy they carried.',
  loading: 'Loading fireball reports…',
  unavailable: 'Fireball data is unavailable',
  noPlace: 'location not given',
  ns: ['N', 'S'],
  ew: ['E', 'W'],
  tons: (n) => `${n} tons of TNT`,
  kilotons: (n) => `${n} kilotons of TNT`,
  sumHeading: (n, s) => `${n} fireballs reported since ${s}`,
  latest: (d, w, a, e) => `The latest listed exploded on ${d} at ${w}${a ? `, ${a} km up` : ''}, releasing about ${e}.`,
  delay: 'Reports usually appear weeks to months after the event.',
  average: (n, d) => ` Over the last ten full years the sensors logged about ${n} a year, roughly one every ${d} days somewhere on Earth.`,
  mapLoading: 'Loading the map…',
  mapAria: (n) => `World map of ${n} fireballs with known locations`,
  mapNote: 'Bigger dots carried more energy; red ones more than a kiloton.',
  nearHeading: 'Fireballs nearest your place',
  dir: {
    north: 'to the north',
    northeast: 'to the northeast',
    east: 'to the east',
    southeast: 'to the southeast',
    south: 'to the south',
    southwest: 'to the southwest',
    west: 'to the west',
    northwest: 'to the northwest',
  },
  closest: (p, k, d, dt, e) => `The closest one on record to ${p} exploded ${k} ${d} on ${dt}, releasing about ${e}.`,
  within: (n) => (n === 0 ? 'None in the record came within 1,000 km.' : `${n} in the record came within 1,000 km.`),
  nearRow: (k, d, dt, e, a, w) => `${k} ${d}, ${dt}: about ${e}${a ? `, ${a} km up` : ''} (${w}).`,
  noneLocated: 'No fireball in the record has a location.',
  nearNote:
    'Distances are along the ground to the point below the explosion. Small fireballs that the sensors miss are far more common; many are only seen by people and cameras on the ground.',
  bigHeading: 'Most powerful',
  bigRow: (d, e, w, s) => `${d}: about ${e}, ${w}${s ? `, ${s} km/s` : ''}.`,
  allHeading: 'Every report',
  year: 'Year',
  latestYear: (y) => `Latest year (${y})`,
  allYears: 'All years',
  sortBy: 'Sort by',
  sorts: { date: 'Newest first', energy: 'Most energy', speed: 'Fastest', altitude: 'Highest' },
  count: (n, s, y, max) => `${s} ${n === 1 ? 'fireball' : 'fireballs'}${y !== null ? ` in ${y}` : ' in all years'}${max ? `; the first ${max} are shown` : ''}.`,
  tableAria: 'Fireball reports, scrollable',
  caption: (y) => `Fireball reports${y !== null ? ` in ${y}` : ''}, with location, height, speed and energy`,
  cols: { date: 'Date (UTC)', where: 'Location', height: 'Height', speed: 'Speed', energy: 'Energy' },
  tableNote: 'A dash means the sensors did not report that value. Energy is the estimated total impact energy, from the light seen.',
  perYearHeading: 'Per year',
  readHeading: 'Reading the reports',
  read:
    'Each report is one bright fireball caught by US government sensors and published by NASA/JPL’s Center for Near Earth Object Studies (CNEOS). The list holds only the brightest events, not every fireball: many smaller ones are seen only by people and cameras on the ground. Height is where the fireball shone brightest, usually between about 20 and 60 km up. Speed is how fast the rock was moving when it met the air; anything from the Solar System arrives at 11 to 72 km/s. Energy is the estimated total impact energy in tons of TNT, worked out from the light the sensors measured with an empirical formula (Brown and colleagues, Nature, 2002), so treat it as approximate. Dates and times are in UTC.',
  aboutHeading: 'About fireballs',
  about:
    'Several times a month somewhere on Earth, a rock from space a metre or so across hits the atmosphere and explodes in a flash brighter than the full Moon. Most burst high over the ocean and harm nothing. The biggest in this record, over Chelyabinsk, Russia, in February 2013, was a roughly 20 metre asteroid; its shock wave broke windows across the city. See how impacts scale in the [asteroid impact calculator](/asteroid-impact-calculator).',
  credit:
    'Data: NASA/JPL Center for Near Earth Object Studies, Fireball Data API (sensor data from the US government). Impact energy is estimated from the light seen.',
  faq: [],
};

const es: FireballMessages = {
  path: '/es/bolidos',
  metaTitle: 'Bólidos: grandes meteoros detectados por sensores de EE. UU.',
  description:
    'Los bólidos brillantes detectados por sensores del Gobierno de EE. UU. desde 1988: los más cercanos a ti, todos los avisos por año y su altura, velocidad y energía.',
  home: 'Inicio',
  crumbParent: 'Asteroides',
  crumb: 'Bólidos',
  title: 'Bólidos',
  lede: 'Meteoros tan brillantes que los captan los sensores del Gobierno de EE. UU. al atravesar la atmósfera, con el lugar, la altura, la velocidad y la energía de cada uno.',
  loading: 'Cargando los avisos de bólidos…',
  unavailable: 'Los datos de bólidos no están disponibles',
  noPlace: 'lugar no indicado',
  ns: ['N', 'S'],
  ew: ['E', 'O'],
  tons: (n, one) => `${n} ${one ? 'tonelada' : 'toneladas'} de TNT`,
  kilotons: (n) => `${n} kilotones de TNT`,
  sumHeading: (n, s) => `${n} bólidos registrados desde ${s}`,
  latest: (d, w, a, e) => `El último de la lista estalló el ${d} en ${w}${a ? `, a ${a} km de altura` : ''}, y liberó unas ${e}.`,
  delay: 'Los avisos suelen aparecer entre semanas y meses después del suceso.',
  average: (n, d) => ` En los últimos diez años completos, los sensores registraron unos ${n} al año, más o menos uno cada ${d} días en algún lugar de la Tierra.`,
  mapLoading: 'Cargando el mapa…',
  mapAria: (n) => `Mapa del mundo con ${n} bólidos de ubicación conocida`,
  mapNote: 'Los puntos más grandes llevaban más energía; los rojos, más de un kilotón.',
  nearHeading: 'Los bólidos más cercanos a tu ubicación',
  dir: {
    north: 'al norte',
    northeast: 'al noreste',
    east: 'al este',
    southeast: 'al sureste',
    south: 'al sur',
    southwest: 'al suroeste',
    west: 'al oeste',
    northwest: 'al noroeste',
  },
  closest: (p, k, d, dt, e) => `El más cercano registrado a ${p} estalló a ${k} ${d} el ${dt}, y liberó unas ${e}.`,
  within: (n, s) =>
    n === 0 ? 'Ninguno de los registrados cayó a menos de 1000 km.' : n === 1 ? 'Uno de los registrados cayó a menos de 1000 km.' : `${s} de los registrados cayeron a menos de 1000 km.`,
  nearRow: (k, d, dt, e, a, w) => `${k} ${d}, ${dt}: unas ${e}${a ? `, a ${a} km de altura` : ''} (${w}).`,
  noneLocated: 'Ningún bólido del registro tiene ubicación.',
  nearNote:
    'Las distancias son sobre el suelo, hasta el punto bajo la explosión. Los bólidos pequeños que los sensores no detectan son mucho más frecuentes; muchos solo los ven personas y cámaras desde tierra.',
  bigHeading: 'Los más potentes',
  bigRow: (d, e, w, s) => `${d}: unas ${e}, ${w}${s ? `, ${s} km/s` : ''}.`,
  allHeading: 'Todos los avisos',
  year: 'Año',
  latestYear: (y) => `Último año (${y})`,
  allYears: 'Todos los años',
  sortBy: 'Ordenar por',
  sorts: { date: 'Más recientes', energy: 'Más energía', speed: 'Más rápidos', altitude: 'Más altos' },
  count: (n, s, y, max) =>
    `${s} ${n === 1 ? 'bólido' : 'bólidos'}${y !== null ? ` en ${y}` : ' en todos los años'}${max ? `; se muestran los ${max} primeros` : ''}.`,
  tableAria: 'Avisos de bólidos, con desplazamiento',
  caption: (y) => `Avisos de bólidos${y !== null ? ` en ${y}` : ''}, con lugar, altura, velocidad y energía`,
  cols: { date: 'Fecha (UTC)', where: 'Lugar', height: 'Altura', speed: 'Velocidad', energy: 'Energía' },
  tableNote: 'Un guion significa que los sensores no dieron ese valor. La energía es la energía total de impacto estimada a partir de la luz observada.',
  perYearHeading: 'Por año',
  readHeading: 'Cómo leer los avisos',
  read:
    'Cada aviso es un bólido brillante captado por sensores del Gobierno de EE. UU. y publicado por el Centro de Estudios de Objetos Cercanos a la Tierra (CNEOS) de la NASA y el JPL. La lista solo recoge los más brillantes, no todos los bólidos: muchos más pequeños solo los ven personas y cámaras en tierra. La altura es donde el bólido brilló más, casi siempre entre unos 20 y 60 km. La velocidad es la que llevaba la roca al entrar en el aire; todo lo que llega del sistema solar lo hace a entre 11 y 72 km/s. La energía es la energía total de impacto estimada, en toneladas de TNT, calculada a partir de la luz medida por los sensores con una fórmula empírica (Brown y colaboradores, Nature, 2002), así que es aproximada. Las fechas y horas están en UTC.',
  aboutHeading: 'Sobre los bólidos',
  about:
    'Varias veces al mes, en algún lugar de la Tierra, una roca espacial de un metro o así entra en la atmósfera y estalla con un destello más brillante que la luna llena. La mayoría revienta a gran altura sobre el océano sin causar daños. El mayor de este registro, sobre Cheliábinsk (Rusia) en febrero de 2013, fue un asteroide de unos 20 metros; su onda expansiva rompió ventanas en toda la ciudad. Mira cómo crecen los impactos en la [calculadora de impactos de asteroides](/asteroid-impact-calculator).',
  credit:
    'Datos: NASA/JPL Center for Near Earth Object Studies, Fireball Data API (datos de sensores del Gobierno de EE. UU.). La energía del impacto se estima a partir de la luz observada.',
  faq: [
    {
      q: '¿Qué es un bólido?',
      a: 'Un meteoro más brillante que el planeta Venus. Los sensores del Gobierno de EE. UU. detectan los mayores en todo el mundo; esta página los recoge con su energía.',
    },
    {
      q: 'He visto un bólido. ¿Qué hago?',
      a: 'Anota la hora, el lugar desde donde lo viste, la dirección y la altura de su trayectoria y cuánto duró, y repórtalo a la American Meteor Society o a la International Meteor Organization. Varios avisos ayudan a calcular dónde pudo caer un meteorito.',
    },
    {
      q: '¿Ha estallado algún bólido cerca de mí?',
      a: 'Elige tu ubicación arriba para ver los bólidos del registro del Gobierno de EE. UU. más cercanos, con distancia, dirección, fecha y energía. La mayoría estalla sobre el océano, así que el más cercano suele estar a cientos de kilómetros.',
    },
  ],
};

const pt: FireballMessages = {
  path: '/pt/bolidos',
  metaTitle: 'Bólidos: grandes meteoros detectados por sensores dos EUA',
  description:
    'Os bólidos brilhantes detectados por sensores do governo dos EUA desde 1988: os mais próximos de você, todos os registros por ano e a altura, velocidade e energia.',
  home: 'Início',
  crumbParent: 'Asteroides',
  crumb: 'Bólidos',
  title: 'Bólidos',
  lede: 'Meteoros tão brilhantes que são captados pelos sensores do governo dos EUA ao cruzar a atmosfera, com o local, a altura, a velocidade e a energia de cada um.',
  loading: 'Carregando os registros de bólidos…',
  unavailable: 'Os dados de bólidos estão indisponíveis',
  noPlace: 'local não informado',
  ns: ['N', 'S'],
  ew: ['L', 'O'],
  tons: (n, one) => `${n} ${one ? 'tonelada' : 'toneladas'} de TNT`,
  kilotons: (n) => `${n} quilotons de TNT`,
  sumHeading: (n, s) => `${n} bólidos registrados desde ${s}`,
  latest: (d, w, a, e) => `O último da lista explodiu em ${d} em ${w}${a ? `, a ${a} km de altura` : ''}, liberando cerca de ${e}.`,
  delay: 'Os registros costumam aparecer de semanas a meses depois do evento.',
  average: (n, d) => ` Nos últimos dez anos completos, os sensores registraram cerca de ${n} por ano, mais ou menos um a cada ${d} dias em algum lugar da Terra.`,
  mapLoading: 'Carregando o mapa…',
  mapAria: (n) => `Mapa-múndi com ${n} bólidos de local conhecido`,
  mapNote: 'Pontos maiores levavam mais energia; os vermelhos, mais de um quiloton.',
  nearHeading: 'Os bólidos mais próximos do seu local',
  dir: {
    north: 'ao norte',
    northeast: 'a nordeste',
    east: 'a leste',
    southeast: 'a sudeste',
    south: 'ao sul',
    southwest: 'a sudoeste',
    west: 'a oeste',
    northwest: 'a noroeste',
  },
  closest: (p, k, d, dt, e) => `${p}: o mais próximo já registrado explodiu a ${k} ${d} em ${dt}, liberando cerca de ${e}.`,
  within: (n, s) =>
    n === 0 ? 'Nenhum dos registrados caiu a menos de 1.000 km.' : n === 1 ? 'Um dos registrados caiu a menos de 1.000 km.' : `${s} dos registrados caíram a menos de 1.000 km.`,
  nearRow: (k, d, dt, e, a, w) => `${k} ${d}, ${dt}: cerca de ${e}${a ? `, a ${a} km de altura` : ''} (${w}).`,
  noneLocated: 'Nenhum bólido do registro tem local.',
  nearNote:
    'As distâncias são medidas pelo chão até o ponto abaixo da explosão. Bólidos pequenos, que os sensores não captam, são muito mais comuns; muitos só são vistos por pessoas e câmeras em terra.',
  bigHeading: 'Os mais potentes',
  bigRow: (d, e, w, s) => `${d}: cerca de ${e}, ${w}${s ? `, ${s} km/s` : ''}.`,
  allHeading: 'Todos os registros',
  year: 'Ano',
  latestYear: (y) => `Último ano (${y})`,
  allYears: 'Todos os anos',
  sortBy: 'Ordenar por',
  sorts: { date: 'Mais recentes', energy: 'Mais energia', speed: 'Mais rápidos', altitude: 'Mais altos' },
  count: (n, s, y, max) =>
    `${s} ${n === 1 ? 'bólido' : 'bólidos'}${y !== null ? ` em ${y}` : ' em todos os anos'}${max ? `; aparecem os ${max} primeiros` : ''}.`,
  tableAria: 'Registros de bólidos, com rolagem',
  caption: (y) => `Registros de bólidos${y !== null ? ` em ${y}` : ''}, com local, altura, velocidade e energia`,
  cols: { date: 'Data (UTC)', where: 'Local', height: 'Altura', speed: 'Velocidade', energy: 'Energia' },
  tableNote: 'Um traço significa que os sensores não informaram esse valor. A energia é a energia total de impacto estimada pela luz observada.',
  perYearHeading: 'Por ano',
  readHeading: 'Como ler os registros',
  read:
    'Cada registro é um bólido brilhante captado por sensores do governo dos EUA e publicado pelo Centro de Estudos de Objetos Próximos da Terra (CNEOS) da NASA e do JPL. A lista traz só os mais brilhantes, não todos os bólidos: muitos menores só são vistos por pessoas e câmeras em solo. A altura é onde o bólido brilhou mais, em geral entre uns 20 e 60 km. A velocidade é a da rocha ao encontrar o ar; tudo o que vem do Sistema Solar chega a entre 11 e 72 km/s. A energia é a energia total de impacto estimada, em toneladas de TNT, calculada a partir da luz medida pelos sensores com uma fórmula empírica (Brown e colegas, Nature, 2002), então é aproximada. Datas e horários estão em UTC.',
  aboutHeading: 'Sobre os bólidos',
  about:
    'Várias vezes por mês, em algum lugar da Terra, uma rocha do espaço de mais ou menos um metro entra na atmosfera e explode num clarão mais brilhante que a lua cheia. A maioria explode bem alto sobre o oceano e não causa dano. O maior deste registro, sobre Tcheliabinsk, na Rússia, em fevereiro de 2013, foi um asteroide de uns 20 metros; a onda de choque quebrou janelas na cidade inteira. Veja como os impactos crescem na [calculadora de impacto de asteroides](/asteroid-impact-calculator).',
  credit:
    'Dados: NASA/JPL Center for Near Earth Object Studies, Fireball Data API (dados de sensores do governo dos EUA). A energia do impacto é estimada pela luz observada.',
  faq: [
    {
      q: 'O que é um bólido?',
      a: 'Um meteoro mais brilhante que o planeta Vênus. Sensores do governo dos EUA detectam os maiores no mundo todo; esta página lista esses bólidos com a energia de cada um.',
    },
    {
      q: 'Vi um bólido. O que devo fazer?',
      a: 'Anote a hora, o local onde você estava, a direção e a altura do trajeto e quanto tempo durou, e informe à American Meteor Society ou à International Meteor Organization. Vários relatos ajudam a calcular onde pode ter caído um meteorito.',
    },
    {
      q: 'Algum bólido explodiu perto de mim?',
      a: 'Escolha o seu local acima para ver os bólidos do registro do governo dos EUA mais próximos, com distância, direção, data e energia. A maioria explode sobre o oceano, então o mais próximo costuma estar a centenas de quilômetros.',
    },
  ],
};

const de: FireballMessages = {
  path: '/de/feuerkugeln',
  metaTitle: 'Feuerkugeln: große Meteore, erfasst von US-Sensoren',
  description:
    'Helle Feuerkugeln, die Sensoren der US-Regierung seit 1988 erfasst haben: die nächsten zu Ihrem Ort, alle Meldungen nach Jahr, dazu Höhe, Tempo und Energie.',
  home: 'Startseite',
  crumbParent: 'Asteroiden',
  crumb: 'Feuerkugeln',
  title: 'Feuerkugeln',
  lede: 'Meteore, so hell, dass Sensoren der US-Regierung sie beim Flug durch die Atmosphäre erfassen, mit Ort, Höhe, Geschwindigkeit und Energie.',
  loading: 'Feuerkugel-Meldungen werden geladen …',
  unavailable: 'Die Feuerkugel-Daten sind nicht verfügbar',
  noPlace: 'Ort nicht angegeben',
  ns: ['N', 'S'],
  ew: ['O', 'W'],
  tons: (n, one) => `${n} ${one ? 'Tonne' : 'Tonnen'} TNT`,
  kilotons: (n) => `${n} Kilotonnen TNT`,
  sumHeading: (n, s) => `${n} gemeldete Feuerkugeln seit ${s}`,
  latest: (d, w, a, e) => `Die neueste in der Liste explodierte am ${d} bei ${w}${a ? ` in ${a} km Höhe` : ''} und setzte etwa ${e} frei.`,
  delay: 'Meldungen erscheinen meist Wochen bis Monate nach dem Ereignis.',
  average: (n, d) => ` In den letzten zehn vollen Jahren erfassten die Sensoren etwa ${n} pro Jahr, grob eine alle ${d} Tage irgendwo auf der Erde.`,
  mapLoading: 'Die Karte wird geladen …',
  mapAria: (n) => `Weltkarte mit ${n} Feuerkugeln mit bekanntem Ort`,
  mapNote: 'Größere Punkte trugen mehr Energie; rote mehr als eine Kilotonne.',
  nearHeading: 'Die Feuerkugeln, die Ihrem Ort am nächsten waren',
  dir: {
    north: 'nördlich',
    northeast: 'nordöstlich',
    east: 'östlich',
    southeast: 'südöstlich',
    south: 'südlich',
    southwest: 'südwestlich',
    west: 'westlich',
    northwest: 'nordwestlich',
  },
  closest: (p, k, d, dt, e) => `Am nächsten an ${p} explodierte eine Feuerkugel am ${dt}, ${k} ${d}, und setzte etwa ${e} frei.`,
  within: (n, s) =>
    n === 0 ? 'Keine im Verzeichnis kam näher als 1000 km.' : n === 1 ? 'Eine im Verzeichnis kam näher als 1000 km.' : `${s} im Verzeichnis kamen näher als 1000 km.`,
  nearRow: (k, d, dt, e, a, w) => `${k} ${d}, ${dt}: etwa ${e}${a ? `, in ${a} km Höhe` : ''} (${w}).`,
  noneLocated: 'Keine Feuerkugel im Verzeichnis hat eine Ortsangabe.',
  nearNote:
    'Die Entfernungen gelten am Boden bis zum Punkt unter der Explosion. Kleine Feuerkugeln, die die Sensoren übersehen, sind viel häufiger; viele sehen nur Menschen und Kameras am Boden.',
  bigHeading: 'Die stärksten',
  bigRow: (d, e, w, s) => `${d}: etwa ${e}, ${w}${s ? `, ${s} km/s` : ''}.`,
  allHeading: 'Alle Meldungen',
  year: 'Jahr',
  latestYear: (y) => `Letztes Jahr (${y})`,
  allYears: 'Alle Jahre',
  sortBy: 'Sortieren nach',
  sorts: { date: 'Neueste zuerst', energy: 'Meiste Energie', speed: 'Schnellste', altitude: 'Höchste' },
  count: (n, s, y, max) =>
    `${s} ${n === 1 ? 'Feuerkugel' : 'Feuerkugeln'}${y !== null ? ` im Jahr ${y}` : ' in allen Jahren'}${max ? `; die ersten ${max} werden gezeigt` : ''}.`,
  tableAria: 'Feuerkugel-Meldungen, scrollbar',
  caption: (y) => `Feuerkugel-Meldungen${y !== null ? ` im Jahr ${y}` : ''} mit Ort, Höhe, Geschwindigkeit und Energie`,
  cols: { date: 'Datum (UTC)', where: 'Ort', height: 'Höhe', speed: 'Geschwindigkeit', energy: 'Energie' },
  tableNote: 'Ein Strich bedeutet, dass die Sensoren diesen Wert nicht gemeldet haben. Die Energie ist die aus dem Licht geschätzte gesamte Aufprallenergie.',
  perYearHeading: 'Pro Jahr',
  readHeading: 'So lesen Sie die Meldungen',
  read:
    'Jede Meldung ist eine helle Feuerkugel, die Sensoren der US-Regierung erfasst haben und die das Center for Near Earth Object Studies (CNEOS) von NASA und JPL veröffentlicht. Die Liste enthält nur die hellsten Ereignisse, nicht jede Feuerkugel: Viele kleinere sehen nur Menschen und Kameras am Boden. Die Höhe ist die Stelle, an der die Feuerkugel am hellsten leuchtete, meist zwischen etwa 20 und 60 km. Die Geschwindigkeit ist die des Gesteins beim Eintritt in die Luft; alles aus dem Sonnensystem kommt mit 11 bis 72 km/s an. Die Energie ist die geschätzte gesamte Einschlagsenergie in Tonnen TNT, berechnet aus dem von den Sensoren gemessenen Licht mit einer empirischen Formel (Brown und Kollegen, Nature, 2002), also nur ein Näherungswert. Datum und Uhrzeit sind in UTC.',
  aboutHeading: 'Über Feuerkugeln',
  about:
    'Mehrmals im Monat trifft irgendwo auf der Erde ein etwa metergroßer Brocken aus dem All auf die Atmosphäre und explodiert in einem Blitz, heller als der Vollmond. Die meisten zerplatzen hoch über dem Ozean und richten keinen Schaden an. Die größte in diesem Verzeichnis, im Februar 2013 über Tscheljabinsk in Russland, war ein etwa 20 Meter großer Asteroid; seine Druckwelle ließ in der ganzen Stadt Fenster zerbersten. Wie Einschläge mit der Größe wachsen, zeigt der [Asteroiden-Einschlagrechner](/asteroid-impact-calculator).',
  credit:
    'Daten: NASA/JPL Center for Near Earth Object Studies, Fireball Data API (Sensordaten der US-Regierung). Die Aufprallenergie wird aus dem beobachteten Licht geschätzt.',
  faq: [
    {
      q: 'Was ist eine Feuerkugel?',
      a: 'Ein Meteor, der heller leuchtet als der Planet Venus, auch Bolide genannt. Sensoren der US-Regierung erfassen die größten weltweit; diese Seite listet sie mit ihrer Energie.',
    },
    {
      q: 'Ich habe eine Feuerkugel gesehen. Was soll ich tun?',
      a: 'Notieren Sie Uhrzeit, Ihren Standort, Richtung und Höhe der Flugbahn und wie lange sie dauerte, und melden Sie sie der International Meteor Organization oder der American Meteor Society. Mehrere Meldungen helfen zu berechnen, wo ein Meteorit niedergegangen sein könnte.',
    },
    {
      q: 'Ist in meiner Nähe eine Feuerkugel explodiert?',
      a: 'Wählen Sie oben Ihren Ort, dann sehen Sie die nächstgelegenen Feuerkugeln aus dem Verzeichnis der US-Regierung mit Entfernung, Richtung, Datum und Energie. Die meisten explodieren über dem Meer, die nächste ist daher oft Hunderte Kilometer entfernt.',
    },
  ],
};

const fr: FireballMessages = {
  path: '/fr/bolides',
  metaTitle: 'Bolides : gros météores détectés par les capteurs américains',
  description:
    'Les bolides brillants détectés par des capteurs du gouvernement américain depuis 1988 : les plus proches de chez vous, tous par année, leur altitude et leur énergie.',
  home: 'Accueil',
  crumbParent: 'Astéroïdes',
  crumb: 'Bolides',
  title: 'Bolides',
  lede: 'Des météores assez brillants pour être captés par les capteurs du gouvernement américain quand ils traversent l’atmosphère, avec leur lieu, leur altitude, leur vitesse et leur énergie.',
  loading: 'Chargement des signalements de bolides…',
  unavailable: 'Les données sur les bolides sont indisponibles',
  noPlace: 'lieu non indiqué',
  ns: ['N', 'S'],
  ew: ['E', 'O'],
  tons: (n, one) => `${n} ${one ? 'tonne' : 'tonnes'} de TNT`,
  kilotons: (n) => `${n} kilotonnes de TNT`,
  sumHeading: (n, s) => `${n} bolides signalés depuis ${s}`,
  latest: (d, w, a, e) => `Le plus récent de la liste a explosé le ${d} à ${w}${a ? `, à ${a} km d’altitude` : ''}, libérant environ ${e}.`,
  delay: 'Les signalements paraissent en général quelques semaines à quelques mois après l’événement.',
  average: (n, d) => ` Sur les dix dernières années complètes, les capteurs en ont enregistré environ ${n} par an, à peu près un tous les ${d} jours quelque part sur Terre.`,
  mapLoading: 'Chargement de la carte…',
  mapAria: (n) => `Carte du monde de ${n} bolides dont le lieu est connu`,
  mapNote: 'Les points les plus gros portaient le plus d’énergie ; les rouges, plus d’une kilotonne.',
  nearHeading: 'Les bolides les plus proches de chez vous',
  dir: {
    north: 'au nord',
    northeast: 'au nord-est',
    east: 'à l’est',
    southeast: 'au sud-est',
    south: 'au sud',
    southwest: 'au sud-ouest',
    west: 'à l’ouest',
    northwest: 'au nord-ouest',
  },
  closest: (p, k, d, dt, e) => `${p} : le plus proche jamais enregistré a explosé à ${k} ${d} le ${dt}, libérant environ ${e}.`,
  within: (n, s) =>
    n === 0 ? 'Aucun bolide enregistré n’est passé à moins de 1 000 km.' : n === 1 ? 'Un bolide enregistré est passé à moins de 1 000 km.' : `${s} bolides enregistrés sont passés à moins de 1 000 km.`,
  nearRow: (k, d, dt, e, a, w) => `${k} ${d}, ${dt} : environ ${e}${a ? `, à ${a} km d’altitude` : ''} (${w}).`,
  noneLocated: 'Aucun bolide du relevé n’a de lieu connu.',
  nearNote:
    'Les distances sont mesurées au sol jusqu’au point situé sous l’explosion. Les petits bolides que les capteurs manquent sont bien plus fréquents ; beaucoup ne sont vus que par des témoins et des caméras au sol.',
  bigHeading: 'Les plus puissants',
  bigRow: (d, e, w, s) => `${d} : environ ${e}, ${w}${s ? `, ${s} km/s` : ''}.`,
  allHeading: 'Tous les signalements',
  year: 'Année',
  latestYear: (y) => `Dernière année (${y})`,
  allYears: 'Toutes les années',
  sortBy: 'Trier par',
  sorts: { date: 'Plus récents', energy: 'Plus d’énergie', speed: 'Plus rapides', altitude: 'Plus hauts' },
  count: (n, s, y, max) =>
    `${s} ${n <= 1 ? 'bolide' : 'bolides'}${y !== null ? ` en ${y}` : ' toutes années confondues'}${max ? ` ; les ${max} premiers sont affichés` : ''}.`,
  tableAria: 'Signalements de bolides, défilable',
  caption: (y) => `Signalements de bolides${y !== null ? ` en ${y}` : ''}, avec lieu, altitude, vitesse et énergie`,
  cols: { date: 'Date (UTC)', where: 'Lieu', height: 'Altitude', speed: 'Vitesse', energy: 'Énergie' },
  tableNote: 'Un tiret signifie que les capteurs n’ont pas donné cette valeur. L’énergie est l’énergie d’impact totale estimée d’après la lumière observée.',
  perYearHeading: 'Par année',
  readHeading: 'Lire les signalements',
  read:
    'Chaque signalement est un bolide brillant capté par des capteurs du gouvernement américain et publié par le Center for Near Earth Object Studies (CNEOS) de la NASA et du JPL. La liste ne retient que les plus brillants, pas tous les bolides : beaucoup de plus petits ne sont vus que par des gens et des caméras au sol. L’altitude est celle où le bolide a le plus brillé, en général entre 20 et 60 km environ. La vitesse est celle du caillou à son entrée dans l’air ; tout ce qui vient du Système solaire arrive entre 11 et 72 km/s. L’énergie est l’énergie totale d’impact estimée, en tonnes de TNT, tirée de la lumière mesurée par les capteurs avec une formule empirique (Brown et ses collègues, Nature, 2002) : c’est donc une approximation. Dates et heures sont en UTC.',
  aboutHeading: 'À propos des bolides',
  about:
    'Plusieurs fois par mois, quelque part sur Terre, un caillou venu de l’espace d’environ un mètre frappe l’atmosphère et explose dans un éclair plus brillant que la pleine Lune. La plupart éclatent très haut au-dessus de l’océan sans faire de dégâts. Le plus gros de ce relevé, au-dessus de Tcheliabinsk, en Russie, en février 2013, était un astéroïde d’une vingtaine de mètres ; son onde de choc a brisé des vitres dans toute la ville. Voyez comment les impacts changent d’échelle avec le [calculateur d’impact d’astéroïde](/asteroid-impact-calculator).',
  credit:
    'Données : NASA/JPL Center for Near Earth Object Studies, Fireball Data API (données de capteurs du gouvernement américain). L’énergie d’impact est estimée d’après la lumière observée.',
  faq: [
    {
      q: 'Qu’est-ce qu’un bolide ?',
      a: 'Un météore plus brillant que la planète Vénus. Des capteurs du gouvernement américain détectent les plus gros dans le monde entier ; cette page les liste avec leur énergie.',
    },
    {
      q: 'J’ai vu un bolide. Que faire ?',
      a: 'Notez l’heure, l’endroit où vous étiez, la direction et la hauteur de sa trajectoire et sa durée, puis signalez-le à l’International Meteor Organization ou à l’American Meteor Society. Plusieurs témoignages aident à calculer où une météorite a pu tomber.',
    },
    {
      q: 'Un bolide a-t-il explosé près de chez moi ?',
      a: 'Choisissez votre lieu ci-dessus pour voir les bolides du relevé du gouvernement américain les plus proches, avec distance, direction, date et énergie. La plupart explosent au-dessus de l’océan : le plus proche est donc souvent à des centaines de kilomètres.',
    },
  ],
};

export const FIREBALL_MESSAGES: Record<Locale, FireballMessages> = { en, es, pt, de, fr };
