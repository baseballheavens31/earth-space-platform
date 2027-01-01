/** What was the Moon on my birthday? (/moon-phase-on-my-birthday and twins), worked out in the browser. */
import type { Locale } from '../locales';
import { faqFor, type Faq } from '../../lib/faqs';

type Kind = 'new' | 'full';
/** One side of the date: `days` from the date to the phase (negative: the phase came first). */
type Side = { days: number; kind: Kind; date: string };

export interface MoonBirthdayMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  calendarCrumb: string;
  crumb: string;
  title: string;
  lede: string;
  dateLabel: string;
  picLabel: string;
  heading: (date: string, phase: string) => string;
  lit: (pct: string, age: string, waxing: boolean) => string;
  around: (before: Side, after: Side) => string;
  distance: (km: string, mi: string, vs: string) => string;
  nearAverage: string;
  closer: (km: string) => string;
  farther: (km: string) => string;
  returns: (years: string) => string;
  since: (n: number, shown: string) => string;
  yearsHeading: string;
  yearsCaption: string;
  colYear: string;
  colPhase: string;
  colLit: string;
  /** Shown after the year when a 29 February birthday falls on 28 February. */
  feb28: (day: string) => string;
  invalid: string;
  whyHeading: string;
  why1: string;
  why2Before: string;
  why2Link: string;
  why2After: string;
  credit: string;
  faqHeading: string;
  faq: Faq[];
}

const enDays = (x: number) => {
  const n = Math.round(Math.abs(x));
  return n === 0 ? 'the same day as' : `${n} day${n === 1 ? '' : 's'} ${x < 0 ? 'after' : 'before'}`;
};

const en: MoonBirthdayMessages = {
  path: '/moon-phase-on-my-birthday',
  metaTitle: 'What was the Moon phase on my birthday?',
  description:
    'The Moon\u2019s phase on any date from 1700 to 2200, how much was lit, the nearest full and new Moon, and the Moon on your next ten birthdays.',
  home: 'Home',
  calendarCrumb: 'Moon calendar',
  crumb: 'Moon on your birthday',
  title: 'What was the Moon phase on my birthday?',
  lede: 'Enter any date from 1700 to 2200 to see the Moon’s phase that day, how much of it was lit, and the coming birthdays when the same Moon returns.',
  dateLabel: 'Your birthday, or any date',
  picLabel: 'The Moon’s phase on that date',
  heading: (d, p) => `${d}: ${p}`,
  lit: (p, a, w) => `${p} lit, ${a} days after new Moon, ${w ? 'growing' : 'shrinking'}.`,
  around: (b, a) => `Born ${enDays(b.days)} the ${b.kind} Moon of ${b.date}, and ${enDays(a.days)} the ${a.kind} Moon of ${a.date}.`,
  distance: (km, mi, vs) => `The Moon was ${km} km (${mi} miles) away, ${vs}.`,
  nearAverage: 'close to its average distance',
  closer: (km) => `${km} km closer than average`,
  farther: (km) => `${km} km farther than average`,
  returns: (y) => `The same Moon returns on your birthday in ${y}.`,
  since: (_n, s) => `About ${s} full Moons have passed since then.`,
  yearsHeading: 'The Moon on your next birthdays',
  yearsCaption: 'Moon phase on each birthday for the next ten years',
  colYear: 'Year',
  colPhase: 'Phase',
  colLit: 'Lit',
  feb28: () => ' (Feb 28)',
  invalid: 'Enter a full date between 1700 and 2200.',
  whyHeading: 'Why the Moon on your birthday changes',
  why1: 'The Moon goes through its phases every 29.5 days, which does not fit neatly into a 365-day year: twelve lunar months come up about 11 days short. So the phase on your birthday shifts each year, and only lines up again after 19 years, a pattern the ancient Greeks called the Metonic cycle.',
  why2Before:
    'The phase is worked out for midday UTC; near a changeover the phase name can differ by a day depending on where you were born. See every phase this month on the ',
  why2Link: 'moon calendar',
  why2After: '.',
  credit: 'Computed in your browser with astronomy-engine. Nothing you enter is sent anywhere.',
  faqHeading: 'Questions people ask',
  faq: faqFor('/moon-phase-on-my-birthday'),
};

const esSide = (s: Side) => {
  const n = Math.round(Math.abs(s.days));
  const moon = s.kind === 'new' ? 'luna nueva' : 'luna llena';
  if (n === 0) return `el mismo día de la ${moon} del ${s.date}`;
  return `${n} ${n === 1 ? 'día' : 'días'} ${s.days < 0 ? 'después' : 'antes'} de la ${moon} del ${s.date}`;
};

