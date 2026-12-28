/** Moon phase today (/moon-phase-today and twins), worked out in the browser. */
import type { Locale } from '../locales';

type Quarter = 'new' | 'first' | 'full' | 'last';
type Point = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export interface MoonTodayMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  working: string;
  lit: (pct: string) => string;
  age: (days: string) => string;
  waxing: string;
  waning: string;
  nextFull: (when: string, inDays: string) => string;
  nextNew: (when: string, inDays: string) => string;
  days: (n: number) => string;
  riseSetHeading: string;
  rise: (time: string, dir: string) => string;
  set: (time: string, dir: string) => string;
  noRise: string;
  noSet: string;
  todayLabel: string;
  tomorrowLabel: string;
  distance: (km: string, mi: string, vs: string) => string;
  closer: (pct: string) => string;
  farther: (pct: string) => string;
  phasesHeading: string;
  quarters: Record<Quarter, string>;
  dirs: Record<Point, string>;
  southernNote: string;
  whyHeading: string;
  why: string;
  moreHeading: string;
  more: { calendar: string; full: string; map: string; rise: string };
  credit: string;
}

const en: MoonTodayMessages = {
  path: '/moon-phase-today',
  home: 'Home',
  crumb: 'Moon phase today',
  metaTitle: 'Moon phase today: how full is the Moon tonight?',
  description:
    'Today’s Moon phase and how much of it is lit, its age, the next full and new Moon in your time zone, moonrise and moonset where you are, and how far away it is.',
  title: 'Moon phase today',
  lede: 'What the Moon looks like tonight from where you are, when it rises and sets, and when the next full and new Moon are.',
  working: 'Working out tonight’s Moon for your place…',
  lit: (p) => `${p} lit`,
  age: (d) => `${d} days since the new Moon`,
  waxing: 'Waxing: a little more is lit each night.',
  waning: 'Waning: a little less is lit each night.',
  nextFull: (w, d) => `Next full Moon: ${w} (in ${d})`,
  nextNew: (w, d) => `Next new Moon: ${w} (in ${d})`,
  days: (n) => (n === 1 ? '1 day' : `${n} days`),
  riseSetHeading: 'Moonrise and moonset',
  rise: (t, d) => `Rises ${t} in the ${d}`,
  set: (t, d) => `Sets ${t} in the ${d}`,
  noRise: 'Does not rise',
  noSet: 'Does not set',
  todayLabel: 'Today',
  tomorrowLabel: 'Tomorrow',
  distance: (km, mi, vs) => `The Moon is ${km} km (${mi} miles) away, ${vs}.`,
  closer: (p) => `${p} closer than average, so it looks slightly bigger`,
  farther: (p) => `${p} farther than average, so it looks slightly smaller`,
  phasesHeading: 'The next four phases',
  quarters: { new: 'New Moon', first: 'First quarter', full: 'Full Moon', last: 'Last quarter' },
  dirs: { N: 'north', NE: 'north-east', E: 'east', SE: 'south-east', S: 'south', SW: 'south-west', W: 'west', NW: 'north-west' },
  southernNote: 'Shown as it looks from the Southern Hemisphere, where the lit side is the other way round.',
  whyHeading: 'Why the Moon has phases',
  why: 'The Moon is always half lit by the Sun. As it circles Earth every 29.5 days we see more or less of that lit half: none at new Moon, when it sits between us and the Sun, and all of it at full Moon, when it is opposite the Sun. The phase is the same everywhere on Earth at the same moment, but from the Southern Hemisphere the Moon looks upside down, so a waxing Moon is lit on the left instead of the right.',
  moreHeading: 'More about the Moon',
  more: {
    calendar: 'Moon calendar for the month',
    full: 'Full Moon dates and names',
    map: 'What to see on the Moon tonight',
    rise: 'Moonrise and moonset every day',
  },
  credit: 'Calculated with Astronomy Engine (MIT licence) for your place and time zone.',
};

