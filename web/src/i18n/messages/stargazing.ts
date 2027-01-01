/** Stargazing forecast (/stargazing-forecast and twins). Times, percentages and numbers come in already formatted. */
import type { Locale } from '../locales';

export type NightLabel = 'Excellent' | 'Good' | 'Fair' | 'Poor';

export interface StargazingMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  sky: string;
  crumb: string;
  title: string;
  lede: string;
  working: string;
  bestHeading: string;
  bestLine: (day: string, label: string, score: number) => string;
  darkLine: (from: string, to: string, cloud: string | null, lit: string, upShare: string | null) => string;
  bestHours: (from: string, to: string) => string;
  dew: string;
  loadingCloud: string;
  cloudFailed: (place: string) => string;
  weekHeading: string;
  labels: Record<NightLabel, string>;
  noDark: string;
  row: (score: number, darkHours: string, cloud: string | null, lit: string, up: string) => string;
  rowBest: (from: string, to: string) => string;
  hourByHour: string;
  hourAria: (night: string) => string;
  cols: { hour: string; cloud: string; layers: string; moon: string; dew: string; wind: string };
  up: string;
  down: string;
  likely: string;
  unlikely: string;
  wind: (kmh: number) => string;
  note: string;
  lookFor: string;
  links: { tonight: string; chart: string; meteors: string; iss: string };
}

const en: StargazingMessages = {
  path: '/stargazing-forecast',
  metaTitle: 'Stargazing forecast: the best night this week',
  description:
    'The best night and hours this week to see stars from anywhere, with hourly low, mid and high cloud, the Moon, dew on optics and true darkness.',
  home: 'Home',
  sky: 'Sky',
  crumb: 'Stargazing',
  title: 'Stargazing forecast',
  lede: 'The best night this week to see the stars from your place, anywhere in the world, and the best hours in it, from the cloud forecast, the Moon and how long it is truly dark.',
  working: 'Working out the nights…',
  bestHeading: 'Best night this week',
  bestLine: (d, l, s) => `${d}: ${l} (${s}/100)`,
  darkLine: (a, b, c, lit, up) =>
    `Dark from ${a} to ${b}${c !== null ? `, about ${c} cloud` : ''}, Moon ${lit} lit${up !== null ? ` and up for ${up} of the dark hours` : ' and below the horizon'}.`,
  bestHours: (a, b) => `Best hours: ${a} to ${b}, dark, mostly clear and with the Moon down.`,
  dew: 'Dew is likely on lenses and eyepieces: bring a dew heater or keep optics covered between looks.',
  loadingCloud: 'Loading the cloud forecast…',
  cloudFailed: (p) =>
    `The cloud forecast for ${p} could not be loaded, so the scores use darkness and moonlight only. Check your local cloud forecast too.`,
  weekHeading: 'The next 7 nights',
  labels: { Excellent: 'Excellent', Good: 'Good', Fair: 'Fair', Poor: 'Poor' },
  noDark: 'No full darkness (the Sun stays within 18° of the horizon).',
  row: (s, h, c, lit, up) => `${s}/100 · ${h} h dark · ${c !== null ? `${c} cloud` : 'cloud unknown'} · Moon ${lit} lit, up ${up} of the dark`,
  rowBest: (a, b) => ` · best ${a}–${b}`,
  hourByHour: 'Hour by hour',
  hourAria: (n) => `Hour-by-hour sky for the night of ${n}, scrolls sideways`,
  cols: { hour: 'Hour', cloud: 'Cloud', layers: 'Low / mid / high', moon: 'Moon', dew: 'Dew on optics', wind: 'Wind' },
  up: 'Up',
  down: 'Down',
  likely: 'Likely',
  unlikely: 'Unlikely',
  wind: (k) => `${Math.round(k)} km/h (${Math.round(k / 1.609)} mph)`,
  note: 'Cloud from Open-Meteo’s forecast models, for any place in the world. High thin cloud dims faint stars less than low cloud, but still washes out the Milky Way. Score out of 100: the share of clear sky, reduced by moonlight (a full Moon up all night takes off 70%, because it hides all but the brightest stars; the Moon and planets are still worth a look). “Dark” means the Sun is more than 18° below the horizon, when the faintest stars show. City lights matter too: get as far from them as you can.',
  lookFor: 'What to look for:',
  links: { tonight: 'planets tonight', chart: 'the star chart', meteors: 'meteor showers', iss: 'the space station' },
};

