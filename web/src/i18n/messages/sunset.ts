/** Sunset colour forecast (/sunset-forecast and twins): Open-Meteo cloud layers at sunset. */
import type { Locale } from '../locales';
import type { SunsetLevel, SunsetReason } from '../../lib/sunsetQuality';

export interface SunsetMessages {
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
  noSunset: string;
  sunsetAt: (time: string) => string;
  levels: Record<SunsetLevel, string>;
  reasons: Record<SunsetReason, string>;
  clouds: (low: string, mid: string, high: string) => string;
  reasonsRise: Record<SunsetReason, string>;
  sunrise: string;
  sunset: string;
  sunriseAt: (time: string) => string;
  golden: (start: string, end: string) => string;
  blue: (start: string, end: string) => string;
  risesIn: (dir: string, deg: string) => string;
  setsIn: (dir: string, deg: string) => string;
  points: [string, string, string, string, string, string, string, string];
  today: string;
  howHeading: string;
  how: string;
  limits: string;
  credit: string;
}

const en: SunsetMessages = {
  path: '/sunset-forecast',
  home: 'Home',
  crumb: 'Sunset forecast',
  metaTitle: 'Sunset and sunrise forecast: will the sky be colorful?',
  description:
    'Will the sunset or sunrise be colorful? A seven-day forecast for any place from the clouds expected, with golden hour, blue hour and where the Sun sets.',
  title: 'Sunset and sunrise forecast',
  lede: 'Whether the clouds are likely to light up in color at sunrise and sunset over the next seven days, with golden hour, blue hour and where to look.',
  loading: 'Loading the cloud forecast…',
  unavailable: 'The cloud forecast is unavailable',
  retry: 'Try again in a few minutes.',
  noSunset: 'The sun does not set here in the coming week (midnight sun or polar night).',
  sunsetAt: (t) => `Sunset ${t}`,
  levels: { poor: 'Poor', fair: 'Fair', good: 'Good', great: 'Great' },
  reasons: {
    rain: 'Rain is expected around sunset.',
    lowDeck: 'A thick layer of low cloud will probably block the sun.',
    clear: 'Clear sky: a clean sunset, but no clouds to catch the color.',
    canvas: 'Broken clouds high up and a mostly open horizon: the best setup for color.',
    someCloud: 'Some high or middle cloud to catch the light.',
    mixed: 'Mostly low cloud with little above it.',
  },
  clouds: (l, m, h) => `Cloud cover: low ${l}, middle ${m}, high ${h}`,
  reasonsRise: {
    rain: 'Rain is expected around sunrise.',
    lowDeck: 'A thick layer of low cloud will probably block the sun.',
    clear: 'Clear sky: a clean sunrise, but no clouds to catch the color.',
    canvas: 'Broken clouds high up and a mostly open horizon: the best setup for color.',
    someCloud: 'Some high or middle cloud to catch the light.',
    mixed: 'Mostly low cloud with little above it.',
  },
  sunrise: 'Sunrise',
  sunset: 'Sunset',
  sunriseAt: (t) => `Sunrise ${t}`,
  golden: (a, b) => `Golden hour ${a} to ${b}`,
  blue: (a, b) => `blue hour ${a} to ${b}`,
  risesIn: (d, g) => `The Sun rises in the ${d} (${g}).`,
  setsIn: (d, g) => `The Sun sets in the ${d} (${g}).`,
  points: ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'],
  today: 'Today',
  howHeading: 'How the forecast works',
  how: 'The best sunsets need two things: sunlight that can reach you under the clouds, and clouds high enough to catch it after the sun has set. So the forecast looks at the hour of sunset. Thick low cloud or rain makes it poor. Clouds above about 3 km covering a fifth to four fifths of the sky, with little low cloud, make it great. A cloudless sky is fair: a clean orange glow, but nothing to light up.',
  limits:
    'This is a rule of thumb, not a guarantee. The forecast is for the sky overhead; it cannot see a cloud bank on the western horizon, and dust or smoke can add color it does not count.',
  credit: 'Cloud forecast: Open-Meteo (national weather service models), CC BY 4.0.',
};

