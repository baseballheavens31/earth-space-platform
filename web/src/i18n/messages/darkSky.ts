/** Dark sky places near you (/dark-sky-places and twins): DarkSky International's certified places. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import type { DarkSkyType } from '../../lib/batch12';

type TypeText = { label: string; what: string; /** The kind in a sentence: "dark sky park". */ one: string };

export interface DarkSkyMessages {
  path: string;
  metaTitle: string;
  description: string;
  pageTitle: string;
  crumb: string;
  title: string;
  lede: string;
  kindGroup: string;
  all: (n: number) => string;
  types: Record<DarkSkyType, TypeText>;
  /** "320 km to the north-east"; dir is index 0–7 from north. */
  away: (distance: string, dir: number) => string;
  nearestHeading: (name: string, away: string) => string;
  sanctuary: string;
  reserve: string;
  park: string;
  /** [before, link text, after]: the stargazing forecast for the place. */
  forecast: (name: string) => [string, string, string];
  closestTo: (place: string, kind: string | null) => string;
  rightHere: string;
  about: (away: string, approx: boolean) => string;
  forecastLink: string;
  forecastLabel: (name: string) => string;
  mapLoading: string;
  mapLabel: (n: number) => string;
  mapKey: string;
  labelsHeading: string;
  /** [before, light pollution link, after] */
  earn: [string, string, string];
  credit: string;
  faq: Faq[];
}

const en: DarkSkyMessages = {
  path: '/dark-sky-places',
  metaTitle: 'Dark sky places near me: certified parks and reserves',
  description:
    'The nearest certified International Dark Sky Places to you: dark sky parks, reserves, sanctuaries and communities, with distances, directions and a world map.',
  pageTitle: 'Dark sky places near me: certified parks and reserves',
  crumb: 'Dark sky places',
  title: 'Dark sky places near you',
  lede: 'The nearest of the world’s certified International Dark Sky Places: parks, reserves, sanctuaries and towns recognised for protecting a starry night sky.',
  kindGroup: 'Kind of place',
  all: (n) => `All (${n})`,
  types: {
    Park: { label: 'Parks', what: 'Public land such as a national or state park with an exceptional night sky, protected for visitors.', one: 'dark sky park' },
    Reserve: { label: 'Reserves', what: 'A dark core surrounded by towns and land that limit lighting to keep it dark.', one: 'dark sky reserve' },
    Sanctuary: { label: 'Sanctuaries', what: 'The most remote places, often hard to reach, with the darkest skies of all.', one: 'dark sky sanctuary' },
    Community: { label: 'Communities', what: 'Towns and cities that have adopted good lighting rules and teach about dark skies.', one: 'dark sky community' },
    'Urban Night Sky Place': {
      label: 'Urban night sky places',
      what: 'Parks in or near cities where the sky is not truly dark but planning keeps light low.',
      one: 'urban night sky place',
    },
  },
  away: (d) => d,
  nearestHeading: (n, a) => `Nearest dark sky park, reserve or sanctuary: ${n}, ${a}`,
  sanctuary: 'A dark sky sanctuary, among the darkest and most remote places on Earth.',
  reserve: 'A dark sky reserve, with a protected dark core.',
  park: 'A dark sky park, open to visitors after dark.',
  forecast: (n) => ['Before you go, check ', `the stargazing forecast for ${n}`, ': cloud, Moon and the hours of full darkness for the next nights there.'],
  closestTo: (p, k) => `Closest to ${p}${k ? `: ${k.toLowerCase()}` : ''}`,
  rightHere: 'Right here.',
  about: (a, approx) => `About ${a}${approx ? ', measured to the middle of the area' : ''}.`,
  forecastLink: 'Stargazing forecast',
  forecastLabel: (n) => `Stargazing forecast for ${n}`,
  mapLoading: 'Loading the map…',
  mapLabel: (n) => `Map of ${n} certified dark sky places`,
  mapKey: 'Map key',
  labelsHeading: 'What the labels mean',
  earn: [
    'Places earn these titles from DarkSky International after measuring their skies and adopting lighting rules. See how bright the sky is where you are with the ',
    'light pollution map',
    '.',
  ],
  credit:
    'List: DarkSky International’s International Dark Sky Places, checked 25 December 2026; new places are added several times a year. DarkSky-approved lodgings are not included. Locations: © OpenStreetMap contributors (ODbL), checked by hand; large areas are placed at their middle. Not affiliated with DarkSky International; check each place’s own page for access and opening hours.',
  faq: [],
};

