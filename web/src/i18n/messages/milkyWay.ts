/** Milky Way calendar (/milky-way-calendar and twins). */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';
import { formats } from '../format';
import { dtf, monthYear, shortDay } from '../batches/t06Format';

export interface MilkyWayMessages {
  path: string;
  metaTitle: string;
  description: string;
  crumb: string;
  title: string;
  lede: string;
  working: string;
  /** Compass word for an azimuth, as used after "in the" (English) or the language's own phrase ("hacia el sureste"). */
  toward: (az: number) => string;
  /** Short compass word for the table. */
  compass: (az: number) => string;
  day: (d: Date, tz?: string) => string;
  time: (d: Date, tz?: string) => string;
  dayYear: (d: Date, tz?: string) => string;
  month: (d: Date) => string;
  hours: (min: number) => string;
  span: (from: string, to: string) => string;
  /** A run of dates: "Mar 5, 2027 to Oct 10, 2027". */
  range: (from: string, to: string) => string;
  nextGood: (day: string) => string;
  notHigh: (place: string) => string;
  nextLine: (span: string, best: string, alt: number, toward: string, hours: string) => string;
  hoursLong: (min: number) => string;
  season: (place: string, ranges: string[]) => string;
  monthHeading: string;
  region: string;
  caption: (place: string) => string;
  cols: { month: string; good: string; best: string; visible: string; highest: string };
  moonInWay: string;
  notUp: string;
  highest: (alt: number, compass: string, time: string) => string;
  goodNote: (place: string) => string;
  seeingHeading: string;
  seeing1: string;
  seeing2: string;
  credit: string;
  faq: Faq[];
}

const EN_POINTS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
const pointOf = (az: number) => Math.round(az / 45) % 8;
const tzo = (tz?: string) => (tz ? { timeZone: tz } : {});

const en: MilkyWayMessages = {
  path: '/milky-way-calendar',
  metaTitle: 'Milky Way calendar: best nights to see the galactic core',
  description:
    'The nights over the next year when the Milky Way\u2019s core is up in a moonless dark sky where you are: the season, best nights each month, what time and where to look.',
  crumb: 'Milky Way calendar',
  title: 'Milky Way calendar',
  lede: 'The nights over the next year when the bright core of our galaxy is above the horizon in a fully dark sky where you are, with no bright Moon in the way: the season, the best nights each month, what time to look and in which direction.',
  working: 'Working out a year of nights…',
  toward: (az) => `in the ${EN_POINTS[pointOf(az)]}`,
  compass: (az) => EN_POINTS[pointOf(az)]!,
  day: (d, tz) => new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', ...tzo(tz) }).format(d),
  time: (d, tz) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', ...tzo(tz) }).format(d),
  dayYear: (d, tz) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', ...tzo(tz) }).format(d),
  month: (d) =>
    `${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getUTCMonth()]} ${d.getUTCFullYear()}`,
  hours: (min) => `${Math.round((min / 60) * 10) / 10} h`,
  span: (a, b) => `${a} to ${b}`,
  range: (a, b) => `${a} to ${b}`,
  nextGood: (d) => `Next good night: ${d}`,
  notHigh: (p) => `The galactic core does not rise high enough from ${p}`,
  nextLine: (span, best, alt, toward, hours) =>
    `Core up in moon-free darkness from ${span}, highest at about ${best}, ${Math.round(alt)}° up ${toward}: ${hours} in all.`,
  hoursLong: (min) => {
    const v = Math.round((min / 60) * 10) / 10;
    return `${v} ${v === 1 ? 'hour' : 'hours'}`;
  },
  season: (p, r) =>
    `Milky Way core season from ${p}: ${r.join(', then again ')}, the nights it is at least 10° up for an hour or more of full darkness.`,
  monthHeading: 'Month by month',
  region: 'Milky Way month by month, scrolls sideways',
  caption: (p) => `Milky Way core visibility by month from ${p}`,
  cols: { month: 'Month', good: 'Good nights', best: 'Best nights', visible: 'Core visible (best night)', highest: 'Highest' },
  moonInWay: 'Moon in the way',
  notUp: 'Core not up at night',
  highest: (alt, c, t) => `${Math.round(alt)}° ${c}, ${t}`,
  goodNote: (p) =>
    `A good night has at least an hour with the core 10° or more up, the Sun 18° below the horizon and the Moon down or less than a quarter lit. Times in ${p}’s time zone.`,
  seeingHeading: 'Seeing the Milky Way',
  seeing1:
    'The core, the brightest part of the Milky Way, lies in Sagittarius. From mid-northern latitudes it is best from about April to September, low in the south; in spring it rises before dawn, and by late summer it is up at dusk. You need a dark site away from city lights and about 20 minutes for your eyes to adjust. In a city you will not see it at all.',
  seeing2:
    'Plan with the [stargazing forecast](/stargazing-forecast) for clouds, and set your camera with the [astrophotography calculator](/astrophotography-calculator).',
  credit: 'Computed in your browser: the galactic centre at least 10° up, Sun more than 18° below the horizon, Moon down or under 25% lit, checked every 20 minutes.',
  faq: [],
};

