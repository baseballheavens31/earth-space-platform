/** Past eclipses seen from my city (/past-eclipses and twins), worked out in the browser since 1950. */
import type { Locale } from '../locales';
import { faqFor, type Faq } from '../../lib/faqs';
import { atTime } from '../batches/t07Format';

type Kind = 'total' | 'annular' | 'partial' | 'penumbral';
type Body = 'solar' | 'lunar';

export interface PastEclipsesMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  eclipsesCrumb: string;
  crumb: string;
  title: string;
  lede: string;
  working: (years: number) => string;
  heading: (solar: number, lunar: number, place: string, since: number) => string;
  lastSolar: (date: string, kind: Kind, pct: string, peakUp: boolean) => string;
  lastLunar: (date: string, kind: Kind, lastTotal: string | null) => string;
  central: (list: { date: string; kind: Kind }[], join: (items: string[]) => string) => string;
  noCentral: (place: string, since: number) => string;
  nextLink: string;
  show: string;
  filters: { all: string; solar: string; lunar: string };
  /** The row heading: "Total solar eclipse, 83% of the Sun covered". */
  row: (kind: Kind, body: Body, pct: string) => string;
  /** How long totality or the ring lasted here. */
  centralLasted: (kind: Kind, spoken: string) => string;
  /** Times of a solar eclipse; null where the Sun was below the horizon at that moment. */
  solarTimes: (start: string | null, peak: { time: string; alt: number } | null, end: string | null) => string;
  lunarTotal: (spoken: string) => string;
  lunarPeak: (time: string, alt: number | null) => string;
  lunarPart: string;
  timesNote: (place: string, deviceZone: boolean) => string;
  rareHeading: string;
  rare: string;
  seeBefore: string;
  seeLink: string;
  seeAfter: string;
  credit: string;
  spoken: (seconds: number) => string;
  faqHeading: string;
  faq: Faq[];
}

const KIND_EN: Record<Kind, string> = { total: 'Total', annular: 'Annular', partial: 'Partial', penumbral: 'Penumbral' };

/** "4 minutes 9 seconds" and its translations, from words for one and for many of each unit. */
const speaker =
  (u: { h: [string, string]; m: [string, string]; s: [string, string] }, and: string) =>
  (seconds: number): string => {
    const h = Math.floor(seconds / 3600),
      m = Math.floor((seconds % 3600) / 60),
      s = seconds % 60;
    const unit = (n: number, w: [string, string]) => `${n} ${n === 1 ? w[0] : w[1]}`;
    if (h) return m ? `${unit(h, u.h)}${and}${unit(m, u.m)}` : unit(h, u.h);
    if (m) return s ? `${unit(m, u.m)}${and}${unit(s, u.s)}` : unit(m, u.m);
    return unit(s, u.s);
  };

const sentence = (parts: string[]) => {
  const t = parts.join(', ');
  return `${t.charAt(0).toUpperCase()}${t.slice(1)}.`;
};