const es: DarkSkyMessages = {
  path: '/es/reservas-de-cielo-oscuro',
  metaTitle: 'Reservas de cielo oscuro cerca de ti: parques certificados',
  description:
    'Los Lugares Internacionales de Cielo Oscuro certificados más cercanos: parques, reservas, santuarios y comunidades, con distancia, dirección y un mapa del mundo.',
  pageTitle: 'Reservas de cielo oscuro cerca de ti: parques certificados',
  crumb: 'Cielos oscuros',
  title: 'Lugares de cielo oscuro cerca de ti',
  lede: 'Los Lugares Internacionales de Cielo Oscuro certificados más cercanos: parques, reservas, santuarios y poblaciones reconocidos por proteger un cielo nocturno estrellado.',
  kindGroup: 'Tipo de lugar',
  all: (n) => `Todos (${n})`,
  types: {
    Park: {
      label: 'Parques',
      what: 'Espacios públicos, como un parque nacional o regional, con un cielo nocturno excepcional protegido para los visitantes.',
      one: 'parque de cielo oscuro',
    },
    Reserve: {
      label: 'Reservas',
      what: 'Un núcleo oscuro rodeado de pueblos y tierras que limitan la iluminación para mantenerlo oscuro.',
      one: 'reserva de cielo oscuro',
    },
    Sanctuary: {
      label: 'Santuarios',
      what: 'Los lugares más remotos, a menudo de difícil acceso, con los cielos más oscuros de todos.',
      one: 'santuario de cielo oscuro',
    },
    Community: {
      label: 'Comunidades',
      what: 'Pueblos y ciudades que han adoptado buenas normas de alumbrado y enseñan a valorar el cielo oscuro.',
      one: 'comunidad de cielo oscuro',
    },
    'Urban Night Sky Place': {
      label: 'Lugares urbanos',
      what: 'Parques en ciudades o cerca de ellas donde el cielo no es realmente oscuro, pero la planificación mantiene baja la luz.',
      one: 'lugar urbano de cielo nocturno',
    },
  },
  away: (d, i) => `${d} al ${['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'][i]}`,
  nearestHeading: (n, a) => `El parque, reserva o santuario de cielo oscuro más cercano: ${n}, a ${a}`,
  sanctuary: 'Un santuario de cielo oscuro, entre los lugares más oscuros y remotos de la Tierra.',
  reserve: 'Una reserva de cielo oscuro, con un núcleo oscuro protegido.',
  park: 'Un parque de cielo oscuro, abierto a los visitantes de noche.',
  forecast: (n) => [
    'Antes de ir, consulta ',
    `la previsión para observar el cielo en ${n} (en inglés)`,
    ': nubes, Luna y horas de oscuridad total para las próximas noches allí.',
  ],
  closestTo: (p, k) => `Los más cercanos a ${p}${k ? `: ${k.toLowerCase()}` : ''}`,
  rightHere: 'Aquí mismo.',
  about: (a, approx) => `A unos ${a}${approx ? ', medido hasta el centro de la zona' : ''}.`,
  forecastLink: 'Previsión para observar (en inglés)',
  forecastLabel: (n) => `Previsión para observar el cielo en ${n} (en inglés)`,
  mapLoading: 'Cargando el mapa…',
  mapLabel: (n) => `Mapa de ${n} lugares de cielo oscuro certificados`,
  mapKey: 'Leyenda del mapa',
  labelsHeading: 'Qué significa cada categoría',
  earn: [
    'Estos lugares reciben su título de DarkSky International después de medir su cielo y adoptar normas de alumbrado. Mira cuánto brilla el cielo donde estás en el ',
    'mapa de contaminación lumínica (en inglés)',
    '.',
  ],
  credit:
    'Lista: International Dark Sky Places de DarkSky International, consultada el 25 de diciembre de 2026; se añaden lugares nuevos varias veces al año. No se incluyen los alojamientos aprobados por DarkSky. Ubicaciones: © colaboradores de OpenStreetMap (ODbL), revisadas a mano; las zonas grandes se sitúan en su centro. Sin relación con DarkSky International; consulta la página de cada lugar para saber cómo llegar y su horario.',
  faq: [
    {
      q: '¿Qué es un parque de cielo oscuro?',
      a: 'Un parque o reserva certificado por DarkSky International por tener un cielo nocturno excepcionalmente oscuro y protegerlo con normas de alumbrado y actividades para el público.',
    },
    {
      q: '¿Dónde están los cielos más oscuros de EE. UU.?',
      a: 'Los desiertos y montañas del oeste tienen los más oscuros: zonas de Nevada, Utah, Arizona, Nuevo México, Idaho, Montana y Texas (Big Bend). Cherry Springs, en Pensilvania, es uno de los más oscuros del este.',
    },
    {
      q: '¿Estará oscuro esta noche en un parque de cielo oscuro?',
      a: 'Las nubes y una Luna brillante importan tanto como el lugar. Cada lugar de la lista enlaza con su previsión para observar el cielo, con la nubosidad, la Luna y las horas de oscuridad total noche a noche.',
    },
  ],
};

