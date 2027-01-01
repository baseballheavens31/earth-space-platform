/**
 * My places (/my-places and twins): every saved place side by side. Personal, so noindex in every language.
 * English keeps the original wording exactly.
 */
import type { Locale } from '../locales';

/** Builds a site link in the page's markup: "[text](/path)", plus the "(in English)" marker when there is no twin. */
type Href = (en: string, text: string) => string;

export interface MyPlacesMessages {
  path: string;
  metaTitle: string;
  description: string;
  noindex: true;
  home: string;
  title: string;
  lede: string;
  inEnglish: string;
  defaultMark: string;
  localTime: string;
  deviceZone: (zone: string) => string;
  arrange: (p: string) => string;
  up: (p: string) => string;
  down: (p: string) => string;
  remove: (p: string) => string;
  sun: string;
  sunLine: (rise: string, set: string) => string;
  polarNight: string;
  midnightSun: string;
  sky: string;
  moonLine: (phase: string, pct: string) => string;
  dark: (from: string, to: string) => string;
  darkest: (from: string, to: string) => string;
  light: string;
  aurora: string;
  loading: string;
  failed: (detail: string) => string;
  auroraPct: (pct: string) => string;
  auroraSource: string;
  auroraNoDark: string;
  weather: string;
  highLow: (high: string, low: string) => string;
  quakes: string;
  quakeLine: (km: string, day: number, week: number) => string;
  largest: string;
  alerts: string;
  usOnly: string;
  noAlerts: string;
  until: (t: string) => string;
  fullPages: (p: string) => string;
  links: { place: string; sun: string; sky: string; aurora: string; weather: string; forecast: string };
  moved: (p: string, at: number, of: number) => string;
  removed: (p: string) => string;
  reading: string;
  savedCount: (n: number) => string;
  savedNote: string;
  scrollLoad: (p: string) => string;
  emptyHeading: string;
  emptyText: (max: number, place: string) => string;
  pick: string;
  add: string;
  full: (max: number) => string;
  aboutHeading: string;
  about1: string;
  about2: (a: Href) => string;
  relative: (minutes: number) => string;
}

const en: MyPlacesMessages = {
  path: '/my-places',
  metaTitle: 'My places: all your saved places side by side',
  description:
    'Your saved places on one page: local time, sunrise and sunset, tonight’s sky and aurora chance, the weather, nearby earthquakes and alerts.',
  noindex: true,
  home: 'Home',
  title: 'My places',
  lede: "Every place you have saved, side by side: local time, sunrise and sunset, tonight's sky and aurora chance, the weather, earthquakes nearby and official alerts.",
  inEnglish: '',
  defaultMark: '(default)',
  localTime: 'Local time: ',
  deviceZone: (z) => `${z}, your device's time zone`,
  arrange: (p) => `Arrange ${p}`,
  up: (p) => `Move ${p} up`,
  down: (p) => `Move ${p} down`,
  remove: (p) => `Remove ${p} from saved places`,
  sun: 'Sun today',
  sunLine: (r, s) => `Sunrise ${r}, sunset ${s}.`,
  polarNight: 'Polar night: the Sun does not rise today.',
  midnightSun: 'Midnight sun: the Sun does not set today.',
  sky: 'Sky tonight',
  moonLine: (ph, pct) => `${ph}, ${pct} lit.`,
  dark: (a, b) => `Fully dark ${a} to ${b}.`,
  darkest: (a, b) => `Never fully dark; darkest ${a} to ${b}.`,
  light: 'It stays light all night.',
  aurora: 'Aurora',
  loading: 'Loading…',
  failed: (d) => `Could not be loaded (${d})`,
  auroraPct: (p) => ` (${p} overhead)`,
  auroraSource: ', NOAA’s next-hour forecast.',
  auroraNoDark: ' It does not get dark enough tonight to see it.',
  weather: 'Weather',
  highLow: (h, l) => `Today: high ${h}, low ${l}.`,
  quakes: 'Earthquakes',
  quakeLine: (km, d, w) => `Magnitude 2.5 and up within ${km} km: ${d} in the past 24 hours, ${w} in the past 7 days.`,
  largest: 'Largest:',
  alerts: 'Official alerts',
  usOnly: 'US only: this site shows National Weather Service alerts, which cover the US and its territories.',
  noAlerts: 'No active National Weather Service alerts.',
  until: (t) => ` until ${t}`,
  fullPages: (p) => `Full pages for ${p}`,
  links: {
    place: 'Everything here',
    sun: 'Sunrise and sunset',
    sky: 'Sky tonight',
    aurora: 'Aurora forecast',
    weather: 'Weather and warnings',
    forecast: '14-day forecast',
  },
  moved: (p, at, of) => `${p} moved to place ${at} of ${of}${at === 1 ? ', now the default' : ''}.`,
  removed: (p) => `${p} removed from saved places.`,
  reading: 'Reading your saved places…',
  savedCount: (n) => `${n} saved ${n === 1 ? 'place' : 'places'}`,
  savedNote: 'The first is your default: pages with no place in their address open on it. Use the arrows to change the order.',
  scrollLoad: (p) => `${p}: loading when scrolled into view…`,
  emptyHeading: 'No saved places yet',
  emptyText: (max, p) =>
    `Choose a place below, by city, with your location or by coordinates, then press “Save” next to its name. You can save up to ${max} places. Until then, this is ${p}, the place this page chose for you.`,
  pick: 'Pick a place',
  add: 'Add a place',
  full: (max) => `You have saved ${max} places, the most this site keeps. Remove one to add another.`,
  aboutHeading: 'Where this comes from',
  about1:
    'Your saved places are kept only in this browser; this site has no account and does not store them. Each card asks for the same lookups the single-place pages make, with the place’s coordinates: the forecast from Open-Meteo, the aurora chance from NOAA’s OVATION model through our data service, and, for places in the US, alerts from the National Weather Service. Earthquakes come from one U.S. Geological Survey list of the past week, shared by every card. Sunrise, sunset, darkness and the Moon are calculated in your browser. Cards further down load when you scroll to them.',
  about2: (a) =>
    `For one place in full, with tides, rivers, wildfires and space station passes, open ${a('/place', 'your place, now')}. This page is not a warning service: follow your local authorities.`,
  relative: () => '',
};