function local(l: Exclude<Locale, 'en'>, points: string[], towardPoints: string[]) {
  const f = formats(l);
  const num = (min: number) => {
    const v = Math.round((min / 60) * 10) / 10;
    return { v, s: f.num(v, Number.isInteger(v) ? 0 : 1) };
  };
  return {
    toward: (az: number) => towardPoints[pointOf(az)]!,
    compass: (az: number) => points[pointOf(az)]!,
    day: (d: Date, tz?: string) => shortDay(l, d, tz),
    time: (d: Date, tz?: string) => dtf(l, { hour: 'numeric', minute: '2-digit', ...tzo(tz) }).format(d),
    dayYear: (d: Date, tz?: string) => dtf(l, { day: 'numeric', month: 'short', year: 'numeric', ...tzo(tz) }).format(d),
    month: (d: Date) => monthYear(l, d, 'UTC'),
    hours: (min: number) => `${num(min).s} h`,
    num,
  };
}
/** "1:20" is "la una": Spanish "la"/"las", Portuguese "a"/"as" before a clock time. */
const one = (t: string) => /^0?1:/.test(t);

const es: MilkyWayMessages = (() => {
  const x = local(
    'es',
    ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'],
    ['hacia el norte', 'hacia el noreste', 'hacia el este', 'hacia el sureste', 'hacia el sur', 'hacia el suroeste', 'hacia el oeste', 'hacia el noroeste'],
  );
  return {
    path: '/es/calendario-via-lactea',
    metaTitle: 'Calendario de la Vía Láctea: mejores noches para ver el núcleo',
    description:
      'Las noches del próximo año en que el núcleo de la Vía Láctea se ve en un cielo oscuro y sin Luna donde estás: las mejores noches, a qué hora y hacia dónde mirar.',
    crumb: 'Calendario de la Vía Láctea',
    title: 'Calendario de la Vía Láctea',
    lede: 'Las noches del próximo año en que el núcleo brillante de nuestra galaxia está sobre el horizonte, con el cielo totalmente oscuro donde estás y sin una Luna brillante que moleste: la temporada, las mejores noches de cada mes, a qué hora mirar y en qué dirección.',
    working: 'Calculando un año de noches…',
    ...x,
    span: (a, b) => `de ${a} a ${b}`,
    range: (a, b) => `del ${a} al ${b}`,
    nextGood: (d) => `Próxima buena noche: ${d}`,
    notHigh: (p) => `Desde ${p}, el centro de la galaxia no sube lo suficiente`,
    nextLine: (span, best, alt, toward, hours) =>
      `El núcleo está alto, con el cielo oscuro y sin Luna, ${span}; llega a lo más alto hacia ${one(best) ? 'la' : 'las'} ${best}, a ${Math.round(alt)}° de altura ${toward}: ${hours} en total.`,
    hoursLong: (min) => {
      const { v, s } = x.num(min);
      return `${s} ${v === 1 ? 'hora' : 'horas'}`;
    },
    season: (p, r) =>
      `Temporada del núcleo de la Vía Láctea desde ${p}: ${r.join(' y de nuevo ')}, las noches en que está al menos a 10° de altura durante una hora o más de oscuridad total.`,
    monthHeading: 'Mes a mes',
    region: 'La Vía Láctea mes a mes; desplázate de lado',
    caption: (p) => `Visibilidad del núcleo de la Vía Láctea por meses desde ${p}`,
    cols: { month: 'Mes', good: 'Buenas noches', best: 'Mejores noches', visible: 'Núcleo visible (mejor noche)', highest: 'Punto más alto' },
    moonInWay: 'La Luna molesta',
    notUp: 'El núcleo no sale de noche',
    highest: (alt, c, t) => `${Math.round(alt)}° ${c}, ${t}`,
    goodNote: (p) =>
      `Una buena noche tiene al menos una hora con el núcleo a 10° o más de altura, el Sol 18° por debajo del horizonte y la Luna puesta o iluminada menos de una cuarta parte. Horas en la zona horaria de ${p}.`,
    seeingHeading: 'Cómo ver la Vía Láctea',
    seeing1:
      'El núcleo, la parte más brillante de la Vía Láctea, está en Sagitario. En latitudes medias del norte se ve mejor de abril a septiembre, bajo hacia el sur; en el hemisferio sur, de marzo a octubre, y pasa muy alto. En primavera sale antes del amanecer y a finales del verano ya está arriba al anochecer. Necesitas un lugar oscuro lejos de las luces de la ciudad y unos 20 minutos para que la vista se acostumbre. Desde una ciudad no se ve.',
    seeing2:
      'Planifica las nubes con el [pronóstico para observar el cielo (en inglés)](/stargazing-forecast) y ajusta la cámara con la [calculadora de astrofotografía (en inglés)](/astrophotography-calculator).',
    credit: 'Calculado en tu navegador: el centro galáctico al menos a 10° de altura, el Sol más de 18° por debajo del horizonte y la Luna puesta o iluminada menos del 25 %, comprobado cada 20 minutos.',
    faq: [
      {
        q: '¿Cuándo es mejor ver la Vía Láctea?',
        a: 'El núcleo brillante de la Vía Láctea, hacia Sagitario, se ve mejor más o menos de abril a septiembre en el hemisferio norte (de marzo a octubre en el sur), en noches sin Luna y lejos de las luces de la ciudad. El calendario muestra qué noches está arriba con el cielo totalmente oscuro y la Luna puesta.',
      },
      {
        q: '¿Por qué no veo la Vía Láctea?',
        a: 'Por la contaminación lumínica y la luz de la Luna. Desde la mayoría de las ciudades es invisible. Comprueba lo oscuro que es tu cielo y dónde está el cielo oscuro más cercano en [contaminación lumínica](/es/contaminacion-luminica).',
      },
      {
        q: '¿A qué hora puedo ver la Vía Láctea esta noche?',
        a: 'Depende del mes y de tu latitud. El calendario da, para cada mes, las horas en que el núcleo está arriba con el cielo totalmente oscuro y sin la Luna, a qué altura y en qué dirección se ve mejor.',
      },
    ],
  };
})();