const en: PastEclipsesMessages = {
  path: '/past-eclipses',
  metaTitle: 'Past eclipses seen from my city since 1950',
  description:
    'Every solar eclipse that reached your location and every lunar eclipse seen from it since 1950, with local times and how much of the Sun was covered.',
  home: 'Home',
  eclipsesCrumb: 'Eclipses',
  crumb: 'Past eclipses',
  title: 'Past eclipses seen from my city',
  lede: 'Every solar eclipse that touched your location and every lunar eclipse visible from it since 1950, with the local times, how much of the Sun was covered and how high it stood, from the one you might remember last year back to your grandparents’ day.',
  working: (y) => `Working out ${y} years of eclipses…`,
  heading: (s, l, p, y) => `${s} solar and ${l} lunar eclipses seen from ${p} since ${y}`,
  lastSolar: (d, k, p, up) =>
    `Last solar eclipse: ${d}, ${KIND_EN[k].toLowerCase()}, ${p} of the Sun covered${up ? '' : ' (at its greatest, below the horizon)'}.`,
  lastLunar: (d, k, t) => `Last lunar eclipse: ${d}, ${KIND_EN[k].toLowerCase()}${t ? `; last total lunar eclipse: ${t}` : ''}.`,
  central: (l) => `Total or annular solar eclipses here: ${l.map((t) => `${t.date} (${t.kind})`).join(', ')}.`,
  noCentral: (p, y) => `No total or annular solar eclipse has passed over ${p} since ${y}.`,
  nextLink: 'See the next eclipses',
  show: 'Show',
  filters: { all: 'All', solar: 'Solar', lunar: 'Lunar' },
  row: (k, b, p) => `${KIND_EN[k]} ${b} eclipse${b === 'solar' ? `, ${p} of the Sun covered` : ''}`,
  centralLasted: (k, s) => `${k === 'total' ? 'Totality' : 'The ring of fire'} lasted ${s} here.`,
  solarTimes: (st, pk, e) =>
    `${st ? `Began ${st}` : 'The Sun rose already eclipsed'}, ${pk ? `greatest at ${pk.time} with the Sun ${pk.alt}° up` : 'greatest while the Sun was still below the horizon'}, ${e ? `ended ${e}` : 'and the Sun set before it ended'}.`,
  lunarTotal: (s) => `Totality lasted ${s}.`,
  lunarPeak: (t, a) => (a !== null ? `Greatest at ${t}, Moon ${a}° up.` : `Greatest at ${t}, with the Moon below the horizon.`),
  lunarPart: 'The Moon rose or set during it, so only part could be seen.',
  timesNote: (p, dz) => `Times are local time in ${p}${dz ? ' (shown in your device’s time zone)' : ''}.`,
  rareHeading: 'How rare are they?',
  rare: 'Any one spot sees a partial solar eclipse every few years, but a total solar eclipse only about once every 375 years on average. Lunar eclipses are far easier to catch: anyone on the night side of Earth can see one, so most places see one every year or two.',
  seeBefore: 'See what is coming on ',
  seeLink: 'upcoming eclipses',
  seeAfter: '.',
  credit:
    'Computed in your browser with astronomy-engine, which matches NASA’s eclipse catalogue to within a couple of minutes. Solar eclipses count if any part of the Sun was covered while it was up; the share covered is at the moment of greatest eclipse. Lunar eclipses count if the Moon was up during the partial or total phase (for penumbral eclipses, the faint penumbral phase).',
  spoken: speaker({ h: ['hour', 'hours'], m: ['minute', 'minutes'], s: ['second', 'seconds'] }, ' '),
  faqHeading: 'Questions people ask',
  faq: faqFor('/past-eclipses'),
};