const es: MoonBirthdayMessages = {
  path: '/es/fase-lunar-de-mi-cumpleanos',
  metaTitle: 'Fase lunar de mi cumpleaños: ¿qué luna había cuando nací?',
  description:
    'La fase de la Luna en cualquier fecha de 1700 a 2200, cuánto estaba iluminada, la luna llena y la luna nueva más cercanas y la Luna en tus próximos diez cumpleaños.',
  home: 'Inicio',
  calendarCrumb: 'Calendario lunar',
  crumb: 'La Luna de tu cumpleaños',
  title: '¿Qué luna había el día de mi cumpleaños?',
  lede: 'Escribe cualquier fecha entre 1700 y 2200 para ver la fase de la Luna ese día, cuánto estaba iluminada y en qué cumpleaños volverá la misma Luna.',
  dateLabel: 'Tu fecha de nacimiento o cualquier otra fecha',
  picLabel: 'La fase de la Luna en esa fecha',
  heading: (d, p) => `${d}: ${p.toLowerCase()}`,
  lit: (p, a, w) => `Iluminada al ${p}, ${a} días después de la luna nueva, ${w ? 'en fase creciente' : 'en fase menguante'}.`,
  around: (b, a) => `Esta fecha cae ${esSide(b)} y ${esSide(a)}.`,
  distance: (km, mi, vs) => `La Luna estaba a ${km} km (${mi} millas), ${vs}.`,
  nearAverage: 'cerca de su distancia media',
  closer: (km) => `${km} km más cerca que la media`,
  farther: (km) => `${km} km más lejos que la media`,
  returns: (y) => `La misma Luna volverá en tu cumpleaños en ${y}.`,
  since: (n, s) => (n === 1 ? 'Desde entonces ha habido alrededor de 1 luna llena.' : `Desde entonces ha habido unas ${s} lunas llenas.`),
  yearsHeading: 'La Luna en tus próximos cumpleaños',
  yearsCaption: 'Fase de la Luna en cada cumpleaños de los próximos diez años',
  colYear: 'Año',
  colPhase: 'Fase',
  colLit: 'Iluminada',
  feb28: (d) => ` (${d})`,
  invalid: 'Escribe una fecha completa entre 1700 y 2200.',
  whyHeading: 'Por qué cambia la Luna de tu cumpleaños',
  why1: 'La Luna completa sus fases cada 29,5 días, algo que no encaja con un año de 365 días: doce meses lunares se quedan unos 11 días cortos. Por eso la fase de tu cumpleaños cambia cada año y solo vuelve a coincidir al cabo de 19 años, un ciclo que los antiguos griegos llamaron ciclo metónico.',
  why2Before:
    'La fase se calcula para el mediodía UTC; cerca de un cambio de fase, el nombre puede variar un día según dónde naciste. Mira todas las fases de este mes en el ',
  why2Link: 'calendario lunar',
  why2After: '.',
  credit: 'Calculado en tu navegador con astronomy-engine. Lo que escribes no se envía a ningún sitio.',
  faqHeading: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Qué fase tenía la Luna el día que nací?',
      a: 'Escribe tu fecha de nacimiento arriba: verás la fase, qué parte de la Luna estaba iluminada y la próxima vez que tu cumpleaños caerá en la misma fase.',
    },
    {
      q: '¿Cuándo volverá mi cumpleaños a tener la misma fase lunar?',
      a: 'Normalmente al cabo de 19 años. El ciclo metónico de 19 años equivale casi exactamente a 235 meses lunares, así que la fase de la Luna se repite casi en la misma fecha del calendario.',
    },
    {
      q: '¿Había luna llena cuando nací?',
      a: 'Escribe tu fecha de nacimiento: la página da el nombre de la fase y a cuántos días estabas de la luna llena y de la luna nueva más cercanas. La luna llena solo ocurre aproximadamente un día de cada 29, así que la mayoría de los cumpleaños caen en otra fase.',
    },
  ],
};

const ptSide = (s: Side) => {
  const n = Math.round(Math.abs(s.days));
  const moon = s.kind === 'new' ? 'lua nova' : 'lua cheia';
  if (n === 0) return `no mesmo dia da ${moon} de ${s.date}`;
  return `${n} ${n === 1 ? 'dia' : 'dias'} ${s.days < 0 ? 'depois' : 'antes'} da ${moon} de ${s.date}`;
};