const es: MoonTodayMessages = {
  path: '/es/fase-lunar-hoy',
  home: 'Inicio',
  crumb: 'Fase lunar hoy',
  metaTitle: 'Fase lunar hoy: ¿cómo está la Luna esta noche?',
  description:
    'La fase de la Luna hoy y cuánto está iluminada, su edad, la próxima luna llena y luna nueva en tu hora local, su salida y puesta donde estás y a qué distancia está.',
  title: 'Fase lunar hoy',
  lede: 'Cómo se ve la Luna esta noche desde donde estás, cuándo sale y se pone, y cuándo son la próxima luna llena y la próxima luna nueva.',
  working: 'Calculando la Luna de esta noche para tu lugar…',
  lit: (p) => `${p} iluminada`,
  age: (d) => `${d} días desde la luna nueva`,
  waxing: 'Creciente: cada noche se ilumina un poco más.',
  waning: 'Menguante: cada noche se ilumina un poco menos.',
  nextFull: (w, d) => `Próxima luna llena: ${w} (dentro de ${d})`,
  nextNew: (w, d) => `Próxima luna nueva: ${w} (dentro de ${d})`,
  days: (n) => (n === 1 ? '1 día' : `${n} días`),
  riseSetHeading: 'Salida y puesta de la Luna',
  rise: (t, d) => `Sale a las ${t} por el ${d}`,
  set: (t, d) => `Se pone a las ${t} por el ${d}`,
  noRise: 'No sale',
  noSet: 'No se pone',
  todayLabel: 'Hoy',
  tomorrowLabel: 'Mañana',
  distance: (km, mi, vs) => `La Luna está a ${km} km (${mi} millas), ${vs}.`,
  closer: (p) => `un ${p} más cerca que la media, así que se ve algo más grande`,
  farther: (p) => `un ${p} más lejos que la media, así que se ve algo más pequeña`,
  phasesHeading: 'Las próximas cuatro fases',
  quarters: { new: 'Luna nueva', first: 'Cuarto creciente', full: 'Luna llena', last: 'Cuarto menguante' },
  dirs: { N: 'norte', NE: 'noreste', E: 'este', SE: 'sureste', S: 'sur', SW: 'suroeste', W: 'oeste', NW: 'noroeste' },
  southernNote: 'Se muestra como se ve desde el hemisferio sur, donde la parte iluminada está al revés.',
  whyHeading: 'Por qué la Luna tiene fases',
  why: 'El Sol siempre ilumina la mitad de la Luna. Mientras gira alrededor de la Tierra cada 29,5 días vemos más o menos de esa mitad iluminada: nada en luna nueva, cuando está entre nosotros y el Sol, y toda en luna llena, cuando está en el lado opuesto al Sol. La fase es la misma en toda la Tierra en el mismo instante, pero desde el hemisferio sur la Luna se ve al revés, así que la creciente aparece iluminada por la izquierda.',
  moreHeading: 'Más sobre la Luna',
  more: {
    calendar: 'Calendario lunar del mes',
    full: 'Fechas y nombres de las lunas llenas (en inglés)',
    map: 'Qué ver en la Luna esta noche (en inglés)',
    rise: 'Salida y puesta de la Luna cada día',
  },
  credit: 'Calculado con Astronomy Engine (licencia MIT) para tu lugar y tu zona horaria.',
};

const pt: MoonTodayMessages = {
  path: '/pt/fase-da-lua-hoje',
  home: 'Início',
  crumb: 'Fase da lua hoje',
  metaTitle: 'Fase da lua hoje: como está a Lua esta noite?',
  description:
    'A fase da Lua hoje e quanto dela está iluminado, sua idade, a próxima lua cheia e lua nova no seu fuso horário, o nascer e o pôr da Lua onde você está e a distância.',
  title: 'Fase da lua hoje',
  lede: 'Como a Lua aparece esta noite de onde você está, quando nasce e se põe, e quando serão a próxima lua cheia e a próxima lua nova.',
  working: 'Calculando a Lua desta noite para o seu lugar…',
  lit: (p) => `${p} iluminada`,
  age: (d) => `${d} dias desde a lua nova`,
  waxing: 'Crescente: a cada noite um pouco mais fica iluminado.',
  waning: 'Minguante: a cada noite um pouco menos fica iluminado.',
  nextFull: (w, d) => `Próxima lua cheia: ${w} (daqui a ${d})`,
  nextNew: (w, d) => `Próxima lua nova: ${w} (daqui a ${d})`,
  days: (n) => (n === 1 ? '1 dia' : `${n} dias`),
  riseSetHeading: 'Nascer e pôr da Lua',
  rise: (t, d) => `Nasce às ${t} ${d}`,
  set: (t, d) => `Se põe às ${t} ${d}`,
  noRise: 'Não nasce',
  noSet: 'Não se põe',
  todayLabel: 'Hoje',
  tomorrowLabel: 'Amanhã',
  distance: (km, mi, vs) => `A Lua está a ${km} km (${mi} milhas), ${vs}.`,
  closer: (p) => `${p} mais perto que a média, então parece um pouco maior`,
  farther: (p) => `${p} mais longe que a média, então parece um pouco menor`,
  phasesHeading: 'As próximas quatro fases',
  quarters: { new: 'Lua nova', first: 'Quarto crescente', full: 'Lua cheia', last: 'Quarto minguante' },
  dirs: { N: 'ao norte', NE: 'a nordeste', E: 'a leste', SE: 'a sudeste', S: 'ao sul', SW: 'a sudoeste', W: 'a oeste', NW: 'a noroeste' },
  southernNote: 'Mostrada como se vê do hemisfério sul, onde o lado iluminado fica invertido.',
  whyHeading: 'Por que a Lua tem fases',
  why: 'O Sol sempre ilumina metade da Lua. Enquanto ela gira em torno da Terra a cada 29,5 dias, vemos mais ou menos dessa metade iluminada: nada na lua nova, quando ela está entre nós e o Sol, e tudo na lua cheia, quando está do lado oposto ao Sol. A fase é a mesma em toda a Terra no mesmo instante, mas do hemisfério sul a Lua aparece de cabeça para baixo, então a crescente fica iluminada do lado esquerdo.',
  moreHeading: 'Mais sobre a Lua',
  more: {
    calendar: 'Calendário lunar do mês',
    full: 'Datas e nomes das luas cheias (em inglês)',
    map: 'O que ver na Lua esta noite (em inglês)',
    rise: 'Nascer e pôr da Lua todos os dias',
  },
  credit: 'Calculado com o Astronomy Engine (licença MIT) para o seu lugar e fuso horário.',
};