const ES_KIND: Record<Kind, string> = { total: 'total', annular: 'anular', partial: 'parcial', penumbral: 'penumbral' };
const es: PastEclipsesMessages = {
  path: '/es/eclipses-pasados',
  metaTitle: 'Eclipses pasados vistos desde mi ciudad desde 1950',
  description:
    'Todos los eclipses de Sol que llegaron a tu lugar y todos los eclipses de Luna visibles desde allí desde 1950, con la hora local y cuánto se cubrió el Sol.',
  home: 'Inicio',
  eclipsesCrumb: 'Eclipses',
  crumb: 'Eclipses pasados',
  title: 'Eclipses pasados vistos desde mi ciudad',
  lede: 'Todos los eclipses de Sol que alcanzaron tu lugar y todos los eclipses de Luna visibles desde allí desde 1950, con la hora local, cuánto se cubrió el Sol y a qué altura estaba: desde el que quizá recuerdes del año pasado hasta los de la época de tus abuelos.',
  working: (y) => `Calculando ${y} años de eclipses…`,
  heading: (s, l, p, y) =>
    `${s} ${s === 1 ? 'eclipse solar' : 'eclipses solares'} y ${l} ${l === 1 ? 'lunar' : 'lunares'} vistos desde ${p} desde ${y}`,
  lastSolar: (d, k, p, up) =>
    `Último eclipse de Sol: ${d}, ${ES_KIND[k]}, con el ${p} del Sol cubierto${up ? '' : ' (en su máximo, bajo el horizonte)'}.`,
  lastLunar: (d, k, t) => `Último eclipse de Luna: ${d}, ${ES_KIND[k]}${t ? `; último eclipse total de Luna: ${t}` : ''}.`,
  central: (l, j) => `Eclipses de Sol totales o anulares aquí: ${j(l.map((t) => `${t.date} (${ES_KIND[t.kind]})`))}.`,
  noCentral: (p, y) => `Ningún eclipse de Sol total ni anular ha pasado por ${p} desde ${y}.`,
  nextLink: 'Ver los próximos eclipses',
  show: 'Mostrar',
  filters: { all: 'Todos', solar: 'De Sol', lunar: 'De Luna' },
  row: (k, b, p) => (b === 'solar' ? `Eclipse solar ${ES_KIND[k]}, ${p} del Sol cubierto` : `Eclipse lunar ${ES_KIND[k]}`),
  centralLasted: (k, s) => `${k === 'total' ? 'La totalidad' : 'El anillo de fuego'} duró aquí ${s}.`,
  solarTimes: (st, pk, e) =>
    sentence([
      st ? `inicio ${atTime(st, 'es')}` : 'el Sol salió ya eclipsado',
      pk ? `máximo ${atTime(pk.time, 'es')} con el Sol a ${pk.alt}° de altura` : 'máximo con el Sol aún bajo el horizonte',
      e ? `fin ${atTime(e, 'es')}` : 'el Sol se puso antes del final',
    ]),
  lunarTotal: (s) => `La totalidad duró ${s}.`,
  lunarPeak: (t, a) =>
    a !== null ? `Máximo ${atTime(t, 'es')}, con la Luna a ${a}° de altura.` : `Máximo ${atTime(t, 'es')}, con la Luna bajo el horizonte.`,
  lunarPart: 'La Luna salió o se puso durante el eclipse, así que solo se vio una parte.',
  timesNote: (p, dz) => `Horas locales de ${p}${dz ? ' (en la zona horaria de tu dispositivo)' : ''}.`,
  rareHeading: '¿Son muy raros?',
  rare: 'Cualquier lugar ve un eclipse parcial de Sol cada pocos años, pero un eclipse total de Sol solo una vez cada 375 años de media. Los eclipses de Luna son mucho más fáciles de ver: cualquiera en el lado nocturno de la Tierra puede verlos, así que la mayoría de los lugares ve uno cada año o dos.',
  seeBefore: 'Mira lo que viene en ',
  seeLink: 'los próximos eclipses',
  seeAfter: '.',
  credit:
    'Calculado en tu navegador con astronomy-engine, que coincide con el catálogo de eclipses de la NASA con un margen de un par de minutos. Un eclipse de Sol cuenta si se cubrió alguna parte del Sol mientras estaba sobre el horizonte; la parte cubierta es la del momento de máximo eclipse. Un eclipse de Luna cuenta si la Luna estaba sobre el horizonte durante la fase parcial o total (en los penumbrales, durante la tenue fase penumbral).',
  spoken: speaker({ h: ['hora', 'horas'], m: ['minuto', 'minutos'], s: ['segundo', 'segundos'] }, ' y '),
  faqHeading: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Cuándo fue el último eclipse de Sol en mi ciudad?',
      a: 'Elige tu ciudad arriba para ver todos los eclipses de Sol vistos desde allí desde 1950, con la hora local del máximo, cuánto se cubrió el Sol y a qué altura estaba.',
    },
    {
      q: '¿Cada cuánto hay un eclipse total en el mismo lugar?',
      a: 'De media, aproximadamente una vez cada 375 años en un punto dado, aunque algunos lugares ven dos en pocos años y otros ninguno en más de mil años.',
    },
  ],
};

