/** Night sky this month (/night-sky and twins): planets, the Moon's close passes, meteor showers and eclipses from your place. */
import type { Locale } from '../locales';
import { faqFor, type Faq } from '../../lib/faqs';

type Bright = 'brilliant' | 'veryBright' | 'bright' | 'easy' | 'faint';

export interface NightSkyMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  skyCrumb: string;
  crumb: string;
  title: string;
  lede: string;
  chooseMonth: string;
  prevMonth: string;
  nextMonth: string;
  working: string;
  planetsHeading: (month: string) => string;
  evening: string;
  morning: string;
  /** Planet, brightness, direction (with its preposition where the language needs one), height, constellation. */
  eveningItem: (name: string, bright: string, dir: string, alt: number, con: string) => string;
  morningItem: (name: string, bright: string, dir: string, alt: number, con: string) => string;
  noEvening: string;
  noMorning: string;
  hidden: (list: string) => string;
  checked: string;
  datesHeading: string;
  thatNight: string;
  /** Detail for a close pass of the Moon, when the shared month wording leaves it empty. */
  moonNear: (deg: string) => string;
  bright: Record<Bright, string>;
  tipsHeading: string;
  tips: string;
  useBefore: string;
  chartLink: string;
  useMiddle: string;
  forecastLink: string;
  useAfter: string;
  credit: string;
  faqHeading: string;
  faq: Faq[];
}

const en: NightSkyMessages = {
  path: '/night-sky',
  metaTitle: 'Night sky this month',
  description:
    'What to see in the night sky this month from your place: planets after dark and before dawn, Moon phases and close passes, meteor showers and eclipses.',
  home: 'Home',
  skyCrumb: 'Sky',
  crumb: 'Night sky this month',
  title: 'Night sky this month',
  lede: 'What to look for this month from your place: which planets are up after dark and before dawn, the Moon’s phases and close passes, meteor showers and eclipses, worked out for where you are.',
  chooseMonth: 'Choose month',
  prevMonth: 'Previous month',
  nextMonth: 'Next month',
  working: 'Working out the sky for your place…',
  planetsHeading: (mo) => `Planets in ${mo}`,
  evening: 'In the evening',
  morning: 'Before dawn',
  eveningItem: (_n, b, d, a, c) => `, ${b}, ${d} at its highest (about ${a}° up), in ${c}`,
  morningItem: (_n, b, d, a, c) => `, ${b}, ${d}, about ${a}° up, in ${c}`,
  noEvening: 'No bright planets well placed in the evening.',
  noMorning: 'No bright planets well placed before dawn.',
  hidden: (l) => `Too close to the Sun or too low to see well this month: ${l}.`,
  checked: 'Checked in the middle of the month; planets shift slowly, so this holds for most of it.',
  datesHeading: 'Dates to watch',
  thatNight: 'that night',
  moonNear: (d) => `About ${d}° apart at the closest.`,
  bright: { brilliant: 'brilliant', veryBright: 'very bright', bright: 'bright', easy: 'easy to see', faint: 'faint but visible' },
  tipsHeading: 'Getting the most from it',
  tips: 'Give your eyes 15 to 20 minutes away from screens and lights. Planets shine steadily while stars twinkle, which is the quickest way to tell them apart. The “degrees up” figures are height above the horizon: your fist at arm’s length covers about 10°.',
  useBefore: 'Use the ',
  chartLink: 'star chart',
  useMiddle: ' to find anything on a given night, and the ',
  forecastLink: 'stargazing forecast',
  useAfter: ' for clear skies.',
  credit: 'Calculated with Astronomy Engine (VSOP87 planetary theory); no data is fetched for this page.',
  faqHeading: 'Questions people ask',
  faq: faqFor('/night-sky'),
};