const es: MyPlacesMessages = {
  path: '/es/mis-lugares',
  metaTitle: 'Mis lugares: todos tus lugares guardados a la vez',
  description:
    'Tus lugares guardados en una sola página: hora local, salida y puesta del sol, el cielo y las auroras de esta noche, el tiempo y los sismos cercanos.',
  noindex: true,
  home: 'Inicio',
  title: 'Mis lugares',
  lede: 'Todos los lugares que has guardado, uno al lado del otro: hora local, salida y puesta del sol, el cielo y la probabilidad de auroras esta noche, el tiempo, los sismos cercanos y los avisos oficiales.',
  inEnglish: ' (en inglés)',
  defaultMark: '(predeterminado)',
  localTime: 'Hora local: ',
  deviceZone: (z) => `${z}, la zona horaria de tu dispositivo`,
  arrange: (p) => `Ordenar ${p}`,
  up: (p) => `Subir ${p}`,
  down: (p) => `Bajar ${p}`,
  remove: (p) => `Quitar ${p} de los lugares guardados`,
  sun: 'Sol hoy',
  sunLine: (r, s) => `Salida del sol a las ${r}, puesta a las ${s}.`,
  polarNight: 'Noche polar: hoy no sale el Sol.',
  midnightSun: 'Sol de medianoche: hoy no se pone el Sol.',
  sky: 'Cielo esta noche',
  moonLine: (ph, pct) => `${ph}, iluminada al ${pct}.`,
  dark: (a, b) => `Noche cerrada de ${a} a ${b}.`,
  darkest: (a, b) => `Nunca oscurece del todo; lo más oscuro, de ${a} a ${b}.`,
  light: 'No llega a oscurecer en toda la noche.',
  aurora: 'Auroras',
  loading: 'Cargando…',
  failed: () => 'No se pudo cargar.',
  auroraPct: (p) => ` (${p} en el cenit)`,
  auroraSource: ', según el pronóstico de la NOAA para la próxima hora.',
  auroraNoDark: ' Esta noche no oscurece lo suficiente para verla.',
  weather: 'El tiempo',
  highLow: (h, l) => `Hoy: máxima de ${h}, mínima de ${l}.`,
  quakes: 'Sismos',
  quakeLine: (km, d, w) => `Magnitud 2,5 o más a menos de ${km} km: ${d} en las últimas 24 horas, ${w} en los últimos 7 días.`,
  largest: 'El mayor:',
  alerts: 'Avisos oficiales',
  usOnly:
    'Solo en EE. UU.: el sitio muestra los avisos del Servicio Meteorológico Nacional de Estados Unidos, que cubren el país y sus territorios. En otros lugares, consulta el servicio meteorológico nacional y protección civil.',
  noAlerts: 'No hay avisos activos del Servicio Meteorológico Nacional.',
  until: (t) => ` hasta las ${t}`,
  fullPages: (p) => `Páginas completas de ${p}`,
  links: {
    place: 'Todo sobre este lugar',
    sun: 'Salida y puesta del sol',
    sky: 'Cielo esta noche',
    aurora: 'Pronóstico de auroras',
    weather: 'Tiempo y avisos',
    forecast: 'Pronóstico a 14 días',
  },
  moved: (p, at, of) => `${p} pasa al puesto ${at} de ${of}${at === 1 ? ' y es ahora el predeterminado' : ''}.`,
  removed: (p) => `${p} se quitó de los lugares guardados.`,
  reading: 'Leyendo tus lugares guardados…',
  savedCount: (n) => `${n} ${n === 1 ? 'lugar guardado' : 'lugares guardados'}`,
  savedNote:
    'El primero es el predeterminado: las páginas sin un lugar en su dirección se abren con él. Usa las flechas para cambiar el orden.',
  scrollLoad: (p) => `${p}: se carga al desplazarte hasta aquí…`,
  emptyHeading: 'Todavía no hay lugares guardados',
  emptyText: (max, p) =>
    `Elige un lugar abajo, por ciudad, con tu ubicación o por coordenadas, y pulsa «Guardar» junto a su nombre. Puedes guardar hasta ${max} lugares. Mientras tanto, esto es ${p}, el lugar que esta página eligió para ti.`,
  pick: 'Elige un lugar',
  add: 'Añade un lugar',
  full: (max) => `Has guardado ${max} lugares, el máximo que guarda el sitio. Quita uno para añadir otro.`,
  aboutHeading: 'De dónde salen los datos',
  about1:
    'Tus lugares guardados se quedan solo en este navegador: el sitio no tiene cuentas y no los guarda. Cada tarjeta hace las mismas consultas que las páginas de un solo lugar, con las coordenadas del lugar: el pronóstico de Open-Meteo, la probabilidad de auroras del modelo OVATION de la NOAA a través de nuestro servicio de datos y, para lugares de Estados Unidos, los avisos del Servicio Meteorológico Nacional. Los sismos salen de una única lista de la última semana del Servicio Geológico de Estados Unidos (USGS), compartida por todas las tarjetas. La salida y la puesta del sol, la oscuridad y la Luna se calculan en tu navegador. Las tarjetas de más abajo se cargan cuando llegas a ellas.',
  about2: (a) =>
    `Para ver un lugar completo, con mareas, ríos, incendios y pasos de la estación espacial, abre ${a('/place', 'tu lugar, ahora')}. Esta página no es un servicio de alertas: sigue las indicaciones de las autoridades locales.`,
  relative: (m) =>
    m < 1 ? 'ahora mismo' : m < 60 ? `hace ${m} min` : m < 48 * 60 ? `hace ${Math.floor(m / 60)} h` : `hace ${Math.floor(m / 1440)} días`,
};

