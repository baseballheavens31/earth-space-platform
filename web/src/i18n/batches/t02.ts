/**
 * Translation batch t02: twins, menu labels and language-home entries for ten pages. Kept apart from the shared
 * tables so batches merge cleanly; each shared table spreads these in after its "translation batches" comment.
 * Light on purpose (strings only): the menu and every page load it.
 */
import type { Locale } from '../locales';

type Twin = Partial<Record<Locale, string>> & { en: string };
type Tr = Exclude<Locale, 'en'>;
type HubPage = { to: string; title: string; text: string };

/** Every page is in all four languages. */
export const T02_TWINS: Twin[] = [
  { en: '/dew-point', es: '/es/punto-de-rocio', pt: '/pt/ponto-de-orvalho', de: '/de/taupunkt', fr: '/fr/point-de-rosee' },
  { en: '/cloud-types', es: '/es/tipos-de-nubes', pt: '/pt/tipos-de-nuvens', de: '/de/wolkenarten', fr: '/fr/types-de-nuages' },
  {
    en: '/climate-normals',
    es: '/es/normales-climaticas',
    pt: '/pt/normais-climatologicas',
    de: '/de/klimatabelle',
    fr: '/fr/normales-climatiques',
  },
  { en: '/day-night-map', es: '/es/mapa-dia-y-noche', pt: '/pt/mapa-dia-e-noite', de: '/de/tag-nacht-karte', fr: '/fr/carte-jour-nuit' },
  {
    en: '/cosmic-timeline',
    es: '/es/calendario-cosmico',
    pt: '/pt/calendario-cosmico',
    de: '/de/kosmischer-kalender',
    fr: '/fr/calendrier-cosmique',
  },
  { en: '/comets', es: '/es/cometas', pt: '/pt/cometas', de: '/de/kometen', fr: '/fr/cometes' },
  {
    en: '/deep-sky-tonight',
    es: '/es/objetos-messier-esta-noche',
    pt: '/pt/objetos-messier-hoje',
    de: '/de/messier-objekte-heute',
    fr: '/fr/objets-messier-ce-soir',
  },
  {
    en: '/dark-sky-places',
    es: '/es/reservas-de-cielo-oscuro',
    pt: '/pt/reservas-de-ceu-escuro',
    de: '/de/sternenparks',
    fr: '/fr/reserves-de-ciel-etoile',
  },
  {
    en: '/did-you-feel-it',
    es: '/es/sentiste-un-sismo',
    pt: '/pt/sentiu-um-terremoto',
    de: '/de/erdbeben-gespuert',
    fr: '/fr/seisme-ressenti',
  },
  {
    en: '/coral-bleaching',
    es: '/es/blanqueamiento-de-corales',
    pt: '/pt/branqueamento-de-corais',
    de: '/de/korallenbleiche',
    fr: '/fr/blanchissement-des-coraux',
  },
];

/** Menu labels (short). */
export const T02_NAV: Record<Tr, Record<string, string>> = {
  es: {
    '/es/punto-de-rocio': 'Punto de rocío',
    '/es/tipos-de-nubes': 'Tipos de nubes',
    '/es/normales-climaticas': 'Clima por meses',
    '/es/mapa-dia-y-noche': 'Mapa día y noche',
    '/es/calendario-cosmico': 'Calendario cósmico',
    '/es/cometas': 'Cometas',
    '/es/objetos-messier-esta-noche': 'Objetos Messier',
    '/es/reservas-de-cielo-oscuro': 'Cielos oscuros',
    '/es/sentiste-un-sismo': '¿Sentiste un sismo?',
    '/es/blanqueamiento-de-corales': 'Corales',
  },
  pt: {
    '/pt/ponto-de-orvalho': 'Ponto de orvalho',
    '/pt/tipos-de-nuvens': 'Tipos de nuvens',
    '/pt/normais-climatologicas': 'Clima mês a mês',
    '/pt/mapa-dia-e-noite': 'Mapa dia e noite',
    '/pt/calendario-cosmico': 'Calendário cósmico',
    '/pt/cometas': 'Cometas',
    '/pt/objetos-messier-hoje': 'Objetos Messier',
    '/pt/reservas-de-ceu-escuro': 'Céus escuros',
    '/pt/sentiu-um-terremoto': 'Sentiu um tremor?',
    '/pt/branqueamento-de-corais': 'Corais',
  },
  de: {
    '/de/taupunkt': 'Taupunkt',
    '/de/wolkenarten': 'Wolkenarten',
    '/de/klimatabelle': 'Klimatabelle',
    '/de/tag-nacht-karte': 'Tag-Nacht-Karte',
    '/de/kosmischer-kalender': 'Kosmischer Kalender',
    '/de/kometen': 'Kometen',
    '/de/messier-objekte-heute': 'Messier-Objekte',
    '/de/sternenparks': 'Sternenparks',
    '/de/erdbeben-gespuert': 'Erdbeben gespürt?',
    '/de/korallenbleiche': 'Korallenbleiche',
  },
  fr: {
    '/fr/point-de-rosee': 'Point de rosée',
    '/fr/types-de-nuages': 'Types de nuages',
    '/fr/normales-climatiques': 'Normales climatiques',
    '/fr/carte-jour-nuit': 'Carte jour-nuit',
    '/fr/calendrier-cosmique': 'Calendrier cosmique',
    '/fr/cometes': 'Comètes',
    '/fr/objets-messier-ce-soir': 'Objets Messier',
    '/fr/reserves-de-ciel-etoile': 'Ciels étoilés',
    '/fr/seisme-ressenti': 'Séisme ressenti ?',
    '/fr/blanchissement-des-coraux': 'Coraux',
  },
};