const es: NightSkyMessages = {
  path: '/es/cielo-nocturno-este-mes',
  metaTitle: 'Cielo nocturno este mes: planetas, Luna y meteoros',
  description:
    'Qué ver en el cielo nocturno este mes desde tu lugar: planetas al anochecer y antes del amanecer, fases de la Luna, lluvias de estrellas y eclipses.',
  home: 'Inicio',
  skyCrumb: 'Cielo',
  crumb: 'Cielo nocturno este mes',
  title: 'El cielo nocturno este mes',
  lede: 'Qué buscar este mes desde tu lugar: qué planetas se ven al anochecer y antes del amanecer, las fases de la Luna y sus pasos cerca de los planetas, las lluvias de estrellas y los eclipses, calculado para donde estás.',
  chooseMonth: 'Elegir mes',
  prevMonth: 'Mes anterior',
  nextMonth: 'Mes siguiente',
  working: 'Calculando el cielo para tu lugar…',
  planetsHeading: (mo) => `Planetas en ${mo}`,
  evening: 'Al anochecer',
  morning: 'Antes del amanecer',
  eveningItem: (_n, b, d, a, c) => `, ${b}, ${d} en su punto más alto (a unos ${a}° de altura), en ${c}`,
  morningItem: (_n, b, d, a, c) => `, ${b}, ${d}, a unos ${a}° de altura, en ${c}`,
  noEvening: 'Ningún planeta brillante bien situado al anochecer.',
  noMorning: 'Ningún planeta brillante bien situado antes del amanecer.',
  hidden: (l) => `Demasiado cerca del Sol o demasiado bajos para verlos bien este mes: ${l}.`,
  checked: 'Calculado a mitad de mes; los planetas se mueven despacio, así que vale para casi todo el mes.',
  datesHeading: 'Fechas para mirar al cielo',
  thatNight: 'esa noche',
  moonNear: (d) => `A unos ${d}° en el momento de máximo acercamiento.`,
  bright: {
    brilliant: 'deslumbrante',
    veryBright: 'muy brillante',
    bright: 'brillante',
    easy: 'fácil de ver',
    faint: 'débil pero visible',
  },
  tipsHeading: 'Cómo sacarle el máximo partido',
  tips: 'Deja que tus ojos pasen de 15 a 20 minutos lejos de pantallas y luces. Los planetas brillan con luz fija y las estrellas titilan: es la forma más rápida de distinguirlos. Los grados de altura indican cuánto está sobre el horizonte: el puño con el brazo extendido cubre unos 10°.',
  useBefore: 'Usa el ',
  chartLink: 'mapa del cielo (en inglés)',
  useMiddle: ' para encontrar cualquier objeto en una noche concreta, y la ',
  forecastLink: 'previsión para observar el cielo (en inglés)',
  useAfter: ' para saber si habrá cielos despejados.',
  credit: 'Calculado con Astronomy Engine (teoría planetaria VSOP87); esta página no descarga ningún dato.',
  faqHeading: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Qué puedo ver en el cielo nocturno este mes?',
      a: 'Esta página recoge los planetas del cielo de la tarde y de la madrugada, las fases de la Luna, las lluvias de estrellas, los eclipses y los encuentros cercanos de los planetas de este mes.',
    },
    {
      q: '¿Qué es lo más brillante del cielo nocturno después de la Luna?',
      a: 'Venus, cuando está en el cielo. Le siguen Júpiter y, a veces, Marte. La estrella más brillante es Sirio.',
    },
  ],
};

const pt: NightSkyMessages = {
  path: '/pt/ceu-noturno-este-mes',
  metaTitle: 'Céu noturno este mês: planetas, Lua e meteoros',
  description:
    'O que ver no céu noturno este mês do seu lugar: planetas ao anoitecer e antes do amanhecer, fases da Lua, chuvas de meteoros e eclipses.',
  home: 'Início',
  skyCrumb: 'Céu',
  crumb: 'Céu noturno este mês',
  title: 'O céu noturno este mês',
  lede: 'O que procurar este mês do seu lugar: quais planetas aparecem ao anoitecer e antes do amanhecer, as fases da Lua e suas passagens perto dos planetas, as chuvas de meteoros e os eclipses, calculado para onde você está.',
  chooseMonth: 'Escolher mês',
  prevMonth: 'Mês anterior',
  nextMonth: 'Próximo mês',
  working: 'Calculando o céu para o seu lugar…',
  planetsHeading: (mo) => `Planetas em ${mo}`,
  evening: 'Ao anoitecer',
  morning: 'Antes do amanhecer',
  eveningItem: (_n, b, d, a, c) => `, ${b}, ${d} no ponto mais alto (a cerca de ${a}° de altura), em ${c}`,
  morningItem: (_n, b, d, a, c) => `, ${b}, ${d}, a cerca de ${a}° de altura, em ${c}`,
  noEvening: 'Nenhum planeta brilhante bem posicionado ao anoitecer.',
  noMorning: 'Nenhum planeta brilhante bem posicionado antes do amanhecer.',
  hidden: (l) => `Perto demais do Sol ou baixos demais para ver bem este mês: ${l}.`,
  checked: 'Calculado no meio do mês; os planetas se deslocam devagar, então vale para quase o mês todo.',
  datesHeading: 'Datas para observar',
  thatNight: 'naquela noite',
  moonNear: (d) => `Cerca de ${d}° de distância no momento mais próximo.`,
  bright: {
    brilliant: 'deslumbrante',
    veryBright: 'muito brilhante',
    bright: 'brilhante',
    easy: 'fácil de ver',
    faint: 'fraco, mas visível',
  },
  tipsHeading: 'Como aproveitar melhor',
  tips: 'Deixe os olhos de 15 a 20 minutos longe de telas e luzes. Os planetas brilham com luz firme, enquanto as estrelas cintilam: é o jeito mais rápido de diferenciá-los. Os graus de altura indicam quanto o objeto está acima do horizonte: o punho com o braço esticado cobre cerca de 10°.',
  useBefore: 'Use o ',
  chartLink: 'mapa do céu (em inglês)',
  useMiddle: ' para achar qualquer objeto numa noite específica, e a ',
  forecastLink: 'previsão para observação do céu (em inglês)',
  useAfter: ' para saber se o céu vai estar limpo.',
  credit: 'Calculado com Astronomy Engine (teoria planetária VSOP87); esta página não baixa nenhum dado.',
  faqHeading: 'Perguntas frequentes',
  faq: [
    {
      q: 'O que dá para ver no céu noturno este mês?',
      a: 'Esta página mostra os planetas no céu da noite e da madrugada, as fases da Lua, as chuvas de meteoros, os eclipses e os encontros próximos de planetas deste mês.',
    },
    {
      q: 'Qual é o objeto mais brilhante do céu noturno depois da Lua?',
      a: 'Vênus, quando está no céu. Depois vêm Júpiter e, às vezes, Marte. A estrela mais brilhante é Sirius.',
    },
  ],
};