const pt: MilkyWayMessages = (() => {
  const x = local(
    'pt',
    ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'],
    ['ao norte', 'a nordeste', 'a leste', 'a sudeste', 'ao sul', 'a sudoeste', 'a oeste', 'a noroeste'],
  );
  return {
    path: '/pt/calendario-via-lactea',
    metaTitle: 'Calendário da Via Láctea: melhores noites para ver o núcleo',
    description:
      'As noites do próximo ano em que o núcleo da Via Láctea aparece num céu escuro e sem Lua onde você está: as melhores noites, a hora e para onde olhar.',
    crumb: 'Calendário da Via Láctea',
    title: 'Calendário da Via Láctea',
    lede: 'As noites do próximo ano em que o núcleo brilhante da nossa galáxia está acima do horizonte, com o céu totalmente escuro onde você está e sem uma Lua forte atrapalhando: a temporada, as melhores noites de cada mês, a que horas olhar e em que direção.',
    working: 'Calculando um ano de noites…',
    ...x,
    span: (a, b) => `${one(a) ? 'da' : 'das'} ${a} ${one(b) ? 'à' : 'às'} ${b}`,
    range: (a, b) => `de ${a} a ${b}`,
    nextGood: (d) => `Próxima noite boa: ${d}`,
    notHigh: (p) => `${p}: o centro da galáxia não sobe o suficiente`,
    nextLine: (span, best, alt, toward, hours) =>
      `Núcleo alto, com céu escuro e sem Lua, ${span}; no ponto mais alto por volta ${one(best) ? 'da' : 'das'} ${best}, a ${Math.round(alt)}° de altura ${toward}: ${hours} no total.`,
    hoursLong: (min) => {
      const { v, s } = x.num(min);
      return `${s} ${v < 2 ? 'hora' : 'horas'}`;
    },
    season: (p, r) =>
      `${p}: temporada do núcleo da Via Láctea ${r.join(' e de novo ')}, as noites em que ele fica a pelo menos 10° de altura por uma hora ou mais de escuridão total.`,
    monthHeading: 'Mês a mês',
    region: 'A Via Láctea mês a mês; role para o lado',
    caption: (p) => `Visibilidade do núcleo da Via Láctea por mês (${p})`,
    cols: { month: 'Mês', good: 'Noites boas', best: 'Melhores noites', visible: 'Núcleo visível (melhor noite)', highest: 'Ponto mais alto' },
    moonInWay: 'A Lua atrapalha',
    notUp: 'O núcleo não aparece à noite',
    highest: (alt, c, t) => `${Math.round(alt)}° ${c}, ${t}`,
    goodNote: (p) =>
      `Uma noite boa tem pelo menos uma hora com o núcleo a 10° ou mais de altura, o Sol 18° abaixo do horizonte e a Lua abaixo do horizonte ou com menos de um quarto iluminado. Horários no fuso horário local (${p}).`,
    seeingHeading: 'Como ver a Via Láctea',
    seeing1:
      'O núcleo, a parte mais brilhante da Via Láctea, fica em Sagitário. No Brasil e no resto do hemisfério sul, a melhor época vai de março a outubro, quando ele passa bem alto no céu; no hemisfério norte, de abril a setembro, baixo no sul. No começo da temporada ele nasce antes do amanhecer e, no fim, já está alto ao anoitecer. Você precisa de um lugar escuro, longe das luzes da cidade, e de uns 20 minutos para os olhos se acostumarem. Na cidade, não dá para ver.',
    seeing2:
      'Confira as nuvens na [previsão para observar o céu (em inglês)](/stargazing-forecast) e ajuste a câmera com a [calculadora de astrofotografia (em inglês)](/astrophotography-calculator).',
    credit: 'Calculado no seu navegador: centro galáctico a pelo menos 10° de altura, Sol mais de 18° abaixo do horizonte, Lua abaixo do horizonte ou com menos de 25% iluminado, verificado a cada 20 minutos.',
    faq: [
      {
        q: 'Qual é a melhor época para ver a Via Láctea?',
        a: 'O núcleo brilhante da Via Láctea, na direção de Sagitário, aparece melhor de março a outubro no hemisfério sul (de abril a setembro no norte), em noites sem Lua e longe das luzes da cidade. O calendário mostra as noites em que ele está no céu com escuridão total e a Lua abaixo do horizonte.',
      },
      {
        q: 'Por que não consigo ver a Via Láctea?',
        a: 'Por causa da poluição luminosa e do luar. Na maioria das cidades ela é invisível. Veja o quanto o seu céu é escuro e onde fica o céu escuro mais próximo em [poluição luminosa](/pt/poluicao-luminosa).',
      },
      {
        q: 'A que horas dá para ver a Via Láctea hoje?',
        a: 'Depende do mês e da sua latitude. O calendário mostra, para cada mês, as horas em que o núcleo está no céu com escuridão total e sem a Lua, a que altura e em que direção ele fica melhor.',
      },
    ],
  };
})();