const pt: DarkSkyMessages = {
  path: '/pt/reservas-de-ceu-escuro',
  metaTitle: 'Reservas de céu escuro perto de você: parques certificados',
  description:
    'Os Lugares Internacionais de Céu Escuro certificados mais próximos: parques, reservas, santuários e comunidades, com distância, direção e um mapa-múndi.',
  pageTitle: 'Reservas de céu escuro perto de você: parques certificados',
  crumb: 'Céus escuros',
  title: 'Lugares de céu escuro perto de você',
  lede: 'Os Lugares Internacionais de Céu Escuro certificados mais próximos: parques, reservas, santuários e cidades reconhecidos por proteger um céu noturno estrelado.',
  kindGroup: 'Tipo de lugar',
  all: (n) => `Todos (${n})`,
  types: {
    Park: {
      label: 'Parques',
      what: 'Áreas públicas, como um parque nacional ou estadual, com um céu noturno excepcional protegido para os visitantes.',
      one: 'parque de céu escuro',
    },
    Reserve: {
      label: 'Reservas',
      what: 'Um núcleo escuro cercado de cidades e terras que limitam a iluminação para mantê-lo escuro.',
      one: 'reserva de céu escuro',
    },
    Sanctuary: {
      label: 'Santuários',
      what: 'Os lugares mais remotos, muitas vezes de difícil acesso, com os céus mais escuros de todos.',
      one: 'santuário de céu escuro',
    },
    Community: {
      label: 'Comunidades',
      what: 'Cidades que adotaram boas regras de iluminação e ensinam sobre o céu escuro.',
      one: 'comunidade de céu escuro',
    },
    'Urban Night Sky Place': {
      label: 'Lugares urbanos',
      what: 'Parques em cidades ou perto delas onde o céu não é de fato escuro, mas o planejamento mantém a luz baixa.',
      one: 'lugar urbano de céu noturno',
    },
  },
  away: (d, i) => `${d} ${['ao norte', 'ao nordeste', 'a leste', 'ao sudeste', 'ao sul', 'ao sudoeste', 'a oeste', 'ao noroeste'][i]}`,
  nearestHeading: (n, a) => `O parque, reserva ou santuário de céu escuro mais próximo: ${n}, a ${a}`,
  sanctuary: 'Um santuário de céu escuro, entre os lugares mais escuros e remotos da Terra.',
  reserve: 'Uma reserva de céu escuro, com um núcleo escuro protegido.',
  park: 'Um parque de céu escuro, aberto a visitantes à noite.',
  forecast: (n) => [
    'Antes de ir, veja ',
    `a previsão para observação do céu em ${n} (em inglês)`,
    ': nuvens, Lua e horas de escuridão total nas próximas noites por lá.',
  ],
  closestTo: (p, k) => `Os mais próximos (${p})${k ? `: ${k.toLowerCase()}` : ''}`,
  rightHere: 'Bem aqui.',
  about: (a, approx) => `A cerca de ${a}${approx ? ', medido até o centro da área' : ''}.`,
  forecastLink: 'Previsão para observação (em inglês)',
  forecastLabel: (n) => `Previsão para observação do céu em ${n} (em inglês)`,
  mapLoading: 'Carregando o mapa…',
  mapLabel: (n) => `Mapa de ${n} lugares de céu escuro certificados`,
  mapKey: 'Legenda do mapa',
  labelsHeading: 'O que significa cada categoria',
  earn: [
    'Esses lugares recebem o título da DarkSky International depois de medir o céu e adotar regras de iluminação. Veja quão claro é o céu onde você está no ',
    'mapa de poluição luminosa (em inglês)',
    '.',
  ],
  credit:
    'Lista: International Dark Sky Places, da DarkSky International, conferida em 25 de dezembro de 2026; novos lugares entram várias vezes por ano. Hospedagens aprovadas pela DarkSky não estão incluídas. Localizações: © colaboradores do OpenStreetMap (ODbL), conferidas à mão; áreas grandes ficam marcadas no centro. Sem vínculo com a DarkSky International; veja a página de cada lugar para acesso e horários.',
  faq: [
    {
      q: 'O que é um parque de céu escuro?',
      a: 'Um parque ou reserva certificado pela DarkSky International por ter um céu noturno excepcionalmente escuro e protegê-lo com regras de iluminação e programas para o público.',
    },
    {
      q: 'Onde ficam os céus mais escuros dos EUA?',
      a: 'Os desertos e montanhas do oeste têm os mais escuros: partes de Nevada, Utah, Arizona, Novo México, Idaho, Montana e Texas (Big Bend). Cherry Springs, na Pensilvânia, é um dos mais escuros do leste.',
    },
    {
      q: 'O céu vai estar escuro hoje num parque de céu escuro?',
      a: 'Nuvens e uma Lua brilhante importam tanto quanto o lugar. Cada lugar da lista leva à sua previsão para observação, com nebulosidade, Lua e horas de escuridão total noite a noite.',
    },
  ],
};