const es: StargazingMessages = {
  path: '/es/prevision-astronomica',
  metaTitle: 'Previsión astronómica: la mejor noche para ver estrellas',
  description:
    'La mejor noche y las mejores horas de la semana para ver las estrellas desde cualquier lugar, con nubes bajas, medias y altas por horas, la Luna y el rocío.',
  home: 'Inicio',
  sky: 'Cielo esta noche',
  crumb: 'Previsión astronómica',
  title: 'Previsión para observar las estrellas',
  lede: 'La mejor noche de la semana para ver las estrellas desde tu lugar, en cualquier parte del mundo, y sus mejores horas, según la previsión de nubes, la Luna y cuánto tiempo hay oscuridad total.',
  working: 'Calculando las noches…',
  bestHeading: 'La mejor noche de la semana',
  bestLine: (d, l, s) => `${d}: ${l} (${s}/100)`,
  darkLine: (a, b, c, lit, up) =>
    `Oscuridad total de ${a} a ${b}${c !== null ? `, con un ${c} de nubes aproximadamente` : ''}, Luna iluminada al ${lit}${up !== null ? ` y sobre el horizonte durante el ${up} de las horas oscuras` : ' y bajo el horizonte'}.`,
  bestHours: (a, b) => `Mejores horas: de ${a} a ${b}, con oscuridad total, cielo casi despejado y la Luna bajo el horizonte.`,
  dew: 'Es probable que se forme rocío en lentes y oculares: lleva una resistencia antirrocío o tapa la óptica entre observación y observación.',
  loadingCloud: 'Cargando la previsión de nubes…',
  cloudFailed: (p) =>
    `No se pudo cargar la previsión de nubes de ${p}, así que la puntuación solo tiene en cuenta la oscuridad y la luz de la Luna. Consulta también la previsión de nubes local.`,
  weekHeading: 'Las próximas 7 noches',
  labels: { Excellent: 'Excelente', Good: 'Buena', Fair: 'Regular', Poor: 'Mala' },
  noDark: 'Sin oscuridad total (el Sol no baja más de 18° bajo el horizonte).',
  row: (s, h, c, lit, up) =>
    `${s}/100 · ${h} h de oscuridad · ${c !== null ? `${c} de nubes` : 'nubes desconocidas'} · Luna iluminada al ${lit}, sobre el horizonte el ${up} de la noche oscura`,
  rowBest: (a, b) => ` · mejor de ${a} a ${b}`,
  hourByHour: 'Hora a hora',
  hourAria: (n) => `El cielo hora a hora en la noche del ${n}, se desplaza en horizontal`,
  cols: { hour: 'Hora', cloud: 'Nubes', layers: 'Bajas / medias / altas', moon: 'Luna', dew: 'Rocío en la óptica', wind: 'Viento' },
  up: 'Sobre el horizonte',
  down: 'Bajo el horizonte',
  likely: 'Probable',
  unlikely: 'Poco probable',
  wind: (k) => `${Math.round(k)} km/h`,
  note: 'Nubes según los modelos de previsión de Open-Meteo, para cualquier lugar del mundo. Las nubes altas y finas apagan menos las estrellas débiles que las bajas, pero aun así ocultan la Vía Láctea. Puntuación sobre 100: la parte de cielo despejado, reducida por la luz de la Luna (una luna llena sobre el horizonte toda la noche resta un 70 %, porque oculta todo salvo las estrellas más brillantes; la Luna y los planetas siguen mereciendo la pena). «Oscuridad total» significa que el Sol está a más de 18° bajo el horizonte, cuando aparecen las estrellas más débiles. Las luces de las ciudades también cuentan: aléjate de ellas todo lo que puedas.',
  lookFor: 'Qué mirar:',
  links: { tonight: 'los planetas esta noche', chart: 'el mapa estelar', meteors: 'las lluvias de estrellas', iss: 'la estación espacial' },
};