const pt: MyPlacesMessages = {
  path: '/pt/meus-lugares',
  metaTitle: 'Meus lugares: todos os seus lugares salvos lado a lado',
  description:
    'Seus lugares salvos numa só página: hora local, nascer e pôr do sol, o céu e a chance de aurora hoje à noite, o tempo e os terremotos por perto.',
  noindex: true,
  home: 'Início',
  title: 'Meus lugares',
  lede: 'Todos os lugares que você salvou, lado a lado: hora local, nascer e pôr do sol, o céu e a chance de aurora hoje à noite, o tempo, terremotos por perto e alertas oficiais.',
  inEnglish: ' (em inglês)',
  defaultMark: '(padrão)',
  localTime: 'Hora local: ',
  deviceZone: (z) => `${z}, o fuso horário do seu aparelho`,
  arrange: (p) => `Organizar ${p}`,
  up: (p) => `Subir ${p}`,
  down: (p) => `Descer ${p}`,
  remove: (p) => `Remover ${p} dos lugares salvos`,
  sun: 'Sol hoje',
  sunLine: (r, s) => `Nascer do sol às ${r}, pôr do sol às ${s}.`,
  polarNight: 'Noite polar: o Sol não nasce hoje.',
  midnightSun: 'Sol da meia-noite: o Sol não se põe hoje.',
  sky: 'Céu hoje à noite',
  moonLine: (ph, pct) => `${ph}, ${pct} iluminada.`,
  dark: (a, b) => `Totalmente escuro das ${a} às ${b}.`,
  darkest: (a, b) => `Nunca escurece totalmente; mais escuro das ${a} às ${b}.`,
  light: 'Fica claro a noite toda.',
  aurora: 'Aurora',
  loading: 'Carregando…',
  failed: () => 'Não foi possível carregar.',
  auroraPct: (p) => ` (${p} no zênite)`,
  auroraSource: ', previsão da NOAA para a próxima hora.',
  auroraNoDark: ' Hoje à noite não escurece o suficiente para vê-la.',
  weather: 'Tempo',
  highLow: (h, l) => `Hoje: máxima de ${h}, mínima de ${l}.`,
  quakes: 'Terremotos',
  quakeLine: (km, d, w) => `Magnitude 2,5 ou mais a até ${km} km: ${d} nas últimas 24 horas, ${w} nos últimos 7 dias.`,
  largest: 'O maior:',
  alerts: 'Alertas oficiais',
  usOnly:
    'Só nos EUA: o site mostra os alertas do Serviço Nacional de Meteorologia dos Estados Unidos, que cobrem o país e seus territórios. Em outros lugares, consulte o serviço meteorológico e a Defesa Civil.',
  noAlerts: 'Nenhum alerta ativo do Serviço Nacional de Meteorologia.',
  until: (t) => ` até ${t}`,
  fullPages: (p) => `Páginas completas de ${p}`,
  links: {
    place: 'Tudo sobre este lugar',
    sun: 'Nascer e pôr do sol',
    sky: 'Céu hoje à noite',
    aurora: 'Previsão de auroras',
    weather: 'Tempo e alertas',
    forecast: 'Previsão de 14 dias',
  },
  moved: (p, at, of) => `${p}: agora na posição ${at} de ${of}${at === 1 ? ', o novo padrão' : ''}.`,
  removed: (p) => `${p}: removido dos lugares salvos.`,
  reading: 'Lendo seus lugares salvos…',
  savedCount: (n) => `${n} ${n === 1 ? 'lugar salvo' : 'lugares salvos'}`,
  savedNote: 'O primeiro é o padrão: as páginas sem lugar no endereço abrem nele. Use as setas para mudar a ordem.',
  scrollLoad: (p) => `${p}: carrega quando você rolar até aqui…`,
  emptyHeading: 'Nenhum lugar salvo ainda',
  emptyText: (max, p) =>
    `Escolha um lugar abaixo, pela cidade, pela sua localização ou por coordenadas, e toque em “Salvar” ao lado do nome. Você pode salvar até ${max} lugares. Enquanto isso, este é ${p}, o lugar que a página escolheu para você.`,
  pick: 'Escolha um lugar',
  add: 'Adicione um lugar',
  full: (max) => `Você salvou ${max} lugares, o máximo que o site guarda. Remova um para adicionar outro.`,
  aboutHeading: 'De onde vêm os dados',
  about1:
    'Seus lugares salvos ficam só neste navegador: o site não tem contas e não os armazena. Cada cartão faz as mesmas consultas das páginas de um só lugar, com as coordenadas do lugar: a previsão do Open-Meteo, a chance de aurora do modelo OVATION da NOAA pelo nosso serviço de dados e, para lugares nos EUA, os alertas do Serviço Nacional de Meteorologia. Os terremotos vêm de uma única lista da última semana do Serviço Geológico dos Estados Unidos (USGS), compartilhada por todos os cartões. Nascer e pôr do sol, escuridão e Lua são calculados no seu navegador. Os cartões mais abaixo carregam quando você rola até eles.',
  about2: (a) =>
    `Para um lugar completo, com marés, rios, incêndios e passagens da estação espacial, abra ${a('/place', 'seu lugar, agora')}. Esta página não é um serviço de alertas: siga as autoridades locais.`,
  relative: (m) =>
    m < 1 ? 'agora mesmo' : m < 60 ? `há ${m} min` : m < 48 * 60 ? `há ${Math.floor(m / 60)} h` : `há ${Math.floor(m / 1440)} dias`,
};

