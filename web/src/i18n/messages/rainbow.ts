/** Rainbow chance (/rainbow-forecast and twins): low sun, sunshine and showers in the Open-Meteo forecast. */
import type { Locale } from '../locales';

type Point = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export interface RainbowMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  retry: string;
  none: string;
  listHeading: string;
  possible: string;
  good: string;
  hours: (from: string, to: string) => string;
  look: (dir: string) => string;
  top: (deg: string, fists: string) => string;
  second: string;
  fists: (n: number) => string;
  sunHeading: string;
  sunAll: string;
  sunNone: string;
  sunSplit: (end: string, start: string) => string;
  dirs: Record<Point, string>;
  today: string;
  howHeading: string;
  how: string;
  limits: string;
  credit: string;
}

const en: RainbowMessages = {
  path: '/rainbow-forecast',
  home: 'Home',
  crumb: 'Rainbow forecast',
  metaTitle: 'Rainbow forecast: when could you see a rainbow this week?',
  description:
    'When a rainbow is possible where you are this week: the hours with a low sun shining and showers about, and which way to look.',
  title: 'Rainbow forecast',
  lede: 'The hours this week when the sun is low and shining while showers are around, the conditions a rainbow needs, and which way to look.',
  loading: 'Loading the forecast…',
  unavailable: 'The forecast is unavailable',
  retry: 'Try again in a few minutes.',
  none: 'No rainbow weather in the next seven days: there are no hours with a low sun shining and showers nearby.',
  listHeading: 'When a rainbow is possible',
  possible: 'Possible',
  good: 'Good chance',
  hours: (a, b) => `${a} to ${b}`,
  look: (d) => `Stand with the sun behind you and look ${d}.`,
  dirs: { N: 'north', NE: 'north-east', E: 'east', SE: 'south-east', S: 'south', SW: 'south-west', W: 'west', NW: 'north-west' },
  today: 'Today',
  top: (d, f) => `The top of the bow stands about ${d} above the horizon, roughly ${f} at arm’s length.`,
  second: 'A fainter second bow, with its colors reversed, may show about 9° outside it.',
  fists: (n) => (n <= 1 ? 'one fist' : `${n} fists`),
  sunHeading: 'When the Sun is low enough today',
  sunAll: 'All day while the Sun is up: it never climbs above 42° today, so a rainbow can show whenever a shower and sunshine meet.',
  sunNone: 'The Sun does not get high enough above the horizon today for a rainbow.',
  sunSplit: (a, b) => `Before ${a} and after ${b}. In between, the Sun is above 42° and a rainbow would sit below the horizon.`,
  howHeading: 'What a rainbow needs',
  how: 'A rainbow appears when sunlight shines on falling rain in front of you, with the sun behind you. The bow is a circle 42° around the point directly opposite the sun, so the higher the sun, the lower the bow; once the sun is more than 42° up, the whole bow is below the horizon. That is why rainbows come in the morning and late afternoon. This forecast marks hours when the sun is between 2° and 42° up, is shining where you are, and showers are likely nearby. “Good chance” means showers are both likely and more than light.',
  limits:
    'The forecast cannot tell whether the showers will fall on the side away from the sun, so a marked hour is a chance, not a promise. Passing showers on breezy days are the best bet.',
  credit: 'Forecast: Open-Meteo (national weather service models), CC BY 4.0. Sun position: Astronomy Engine.',
};