const es: SunsetMessages = {
  path: '/es/prevision-atardecer',
  home: 'Inicio',
  crumb: 'Previsión del atardecer',
  metaTitle: 'Previsión del atardecer y el amanecer: ¿habrá colores?',
  description:
    '¿Tendrá color el atardecer o el amanecer? Previsión a siete días en cualquier lugar según las nubes, con hora dorada, hora azul y dónde se pone el Sol.',
  title: 'Previsión del atardecer y el amanecer',
  lede: 'Si es probable que las nubes se tiñan de color al amanecer y al atardecer en los próximos siete días, con hora dorada, hora azul y hacia dónde mirar.',
  loading: 'Cargando la previsión de nubes…',
  unavailable: 'La previsión de nubes no está disponible',
  retry: 'Vuelve a intentarlo en unos minutos.',
  noSunset: 'Aquí el sol no se pone en la próxima semana (sol de medianoche o noche polar).',
  sunsetAt: (t) => `Puesta de sol ${t}`,
  levels: { poor: 'Malo', fair: 'Regular', good: 'Bueno', great: 'Excelente' },
  reasons: {
    rain: 'Se espera lluvia cerca de la puesta de sol.',
    lowDeck: 'Una capa gruesa de nubes bajas probablemente tapará el sol.',
    clear: 'Cielo despejado: una puesta limpia, pero sin nubes que recojan el color.',
    canvas: 'Nubes altas dispersas y el horizonte casi despejado: lo mejor para el color.',
    someCloud: 'Algunas nubes altas o medias que recogerán la luz.',
    mixed: 'Sobre todo nubes bajas, con poco por encima.',
  },
  clouds: (l, m, h) => `Nubosidad: baja ${l}, media ${m}, alta ${h}`,
  reasonsRise: {
    rain: 'Se espera lluvia hacia el amanecer.',
    lowDeck: 'Una capa espesa de nubes bajas probablemente tapará el sol.',
    clear: 'Cielo despejado: un amanecer limpio, pero sin nubes que recojan el color.',
    canvas: 'Nubes altas dispersas y el horizonte casi despejado: lo mejor para el color.',
    someCloud: 'Algunas nubes altas o medias que recogerán la luz.',
    mixed: 'Sobre todo nubes bajas, con poco por encima.',
  },
  sunrise: 'Amanecer',
  sunset: 'Atardecer',
  sunriseAt: (t) => `Sale el sol a las ${t}`,
  golden: (a, b) => `Hora dorada de ${a} a ${b}`,
  blue: (a, b) => `hora azul de ${a} a ${b}`,
  risesIn: (d, g) => `El Sol sale por el ${d} (${g}).`,
  setsIn: (d, g) => `El Sol se pone por el ${d} (${g}).`,
  points: ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'],
  today: 'Hoy',
  howHeading: 'Cómo funciona la previsión',
  how: 'Los mejores atardeceres necesitan dos cosas: que la luz del sol pueda llegar por debajo de las nubes y que haya nubes lo bastante altas para recogerla cuando el sol ya se ha puesto. Por eso la previsión mira la hora de la puesta. Las nubes bajas espesas o la lluvia lo hacen malo. Las nubes por encima de unos 3 km de altura que cubren entre un quinto y cuatro quintos del cielo, con pocas nubes bajas, lo hacen excelente. Un cielo sin nubes es regular: un brillo anaranjado limpio, pero nada que se ilumine.',
  limits:
    'Es una regla práctica, no una garantía. La previsión es para el cielo sobre tu cabeza; no ve un banco de nubes en el horizonte oeste, y el polvo o el humo pueden añadir un color que no tiene en cuenta.',
  credit: 'Previsión de nubes: Open-Meteo (modelos de los servicios meteorológicos nacionales), CC BY 4.0.',
};