const PT_KIND: Record<Kind, string> = { total: 'total', annular: 'anular', partial: 'parcial', penumbral: 'penumbral' };
const pt: PastEclipsesMessages = {
  path: '/pt/eclipses-passados',
  metaTitle: 'Eclipses passados vistos da minha cidade desde 1950',
  description:
    'Todos os eclipses solares que chegaram ao seu lugar e todos os eclipses lunares visíveis dali desde 1950, com o horário local e quanto do Sol ficou coberto.',
  home: 'Início',
  eclipsesCrumb: 'Eclipses',
  crumb: 'Eclipses passados',
  title: 'Eclipses passados vistos da minha cidade',
  lede: 'Todos os eclipses solares que alcançaram o seu lugar e todos os eclipses lunares visíveis dali desde 1950, com o horário local, quanto do Sol ficou coberto e a que altura ele estava: do que você talvez lembre do ano passado até os do tempo dos seus avós.',
  working: (y) => `Calculando ${y} anos de eclipses…`,
  heading: (s, l, p, y) =>
    `${p}: ${s} ${s === 1 ? 'eclipse solar' : 'eclipses solares'} e ${l} ${l === 1 ? 'lunar' : 'lunares'} desde ${y}`,
  lastSolar: (d, k, p, up) =>
    `Último eclipse solar: ${d}, ${PT_KIND[k]}, com ${p} do Sol coberto${up ? '' : ' (no máximo, abaixo do horizonte)'}.`,
  lastLunar: (d, k, t) => `Último eclipse lunar: ${d}, ${PT_KIND[k]}${t ? `; último eclipse lunar total: ${t}` : ''}.`,
  central: (l, j) => `Eclipses solares totais ou anulares aqui: ${j(l.map((t) => `${t.date} (${PT_KIND[t.kind]})`))}.`,
  noCentral: (p, y) => `${p}: nenhum eclipse solar total ou anular passou por aqui desde ${y}.`,
  nextLink: 'Ver os próximos eclipses',
  show: 'Mostrar',
  filters: { all: 'Todos', solar: 'Solares', lunar: 'Lunares' },
  row: (k, b, p) => (b === 'solar' ? `Eclipse solar ${PT_KIND[k]}, ${p} do Sol coberto` : `Eclipse lunar ${PT_KIND[k]}`),
  centralLasted: (k, s) => `${k === 'total' ? 'A totalidade' : 'O anel de fogo'} durou ${s} aqui.`,
  solarTimes: (st, pk, e) =>
    sentence([
      st ? `início ${atTime(st, 'pt')}` : 'o Sol nasceu já eclipsado',
      pk ? `máximo ${atTime(pk.time, 'pt')}, com o Sol a ${pk.alt}° de altura` : 'máximo com o Sol ainda abaixo do horizonte',
      e ? `fim ${atTime(e, 'pt')}` : 'o Sol se pôs antes do fim',
    ]),
  lunarTotal: (s) => `A totalidade durou ${s}.`,
  lunarPeak: (t, a) =>
    a !== null ? `Máximo ${atTime(t, 'pt')}, com a Lua a ${a}° de altura.` : `Máximo ${atTime(t, 'pt')}, com a Lua abaixo do horizonte.`,
  lunarPart: 'A Lua nasceu ou se pôs durante o eclipse, então só deu para ver uma parte.',
  timesNote: (p, dz) => `Horários locais (${p})${dz ? ', no fuso horário do seu aparelho' : ''}.`,
  rareHeading: 'São raros?',
  rare: 'Qualquer lugar vê um eclipse solar parcial a cada poucos anos, mas um eclipse solar total só cerca de uma vez a cada 375 anos, em média. Os eclipses lunares são muito mais fáceis de ver: qualquer pessoa no lado noturno da Terra pode vê-los, então a maioria dos lugares vê um a cada um ou dois anos.',
  seeBefore: 'Veja o que vem aí em ',
  seeLink: 'próximos eclipses',
  seeAfter: '.',
  credit:
    'Calculado no seu navegador com astronomy-engine, que bate com o catálogo de eclipses da NASA com diferença de um ou dois minutos. Um eclipse solar conta se alguma parte do Sol ficou coberta enquanto ele estava acima do horizonte; a parte coberta é a do momento de máximo. Um eclipse lunar conta se a Lua estava acima do horizonte durante a fase parcial ou total (nos penumbrais, durante a fraca fase penumbral).',
  spoken: speaker({ h: ['hora', 'horas'], m: ['minuto', 'minutos'], s: ['segundo', 'segundos'] }, ' e '),
  faqHeading: 'Perguntas frequentes',
  faq: [
    {
      q: 'Quando foi o último eclipse solar na minha cidade?',
      a: 'Escolha sua cidade acima para ver todos os eclipses solares vistos dali desde 1950, com o horário local do máximo, quanto do Sol ficou coberto e a que altura ele estava.',
    },
    {
      q: 'Com que frequência acontece um eclipse total no mesmo lugar?',
      a: 'Em média, cerca de uma vez a cada 375 anos num mesmo ponto, embora alguns lugares vejam dois em poucos anos e outros nenhum por mais de mil anos.',
    },
  ],
};