const pt: StargazingMessages = {
  path: '/pt/previsao-astronomica',
  metaTitle: 'Previsão astronômica: a melhor noite para ver estrelas',
  description:
    'A melhor noite e os melhores horários da semana para ver as estrelas de qualquer lugar, com nuvens baixas, médias e altas hora a hora, a Lua e o orvalho.',
  home: 'Início',
  sky: 'Céu esta noite',
  crumb: 'Previsão astronômica',
  title: 'Previsão para observar as estrelas',
  lede: 'A melhor noite da semana para ver as estrelas de onde você está, em qualquer lugar do mundo, e os melhores horários dela, pela previsão de nuvens, pela Lua e por quanto tempo o céu fica realmente escuro.',
  working: 'Calculando as noites…',
  bestHeading: 'A melhor noite da semana',
  bestLine: (d, l, s) => `${d}: ${l} (${s}/100)`,
  darkLine: (a, b, c, lit, up) =>
    `Escuro das ${a} às ${b}${c !== null ? `, com cerca de ${c} de nuvens` : ''}, Lua ${lit} iluminada${up !== null ? ` e acima do horizonte em ${up} das horas escuras` : ' e abaixo do horizonte'}.`,
  bestHours: (a, b) => `Melhores horários: das ${a} às ${b}, com céu escuro, quase limpo e a Lua abaixo do horizonte.`,
  dew: 'É provável que se forme orvalho em lentes e oculares: leve um aquecedor antiorvalho ou mantenha a óptica tampada entre uma observação e outra.',
  loadingCloud: 'Carregando a previsão de nuvens…',
  cloudFailed: (p) =>
    `Não foi possível carregar a previsão de nuvens (${p}), então a nota considera só a escuridão e o luar. Confira também a previsão de nuvens local.`,
  weekHeading: 'As próximas 7 noites',
  labels: { Excellent: 'Excelente', Good: 'Boa', Fair: 'Regular', Poor: 'Ruim' },
  noDark: 'Sem escuridão total (o Sol fica a menos de 18° abaixo do horizonte).',
  row: (s, h, c, lit, up) =>
    `${s}/100 · ${h} h de escuro · ${c !== null ? `${c} de nuvens` : 'nuvens desconhecidas'} · Lua ${lit} iluminada, acima do horizonte em ${up} do escuro`,
  rowBest: (a, b) => ` · melhor das ${a} às ${b}`,
  hourByHour: 'Hora a hora',
  hourAria: (n) => `O céu hora a hora na noite de ${n}, rola para o lado`,
  cols: { hour: 'Hora', cloud: 'Nuvens', layers: 'Baixas / médias / altas', moon: 'Lua', dew: 'Orvalho na óptica', wind: 'Vento' },
  up: 'Acima do horizonte',
  down: 'Abaixo do horizonte',
  likely: 'Provável',
  unlikely: 'Pouco provável',
  wind: (k) => `${Math.round(k)} km/h`,
  note: 'Nuvens pelos modelos de previsão do Open-Meteo, para qualquer lugar do mundo. Nuvens altas e finas apagam menos as estrelas fracas do que as baixas, mas ainda escondem a Via Láctea. Nota de 0 a 100: a parte de céu limpo, reduzida pelo luar (uma lua cheia acima do horizonte a noite toda tira 70%, porque esconde tudo menos as estrelas mais brilhantes; a Lua e os planetas continuam valendo a pena). “Escuro” quer dizer que o Sol está a mais de 18° abaixo do horizonte, quando aparecem as estrelas mais fracas. As luzes da cidade também contam: fique o mais longe delas que puder.',
  lookFor: 'O que observar:',
  links: { tonight: 'os planetas esta noite', chart: 'o mapa celeste', meteors: 'as chuvas de meteoros', iss: 'a estação espacial' },
};