const pt: SunsetMessages = {
  path: '/pt/previsao-por-do-sol',
  home: 'Início',
  crumb: 'Previsão do pôr do sol',
  metaTitle: 'Previsão do pôr e do nascer do sol: o céu vai ter cor?',
  description:
    'O pôr ou o nascer do sol vai ter cor? Previsão para sete dias em qualquer lugar pelas nuvens, com hora dourada, hora azul e onde o Sol se põe.',
  title: 'Previsão do pôr e do nascer do sol',
  lede: 'Se as nuvens devem se acender em cores no nascer e no pôr do sol nos próximos sete dias, com hora dourada, hora azul e para onde olhar.',
  loading: 'Carregando a previsão de nuvens…',
  unavailable: 'A previsão de nuvens não está disponível',
  retry: 'Tente de novo em alguns minutos.',
  noSunset: 'Aqui o sol não se põe na próxima semana (sol da meia-noite ou noite polar).',
  sunsetAt: (t) => `Pôr do sol ${t}`,
  levels: { poor: 'Ruim', fair: 'Regular', good: 'Bom', great: 'Ótimo' },
  reasons: {
    rain: 'Há previsão de chuva perto do pôr do sol.',
    lowDeck: 'Uma camada grossa de nuvens baixas deve encobrir o sol.',
    clear: 'Céu limpo: um pôr do sol bonito, mas sem nuvens para pegar a cor.',
    canvas: 'Nuvens altas esparsas e o horizonte quase aberto: o melhor cenário para cores.',
    someCloud: 'Algumas nuvens altas ou médias para pegar a luz.',
    mixed: 'Principalmente nuvens baixas, com pouca coisa acima.',
  },
  clouds: (l, m, h) => `Nebulosidade: baixa ${l}, média ${m}, alta ${h}`,
  reasonsRise: {
    rain: 'Há previsão de chuva perto do nascer do sol.',
    lowDeck: 'Uma camada grossa de nuvens baixas deve tapar o sol.',
    clear: 'Céu limpo: um nascer do sol limpo, mas sem nuvens para pegar a cor.',
    canvas: 'Nuvens altas espalhadas e horizonte quase aberto: o melhor cenário para cor.',
    someCloud: 'Algumas nuvens altas ou médias para pegar a luz.',
    mixed: 'Principalmente nuvens baixas, com pouco acima delas.',
  },
  sunrise: 'Nascer do sol',
  sunset: 'Pôr do sol',
  sunriseAt: (t) => `O sol nasce às ${t}`,
  golden: (a, b) => `Hora dourada das ${a} às ${b}`,
  blue: (a, b) => `hora azul das ${a} às ${b}`,
  risesIn: (d, g) => `O Sol nasce a ${d} (${g}).`,
  setsIn: (d, g) => `O Sol se põe a ${d} (${g}).`,
  points: ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'],
  today: 'Hoje',
  howHeading: 'Como a previsão funciona',
  how: 'Os melhores pores do sol precisam de duas coisas: luz do sol que consiga passar por baixo das nuvens e nuvens altas o bastante para recebê-la depois que o sol se pôs. Por isso a previsão olha a hora do pôr do sol. Nuvens baixas espessas ou chuva o tornam ruim. Nuvens acima de uns 3 km de altura cobrindo de um quinto a quatro quintos do céu, com poucas nuvens baixas, o tornam ótimo. Céu sem nuvens é regular: um brilho alaranjado limpo, mas nada para se acender.',
  limits:
    'É uma regra prática, não uma garantia. A previsão é para o céu acima de você; ela não enxerga uma barreira de nuvens no horizonte a oeste, e poeira ou fumaça podem dar uma cor que ela não leva em conta.',
  credit: 'Previsão de nuvens: Open-Meteo (modelos dos serviços meteorológicos nacionais), CC BY 4.0.',
};