const DE_SOLAR: Record<Kind, string> = {
  total: 'Totale Sonnenfinsternis',
  annular: 'Ringförmige Sonnenfinsternis',
  partial: 'Partielle Sonnenfinsternis',
  penumbral: 'Sonnenfinsternis',
};
const DE_LUNAR: Record<Kind, string> = {
  total: 'Totale Mondfinsternis',
  annular: 'Mondfinsternis',
  partial: 'Partielle Mondfinsternis',
  penumbral: 'Halbschatten-Mondfinsternis',
};
const DE_ADJ: Record<Kind, string> = { total: 'total', annular: 'ringförmig', partial: 'partiell', penumbral: 'Halbschattenfinsternis' };
const de: PastEclipsesMessages = {
  path: '/de/vergangene-finsternisse',
  metaTitle: 'Vergangene Finsternisse an meinem Ort seit 1950',
  description:
    'Jede Sonnenfinsternis, die Ihren Ort erreicht hat, und jede dort sichtbare Mondfinsternis seit 1950, mit Ortszeiten und wie viel von der Sonne bedeckt war.',
  home: 'Startseite',
  eclipsesCrumb: 'Finsternisse',
  crumb: 'Vergangene Finsternisse',
  title: 'Vergangene Finsternisse an meinem Ort',
  lede: 'Jede Sonnenfinsternis, die Ihren Ort erreicht hat, und jede dort sichtbare Mondfinsternis seit 1950, mit Ortszeiten, dem bedeckten Anteil der Sonne und ihrer Höhe: von der, an die Sie sich vielleicht aus dem letzten Jahr erinnern, bis zurück in die Zeit Ihrer Großeltern.',
  working: (y) => `${y} Jahre Finsternisse werden berechnet…`,
  heading: (s, l, p, y) =>
    `${s} ${s === 1 ? 'Sonnenfinsternis' : 'Sonnenfinsternisse'} und ${l} ${l === 1 ? 'Mondfinsternis' : 'Mondfinsternisse'} seit ${y}, von ${p} aus gesehen`,
  lastSolar: (d, k, p, up) =>
    `Letzte Sonnenfinsternis: ${d}, ${DE_ADJ[k]}, ${p} der Sonne bedeckt${up ? '' : ' (im Maximum unter dem Horizont)'}.`,
  lastLunar: (d, k, t) => `Letzte Mondfinsternis: ${d}, ${DE_ADJ[k]}${t ? `; letzte totale Mondfinsternis: ${t}` : ''}.`,
  central: (l, j) => `Totale oder ringförmige Sonnenfinsternisse hier: ${j(l.map((t) => `${t.date} (${DE_ADJ[t.kind]})`))}.`,
  noCentral: (p, y) => `Seit ${y} ist keine totale oder ringförmige Sonnenfinsternis über ${p} gezogen.`,
  nextLink: 'Die nächsten Finsternisse',
  show: 'Anzeigen',
  filters: { all: 'Alle', solar: 'Sonne', lunar: 'Mond' },
  row: (k, b, p) => (b === 'solar' ? `${DE_SOLAR[k]}, ${p} der Sonne bedeckt` : DE_LUNAR[k]),
  centralLasted: (k, s) => `${k === 'total' ? 'Die Totalität' : 'Der Feuerring'} dauerte hier ${s}.`,
  solarTimes: (st, pk, e) =>
    sentence([
      st ? `Beginn um ${st} Uhr` : 'die Sonne ging bereits verfinstert auf',
      pk ? `Maximum um ${pk.time} Uhr bei ${pk.alt}° Sonnenhöhe` : 'Maximum, als die Sonne noch unter dem Horizont stand',
      e ? `Ende um ${e} Uhr` : 'die Sonne ging vor dem Ende unter',
    ]),
  lunarTotal: (s) => `Die Totalität dauerte ${s}.`,
  lunarPeak: (t, a) =>
    a !== null ? `Maximum um ${t} Uhr, der Mond stand ${a}° hoch.` : `Maximum um ${t} Uhr, der Mond stand unter dem Horizont.`,
  lunarPart: 'Der Mond ging währenddessen auf oder unter, deshalb war nur ein Teil zu sehen.',
  timesNote: (p, dz) => `Ortszeit in ${p}${dz ? ' (in der Zeitzone Ihres Geräts)' : ''}.`,
  rareHeading: 'Wie selten sind sie?',
  rare: 'Jeder Ort sieht alle paar Jahre eine partielle Sonnenfinsternis, eine totale aber im Mittel nur etwa alle 375 Jahre. Mondfinsternisse sind viel leichter zu erleben: Jeder auf der Nachtseite der Erde kann sie sehen, daher sieht man an den meisten Orten alle ein bis zwei Jahre eine.',
  seeBefore: 'Was als Nächstes kommt, zeigt die Seite ',
  seeLink: 'kommende Finsternisse',
  seeAfter: '.',
  credit:
    'In Ihrem Browser mit astronomy-engine berechnet; die Ergebnisse stimmen bis auf ein, zwei Minuten mit dem Finsterniskatalog der NASA überein. Eine Sonnenfinsternis zählt, wenn ein Teil der Sonne bedeckt war, während sie über dem Horizont stand; der bedeckte Anteil gilt für den Moment der größten Verfinsterung. Eine Mondfinsternis zählt, wenn der Mond während der partiellen oder totalen Phase über dem Horizont stand (bei Halbschattenfinsternissen während der schwachen Halbschattenphase).',
  spoken: speaker({ h: ['Stunde', 'Stunden'], m: ['Minute', 'Minuten'], s: ['Sekunde', 'Sekunden'] }, ' und '),
  faqHeading: 'Häufige Fragen',
  faq: [
    {
      q: 'Wann war die letzte Sonnenfinsternis in meiner Stadt?',
      a: 'Wählen Sie oben Ihre Stadt: Sie sehen jede Sonnenfinsternis, die dort seit 1950 zu sehen war, mit der Ortszeit des Maximums, dem bedeckten Anteil der Sonne und ihrer Höhe.',
    },
    {
      q: 'Wie oft gibt es am selben Ort eine totale Sonnenfinsternis?',
      a: 'Im Mittel etwa alle 375 Jahre an einem bestimmten Punkt, wobei manche Orte zwei innerhalb weniger Jahre erleben und andere über tausend Jahre keine.',
    },
  ],
};