const de: MilkyWayMessages = (() => {
  const x = local(
    'de',
    ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'],
    ['im Norden', 'im Nordosten', 'im Osten', 'im Südosten', 'im Süden', 'im Südwesten', 'im Westen', 'im Nordwesten'],
  );
  return {
    path: '/de/milchstrasse-kalender',
    metaTitle: 'Milchstraßen-Kalender: die besten Nächte für das Zentrum',
    description:
      'Die Nächte im kommenden Jahr, in denen das Zentrum der Milchstraße an Ihrem Ort am dunklen, mondlosen Himmel steht: beste Nächte, Uhrzeit und Richtung.',
    crumb: 'Milchstraßen-Kalender',
    title: 'Milchstraßen-Kalender',
    lede: 'Die Nächte im kommenden Jahr, in denen das helle Zentrum unserer Galaxie an Ihrem Ort bei völliger Dunkelheit über dem Horizont steht, ohne störenden hellen Mond: die Saison, die besten Nächte jedes Monats, die Uhrzeit und die Blickrichtung.',
    working: 'Ein Jahr voller Nächte wird berechnet …',
    ...x,
    span: (a, b) => `von ${a} bis ${b} Uhr`,
    range: (a, b) => `${a} bis ${b}`,
    nextGood: (d) => `Nächste gute Nacht: ${d}`,
    notHigh: (p) => `Von ${p} aus steigt das galaktische Zentrum nicht hoch genug`,
    nextLine: (span, best, alt, toward, hours) =>
      `Das Zentrum steht bei mondloser Dunkelheit ${span} am Himmel, am höchsten gegen ${best} Uhr, ${Math.round(alt)}° hoch ${toward}: insgesamt ${hours}.`,
    hoursLong: (min) => {
      const { v, s } = x.num(min);
      return `${s} ${v === 1 ? 'Stunde' : 'Stunden'}`;
    },
    season: (p, r) =>
      `Milchstraßen-Saison von ${p} aus: ${r.join(' und noch einmal ')}, also die Nächte, in denen das Zentrum eine Stunde oder länger bei völliger Dunkelheit mindestens 10° hoch steht.`,
    monthHeading: 'Monat für Monat',
    region: 'Milchstraße Monat für Monat, seitlich scrollbar',
    caption: (p) => `Sichtbarkeit des Milchstraßenzentrums nach Monaten von ${p} aus`,
    cols: { month: 'Monat', good: 'Gute Nächte', best: 'Beste Nächte', visible: 'Zentrum sichtbar (beste Nacht)', highest: 'Höchster Stand' },
    moonInWay: 'Der Mond stört',
    notUp: 'Zentrum nachts nicht am Himmel',
    highest: (alt, c, t) => `${Math.round(alt)}° ${c}, ${t} Uhr`,
    goodNote: (p) =>
      `Eine gute Nacht hat mindestens eine Stunde mit dem Zentrum 10° oder höher, der Sonne 18° unter dem Horizont und dem Mond untergegangen oder zu weniger als einem Viertel beleuchtet. Zeiten in der Zeitzone von ${p}.`,
    seeingHeading: 'Die Milchstraße sehen',
    seeing1:
      'Das Zentrum, der hellste Teil der Milchstraße, liegt im Schützen. In Mitteleuropa ist es etwa von April bis September am besten zu sehen, tief im Süden; im Frühjahr geht es vor der Morgendämmerung auf, im Spätsommer steht es schon in der Abenddämmerung am Himmel. Sie brauchen einen dunklen Ort fern der Stadtlichter und etwa 20 Minuten, bis sich die Augen angepasst haben. In der Stadt sehen Sie es gar nicht.',
    seeing2:
      'Planen Sie mit der [Vorhersage für Sternbeobachtung (auf Englisch)](/stargazing-forecast) für die Wolken und stellen Sie die Kamera mit dem [Astrofotografie-Rechner (auf Englisch)](/astrophotography-calculator) ein.',
    credit: 'In Ihrem Browser berechnet: galaktisches Zentrum mindestens 10° hoch, Sonne mehr als 18° unter dem Horizont, Mond untergegangen oder zu weniger als 25 % beleuchtet, alle 20 Minuten geprüft.',
    faq: [
      {
        q: 'Wann sieht man die Milchstraße am besten?',
        a: 'Das helle Zentrum der Milchstraße im Sternbild Schütze ist auf der Nordhalbkugel etwa von April bis September am besten zu sehen (auf der Südhalbkugel von März bis Oktober), in mondlosen Nächten fern der Stadtlichter. Der Kalender zeigt, in welchen Nächten es bei völliger Dunkelheit und untergegangenem Mond am Himmel steht.',
      },
      {
        q: 'Warum sehe ich die Milchstraße nicht?',
        a: 'Wegen Lichtverschmutzung und Mondlicht. Aus den meisten Städten ist sie unsichtbar. Wie dunkel Ihr Himmel ist und wo der nächste dunklere Himmel liegt, zeigt die Seite [Lichtverschmutzung](/de/lichtverschmutzung).',
      },
      {
        q: 'Um wie viel Uhr sehe ich die Milchstraße heute Nacht?',
        a: 'Das hängt vom Monat und Ihrer geografischen Breite ab. Der Kalender nennt für jeden Monat die Stunden, in denen das Zentrum bei völliger Dunkelheit ohne Mond am Himmel steht, und wie hoch und in welcher Richtung es am besten zu sehen ist.',
      },
    ],
  };
})();