const de: DarkSkyMessages = {
  path: '/de/sternenparks',
  metaTitle: 'Sternenparks in der Nähe: zertifizierte Dark-Sky-Orte',
  description:
    'Die nächsten zertifizierten International Dark Sky Places: Sternenparks, Sternenreservate, Schutzgebiete und Sternenstädte, mit Entfernung, Richtung und Weltkarte.',
  pageTitle: 'Sternenparks in der Nähe: zertifizierte Dark-Sky-Orte',
  crumb: 'Sternenparks',
  title: 'Sternenparks in Ihrer Nähe',
  lede: 'Die nächsten der weltweit zertifizierten International Dark Sky Places: Parks, Reservate, Schutzgebiete und Orte, die für den Schutz eines sternenklaren Nachthimmels ausgezeichnet sind.',
  kindGroup: 'Art des Ortes',
  all: (n) => `Alle (${n})`,
  types: {
    Park: {
      label: 'Sternenparks',
      what: 'Öffentliche Flächen wie National- oder Naturparks mit einem außergewöhnlichen Nachthimmel, für Besucher geschützt.',
      one: 'Sternenpark',
    },
    Reserve: {
      label: 'Sternenreservate',
      what: 'Ein dunkler Kern, umgeben von Gemeinden und Flächen, die ihre Beleuchtung begrenzen, damit er dunkel bleibt.',
      one: 'Sternenreservat',
    },
    Sanctuary: {
      label: 'Schutzgebiete',
      what: 'Die abgelegensten, oft schwer erreichbaren Orte mit dem dunkelsten Himmel überhaupt.',
      one: 'Dark-Sky-Schutzgebiet',
    },
    Community: {
      label: 'Sternenstädte',
      what: 'Städte und Gemeinden, die gute Beleuchtungsregeln eingeführt haben und über den dunklen Himmel informieren.',
      one: 'Sternenstadt',
    },
    'Urban Night Sky Place': {
      label: 'Städtische Orte',
      what: 'Parks in oder nahe Städten, wo der Himmel nicht wirklich dunkel ist, die Planung das Licht aber gering hält.',
      one: 'städtischer Nachthimmel-Ort',
    },
  },
  away: (d, i) => `${d} in Richtung ${['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'][i]}`,
  nearestHeading: (n, a) => `Nächster Sternenpark, nächstes Reservat oder Schutzgebiet: ${n}, ${a}`,
  sanctuary: 'Ein Dark-Sky-Schutzgebiet, einer der dunkelsten und abgelegensten Orte der Erde.',
  reserve: 'Ein Sternenreservat mit geschütztem dunklem Kern.',
  park: 'Ein Sternenpark, der Besuchern auch nach Einbruch der Dunkelheit offensteht.',
  forecast: (n) => [
    'Prüfen Sie vor der Fahrt ',
    `die Beobachtungsvorhersage für ${n} (auf Englisch)`,
    ': Wolken, Mond und die Stunden voller Dunkelheit in den nächsten Nächten dort.',
  ],
  closestTo: (p, k) => `Am nächsten an ${p}${k ? `: ${k}` : ''}`,
  rightHere: 'Genau hier.',
  about: (a, approx) => `Etwa ${a}${approx ? ', gemessen bis zur Mitte des Gebiets' : ''}.`,
  forecastLink: 'Beobachtungsvorhersage (auf Englisch)',
  forecastLabel: (n) => `Beobachtungsvorhersage für ${n} (auf Englisch)`,
  mapLoading: 'Karte wird geladen…',
  mapLabel: (n) => `Karte von ${n} zertifizierten Dark-Sky-Orten`,
  mapKey: 'Legende',
  labelsHeading: 'Was die Bezeichnungen bedeuten',
  earn: [
    'Diese Titel vergibt DarkSky International, nachdem ein Ort seinen Himmel vermessen und Beleuchtungsregeln eingeführt hat. Wie hell der Himmel bei Ihnen ist, zeigt die ',
    'Karte der Lichtverschmutzung (auf Englisch)',
    '.',
  ],
  credit:
    'Liste: International Dark Sky Places von DarkSky International, geprüft am 25. Dezember 2026; neue Orte kommen mehrmals im Jahr hinzu. Von DarkSky anerkannte Unterkünfte sind nicht enthalten. Lage: © OpenStreetMap-Mitwirkende (ODbL), von Hand geprüft; große Gebiete sind in ihrer Mitte eingetragen. Keine Verbindung zu DarkSky International; Zugang und Öffnungszeiten finden Sie auf der Seite des jeweiligen Ortes.',
  faq: [
    {
      q: 'Was ist ein Sternenpark?',
      a: 'Ein Park oder Reservat, das DarkSky International für einen außergewöhnlich dunklen Nachthimmel zertifiziert hat, der mit Beleuchtungsregeln und Angeboten für die Öffentlichkeit geschützt wird.',
    },
    {
      q: 'Wo ist der Himmel in den USA am dunkelsten?',
      a: 'Die Wüsten und Gebirge des Westens haben den dunkelsten Himmel: Teile von Nevada, Utah, Arizona, New Mexico, Idaho, Montana und Texas (Big Bend). Cherry Springs in Pennsylvania gehört zu den dunkelsten Orten im Osten.',
    },
    {
      q: 'Ist es heute Nacht in einem Sternenpark dunkel?',
      a: 'Wolken und ein heller Mond zählen genauso viel wie der Ort. Jeder Ort in der Liste führt zu seiner Beobachtungsvorhersage mit Bewölkung, Mond und den Stunden voller Dunkelheit Nacht für Nacht.',
    },
  ],
};