/** Entries on each language's home page. */
export const T02_HUB: Record<Tr, HubPage[]> = {
  es: [
    { to: '/es/punto-de-rocio', title: 'Punto de rocío y humedad', text: 'Cuánto bochorno hace ahora y en los próximos dos días, con una calculadora.' },
    { to: '/es/tipos-de-nubes', title: 'Tipos de nubes', text: 'Los diez géneros de nubes, a qué altura flotan, qué tiempo traen y un test.' },
    { to: '/es/normales-climaticas', title: 'Clima mes a mes', text: 'Las máximas, mínimas y lluvias típicas de cada mes en cualquier lugar (1991–2020).' },
    { to: '/es/mapa-dia-y-noche', title: 'Mapa del día y la noche', text: 'Dónde es de día, de noche o crepúsculo en el mundo ahora mismo o a cualquier hora.' },
    { to: '/es/calendario-cosmico', title: 'Calendario cósmico', text: 'Los 13.800 millones de años del universo en un solo año, con conversor de fechas.' },
    { to: '/es/cometas', title: 'Cometas', text: 'Los cometas más brillantes ahora y cuándo y hacia dónde mirar desde tu ciudad.' },
    { to: '/es/objetos-messier-esta-noche', title: 'Objetos Messier esta noche', text: 'Galaxias, cúmulos y nebulosas bien situados en tu cielo y qué necesitas para verlos.' },
    { to: '/es/reservas-de-cielo-oscuro', title: 'Reservas de cielo oscuro', text: 'Los parques y reservas de cielo oscuro certificados más cercanos a ti, con mapa.' },
    { to: '/es/sentiste-un-sismo', title: '¿Sentiste un sismo?', text: 'Los sismos que la gente sintió cerca de ti en 30 días, y cómo avisar al USGS.' },
    { to: '/es/blanqueamiento-de-corales', title: 'Blanqueamiento de corales', text: 'El estrés térmico de los arrecifes del mundo hoy, según los satélites de la NOAA.' },
  ],
  pt: [
    { to: '/pt/ponto-de-orvalho', title: 'Ponto de orvalho e umidade', text: 'Quão abafado está agora e nos próximos dois dias, com uma calculadora.' },
    { to: '/pt/tipos-de-nuvens', title: 'Tipos de nuvens', text: 'Os dez gêneros de nuvens, a que altura ficam, que tempo trazem e um quiz.' },
    { to: '/pt/normais-climatologicas', title: 'Clima mês a mês', text: 'As máximas, mínimas e chuvas típicas de cada mês em qualquer lugar (1991–2020).' },
    { to: '/pt/mapa-dia-e-noite', title: 'Mapa do dia e da noite', text: 'Onde é dia, noite ou crepúsculo no mundo agora ou em qualquer horário.' },
    { to: '/pt/calendario-cosmico', title: 'Calendário cósmico', text: 'Os 13,8 bilhões de anos do universo num único ano, com conversor de datas.' },
    { to: '/pt/cometas', title: 'Cometas', text: 'Os cometas mais brilhantes agora e quando e para onde olhar da sua cidade.' },
    { to: '/pt/objetos-messier-hoje', title: 'Objetos Messier hoje', text: 'Galáxias, aglomerados e nebulosas bem posicionados no seu céu e o que é preciso para vê-los.' },
    { to: '/pt/reservas-de-ceu-escuro', title: 'Reservas de céu escuro', text: 'Os parques e reservas de céu escuro certificados mais perto de você, com mapa.' },
    { to: '/pt/sentiu-um-terremoto', title: 'Sentiu um tremor?', text: 'Os terremotos que as pessoas sentiram perto de você em 30 dias e como avisar o USGS.' },
    { to: '/pt/branqueamento-de-corais', title: 'Branqueamento de corais', text: 'O estresse térmico dos recifes do mundo hoje, pelos satélites da NOAA.' },
  ],
  de: [
    { to: '/de/taupunkt', title: 'Taupunkt und Luftfeuchtigkeit', text: 'Wie schwül es jetzt und in den nächsten zwei Tagen ist, mit Rechner.' },
    { to: '/de/wolkenarten', title: 'Wolkenarten', text: 'Die zehn Wolkengattungen, ihre Höhe, das Wetter, das sie bringen, und ein Quiz.' },
    { to: '/de/klimatabelle', title: 'Klimatabelle', text: 'Typische Höchst- und Tiefstwerte und Niederschlag jedes Monats für jeden Ort (1991–2020).' },
    { to: '/de/tag-nacht-karte', title: 'Tag-Nacht-Karte', text: 'Wo auf der Welt gerade Tag, Nacht oder Dämmerung ist, jetzt oder zu jeder Zeit.' },
    { to: '/de/kosmischer-kalender', title: 'Kosmischer Kalender', text: 'Die 13,8 Milliarden Jahre des Universums in einem Jahr, mit Datumsrechner.' },
    { to: '/de/kometen', title: 'Kometen', text: 'Die hellsten Kometen jetzt und wann und wohin Sie von Ihrem Ort aus schauen.' },
    { to: '/de/messier-objekte-heute', title: 'Messier-Objekte heute', text: 'Galaxien, Sternhaufen und Nebel, die heute gut stehen, und was Sie zum Beobachten brauchen.' },
    { to: '/de/sternenparks', title: 'Sternenparks', text: 'Die nächsten zertifizierten Sternenparks und Lichtschutzgebiete, mit Karte.' },
    { to: '/de/erdbeben-gespuert', title: 'Erdbeben gespürt?', text: 'Beben, die Menschen in Ihrer Nähe in 30 Tagen gespürt haben, und wie Sie dem USGS melden.' },
    { to: '/de/korallenbleiche', title: 'Korallenbleiche', text: 'Hitzestress der Korallenriffe weltweit heute, nach Satellitendaten der NOAA.' },
  ],
  fr: [
    { to: '/fr/point-de-rosee', title: 'Point de rosée et humidité', text: 'À quel point il fait lourd maintenant et ces deux prochains jours, avec un calculateur.' },
    { to: '/fr/types-de-nuages', title: 'Types de nuages', text: 'Les dix genres de nuages, leur altitude, le temps qu’ils annoncent et un quiz.' },
    { to: '/fr/normales-climatiques', title: 'Normales climatiques', text: 'Les maximales, minimales et pluies normales de chaque mois partout (1991–2020).' },
    { to: '/fr/carte-jour-nuit', title: 'Carte jour-nuit', text: 'Où il fait jour, nuit ou crépuscule dans le monde, maintenant ou à n’importe quelle heure.' },
    { to: '/fr/calendrier-cosmique', title: 'Calendrier cosmique', text: 'Les 13,8 milliards d’années de l’Univers en une seule année, avec convertisseur.' },
    { to: '/fr/cometes', title: 'Comètes', text: 'Les comètes les plus brillantes en ce moment et quand et où regarder depuis chez vous.' },
    { to: '/fr/objets-messier-ce-soir', title: 'Objets Messier ce soir', text: 'Galaxies, amas et nébuleuses bien placés dans votre ciel et le matériel qu’il faut.' },
    { to: '/fr/reserves-de-ciel-etoile', title: 'Réserves de ciel étoilé', text: 'Les parcs et réserves de ciel étoilé certifiés les plus proches, avec une carte.' },
    { to: '/fr/seisme-ressenti', title: 'Séisme ressenti ?', text: 'Les séismes ressentis près de chez vous en 30 jours, et comment le signaler à l’USGS.' },
    { to: '/fr/blanchissement-des-coraux', title: 'Blanchissement des coraux', text: 'Le stress thermique des récifs du monde aujourd’hui, d’après les satellites de la NOAA.' },
  ],
};