const de: StargazingMessages = {
  path: '/de/astrowetter',
  metaTitle: 'Astrowetter: die beste Nacht der Woche zum Sterne beobachten',
  description:
    'Die beste Nacht und die besten Stunden dieser Woche zum Sterne beobachten, weltweit, mit tiefen, mittleren und hohen Wolken pro Stunde, Mond und Tau.',
  home: 'Startseite',
  sky: 'Sternenhimmel heute',
  crumb: 'Astrowetter',
  title: 'Astrowetter: Sterne beobachten',
  lede: 'Die beste Nacht dieser Woche, um von Ihrem Ort aus die Sterne zu sehen, überall auf der Welt, und ihre besten Stunden, nach Wolkenvorhersage, Mond und der Dauer der echten Dunkelheit.',
  working: 'Die Nächte werden berechnet…',
  bestHeading: 'Die beste Nacht dieser Woche',
  bestLine: (d, l, s) => `${d}: ${l} (${s}/100)`,
  darkLine: (a, b, c, lit, up) =>
    `Dunkel von ${a} bis ${b}${c !== null ? `, etwa ${c} Bewölkung` : ''}, Mond zu ${lit} beleuchtet${up !== null ? ` und während ${up} der dunklen Stunden über dem Horizont` : ' und unter dem Horizont'}.`,
  bestHours: (a, b) => `Beste Stunden: ${a} bis ${b}, dunkel, weitgehend klar und ohne Mond.`,
  dew: 'Tau auf Linsen und Okularen ist wahrscheinlich: Nehmen Sie eine Taukappe oder Heizmanschette mit, oder decken Sie die Optik zwischendurch ab.',
  loadingCloud: 'Die Wolkenvorhersage wird geladen…',
  cloudFailed: (p) =>
    `Die Wolkenvorhersage für ${p} konnte nicht geladen werden, daher beruhen die Werte nur auf Dunkelheit und Mondlicht. Prüfen Sie auch Ihre örtliche Wolkenvorhersage.`,
  weekHeading: 'Die nächsten 7 Nächte',
  labels: { Excellent: 'Ausgezeichnet', Good: 'Gut', Fair: 'Mäßig', Poor: 'Schlecht' },
  noDark: 'Keine volle Dunkelheit (die Sonne sinkt nicht mehr als 18° unter den Horizont).',
  row: (s, h, c, lit, up) =>
    `${s}/100 · ${h} h dunkel · ${c !== null ? `${c} Bewölkung` : 'Bewölkung unbekannt'} · Mond zu ${lit} beleuchtet, ${up} der Dunkelheit über dem Horizont`,
  rowBest: (a, b) => ` · am besten ${a}–${b}`,
  hourByHour: 'Stunde für Stunde',
  hourAria: (n) => `Der Himmel Stunde für Stunde in der Nacht von ${n}, seitlich scrollbar`,
  cols: { hour: 'Uhrzeit', cloud: 'Wolken', layers: 'Tief / mittel / hoch', moon: 'Mond', dew: 'Tau auf der Optik', wind: 'Wind' },
  up: 'Über dem Horizont',
  down: 'Unter dem Horizont',
  likely: 'Wahrscheinlich',
  unlikely: 'Unwahrscheinlich',
  wind: (k) => `${Math.round(k)} km/h`,
  note: 'Wolken aus den Vorhersagemodellen von Open-Meteo, für jeden Ort der Welt. Hohe, dünne Wolken dämpfen schwache Sterne weniger als tiefe, lassen die Milchstraße aber trotzdem verschwinden. Wert von 0 bis 100: der Anteil klaren Himmels, vermindert durch Mondlicht (ein Vollmond, der die ganze Nacht am Himmel steht, zieht 70 % ab, weil er alle außer den hellsten Sternen überstrahlt; Mond und Planeten lohnen trotzdem einen Blick). „Dunkel“ heißt, die Sonne steht mehr als 18° unter dem Horizont, wenn die schwächsten Sterne sichtbar werden. Auch Stadtlicht zählt: Gehen Sie so weit weg davon wie möglich.',
  lookFor: 'Was es zu sehen gibt:',
  links: { tonight: 'Planeten heute Nacht', chart: 'die Sternkarte', meteors: 'Sternschnuppen', iss: 'die Raumstation' },
};