const fr: DarkSkyMessages = {
  path: '/fr/reserves-de-ciel-etoile',
  metaTitle: 'Réserves de ciel étoilé près de chez vous : lieux certifiés',
  description:
    'Les International Dark Sky Places certifiés les plus proches de chez vous : parcs, réserves, sanctuaires et communes, avec distance, direction et carte du monde.',
  pageTitle: 'Réserves de ciel étoilé près de chez vous : lieux certifiés',
  crumb: 'Ciels étoilés',
  title: 'Lieux de ciel étoilé près de chez vous',
  lede: 'Les plus proches des International Dark Sky Places certifiés dans le monde : parcs, réserves, sanctuaires et communes reconnus pour protéger un ciel nocturne étoilé.',
  kindGroup: 'Type de lieu',
  all: (n) => `Tous (${n})`,
  types: {
    Park: {
      label: 'Parcs',
      what: 'Des espaces publics, comme un parc national ou régional, au ciel nocturne exceptionnel protégé pour les visiteurs.',
      one: 'parc de ciel étoilé',
    },
    Reserve: {
      label: 'Réserves',
      what: 'Un cœur sombre entouré de communes et de terres qui limitent l’éclairage pour le préserver.',
      one: 'réserve de ciel étoilé',
    },
    Sanctuary: {
      label: 'Sanctuaires',
      what: 'Les lieux les plus reculés, souvent difficiles d’accès, au ciel le plus noir de tous.',
      one: 'sanctuaire de ciel étoilé',
    },
    Community: {
      label: 'Communes',
      what: 'Des villes et villages qui ont adopté de bonnes règles d’éclairage et sensibilisent au ciel noir.',
      one: 'commune de ciel étoilé',
    },
    'Urban Night Sky Place': {
      label: 'Lieux urbains',
      what: 'Des parcs en ville ou à proximité, où le ciel n’est pas vraiment noir mais où l’aménagement limite la lumière.',
      one: 'lieu urbain de ciel nocturne',
    },
  },
  away: (d, i) => `${d} ${['au nord', 'au nord-est', 'à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest'][i]}`,
  nearestHeading: (n, a) => `Parc, réserve ou sanctuaire de ciel étoilé le plus proche : ${n}, à ${a}`,
  sanctuary: 'Un sanctuaire de ciel étoilé, parmi les lieux les plus sombres et les plus reculés de la Terre.',
  reserve: 'Une réserve de ciel étoilé, avec un cœur sombre protégé.',
  park: 'Un parc de ciel étoilé, ouvert aux visiteurs la nuit.',
  forecast: (n) => [
    'Avant de partir, consultez ',
    `les prévisions d’observation pour ${n} (en anglais)`,
    ' : nuages, Lune et heures de nuit noire pour les prochaines nuits sur place.',
  ],
  closestTo: (p, k) => `Les plus proches (${p})${k ? ` : ${k.toLowerCase()}` : ''}`,
  rightHere: 'Juste ici.',
  about: (a, approx) => `À environ ${a}${approx ? ', mesuré jusqu’au centre de la zone' : ''}.`,
  forecastLink: 'Prévisions d’observation (en anglais)',
  forecastLabel: (n) => `Prévisions d’observation pour ${n} (en anglais)`,
  mapLoading: 'Chargement de la carte…',
  mapLabel: (n) => `Carte de ${n} lieux de ciel étoilé certifiés`,
  mapKey: 'Légende de la carte',
  labelsHeading: 'Ce que signifient les catégories',
  earn: [
    'Ces lieux reçoivent leur titre de DarkSky International après avoir mesuré leur ciel et adopté des règles d’éclairage. Voyez la luminosité du ciel chez vous sur la ',
    'carte de la pollution lumineuse (en anglais)',
    '.',
  ],
  credit:
    'Liste : International Dark Sky Places de DarkSky International, vérifiée le 25 décembre 2026 ; de nouveaux lieux s’y ajoutent plusieurs fois par an. Les hébergements labellisés par DarkSky ne sont pas inclus. Emplacements : © contributeurs OpenStreetMap (ODbL), vérifiés à la main ; les grandes zones sont placées en leur centre. Sans lien avec DarkSky International ; consultez la page de chaque lieu pour l’accès et les horaires.',
  faq: [
    {
      q: 'Qu’est-ce qu’un parc de ciel étoilé ?',
      a: 'Un parc ou une réserve certifié par DarkSky International pour un ciel nocturne exceptionnellement noir, protégé par des règles d’éclairage et des animations pour le public.',
    },
    {
      q: 'Où sont les ciels les plus noirs des États-Unis ?',
      a: 'Les déserts et montagnes de l’Ouest ont les plus noirs : certaines parties du Nevada, de l’Utah, de l’Arizona, du Nouveau-Mexique, de l’Idaho, du Montana et du Texas (Big Bend). Cherry Springs, en Pennsylvanie, est l’un des plus noirs de l’Est.',
    },
    {
      q: 'Le ciel sera-t-il noir ce soir dans un parc de ciel étoilé ?',
      a: 'Les nuages et une Lune brillante comptent autant que le lieu. Chaque lieu de la liste renvoie à ses prévisions d’observation, avec la couverture nuageuse, la Lune et les heures de nuit noire, nuit après nuit.',
    },
  ],
};