const fr: MilkyWayMessages = (() => {
  const x = local(
    'fr',
    ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest'],
    ['au nord', 'au nord-est', 'à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest'],
  );
  return {
    path: '/fr/calendrier-voie-lactee',
    metaTitle: 'Calendrier de la Voie lactée : les meilleures nuits pour le cœur',
    description:
      'Les nuits de l’année où le cœur de la Voie lactée est levé dans un ciel noir et sans Lune chez vous : les meilleures nuits, l’heure et la direction.',
    crumb: 'Calendrier de la Voie lactée',
    title: 'Calendrier de la Voie lactée',
    lede: 'Les nuits de l’année à venir où le cœur brillant de notre galaxie est au-dessus de l’horizon dans un ciel parfaitement noir là où vous êtes, sans Lune gênante : la saison, les meilleures nuits de chaque mois, l’heure et la direction où regarder.',
    working: 'Calcul d’une année de nuits…',
    ...x,
    span: (a, b) => `de ${a} à ${b}`,
    range: (a, b) => `du ${a} au ${b}`,
    nextGood: (d) => `Prochaine bonne nuit : ${d}`,
    notHigh: (p) => `Depuis ${p}, le centre galactique ne monte pas assez haut`,
    nextLine: (span, best, alt, toward, hours) =>
      `Le cœur est levé dans la nuit noire, sans Lune, ${span} ; au plus haut vers ${best}, à ${Math.round(alt)}° ${toward} : ${hours} en tout.`,
    hoursLong: (min) => {
      const { v, s } = x.num(min);
      return `${s} ${v < 2 ? 'heure' : 'heures'}`;
    },
    season: (p, r) =>
      `Saison du cœur de la Voie lactée depuis ${p} : ${r.join(', puis de nouveau ')}, les nuits où il monte à au moins 10° pendant une heure ou plus de nuit noire.`,
    monthHeading: 'Mois par mois',
    region: 'La Voie lactée mois par mois, défilement horizontal',
    caption: (p) => `Visibilité du cœur de la Voie lactée par mois depuis ${p}`,
    cols: { month: 'Mois', good: 'Bonnes nuits', best: 'Meilleures nuits', visible: 'Cœur visible (meilleure nuit)', highest: 'Au plus haut' },
    moonInWay: 'La Lune gêne',
    notUp: 'Cœur non levé la nuit',
    highest: (alt, c, t) => `${Math.round(alt)}° ${c}, ${t}`,
    goodNote: (p) =>
      `Une bonne nuit compte au moins une heure avec le cœur à 10° ou plus, le Soleil à 18° sous l’horizon et la Lune couchée ou éclairée à moins d’un quart. Heures locales (${p}).`,
    seeingHeading: 'Voir la Voie lactée',
    seeing1:
      'Le cœur, la partie la plus brillante de la Voie lactée, se trouve dans le Sagittaire. En France, il se voit le mieux d’avril à septembre environ, bas vers le sud ; au printemps, il se lève avant l’aube, et à la fin de l’été il est déjà levé au crépuscule. Il faut un site sombre loin des lumières des villes et une vingtaine de minutes pour que les yeux s’habituent. En ville, on ne le voit pas du tout.',
    seeing2:
      'Préparez la soirée avec la [prévision d’observation (en anglais)](/stargazing-forecast) pour les nuages, et réglez l’appareil photo avec le [calculateur d’astrophotographie (en anglais)](/astrophotography-calculator).',
    credit: 'Calculé dans votre navigateur : centre galactique à au moins 10° de hauteur, Soleil à plus de 18° sous l’horizon, Lune couchée ou éclairée à moins de 25 %, vérifié toutes les 20 minutes.',
    faq: [
      {
        q: 'Quand voir le mieux la Voie lactée ?',
        a: 'Le cœur brillant de la Voie lactée, vers le Sagittaire, se voit le mieux dans l’hémisphère Nord d’avril à septembre environ (de mars à octobre dans l’hémisphère Sud), les nuits sans Lune, loin des lumières des villes. Le calendrier indique les nuits où il est levé en pleine nuit noire, Lune couchée.',
      },
      {
        q: 'Pourquoi je ne vois pas la Voie lactée ?',
        a: 'À cause de la pollution lumineuse et du clair de Lune. Depuis la plupart des villes, elle est invisible. Voyez l’obscurité de votre ciel et le ciel noir le plus proche sur [pollution lumineuse](/fr/pollution-lumineuse).',
      },
      {
        q: 'À quelle heure voir la Voie lactée ce soir ?',
        a: 'Cela dépend du mois et de votre latitude. Le calendrier donne pour chaque mois les heures où le cœur est levé en pleine nuit noire sans la Lune, sa hauteur et sa direction au meilleur moment.',
      },
    ],
  };
})();

export const MILKY_WAY_MESSAGES: Record<Locale, MilkyWayMessages> = { en, es, pt, de, fr };