const pt: MoonBirthdayMessages = {
  path: '/pt/fase-da-lua-no-dia-que-nasci',
  metaTitle: 'Fase da lua no dia que nasci: qual era a Lua no meu aniversário?',
  description:
    'A fase da Lua em qualquer data de 1700 a 2200, quanto dela estava iluminado, a lua cheia e a lua nova mais próximas e a Lua nos seus próximos dez aniversários.',
  home: 'Início',
  calendarCrumb: 'Calendário lunar',
  crumb: 'A Lua do seu aniversário',
  title: 'Qual era a Lua no dia do meu aniversário?',
  lede: 'Digite qualquer data entre 1700 e 2200 para ver a fase da Lua naquele dia, quanto dela estava iluminado e em quais aniversários a mesma Lua vai voltar.',
  dateLabel: 'Sua data de nascimento ou qualquer outra data',
  picLabel: 'A fase da Lua nessa data',
  heading: (d, p) => `${d}: ${p.toLowerCase()}`,
  lit: (p, a, w) => `${p} iluminada, ${a} dias depois da lua nova, ${w ? 'em fase crescente' : 'em fase minguante'}.`,
  around: (b, a) => `Essa data cai ${ptSide(b)} e ${ptSide(a)}.`,
  distance: (km, _mi, vs) => `A Lua estava a ${km} km, ${vs}.`,
  nearAverage: 'perto da sua distância média',
  closer: (km) => `${km} km mais perto que a média`,
  farther: (km) => `${km} km mais longe que a média`,
  returns: (y) => `A mesma Lua volta no seu aniversário em ${y}.`,
  since: (n, s) => (n === 1 ? 'Desde então houve cerca de 1 lua cheia.' : `Desde então houve cerca de ${s} luas cheias.`),
  yearsHeading: 'A Lua nos seus próximos aniversários',
  yearsCaption: 'Fase da Lua em cada aniversário nos próximos dez anos',
  colYear: 'Ano',
  colPhase: 'Fase',
  colLit: 'Iluminada',
  feb28: (d) => ` (${d})`,
  invalid: 'Digite uma data completa entre 1700 e 2200.',
  whyHeading: 'Por que a Lua do seu aniversário muda',
  why1: 'A Lua passa por todas as fases a cada 29,5 dias, o que não cabe certinho num ano de 365 dias: doze meses lunares ficam cerca de 11 dias mais curtos. Por isso a fase do seu aniversário muda a cada ano e só volta a coincidir depois de 19 anos, um ciclo que os gregos antigos chamaram de ciclo metônico.',
  why2Before:
    'A fase é calculada para o meio-dia UTC; perto de uma troca de fase, o nome pode mudar em um dia conforme o lugar onde você nasceu. Veja todas as fases deste mês no ',
  why2Link: 'calendário lunar',
  why2After: '.',
  credit: 'Calculado no seu navegador com astronomy-engine. Nada do que você digita é enviado.',
  faqHeading: 'Perguntas frequentes',
  faq: [
    {
      q: 'Qual era a fase da Lua no dia em que eu nasci?',
      a: 'Digite sua data de nascimento acima para ver a fase, quanto da Lua estava iluminado e a próxima vez que seu aniversário vai cair na mesma fase.',
    },
    {
      q: 'Quando meu aniversário vai ter a mesma fase da Lua de novo?',
      a: 'Normalmente depois de 19 anos. O ciclo metônico de 19 anos equivale quase exatamente a 235 meses lunares, então a fase da Lua se repete quase na mesma data do calendário.',
    },
    {
      q: 'Era lua cheia quando eu nasci?',
      a: 'Digite sua data de nascimento: a página mostra o nome da fase e quantos dias você nasceu antes ou depois da lua cheia e da lua nova mais próximas. A lua cheia acontece em apenas cerca de um dia a cada 29, então a maioria dos aniversários cai em outra fase.',
    },
  ],
};

const deSide = (s: Side) => {
  const n = Math.round(Math.abs(s.days));
  if (n === 0) return `auf den Tag des ${s.kind === 'new' ? 'Neumonds' : 'Vollmonds'} vom ${s.date}`;
  return `${n} ${n === 1 ? 'Tag' : 'Tage'} ${s.days < 0 ? 'nach dem' : 'vor dem'} ${s.kind === 'new' ? 'Neumond' : 'Vollmond'} vom ${s.date}`;
};