const fr: StargazingMessages = {
  path: '/fr/meteo-astronomique',
  metaTitle: 'Météo astronomique : la meilleure nuit pour voir les étoiles',
  description:
    'La meilleure nuit et les meilleures heures de la semaine pour observer les étoiles partout dans le monde, avec nuages bas, moyens et hauts, Lune et rosée.',
  home: 'Accueil',
  sky: 'Ciel ce soir',
  crumb: 'Météo astronomique',
  title: 'Météo pour observer les étoiles',
  lede: 'La meilleure nuit de la semaine pour voir les étoiles depuis chez vous, partout dans le monde, et ses meilleures heures, d’après la prévision des nuages, la Lune et la durée de la vraie nuit noire.',
  working: 'Calcul des nuits…',
  bestHeading: 'La meilleure nuit de la semaine',
  bestLine: (d, l, s) => `${d} : ${l} (${s}/100)`,
  darkLine: (a, b, c, lit, up) =>
    `Nuit noire de ${a} à ${b}${c !== null ? `, environ ${c} de nuages` : ''}, Lune éclairée à ${lit}${up !== null ? ` et levée pendant ${up} des heures sombres` : ' et sous l’horizon'}.`,
  bestHours: (a, b) => `Meilleures heures : de ${a} à ${b}, nuit noire, ciel plutôt dégagé et Lune couchée.`,
  dew: 'De la rosée risque de se former sur les objectifs et les oculaires : prévoyez une résistance chauffante ou couvrez les optiques entre deux observations.',
  loadingCloud: 'Chargement de la prévision des nuages…',
  cloudFailed: (p) =>
    `La prévision des nuages pour ${p} n’a pas pu être chargée : les notes ne tiennent compte que de l’obscurité et du clair de lune. Consultez aussi la prévision des nuages locale.`,
  weekHeading: 'Les 7 prochaines nuits',
  labels: { Excellent: 'Excellente', Good: 'Bonne', Fair: 'Moyenne', Poor: 'Mauvaise' },
  noDark: 'Pas de nuit noire (le Soleil reste à moins de 18° sous l’horizon).',
  row: (s, h, c, lit, up) =>
    `${s}/100 · ${h} h de nuit noire · ${c !== null ? `${c} de nuages` : 'nuages inconnus'} · Lune éclairée à ${lit}, levée ${up} de la nuit noire`,
  rowBest: (a, b) => ` · au mieux de ${a} à ${b}`,
  hourByHour: 'Heure par heure',
  hourAria: (n) => `Le ciel heure par heure dans la nuit du ${n}, défilement horizontal`,
  cols: { hour: 'Heure', cloud: 'Nuages', layers: 'Bas / moyens / hauts', moon: 'Lune', dew: 'Rosée sur les optiques', wind: 'Vent' },
  up: 'Levée',
  down: 'Couchée',
  likely: 'Probable',
  unlikely: 'Peu probable',
  wind: (k) => `${Math.round(k)} km/h`,
  note: 'Nuages d’après les modèles de prévision d’Open-Meteo, pour n’importe quel lieu du monde. Les nuages hauts et fins atténuent moins les étoiles faibles que les nuages bas, mais masquent quand même la Voie lactée. Note sur 100 : la part de ciel dégagé, réduite par le clair de lune (une pleine lune levée toute la nuit retire 70 %, car elle cache tout sauf les étoiles les plus brillantes ; la Lune et les planètes valent quand même le coup d’œil). « Nuit noire » signifie que le Soleil est à plus de 18° sous l’horizon, quand les étoiles les plus faibles apparaissent. Les lumières des villes comptent aussi : éloignez-vous-en le plus possible.',
  lookFor: 'Quoi observer :',
  links: { tonight: 'les planètes ce soir', chart: 'la carte du ciel', meteors: 'les étoiles filantes', iss: 'la station spatiale' },
};

export const STARGAZING_MESSAGES: Record<Locale, StargazingMessages> = { en, es, pt, de, fr };