const de: MyPlacesMessages = {
  path: '/de/meine-orte',
  metaTitle: 'Meine Orte: alle gespeicherten Orte nebeneinander',
  description:
    'Ihre gespeicherten Orte auf einer Seite: Ortszeit, Sonnenauf- und -untergang, Himmel und Polarlicht heute Nacht, Wetter, Erdbeben in der Nähe und Warnungen.',
  noindex: true,
  home: 'Startseite',
  title: 'Meine Orte',
  lede: 'Alle Orte, die Sie gespeichert haben, nebeneinander: Ortszeit, Sonnenauf- und -untergang, Himmel und Polarlicht-Chance heute Nacht, das Wetter, Erdbeben in der Nähe und amtliche Warnungen.',
  inEnglish: ' (auf Englisch)',
  defaultMark: '(Standard)',
  localTime: 'Ortszeit: ',
  deviceZone: (z) => `${z}, Zeitzone Ihres Geräts`,
  arrange: (p) => `${p} verschieben`,
  up: (p) => `${p} nach oben`,
  down: (p) => `${p} nach unten`,
  remove: (p) => `${p} aus den gespeicherten Orten entfernen`,
  sun: 'Sonne heute',
  sunLine: (r, s) => `Sonnenaufgang ${r}, Sonnenuntergang ${s}.`,
  polarNight: 'Polarnacht: Die Sonne geht heute nicht auf.',
  midnightSun: 'Mitternachtssonne: Die Sonne geht heute nicht unter.',
  sky: 'Himmel heute Nacht',
  moonLine: (ph, pct) => `${ph}, zu ${pct} beleuchtet.`,
  dark: (a, b) => `Völlig dunkel von ${a} bis ${b}.`,
  darkest: (a, b) => `Nie ganz dunkel; am dunkelsten von ${a} bis ${b}.`,
  light: 'Es bleibt die ganze Nacht hell.',
  aurora: 'Polarlicht',
  loading: 'Wird geladen…',
  failed: () => 'Konnte nicht geladen werden.',
  auroraPct: (p) => ` (${p} im Zenit)`,
  auroraSource: ', Vorhersage der NOAA für die nächste Stunde.',
  auroraNoDark: ' Heute Nacht wird es nicht dunkel genug, um es zu sehen.',
  weather: 'Wetter',
  highLow: (h, l) => `Heute: höchstens ${h}, mindestens ${l}.`,
  quakes: 'Erdbeben',
  quakeLine: (km, d, w) => `Magnitude 2,5 und mehr im Umkreis von ${km} km: ${d} in den letzten 24 Stunden, ${w} in den letzten 7 Tagen.`,
  largest: 'Das stärkste:',
  alerts: 'Amtliche Warnungen',
  usOnly:
    'Nur USA: Die Seite zeigt Warnungen des US-Wetterdienstes (National Weather Service), die nur die USA und ihre Außengebiete abdecken. Anderswo gelten die Warnungen Ihres nationalen Wetterdienstes.',
  noAlerts: 'Keine aktiven Warnungen des National Weather Service.',
  until: (t) => ` bis ${t}`,
  fullPages: (p) => `Alle Seiten für ${p}`,
  links: {
    place: 'Alles zu diesem Ort',
    sun: 'Sonnenaufgang und -untergang',
    sky: 'Himmel heute Nacht',
    aurora: 'Polarlicht-Vorhersage',
    weather: 'Wetter und Warnungen',
    forecast: '14-Tage-Vorhersage',
  },
  moved: (p, at, of) => `${p} ist jetzt an Stelle ${at} von ${of}${at === 1 ? ' und damit der Standardort' : ''}.`,
  removed: (p) => `${p} wurde aus den gespeicherten Orten entfernt.`,
  reading: 'Gespeicherte Orte werden gelesen…',
  savedCount: (n) => `${n} ${n === 1 ? 'gespeicherter Ort' : 'gespeicherte Orte'}`,
  savedNote: 'Der erste ist Ihr Standardort: Seiten ohne Ort in der Adresse öffnen mit ihm. Mit den Pfeilen ändern Sie die Reihenfolge.',
  scrollLoad: (p) => `${p}: wird geladen, sobald Sie hierher scrollen…`,
  emptyHeading: 'Noch keine gespeicherten Orte',
  emptyText: (max, p) =>
    `Wählen Sie unten einen Ort, nach Stadt, mit Ihrem Standort oder mit Koordinaten, und tippen Sie neben dem Namen auf „Speichern“. Sie können bis zu ${max} Orte speichern. Bis dahin sehen Sie hier ${p}, den Ort, den diese Seite für Sie gewählt hat.`,
  pick: 'Ort wählen',
  add: 'Ort hinzufügen',
  full: (max) => `Sie haben ${max} Orte gespeichert, mehr behält die Seite nicht. Entfernen Sie einen, um einen weiteren hinzuzufügen.`,
  aboutHeading: 'Woher die Daten stammen',
  about1:
    'Ihre gespeicherten Orte bleiben nur in diesem Browser; die Seite hat keine Konten und speichert sie nicht. Jede Karte fragt mit den Koordinaten des Ortes dieselben Daten ab wie die Seiten für einen einzelnen Ort: die Vorhersage von Open-Meteo, die Polarlicht-Chance aus dem OVATION-Modell der NOAA über unseren Datendienst und, für Orte in den USA, die Warnungen des National Weather Service. Die Erdbeben stammen aus einer einzigen Liste der letzten Woche des U.S. Geological Survey, die alle Karten teilen. Sonnenauf- und -untergang, Dunkelheit und Mond werden in Ihrem Browser berechnet. Karten weiter unten laden, wenn Sie zu ihnen scrollen.',
  about2: (a) =>
    `Alles zu einem Ort, mit Gezeiten, Flüssen, Waldbränden und Überflügen der Raumstation, finden Sie unter ${a('/place', 'Ihr Ort, jetzt')}. Diese Seite ist kein Warndienst: Folgen Sie den Anweisungen der Behörden vor Ort.`,
  relative: (m) =>
    m < 1 ? 'gerade eben' : m < 60 ? `vor ${m} Min.` : m < 48 * 60 ? `vor ${Math.floor(m / 60)} Std.` : `vor ${Math.floor(m / 1440)} Tagen`,
};