const FR_KIND: Record<Kind, string> = { total: 'totale', annular: 'annulaire', partial: 'partielle', penumbral: 'pénombrale' };
const fr: PastEclipsesMessages = {
  path: '/fr/eclipses-passees',
  metaTitle: 'Éclipses passées vues depuis ma ville depuis 1950',
  description:
    'Toutes les éclipses de Soleil qui ont atteint votre lieu et toutes les éclipses de Lune visibles depuis 1950, avec les heures locales et la part du Soleil cachée.',
  home: 'Accueil',
  eclipsesCrumb: 'Éclipses',
  crumb: 'Éclipses passées',
  title: 'Éclipses passées vues depuis ma ville',
  lede: 'Toutes les éclipses de Soleil qui ont touché votre lieu et toutes les éclipses de Lune visibles depuis chez vous depuis 1950, avec les heures locales, la part du Soleil cachée et sa hauteur : de celle dont vous vous souvenez peut-être l’an dernier jusqu’à l’époque de vos grands-parents.',
  working: (y) => `Calcul de ${y} ans d’éclipses…`,
  heading: (s, l, p, y) =>
    `${p} : ${s} ${s === 1 ? 'éclipse de Soleil' : 'éclipses de Soleil'} et ${l} ${l === 1 ? 'éclipse de Lune' : 'éclipses de Lune'} depuis ${y}`,
  lastSolar: (d, k, p, up) =>
    `Dernière éclipse de Soleil : ${d}, ${FR_KIND[k]}, ${p} du Soleil caché${up ? '' : ' (au maximum, sous l’horizon)'}.`,
  lastLunar: (d, k, t) => `Dernière éclipse de Lune : ${d}, ${FR_KIND[k]}${t ? ` ; dernière éclipse totale de Lune : ${t}` : ''}.`,
  central: (l, j) => `Éclipses de Soleil totales ou annulaires ici : ${j(l.map((t) => `${t.date} (${FR_KIND[t.kind]})`))}.`,
  noCentral: (p, y) => `Aucune éclipse de Soleil totale ou annulaire n’est passée sur ${p} depuis ${y}.`,
  nextLink: 'Voir les prochaines éclipses',
  show: 'Afficher',
  filters: { all: 'Toutes', solar: 'Soleil', lunar: 'Lune' },
  row: (k, b, p) => (b === 'solar' ? `Éclipse de Soleil ${FR_KIND[k]}, ${p} du Soleil caché` : `Éclipse de Lune ${FR_KIND[k]}`),
  centralLasted: (k, s) => `${k === 'total' ? 'La totalité' : 'L’anneau de feu'} a duré ${s} ici.`,
  solarTimes: (st, pk, e) =>
    sentence([
      st ? `début à ${st}` : 'le Soleil s’est levé déjà éclipsé',
      pk ? `maximum à ${pk.time}, Soleil à ${pk.alt}° de hauteur` : 'maximum alors que le Soleil était encore sous l’horizon',
      e ? `fin à ${e}` : 'le Soleil s’est couché avant la fin',
    ]),
  lunarTotal: (s) => `La totalité a duré ${s}.`,
  lunarPeak: (t, a) => (a !== null ? `Maximum à ${t}, Lune à ${a}° de hauteur.` : `Maximum à ${t}, Lune sous l’horizon.`),
  lunarPart: 'La Lune s’est levée ou couchée pendant l’éclipse : on n’en a vu qu’une partie.',
  timesNote: (p, dz) => `Heures locales (${p})${dz ? ' (dans le fuseau horaire de votre appareil)' : ''}.`,
  rareHeading: 'Sont-elles rares ?',
  rare: 'Un lieu donné voit une éclipse partielle de Soleil tous les quelques ans, mais une éclipse totale seulement une fois tous les 375 ans environ, en moyenne. Les éclipses de Lune sont bien plus faciles à voir : tout le monde sur la face nocturne de la Terre peut en profiter, si bien que la plupart des lieux en voient une tous les un ou deux ans.',
  seeBefore: 'Ce qui arrive : ',
  seeLink: 'prochaines éclipses',
  seeAfter: '.',
  credit:
    'Calculé dans votre navigateur avec astronomy-engine, qui concorde avec le catalogue d’éclipses de la NASA à une ou deux minutes près. Une éclipse de Soleil compte si une partie du Soleil a été cachée pendant qu’il était levé ; la part cachée est celle du maximum. Une éclipse de Lune compte si la Lune était levée pendant la phase partielle ou totale (pour les éclipses pénombrales, pendant la faible phase de pénombre).',
  spoken: speaker({ h: ['heure', 'heures'], m: ['minute', 'minutes'], s: ['seconde', 'secondes'] }, ' et '),
  faqHeading: 'Questions fréquentes',
  faq: [
    {
      q: 'Quand a eu lieu la dernière éclipse de Soleil dans ma ville ?',
      a: 'Choisissez votre ville ci-dessus pour voir toutes les éclipses de Soleil visibles depuis 1950, avec l’heure locale du maximum, la part du Soleil cachée et sa hauteur.',
    },
    {
      q: 'Tous les combien y a-t-il une éclipse totale au même endroit ?',
      a: 'En moyenne environ une fois tous les 375 ans en un point donné, même si certains lieux en voient deux en quelques années et d’autres aucune pendant plus de mille ans.',
    },
  ],
};

export const PAST_ECLIPSES_MESSAGES: Record<Locale, PastEclipsesMessages> = { en, es, pt, de, fr };