const es: RainbowMessages = {
  path: '/es/prevision-arcoiris',
  home: 'Inicio',
  crumb: 'Previsión de arcoíris',
  metaTitle: 'Previsión de arcoíris: ¿cuándo podrías ver uno esta semana?',
  description:
    'Cuándo es posible ver un arcoíris donde estás esta semana: las horas con el sol bajo y brillando y chubascos cerca, y hacia dónde mirar.',
  title: 'Previsión de arcoíris',
  lede: 'Las horas de esta semana en que el sol está bajo y brilla mientras hay chubascos cerca, lo que necesita un arcoíris, y hacia dónde mirar.',
  loading: 'Cargando la previsión…',
  unavailable: 'La previsión no está disponible',
  retry: 'Vuelve a intentarlo en unos minutos.',
  none: 'No hay tiempo de arcoíris en los próximos siete días: ninguna hora con el sol bajo brillando y chubascos cerca.',
  listHeading: 'Cuándo es posible un arcoíris',
  possible: 'Posible',
  good: 'Buena probabilidad',
  hours: (a, b) => `De ${a} a ${b}`,
  look: (d) => `Ponte de espaldas al sol y mira hacia el ${d}.`,
  dirs: { N: 'norte', NE: 'noreste', E: 'este', SE: 'sureste', S: 'sur', SW: 'suroeste', W: 'oeste', NW: 'noroeste' },
  today: 'Hoy',
  top: (d, f) => `La parte alta del arco queda a unos ${d} sobre el horizonte, más o menos ${f} con el brazo estirado.`,
  second: 'Puede verse un segundo arco más tenue, con los colores al revés, unos 9° por fuera.',
  fists: (n) => (n <= 1 ? 'un puño' : `${n} puños`),
  sunHeading: 'Cuándo está el Sol lo bastante bajo hoy',
  sunAll: 'Todo el día mientras haya sol: hoy no sube de 42°, así que puede salir un arcoíris siempre que coincidan un chubasco y el sol.',
  sunNone: 'Hoy el Sol no sube lo bastante sobre el horizonte para un arcoíris.',
  sunSplit: (a, b) =>
    `Antes de las ${a} y después de las ${b}. Entre medias el Sol está por encima de 42° y el arcoíris quedaría bajo el horizonte.`,
  howHeading: 'Qué necesita un arcoíris',
  how: 'Un arcoíris aparece cuando la luz del sol ilumina la lluvia que cae delante de ti, con el sol a tu espalda. El arco es un círculo de 42° alrededor del punto justo opuesto al sol, así que cuanto más alto está el sol, más bajo queda el arco; cuando el sol supera los 42°, el arco entero queda bajo el horizonte. Por eso los arcoíris se ven por la mañana y al final de la tarde. Esta previsión marca las horas en que el sol está entre 2° y 42° de altura, brilla donde estás y es probable que haya chubascos cerca. «Buena probabilidad» significa que los chubascos son probables y no solo débiles.',
  limits:
    'La previsión no sabe si los chubascos caerán en el lado contrario al sol, así que una hora marcada es una posibilidad, no una promesa. Los chubascos pasajeros en días de viento son la mejor apuesta.',
  credit: 'Previsión: Open-Meteo (modelos de los servicios meteorológicos nacionales), CC BY 4.0. Posición del sol: Astronomy Engine.',
};

const pt: RainbowMessages = {
  path: '/pt/previsao-arco-iris',
  home: 'Início',
  crumb: 'Previsão de arco-íris',
  metaTitle: 'Previsão de arco-íris: quando dá para ver um nesta semana?',
  description:
    'Quando é possível ver um arco-íris onde você está nesta semana: as horas com o sol baixo e brilhando e pancadas de chuva por perto, e para onde olhar.',
  title: 'Previsão de arco-íris',
  lede: 'As horas desta semana em que o sol está baixo e brilhando enquanto há pancadas de chuva por perto, o que um arco-íris precisa, e para onde olhar.',
  loading: 'Carregando a previsão…',
  unavailable: 'A previsão não está disponível',
  retry: 'Tente de novo em alguns minutos.',
  none: 'Sem tempo de arco-íris nos próximos sete dias: nenhuma hora com o sol baixo brilhando e pancadas de chuva por perto.',
  listHeading: 'Quando um arco-íris é possível',
  possible: 'Possível',
  good: 'Boa chance',
  hours: (a, b) => `Das ${a} às ${b}`,
  look: (d) => `Fique de costas para o sol e olhe para o ${d}.`,
  dirs: { N: 'norte', NE: 'nordeste', E: 'leste', SE: 'sudeste', S: 'sul', SW: 'sudoeste', W: 'oeste', NW: 'noroeste' },
  today: 'Hoje',
  top: (d, f) => `O alto do arco fica a cerca de ${d} acima do horizonte, mais ou menos ${f} com o braço esticado.`,
  second: 'Um segundo arco mais fraco, com as cores invertidas, pode aparecer cerca de 9° por fora.',
  fists: (n) => (n <= 1 ? 'um punho' : `${n} punhos`),
  sunHeading: 'Quando o Sol está baixo o bastante hoje',
  sunAll:
    'O dia todo enquanto houver sol: hoje ele não passa de 42°, então pode haver arco-íris sempre que uma pancada de chuva e o sol se encontrarem.',
  sunNone: 'Hoje o Sol não sobe o bastante acima do horizonte para um arco-íris.',
  sunSplit: (a, b) => `Antes das ${a} e depois das ${b}. No meio do dia o Sol fica acima de 42° e o arco-íris ficaria abaixo do horizonte.`,
  howHeading: 'Do que um arco-íris precisa',
  how: 'O arco-íris aparece quando a luz do sol ilumina a chuva caindo à sua frente, com o sol nas suas costas. O arco é um círculo de 42° em volta do ponto bem oposto ao sol, então quanto mais alto o sol, mais baixo o arco; quando o sol passa de 42°, o arco inteiro fica abaixo do horizonte. Por isso o arco-íris aparece de manhã e no fim da tarde. Esta previsão marca as horas em que o sol está entre 2° e 42° de altura, brilha onde você está e há chance de pancadas de chuva por perto. “Boa chance” significa que as pancadas são prováveis e não apenas fracas.',
  limits:
    'A previsão não sabe se as pancadas vão cair do lado oposto ao sol, então uma hora marcada é uma chance, não uma promessa. Pancadas passageiras em dias de vento são a melhor aposta.',
  credit: 'Previsão: Open-Meteo (modelos dos serviços meteorológicos nacionais), CC BY 4.0. Posição do sol: Astronomy Engine.',
};