const de: SunsetMessages = {
  path: '/de/sonnenuntergang-vorhersage',
  home: 'Startseite',
  crumb: 'Sonnenuntergang-Vorhersage',
  metaTitle: 'Sonnenuntergang und -aufgang: Wird der Himmel bunt?',
  description:
    'Wird der Sonnenuntergang oder -aufgang farbig? Vorhersage für sieben Tage an jedem Ort aus den Wolken, mit goldener und blauer Stunde und Richtung der Sonne.',
  title: 'Sonnenuntergang und Sonnenaufgang',
  lede: 'Ob die Wolken bei Sonnenaufgang und Sonnenuntergang in den nächsten sieben Tagen wahrscheinlich in Farbe aufleuchten, mit goldener und blauer Stunde und Blickrichtung.',
  loading: 'Wolkenvorhersage wird geladen…',
  unavailable: 'Die Wolkenvorhersage ist nicht erreichbar',
  retry: 'Versuchen Sie es in ein paar Minuten noch einmal.',
  noSunset: 'Hier geht die Sonne in der kommenden Woche nicht unter (Mitternachtssonne oder Polarnacht).',
  sunsetAt: (t) => `Sonnenuntergang ${t}`,
  levels: { poor: 'Schlecht', fair: 'Mäßig', good: 'Gut', great: 'Sehr gut' },
  reasons: {
    rain: 'Um den Sonnenuntergang wird Regen erwartet.',
    lowDeck: 'Eine dichte Schicht tiefer Wolken verdeckt wahrscheinlich die Sonne.',
    clear: 'Klarer Himmel: ein sauberer Sonnenuntergang, aber keine Wolken, die die Farbe auffangen.',
    canvas: 'Aufgelockerte hohe Wolken und ein weitgehend freier Horizont: die beste Lage für Farben.',
    someCloud: 'Einige hohe oder mittelhohe Wolken, die das Licht auffangen.',
    mixed: 'Vor allem tiefe Wolken, darüber wenig.',
  },
  clouds: (l, m, h) => `Bewölkung: tief ${l}, mittel ${m}, hoch ${h}`,
  reasonsRise: {
    rain: 'Um den Sonnenaufgang wird Regen erwartet.',
    lowDeck: 'Eine dichte tiefe Wolkenschicht verdeckt wahrscheinlich die Sonne.',
    clear: 'Klarer Himmel: ein klarer Sonnenaufgang, aber keine Wolken, die Farbe einfangen.',
    canvas: 'Aufgelockerte hohe Wolken und ein meist freier Horizont: die besten Bedingungen für Farbe.',
    someCloud: 'Einige hohe oder mittelhohe Wolken, die das Licht einfangen.',
    mixed: 'Vor allem tiefe Wolken, darüber wenig.',
  },
  sunrise: 'Sonnenaufgang',
  sunset: 'Sonnenuntergang',
  sunriseAt: (t) => `Sonnenaufgang ${t} Uhr`,
  golden: (a, b) => `Goldene Stunde ${a} bis ${b} Uhr`,
  blue: (a, b) => `blaue Stunde ${a} bis ${b} Uhr`,
  risesIn: (d, g) => `Die Sonne geht im ${d} auf (${g}).`,
  setsIn: (d, g) => `Die Sonne geht im ${d} unter (${g}).`,
  points: ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'],
  today: 'Heute',
  howHeading: 'So funktioniert die Vorhersage',
  how: 'Die schönsten Sonnenuntergänge brauchen zweierlei: Sonnenlicht, das unter den Wolken hindurch bis zu Ihnen kommt, und Wolken, die hoch genug sind, um es nach Sonnenuntergang noch aufzufangen. Deshalb betrachtet die Vorhersage die Stunde des Sonnenuntergangs. Dichte tiefe Wolken oder Regen machen ihn schlecht. Wolken oberhalb von etwa 3 km Höhe, die ein Fünftel bis vier Fünftel des Himmels bedecken, bei wenig tiefen Wolken, machen ihn sehr gut. Ein wolkenloser Himmel ist mäßig: ein klares orangefarbenes Leuchten, aber nichts, das aufleuchtet.',
  limits:
    'Das ist eine Faustregel, keine Garantie. Die Vorhersage gilt für den Himmel über Ihnen; eine Wolkenbank am westlichen Horizont sieht sie nicht, und Staub oder Rauch können Farben bringen, die sie nicht berücksichtigt.',
  credit: 'Wolkenvorhersage: Open-Meteo (Modelle nationaler Wetterdienste), CC BY 4.0.',
};