const de: MoonTodayMessages = {
  path: '/de/mondphase-heute',
  home: 'Startseite',
  crumb: 'Mondphase heute',
  metaTitle: 'Mondphase heute: Wie voll ist der Mond heute Nacht?',
  description:
    'Die Mondphase heute und wie viel beleuchtet ist, das Mondalter, der nächste Voll- und Neumond, Mondaufgang und -untergang an Ihrem Ort und die Entfernung.',
  title: 'Mondphase heute',
  lede: 'Wie der Mond heute Nacht von Ihrem Ort aus aussieht, wann er auf- und untergeht und wann der nächste Voll- und Neumond sind.',
  working: 'Der Mond von heute Nacht wird für Ihren Ort berechnet…',
  lit: (p) => `${p} beleuchtet`,
  age: (d) => `${d} Tage seit Neumond`,
  waxing: 'Zunehmend: Jede Nacht ist etwas mehr beleuchtet.',
  waning: 'Abnehmend: Jede Nacht ist etwas weniger beleuchtet.',
  nextFull: (w, d) => `Nächster Vollmond: ${w} (in ${d})`,
  nextNew: (w, d) => `Nächster Neumond: ${w} (in ${d})`,
  days: (n) => (n === 1 ? '1 Tag' : `${n} Tagen`),
  riseSetHeading: 'Mondaufgang und Monduntergang',
  rise: (t, d) => `Geht um ${t} im ${d} auf`,
  set: (t, d) => `Geht um ${t} im ${d} unter`,
  noRise: 'Geht nicht auf',
  noSet: 'Geht nicht unter',
  todayLabel: 'Heute',
  tomorrowLabel: 'Morgen',
  distance: (km, mi, vs) => `Der Mond ist ${km} km entfernt, ${vs}.`,
  closer: (p) => `${p} näher als im Mittel, er wirkt also etwas größer`,
  farther: (p) => `${p} weiter als im Mittel, er wirkt also etwas kleiner`,
  phasesHeading: 'Die nächsten vier Phasen',
  quarters: { new: 'Neumond', first: 'Erstes Viertel', full: 'Vollmond', last: 'Letztes Viertel' },
  dirs: { N: 'Norden', NE: 'Nordosten', E: 'Osten', SE: 'Südosten', S: 'Süden', SW: 'Südwesten', W: 'Westen', NW: 'Nordwesten' },
  southernNote: 'Dargestellt, wie er von der Südhalbkugel aussieht, wo die beleuchtete Seite umgekehrt ist.',
  whyHeading: 'Warum der Mond Phasen hat',
  why: 'Die Sonne beleuchtet immer die Hälfte des Mondes. Während er die Erde alle 29,5 Tage umrundet, sehen wir mehr oder weniger von dieser Hälfte: nichts bei Neumond, wenn er zwischen uns und der Sonne steht, und alles bei Vollmond, wenn er der Sonne gegenübersteht. Die Phase ist im selben Moment überall auf der Erde gleich, doch von der Südhalbkugel aus steht der Mond auf dem Kopf, sodass ein zunehmender Mond links statt rechts beleuchtet ist.',
  moreHeading: 'Mehr zum Mond',
  more: {
    calendar: 'Mondkalender für den Monat',
    full: 'Vollmondtermine und -namen (auf Englisch)',
    map: 'Was heute Nacht auf dem Mond zu sehen ist (auf Englisch)',
    rise: 'Mondaufgang und -untergang für jeden Tag',
  },
  credit: 'Berechnet mit Astronomy Engine (MIT-Lizenz) für Ihren Ort und Ihre Zeitzone.',
};