const de: NightSkyMessages = {
  path: '/de/sternenhimmel-diesen-monat',
  metaTitle: 'Sternenhimmel diesen Monat: Planeten, Mond und Meteore',
  description:
    'Was Sie diesen Monat am Nachthimmel Ihres Ortes sehen: Planeten am Abend und vor der Dämmerung, Mondphasen und nahe Begegnungen, Meteorströme und Finsternisse.',
  home: 'Startseite',
  skyCrumb: 'Himmel',
  crumb: 'Sternenhimmel diesen Monat',
  title: 'Der Sternenhimmel diesen Monat',
  lede: 'Worauf Sie diesen Monat an Ihrem Ort achten können: welche Planeten abends und vor der Morgendämmerung zu sehen sind, die Mondphasen und die nahen Begegnungen des Mondes, Meteorströme und Finsternisse, berechnet für Ihren Standort.',
  chooseMonth: 'Monat wählen',
  prevMonth: 'Vorheriger Monat',
  nextMonth: 'Nächster Monat',
  working: 'Der Himmel wird für Ihren Ort berechnet…',
  planetsHeading: (mo) => `Planeten im ${mo}`,
  evening: 'Am Abend',
  morning: 'Vor der Morgendämmerung',
  eveningItem: (_n, b, d, a, c) => `, ${b}, am höchsten ${d} (etwa ${a}° hoch), im Sternbild ${c}`,
  morningItem: (_n, b, d, a, c) => `, ${b}, ${d}, etwa ${a}° hoch, im Sternbild ${c}`,
  noEvening: 'Am Abend ist kein heller Planet gut zu sehen.',
  noMorning: 'Vor der Morgendämmerung ist kein heller Planet gut zu sehen.',
  hidden: (l) => `Diesen Monat zu nah an der Sonne oder zu tief für eine gute Sicht: ${l}.`,
  checked: 'Für die Monatsmitte berechnet; die Planeten wandern langsam, es gilt also für den größten Teil des Monats.',
  datesHeading: 'Termine zum Vormerken',
  thatNight: 'in dieser Nacht',
  moonNear: (d) => `Bei größter Annäherung etwa ${d}° Abstand.`,
  bright: {
    brilliant: 'strahlend hell',
    veryBright: 'sehr hell',
    bright: 'hell',
    easy: 'gut zu sehen',
    faint: 'lichtschwach, aber sichtbar',
  },
  tipsHeading: 'So sehen Sie am meisten',
  tips: 'Gönnen Sie Ihren Augen 15 bis 20 Minuten ohne Bildschirme und Lampen. Planeten leuchten ruhig, Sterne funkeln: So lassen sie sich am schnellsten unterscheiden. Die Gradangaben sind die Höhe über dem Horizont: Die Faust am ausgestreckten Arm deckt etwa 10° ab.',
  useBefore: 'Mit der ',
  chartLink: 'Sternkarte (auf Englisch)',
  useMiddle: ' finden Sie alles in einer bestimmten Nacht; ob der Himmel klar wird, zeigt die ',
  forecastLink: 'Vorhersage für Sternbeobachter (auf Englisch)',
  useAfter: '.',
  credit: 'Berechnet mit Astronomy Engine (Planetentheorie VSOP87); diese Seite lädt keine Daten.',
  faqHeading: 'Häufige Fragen',
  faq: [
    {
      q: 'Was kann ich diesen Monat am Nachthimmel sehen?',
      a: 'Diese Seite nennt die Planeten am Abend- und Morgenhimmel, die Mondphasen, Meteorströme, Finsternisse und nahe Begegnungen von Planeten in diesem Monat.',
    },
    {
      q: 'Was ist nach dem Mond das hellste Objekt am Nachthimmel?',
      a: 'Die Venus, wenn sie zu sehen ist. Danach kommen Jupiter und zeitweise Mars. Der hellste Stern ist Sirius.',
    },
  ],
};