export const DARK_SKY_MESSAGES: Record<Locale, DarkSkyMessages> = { en, es, pt, de, fr };

/** The list's country names (English) to ISO codes, so each language can show its own name. */
export const DARK_SKY_COUNTRIES: Record<string, string> = {
  Australia: 'AU', Austria: 'AT', Brazil: 'BR', Canada: 'CA', Chile: 'CL', China: 'CN', 'Chinese Taipei': 'TW', Croatia: 'HR', Denmark: 'DK',
  Finland: 'FI', France: 'FR', Germany: 'DE', Greece: 'GR', Hungary: 'HU', Ireland: 'IE', Israel: 'IL', Japan: 'JP', Luxembourg: 'LU',
  Mexico: 'MX', Namibia: 'NA', Netherlands: 'NL', 'New Zealand': 'NZ', Niue: 'NU', Norway: 'NO', 'Pitcairn Islands': 'PN', Poland: 'PL',
  'Saudi Arabia': 'SA', 'South Africa': 'ZA', 'South Korea': 'KR', Spain: 'ES', Switzerland: 'CH', 'United Kingdom': 'GB', 'United States': 'US',
};
/** Not an ISO country. */
export const CHANNEL_ISLANDS: Record<Exclude<Locale, 'en'>, string> = {
  es: 'Islas del Canal',
  pt: 'Ilhas do Canal',
  de: 'Kanalinseln',
  fr: 'Îles Anglo-Normandes',
};