const fr: MoonTodayMessages = {
  path: '/fr/phase-de-la-lune-aujourdhui',
  home: 'Accueil',
  crumb: 'Phase de la lune aujourd’hui',
  metaTitle: 'Phase de la lune aujourd’hui : la Lune ce soir',
  description:
    'La phase de la Lune aujourd’hui et sa part éclairée, son âge, les prochaines pleine et nouvelle lune, son lever et son coucher chez vous, et sa distance.',
  title: 'Phase de la lune aujourd’hui',
  lede: 'À quoi ressemble la Lune ce soir depuis chez vous, quand elle se lève et se couche, et quand ont lieu les prochaines pleine et nouvelle lune.',
  working: 'Calcul de la Lune de ce soir pour votre lieu…',
  lit: (p) => `${p} éclairée`,
  age: (d) => `${d} jours depuis la nouvelle lune`,
  waxing: 'Croissante : un peu plus éclairée chaque soir.',
  waning: 'Décroissante : un peu moins éclairée chaque soir.',
  nextFull: (w, d) => `Prochaine pleine lune : ${w} (dans ${d})`,
  nextNew: (w, d) => `Prochaine nouvelle lune : ${w} (dans ${d})`,
  days: (n) => (n === 1 ? '1 jour' : `${n} jours`),
  riseSetHeading: 'Lever et coucher de la Lune',
  rise: (t, d) => `Se lève à ${t} vers ${d}`,
  set: (t, d) => `Se couche à ${t} vers ${d}`,
  noRise: 'Ne se lève pas',
  noSet: 'Ne se couche pas',
  todayLabel: 'Aujourd’hui',
  tomorrowLabel: 'Demain',
  distance: (km, mi, vs) => `La Lune est à ${km} km, ${vs}.`,
  closer: (p) => `${p} plus proche que la moyenne, elle paraît donc un peu plus grande`,
  farther: (p) => `${p} plus loin que la moyenne, elle paraît donc un peu plus petite`,
  phasesHeading: 'Les quatre prochaines phases',
  quarters: { new: 'Nouvelle lune', first: 'Premier quartier', full: 'Pleine lune', last: 'Dernier quartier' },
  dirs: {
    N: 'le nord',
    NE: 'le nord-est',
    E: 'l’est',
    SE: 'le sud-est',
    S: 'le sud',
    SW: 'le sud-ouest',
    W: 'l’ouest',
    NW: 'le nord-ouest',
  },
  southernNote: 'Représentée telle qu’on la voit depuis l’hémisphère sud, où la partie éclairée est inversée.',
  whyHeading: 'Pourquoi la Lune a des phases',
  why: 'Le Soleil éclaire toujours la moitié de la Lune. Comme elle fait le tour de la Terre en 29,5 jours, nous voyons plus ou moins de cette moitié éclairée : rien à la nouvelle lune, quand elle est entre nous et le Soleil, et tout à la pleine lune, quand elle est à l’opposé du Soleil. La phase est la même partout sur Terre au même instant, mais depuis l’hémisphère sud la Lune apparaît à l’envers : la lune croissante y est éclairée à gauche et non à droite.',
  moreHeading: 'Plus sur la Lune',
  more: {
    calendar: 'Calendrier lunaire du mois',
    full: 'Dates et noms des pleines lunes (en anglais)',
    map: 'Que voir sur la Lune ce soir (en anglais)',
    rise: 'Lever et coucher de la Lune chaque jour',
  },
  credit: 'Calculé avec Astronomy Engine (licence MIT) pour votre lieu et votre fuseau horaire.',
};

export const MOON_TODAY_MESSAGES: Record<Locale, MoonTodayMessages> = { en, es, pt, de, fr };