const fr: NightSkyMessages = {
  path: '/fr/ciel-du-mois',
  metaTitle: 'Ciel du mois : planètes, Lune et étoiles filantes',
  description:
    'Ce qu’on voit dans le ciel nocturne ce mois-ci depuis chez vous : planètes le soir et avant l’aube, phases de la Lune, étoiles filantes et éclipses.',
  home: 'Accueil',
  skyCrumb: 'Ciel',
  crumb: 'Ciel du mois',
  title: 'Le ciel nocturne ce mois-ci',
  lede: 'Ce qu’il faut regarder ce mois-ci depuis chez vous : les planètes visibles le soir et avant l’aube, les phases de la Lune et ses rapprochements avec les planètes, les étoiles filantes et les éclipses, calculés pour votre lieu.',
  chooseMonth: 'Choisir le mois',
  prevMonth: 'Mois précédent',
  nextMonth: 'Mois suivant',
  working: 'Calcul du ciel pour votre lieu…',
  planetsHeading: (mo) => `Planètes en ${mo}`,
  evening: 'Le soir',
  morning: 'Avant l’aube',
  eveningItem: (_n, b, d, a, c) => `, ${b}, ${d} au plus haut (environ ${a}° de hauteur), constellation : ${c}`,
  morningItem: (_n, b, d, a, c) => `, ${b}, ${d}, environ ${a}° de hauteur, constellation : ${c}`,
  noEvening: 'Aucune planète brillante bien placée le soir.',
  noMorning: 'Aucune planète brillante bien placée avant l’aube.',
  hidden: (l) => `Trop près du Soleil ou trop basses pour être bien vues ce mois-ci : ${l}.`,
  checked: 'Calculé au milieu du mois ; les planètes se déplacent lentement, c’est donc valable presque tout le mois.',
  datesHeading: 'Dates à retenir',
  thatNight: 'cette nuit-là',
  moonNear: (d) => `Environ ${d}° d’écart au plus près.`,
  bright: {
    brilliant: 'éclat éblouissant',
    veryBright: 'éclat très vif',
    bright: 'éclat vif',
    easy: 'facile à voir',
    faint: 'faible mais visible',
  },
  tipsHeading: 'Pour en profiter au mieux',
  tips: 'Laissez vos yeux 15 à 20 minutes loin des écrans et des lumières. Les planètes brillent d’une lumière fixe alors que les étoiles scintillent : c’est le moyen le plus rapide de les distinguer. Les degrés indiquent la hauteur au-dessus de l’horizon : le poing, bras tendu, couvre environ 10°.',
  useBefore: 'Utilisez la ',
  chartLink: 'carte du ciel (en anglais)',
  useMiddle: ' pour trouver n’importe quel astre un soir donné, et les ',
  forecastLink: 'prévisions d’observation (en anglais)',
  useAfter: ' pour savoir si le ciel sera dégagé.',
  credit: 'Calculé avec Astronomy Engine (théorie planétaire VSOP87) ; cette page ne télécharge aucune donnée.',
  faqHeading: 'Questions fréquentes',
  faq: [
    {
      q: 'Que peut-on voir dans le ciel nocturne ce mois-ci ?',
      a: 'Cette page donne les planètes du ciel du soir et du matin, les phases de la Lune, les étoiles filantes, les éclipses et les rapprochements de planètes du mois.',
    },
    {
      q: 'Quel est l’astre le plus brillant du ciel nocturne après la Lune ?',
      a: 'Vénus, quand elle est levée. Viennent ensuite Jupiter et, par moments, Mars. L’étoile la plus brillante est Sirius.',
    },
  ],
};

export const NIGHT_SKY_MESSAGES: Record<Locale, NightSkyMessages> = { en, es, pt, de, fr };