const fr: SunsetMessages = {
  path: '/fr/prevision-coucher-soleil',
  home: 'Accueil',
  crumb: 'Prévision du coucher de soleil',
  metaTitle: 'Prévision du coucher et du lever du soleil : ciel coloré ?',
  description:
    'Le coucher ou le lever du soleil sera-t-il coloré ? Prévision sur sept jours partout selon les nuages, avec heure dorée, heure bleue et direction du Soleil.',
  title: 'Prévision du coucher et du lever du soleil',
  lede: 'Si les nuages ont des chances de s’embraser au lever et au coucher du soleil ces sept prochains jours, avec heure dorée, heure bleue et où regarder.',
  loading: 'Chargement de la prévision des nuages…',
  unavailable: 'La prévision des nuages est indisponible',
  retry: 'Réessayez dans quelques minutes.',
  noSunset: 'Ici, le soleil ne se couche pas la semaine prochaine (soleil de minuit ou nuit polaire).',
  sunsetAt: (t) => `Coucher du soleil ${t}`,
  levels: { poor: 'Médiocre', fair: 'Moyen', good: 'Bon', great: 'Superbe' },
  reasons: {
    rain: 'De la pluie est attendue vers le coucher du soleil.',
    lowDeck: 'Une épaisse couche de nuages bas devrait masquer le soleil.',
    clear: 'Ciel dégagé : un coucher net, mais aucun nuage pour prendre la couleur.',
    canvas: 'Des nuages élevés épars et un horizon presque dégagé : la meilleure configuration pour les couleurs.',
    someCloud: 'Quelques nuages moyens ou élevés pour accrocher la lumière.',
    mixed: 'Surtout des nuages bas, peu de chose au-dessus.',
  },
  clouds: (l, m, h) => `Couverture nuageuse : basse ${l}, moyenne ${m}, haute ${h}`,
  reasonsRise: {
    rain: 'De la pluie est attendue vers le lever du soleil.',
    lowDeck: 'Une épaisse couche de nuages bas cachera probablement le soleil.',
    clear: 'Ciel dégagé : un lever net, mais sans nuages pour capter la couleur.',
    canvas: 'Des nuages élevés morcelés et un horizon plutôt dégagé : le meilleur cas pour la couleur.',
    someCloud: 'Quelques nuages hauts ou moyens pour capter la lumière.',
    mixed: 'Surtout des nuages bas, avec peu au-dessus.',
  },
  sunrise: 'Lever du soleil',
  sunset: 'Coucher du soleil',
  sunriseAt: (t) => `Lever à ${t}`,
  golden: (a, b) => `Heure dorée de ${a} à ${b}`,
  blue: (a, b) => `heure bleue de ${a} à ${b}`,
  risesIn: (d, g) => `Le Soleil se lève au ${d} (${g}).`,
  setsIn: (d, g) => `Le Soleil se couche au ${d} (${g}).`,
  points: ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest'],
  today: 'Aujourd’hui',
  howHeading: 'Comment fonctionne la prévision',
  how: 'Les plus beaux couchers de soleil demandent deux choses : une lumière du soleil qui passe sous les nuages jusqu’à vous, et des nuages assez hauts pour la recevoir une fois le soleil couché. La prévision regarde donc l’heure du coucher. Des nuages bas épais ou la pluie le rendent médiocre. Des nuages au-dessus d’environ 3 km d’altitude couvrant d’un cinquième à quatre cinquièmes du ciel, avec peu de nuages bas, le rendent superbe. Un ciel sans nuages est moyen : une lueur orangée nette, mais rien à embraser.',
  limits:
    'C’est une règle empirique, pas une garantie. La prévision vaut pour le ciel au-dessus de vous ; elle ne voit pas un banc de nuages sur l’horizon ouest, et la poussière ou la fumée peuvent ajouter des couleurs qu’elle ne compte pas.',
  credit: 'Prévision des nuages : Open-Meteo (modèles des services météorologiques nationaux), CC BY 4.0.',
};

export const SUNSET_MESSAGES: Record<Locale, SunsetMessages> = { en, es, pt, de, fr };