const de: MoonBirthdayMessages = {
  path: '/de/mondphase-geburtstag',
  metaTitle: 'Mondphase am Geburtstag: Welcher Mond war, als ich geboren wurde?',
  description:
    'Die Mondphase an jedem Datum von 1700 bis 2200, wie viel beleuchtet war, der nächste Voll- und Neumond und der Mond an Ihren nächsten zehn Geburtstagen.',
  home: 'Startseite',
  calendarCrumb: 'Mondkalender',
  crumb: 'Mond am Geburtstag',
  title: 'Welcher Mond war an meinem Geburtstag?',
  lede: 'Geben Sie ein beliebiges Datum zwischen 1700 und 2200 ein: Sie sehen die Mondphase an diesem Tag, wie viel vom Mond beleuchtet war und an welchen Geburtstagen derselbe Mond wiederkehrt.',
  dateLabel: 'Ihr Geburtstag oder ein anderes Datum',
  picLabel: 'Die Mondphase an diesem Datum',
  heading: (d, p) => `${d}: ${p}`,
  lit: (p, a, w) => `${p} beleuchtet, ${a} Tage nach Neumond, ${w ? 'zunehmend' : 'abnehmend'}.`,
  around: (b, a) => `Das Datum fällt ${deSide(b)} und ${deSide(a)}.`,
  distance: (km, _mi, vs) => `Der Mond war ${km} km entfernt, ${vs}.`,
  nearAverage: 'etwa so weit wie im Mittel',
  closer: (km) => `${km} km näher als im Mittel`,
  farther: (km) => `${km} km weiter als im Mittel`,
  returns: (y) => `Derselbe Mond kehrt an Ihrem Geburtstag in diesen Jahren wieder: ${y}.`,
  since: (n, s) => (n === 1 ? 'Seitdem gab es etwa 1 Vollmond.' : `Seitdem gab es etwa ${s} Vollmonde.`),
  yearsHeading: 'Der Mond an Ihren nächsten Geburtstagen',
  yearsCaption: 'Mondphase an jedem Geburtstag der nächsten zehn Jahre',
  colYear: 'Jahr',
  colPhase: 'Phase',
  colLit: 'Beleuchtet',
  feb28: (d) => ` (${d})`,
  invalid: 'Geben Sie ein vollständiges Datum zwischen 1700 und 2200 ein.',
  whyHeading: 'Warum sich der Mond an Ihrem Geburtstag ändert',
  why1: 'Der Mond durchläuft seine Phasen alle 29,5 Tage, und das passt nicht glatt in ein Jahr mit 365 Tagen: Zwölf Mondmonate sind etwa 11 Tage kürzer. Deshalb verschiebt sich die Phase an Ihrem Geburtstag jedes Jahr und stimmt erst nach 19 Jahren wieder überein, ein Muster, das die alten Griechen Meton-Zyklus nannten.',
  why2Before:
    'Die Phase wird für 12 Uhr mittags UTC berechnet; nahe einem Phasenwechsel kann der Name je nach Geburtsort um einen Tag abweichen. Alle Phasen dieses Monats finden Sie im ',
  why2Link: 'Mondkalender',
  why2After: '.',
  credit: 'In Ihrem Browser mit astronomy-engine berechnet. Ihre Eingaben werden nirgendwohin gesendet.',
  faqHeading: 'Häufige Fragen',
  faq: [
    {
      q: 'Welche Mondphase war an dem Tag, an dem ich geboren wurde?',
      a: 'Geben Sie oben Ihr Geburtsdatum ein: Sie sehen die Phase, wie viel vom Mond beleuchtet war und wann Ihr Geburtstag das nächste Mal auf dieselbe Phase fällt.',
    },
    {
      q: 'Wann hat mein Geburtstag wieder dieselbe Mondphase?',
      a: 'Meist nach 19 Jahren. Der Meton-Zyklus von 19 Jahren entspricht fast genau 235 Mondmonaten, daher wiederholt sich die Mondphase fast am selben Kalenderdatum.',
    },
    {
      q: 'War Vollmond, als ich geboren wurde?',
      a: 'Geben Sie Ihr Geburtsdatum ein: Die Seite nennt die Phase und wie viele Tage Sie vor oder nach dem nächsten Voll- und Neumond geboren wurden. Vollmond ist nur an etwa einem von 29 Tagen, deshalb fallen die meisten Geburtstage auf eine andere Phase.',
    },
  ],
};