const de: RainbowMessages = {
  path: '/de/regenbogen-vorhersage',
  home: 'Startseite',
  crumb: 'Regenbogen-Vorhersage',
  metaTitle: 'Regenbogen-Vorhersage: Wann ist diese Woche einer zu sehen?',
  description:
    'Wann diese Woche bei Ihnen ein Regenbogen möglich ist: die Stunden mit tief stehender, scheinender Sonne und Schauern in der Nähe, und wohin Sie schauen müssen.',
  title: 'Regenbogen-Vorhersage',
  lede: 'Die Stunden dieser Woche, in denen die Sonne tief steht und scheint, während Schauer in der Nähe sind, was ein Regenbogen braucht, und wohin Sie schauen müssen.',
  loading: 'Vorhersage wird geladen…',
  unavailable: 'Die Vorhersage ist nicht erreichbar',
  retry: 'Versuchen Sie es in ein paar Minuten noch einmal.',
  none: 'In den nächsten sieben Tagen kein Regenbogenwetter: keine Stunde mit tief stehender Sonne und Schauern in der Nähe.',
  listHeading: 'Wann ein Regenbogen möglich ist',
  possible: 'Möglich',
  good: 'Gute Chance',
  hours: (a, b) => `${a} bis ${b}`,
  look: (d) => `Stellen Sie sich mit der Sonne im Rücken hin und schauen Sie nach ${d}.`,
  dirs: { N: 'Norden', NE: 'Nordosten', E: 'Osten', SE: 'Südosten', S: 'Süden', SW: 'Südwesten', W: 'Westen', NW: 'Nordwesten' },
  today: 'Heute',
  top: (d, f) => `Der höchste Punkt des Bogens steht etwa ${d} über dem Horizont, ungefähr ${f} bei ausgestrecktem Arm.`,
  second: 'Ein schwächerer zweiter Bogen mit umgekehrten Farben kann etwa 9° weiter außen erscheinen.',
  fists: (n) => (n <= 1 ? 'eine Faust' : `${n} Fäuste`),
  sunHeading: 'Wann die Sonne heute tief genug steht',
  sunAll:
    'Den ganzen Tag, solange die Sonne scheint: Sie steigt heute nicht über 42°, ein Regenbogen ist also immer möglich, wenn Schauer und Sonne zusammenkommen.',
  sunNone: 'Die Sonne steigt heute nicht hoch genug über den Horizont für einen Regenbogen.',
  sunSplit: (a, b) => `Vor ${a} Uhr und nach ${b} Uhr. Dazwischen steht die Sonne über 42° und der Regenbogen läge unter dem Horizont.`,
  howHeading: 'Was ein Regenbogen braucht',
  how: 'Ein Regenbogen entsteht, wenn Sonnenlicht auf fallenden Regen vor Ihnen trifft und die Sonne hinter Ihnen steht. Der Bogen ist ein Kreis von 42° um den Punkt genau gegenüber der Sonne. Je höher die Sonne, desto tiefer der Bogen; steht die Sonne höher als 42°, liegt der ganze Bogen unter dem Horizont. Deshalb gibt es Regenbögen am Morgen und am späten Nachmittag. Diese Vorhersage markiert Stunden, in denen die Sonne zwischen 2° und 42° hoch steht, bei Ihnen scheint und Schauer in der Nähe wahrscheinlich sind. „Gute Chance“ heißt, dass die Schauer wahrscheinlich und mehr als nur leicht sind.',
  limits:
    'Die Vorhersage weiß nicht, ob die Schauer auf der sonnenabgewandten Seite fallen. Eine markierte Stunde ist also eine Chance, kein Versprechen. Durchziehende Schauer an windigen Tagen sind die beste Wahl.',
  credit: 'Vorhersage: Open-Meteo (Modelle nationaler Wetterdienste), CC BY 4.0. Sonnenstand: Astronomy Engine.',
};