const fr: MyPlacesMessages = {
  path: '/fr/mes-lieux',
  metaTitle: 'Mes lieux : tous vos lieux enregistrés côte à côte',
  description:
    'Vos lieux enregistrés sur une seule page : heure locale, lever et coucher du soleil, ciel et aurores ce soir, météo, séismes proches et alertes.',
  noindex: true,
  home: 'Accueil',
  title: 'Mes lieux',
  lede: 'Tous les lieux que vous avez enregistrés, côte à côte : heure locale, lever et coucher du soleil, le ciel et la probabilité d’aurore ce soir, la météo, les séismes proches et les alertes officielles.',
  inEnglish: ' (en anglais)',
  defaultMark: '(par défaut)',
  localTime: 'Heure locale : ',
  deviceZone: (z) => `${z}, le fuseau horaire de votre appareil`,
  arrange: (p) => `Déplacer ${p}`,
  up: (p) => `Monter ${p}`,
  down: (p) => `Descendre ${p}`,
  remove: (p) => `Retirer ${p} des lieux enregistrés`,
  sun: 'Soleil aujourd’hui',
  sunLine: (r, s) => `Lever du soleil à ${r}, coucher à ${s}.`,
  polarNight: 'Nuit polaire : le Soleil ne se lève pas aujourd’hui.',
  midnightSun: 'Soleil de minuit : le Soleil ne se couche pas aujourd’hui.',
  sky: 'Ciel ce soir',
  moonLine: (ph, pct) => `${ph}, éclairée à ${pct}.`,
  dark: (a, b) => `Nuit noire de ${a} à ${b}.`,
  darkest: (a, b) => `Jamais complètement noir ; le plus sombre de ${a} à ${b}.`,
  light: 'Il fait clair toute la nuit.',
  aurora: 'Aurores',
  loading: 'Chargement…',
  failed: () => 'Chargement impossible.',
  auroraPct: (p) => ` (${p} au zénith)`,
  auroraSource: ', prévision de la NOAA pour l’heure qui vient.',
  auroraNoDark: ' Il ne fait pas assez nuit ce soir pour la voir.',
  weather: 'Météo',
  highLow: (h, l) => `Aujourd’hui : maximum ${h}, minimum ${l}.`,
  quakes: 'Séismes',
  quakeLine: (km, d, w) => `Magnitude 2,5 ou plus à moins de ${km} km : ${d} ces dernières 24 heures, ${w} ces 7 derniers jours.`,
  largest: 'Le plus fort :',
  alerts: 'Alertes officielles',
  usOnly:
    'États-Unis uniquement : le site affiche les alertes du service météorologique national américain (National Weather Service), qui couvrent les États-Unis et leurs territoires. Ailleurs, suivez les vigilances de votre service météorologique national.',
  noAlerts: 'Aucune alerte en cours du National Weather Service.',
  until: (t) => ` jusqu’à ${t}`,
  fullPages: (p) => `Pages complètes pour ${p}`,
  links: {
    place: 'Tout sur ce lieu',
    sun: 'Lever et coucher du soleil',
    sky: 'Ciel ce soir',
    aurora: 'Prévision des aurores',
    weather: 'Météo et alertes',
    forecast: 'Prévisions à 14 jours',
  },
  moved: (p, at, of) => `${p} passe en position ${at} sur ${of}${at === 1 ? ', désormais le lieu par défaut' : ''}.`,
  removed: (p) => `${p} retiré des lieux enregistrés.`,
  reading: 'Lecture de vos lieux enregistrés…',
  savedCount: (n) => `${n} ${n <= 1 ? 'lieu enregistré' : 'lieux enregistrés'}`,
  savedNote:
    'Le premier est votre lieu par défaut : les pages sans lieu dans leur adresse s’ouvrent dessus. Utilisez les flèches pour changer l’ordre.',
  scrollLoad: (p) => `${p} : chargement quand vous faites défiler jusqu’ici…`,
  emptyHeading: 'Aucun lieu enregistré pour l’instant',
  emptyText: (max, p) =>
    `Choisissez un lieu ci-dessous, par ville, avec votre position ou par coordonnées, puis appuyez sur « Enregistrer » à côté de son nom. Vous pouvez enregistrer jusqu’à ${max} lieux. En attendant, voici ${p}, le lieu que cette page a choisi pour vous.`,
  pick: 'Choisir un lieu',
  add: 'Ajouter un lieu',
  full: (max) => `Vous avez enregistré ${max} lieux, le maximum que garde le site. Retirez-en un pour en ajouter un autre.`,
  aboutHeading: 'D’où viennent les données',
  about1:
    'Vos lieux enregistrés restent uniquement dans ce navigateur : le site n’a pas de comptes et ne les conserve pas. Chaque carte fait les mêmes requêtes que les pages consacrées à un seul lieu, avec ses coordonnées : la prévision d’Open-Meteo, la probabilité d’aurore du modèle OVATION de la NOAA via notre service de données et, pour les lieux aux États-Unis, les alertes du National Weather Service. Les séismes viennent d’une seule liste de la dernière semaine de l’Institut d’études géologiques des États-Unis (USGS), partagée par toutes les cartes. Le lever et le coucher du soleil, l’obscurité et la Lune sont calculés dans votre navigateur. Les cartes plus bas se chargent quand vous y arrivez.',
  about2: (a) =>
    `Pour tout savoir sur un lieu, avec marées, rivières, feux de forêt et passages de la station spatiale, ouvrez ${a('/place', 'votre lieu, maintenant')}. Cette page n’est pas un service d’alerte : suivez les consignes des autorités locales.`,
  relative: (m) =>
    m < 1
      ? 'à l’instant'
      : m < 60
        ? `il y a ${m} min`
        : m < 48 * 60
          ? `il y a ${Math.floor(m / 60)} h`
          : `il y a ${Math.floor(m / 1440)} jours`,
};

export const MY_PLACES_MESSAGES: Record<Locale, MyPlacesMessages> = { en, es, pt, de, fr };