const frSide = (s: Side) => {
  const n = Math.round(Math.abs(s.days));
  const moon = s.kind === 'new' ? 'nouvelle lune' : 'pleine lune';
  if (n === 0) return `le jour même de la ${moon} du ${s.date}`;
  return `${n} ${n === 1 ? 'jour' : 'jours'} ${s.days < 0 ? 'après' : 'avant'} la ${moon} du ${s.date}`;
};

const fr: MoonBirthdayMessages = {
  path: '/fr/phase-de-la-lune-a-ma-naissance',
  metaTitle: 'Phase de la lune à ma naissance : quelle lune le jour J ?',
  description:
    'La phase de la Lune à toute date de 1700 à 2200, la part éclairée, les pleine et nouvelle lunes les plus proches et la Lune à vos dix prochains anniversaires.',
  home: 'Accueil',
  calendarCrumb: 'Calendrier lunaire',
  crumb: 'La Lune de votre anniversaire',
  title: 'Quelle était la Lune le jour de ma naissance ?',
  lede: 'Saisissez une date entre 1700 et 2200 pour voir la phase de la Lune ce jour-là, la part éclairée et les anniversaires où la même Lune reviendra.',
  dateLabel: 'Votre date de naissance, ou une autre date',
  picLabel: 'La phase de la Lune à cette date',
  heading: (d, p) => `${d} : ${p.toLowerCase()}`,
  lit: (p, a, w) => `Éclairée à ${p}, ${a} jours après la nouvelle lune, ${w ? 'croissante' : 'décroissante'}.`,
  around: (b, a) => `Cette date tombe ${frSide(b)} et ${frSide(a)}.`,
  distance: (km, _mi, vs) => `La Lune était à ${km} km, ${vs}.`,
  nearAverage: 'près de sa distance moyenne',
  closer: (km) => `${km} km plus près que la moyenne`,
  farther: (km) => `${km} km plus loin que la moyenne`,
  returns: (y) => `La même Lune reviendra le jour de votre anniversaire en ${y}.`,
  since: (n, s) => (n === 1 ? 'Depuis, il y a eu environ 1 pleine lune.' : `Depuis, il y a eu environ ${s} pleines lunes.`),
  yearsHeading: 'La Lune à vos prochains anniversaires',
  yearsCaption: 'Phase de la Lune à chaque anniversaire des dix prochaines années',
  colYear: 'Année',
  colPhase: 'Phase',
  colLit: 'Éclairée',
  feb28: (d) => ` (${d})`,
  invalid: 'Saisissez une date complète entre 1700 et 2200.',
  whyHeading: 'Pourquoi la Lune de votre anniversaire change',
  why1: 'La Lune parcourt ses phases en 29,5 jours, ce qui ne tombe pas juste dans une année de 365 jours : douze mois lunaires font environ 11 jours de moins. La phase de votre anniversaire se décale donc chaque année et ne revient qu’au bout de 19 ans, un cycle que les Grecs anciens appelaient le cycle de Méton.',
  why2Before:
    'La phase est calculée pour midi UTC ; près d’un changement de phase, son nom peut varier d’un jour selon votre lieu de naissance. Toutes les phases de ce mois sont dans le ',
  why2Link: 'calendrier lunaire',
  why2After: '.',
  credit: 'Calculé dans votre navigateur avec astronomy-engine. Rien de ce que vous saisissez n’est envoyé.',
  faqHeading: 'Questions fréquentes',
  faq: [
    {
      q: 'Quelle était la phase de la Lune le jour de ma naissance ?',
      a: 'Saisissez votre date de naissance ci-dessus : vous verrez la phase, la part de la Lune éclairée et la prochaine fois que votre anniversaire tombera sur la même phase.',
    },
    {
      q: 'Quand mon anniversaire retrouvera-t-il la même phase de la Lune ?',
      a: 'En général au bout de 19 ans. Le cycle de Méton de 19 ans correspond presque exactement à 235 mois lunaires : la phase de la Lune revient donc presque à la même date du calendrier.',
    },
    {
      q: 'Y avait-il une pleine lune à ma naissance ?',
      a: 'Saisissez votre date de naissance : la page donne le nom de la phase et le nombre de jours entre votre naissance et la pleine et la nouvelle lune les plus proches. La pleine lune ne tombe qu’environ un jour sur 29, donc la plupart des anniversaires tombent sur une autre phase.',
    },
  ],
};

export const MOON_BIRTHDAY_MESSAGES: Record<Locale, MoonBirthdayMessages> = { en, es, pt, de, fr };