const fr: RainbowMessages = {
  path: '/fr/prevision-arc-en-ciel',
  home: 'Accueil',
  crumb: 'Prévision d’arc-en-ciel',
  metaTitle: 'Prévision d’arc-en-ciel : quand en voir un cette semaine ?',
  description:
    'Quand un arc-en-ciel est possible chez vous cette semaine : les heures où le soleil bas brille avec des averses à proximité, et de quel côté regarder.',
  title: 'Prévision d’arc-en-ciel',
  lede: 'Les heures de la semaine où le soleil est bas et brille pendant que des averses passent, ce dont un arc-en-ciel a besoin, et de quel côté regarder.',
  loading: 'Chargement de la prévision…',
  unavailable: 'La prévision est indisponible',
  retry: 'Réessayez dans quelques minutes.',
  none: 'Pas de temps à arc-en-ciel dans les sept prochains jours : aucune heure avec un soleil bas qui brille et des averses à proximité.',
  listHeading: 'Quand un arc-en-ciel est possible',
  possible: 'Possible',
  good: 'Bonne chance',
  hours: (a, b) => `De ${a} à ${b}`,
  look: (d) => `Placez-vous dos au soleil et regardez vers ${d}.`,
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
  today: 'Aujourd’hui',
  top: (d, f) => `Le sommet de l’arc se trouve à environ ${d} au-dessus de l’horizon, à peu près ${f} à bout de bras.`,
  second: 'Un second arc plus pâle, aux couleurs inversées, peut apparaître environ 9° plus à l’extérieur.',
  fists: (n) => (n <= 1 ? 'un poing' : `${n} poings`),
  sunHeading: 'Quand le Soleil est assez bas aujourd’hui',
  sunAll:
    'Toute la journée tant que le Soleil est levé : il ne dépasse pas 42° aujourd’hui, donc un arc-en-ciel peut apparaître dès qu’une averse et le soleil se rencontrent.',
  sunNone: 'Le Soleil ne monte pas assez au-dessus de l’horizon aujourd’hui pour un arc-en-ciel.',
  sunSplit: (a, b) => `Avant ${a} et après ${b}. Entre les deux, le Soleil est au-dessus de 42° et l’arc-en-ciel serait sous l’horizon.`,
  howHeading: 'Ce qu’il faut pour un arc-en-ciel',
  how: 'Un arc-en-ciel apparaît quand la lumière du soleil éclaire la pluie qui tombe devant vous, le soleil dans le dos. L’arc est un cercle de 42° autour du point exactement opposé au soleil : plus le soleil est haut, plus l’arc est bas, et au-delà de 42° de hauteur du soleil l’arc entier passe sous l’horizon. C’est pourquoi les arcs-en-ciel se voient le matin et en fin d’après-midi. Cette prévision marque les heures où le soleil est entre 2° et 42° de hauteur, brille chez vous et où des averses sont probables à proximité. « Bonne chance » signifie que les averses sont probables et pas seulement faibles.',
  limits:
    'La prévision ne sait pas si les averses tomberont du côté opposé au soleil : une heure marquée est une chance, pas une promesse. Les averses passagères des jours venteux sont le meilleur pari.',
  credit: 'Prévision : Open-Meteo (modèles des services météorologiques nationaux), CC BY 4.0. Position du soleil : Astronomy Engine.',
};

export const RAINBOW_MESSAGES: Record<Locale, RainbowMessages> = { en, es, pt, de, fr };
