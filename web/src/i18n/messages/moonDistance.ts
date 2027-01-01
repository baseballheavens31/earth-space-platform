/** How far away is the Moon (/moon-distance and twins). */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';
import { formats } from '../format';
import { dtf, longDay, onDayAt, atClock } from '../batches/t06Format';

type Aps = 'perigee' | 'apogee';

export interface MoonDistanceMessages {
  path: string;
  metaTitle: string;
  description: string;
  crumb: string;
  calendarCrumb: string;
  title: string;
  lede: string;
  /** Big number: the distance now. */
  big: (km: number) => string;
  /** "12,000 miles closer than average." */
  vsAverage: (diffKm: number, closer: boolean) => string;
  heading: (kind: Aps, d: Date, km: number) => string;
  closest: string;
  farthest: string;
  motion: (away: boolean, kmh: number, arcmin: number, widerPct: number) => string;
  light: (seconds: number) => string;
  whenHeading: string;
  whenIntro: string;
  whenLabel: string;
  backToNow: string;
  pickedLine: (d: Date, km: number, diffKm: number, closer: boolean, arcmin: number) => string;
  pickedMore: (pct: number, away: boolean, before: { kind: Aps; date: Date; km: number }, after: { kind: Aps; date: Date; km: number }) => string;
  apsHeading: string;
  extremesLine: (closest: { date: Date; km: number }, farthest: { date: Date; km: number }) => string;
  apsName: Record<Aps, string>;
  apsRow: (d: Date, km: number) => string;
  fullHeading: string;
  fullDay: (d: Date) => string;
  supermoon: string;
  micromoon: string;
  fullKm: (km: number) => string;
  whyHeading: string;
  why1: string;
  why2: string;
  credit: string;
  faq: Faq[];
}

const mi = (km: number) => Math.round(km * 0.621371).toLocaleString('en-US');
const kmS = (km: number) => Math.round(km).toLocaleString('en-US');
const enWhen = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);
const enPick = (d: Date) =>
  new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d);

const en: MoonDistanceMessages = {
  path: '/moon-distance',
  metaTitle: 'How far away is the Moon right now? Distance and supermoons',
  description:
    'The Moon\u2019s distance from Earth this minute and on any date you pick, the next perigee and apogee, the closest of the year, and which full moons are supermoons.',
  crumb: 'Moon distance',
  calendarCrumb: 'Moon calendar',
  title: 'How far away is the Moon right now?',
  lede: 'The Moon’s distance from Earth this minute, how fast it is changing, its distance on any date you choose, when it is next closest and farthest, and which full moons this year are supermoons.',
  big: (km) => `${mi(km)} miles (${Math.round(km).toLocaleString('en-US')} km)`,
  vsAverage: (d, closer) => `${mi(d)} miles ${closer ? 'closer' : 'farther'} than average.`,
  heading: (kind, d, km) => `Heading for ${kind} on ${enWhen(d)}, at ${mi(km)} miles.`,
  closest: 'Closest possible',
  farthest: 'Farthest possible',
  motion: (away, kmh, arc, wider) =>
    `${away ? 'Moving away' : 'Coming closer'} at about ${Math.round(Math.abs(kmh * 0.621371)).toLocaleString('en-US')} mph (${Math.round(Math.abs(kmh)).toLocaleString('en-US')} km/h). It looks ${arc.toFixed(1)} arc-minutes wide, ${wider === 0 ? 'about the same as' : wider > 0 ? `${wider}% wider than` : `${-wider}% narrower than`} at its average distance.`,
  light: (s) => `Light from the Moon takes ${s.toFixed(2)} seconds to reach you. Updated every minute.`,
  whenHeading: 'Distance on another date',
  whenIntro: 'Pick a date and time from 1900 to 2100, a birthday, a launch or a photo you took, to see how far away the Moon was or will be.',
  whenLabel: 'Date and time (your time zone)',
  backToNow: 'Back to now',
  pickedLine: (d, km, diff, closer, arc) =>
    `On ${enPick(d)}: ${mi(km)} miles (${kmS(km)} km), ${mi(diff)} miles ${closer ? 'closer' : 'farther'} than average and ${arc.toFixed(1)} arc-minutes wide.`,
  pickedMore: (pct, away, b, a) =>
    `${Math.round(pct)}% of the way from the closest the Moon gets to the farthest, ${away ? 'moving away' : 'coming closer'}. Previous ${b.kind}: ${enWhen(b.date)} (${mi(b.km)} mi); next ${a.kind}: ${enWhen(a.date)} (${mi(a.km)} mi).`,
  apsHeading: 'Closest and farthest',
  extremesLine: (c, f) =>
    `Closest of the next 12 months: ${enWhen(c.date)}, ${mi(c.km)} mi (${kmS(c.km)} km). Farthest: ${enWhen(f.date)}, ${mi(f.km)} mi (${kmS(f.km)} km).`,
  apsName: { perigee: 'Perigee (closest)', apogee: 'Apogee (farthest)' },
  apsRow: (d, km) => `${enWhen(d)}, ${mi(km)} mi`,
  fullHeading: 'Full moons ahead',
  fullDay: (d) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(d),
  supermoon: 'supermoon',
  micromoon: 'micromoon',
  fullKm: (km) => `${mi(km)} mi`,
  whyHeading: 'Why the distance changes',
  why1: 'The Moon’s orbit is an ellipse, so each month it swings from about 221,500 miles at perigee to about 252,700 at apogee. A full Moon near perigee looks about 14% wider and 30% brighter than one near apogee, which is what people call a supermoon; the name is popular, not official, and the cut-off varies. Here a supermoon is a full Moon closer than 362,000 km (225,000 miles).',
  why2: 'The Moon is also slowly drifting away, by about 1.5 inches (3.8 cm) a year, measured by bouncing lasers off mirrors left by Apollo astronauts. See the phases on the [moon calendar](/moon-calendar).',
  credit: 'Computed in your browser with astronomy-engine; distances are centre to centre.',
  faq: [],
};

/** A translated page: kilometres only, the language's own number and date formats. */
function metric(l: Exclude<Locale, 'en'>) {
  const f = formats(l);
  const k = (km: number) => `${f.int(Math.round(km))} km`;
  const day = (d: Date) => dtf(l, { day: 'numeric', month: 'short', year: 'numeric' }).format(d);
  const when = (d: Date) => `${day(d)}, ${dtf(l, { hour: 'numeric', minute: '2-digit' }).format(d)}`;
  return { f, k, day, when };
}

const es: MoonDistanceMessages = (() => {
  const { f, k, day, when } = metric('es');
  const aps = { perigee: 'perigeo', apogee: 'apogeo' } as const;
  return {
    path: '/es/distancia-tierra-luna',
    metaTitle: 'Distancia de la Tierra a la Luna ahora mismo y superlunas',
    description:
      'A qué distancia está la Luna de la Tierra en este momento o en cualquier fecha, el próximo perigeo y apogeo y qué lunas llenas son superlunas.',
    crumb: 'Distancia a la Luna',
    calendarCrumb: 'Calendario lunar',
    title: '¿A qué distancia está la Luna ahora mismo?',
    lede: 'La distancia de la Luna a la Tierra en este minuto, lo rápido que cambia, su distancia en la fecha que elijas, cuándo estará más cerca y más lejos, y qué lunas llenas de este año son superlunas.',
    big: k,
    vsAverage: (d, closer) => `${k(d)} más ${closer ? 'cerca' : 'lejos'} que la media.`,
    heading: (kind, d, km) => `Va hacia el ${aps[kind]}, que llega ${onDayAt('es', d)}, a ${k(km)}.`,
    closest: 'Lo más cerca posible',
    farthest: 'Lo más lejos posible',
    motion: (away, kmh, arc, wider) =>
      `${away ? 'Se aleja' : 'Se acerca'} a unos ${f.int(Math.round(Math.abs(kmh)))} km/h. Se ve con un diámetro de ${f.num(arc, 1)} minutos de arco, ${wider === 0 ? 'más o menos igual que' : wider > 0 ? `un ${wider} % más grande que` : `un ${-wider} % más pequeña que`} a su distancia media.`,
    light: (s) => `La luz de la Luna tarda ${f.num(s, 2)} segundos en llegar hasta ti. Se actualiza cada minuto.`,
    whenHeading: 'Distancia en otra fecha',
    whenIntro: 'Elige una fecha y una hora entre 1900 y 2100 (un cumpleaños, un lanzamiento o una foto que hiciste) para ver a qué distancia estaba o estará la Luna.',
    whenLabel: 'Fecha y hora (tu zona horaria)',
    backToNow: 'Volver a ahora',
    pickedLine: (d, km, diff, closer, arc) =>
      `${dtf('es', { weekday: 'long' }).format(d).replace(/^./, (c) => c.toUpperCase())}, ${longDay('es', d)} ${atClock('es', d)}: ${k(km)}, ${k(diff)} más ${closer ? 'cerca' : 'lejos'} que la media, con un diámetro aparente de ${f.num(arc, 1)} minutos de arco.`,
    pickedMore: (pct, away, b, a) =>
      `Está al ${f.int(Math.round(pct))} % del camino entre lo más cerca y lo más lejos que llega la Luna, y ${away ? 'alejándose' : 'acercándose'}. ${b.kind === 'perigee' ? 'Perigeo' : 'Apogeo'} anterior: ${when(b.date)} (${k(b.km)}); ${a.kind === 'perigee' ? 'perigeo' : 'apogeo'} siguiente: ${when(a.date)} (${k(a.km)}).`,
    apsHeading: 'Más cerca y más lejos',
    extremesLine: (c, fa) =>
      `Lo más cerca en los próximos 12 meses: ${when(c.date)}, ${k(c.km)}. Lo más lejos: ${when(fa.date)}, ${k(fa.km)}.`,
    apsName: { perigee: 'Perigeo (más cerca)', apogee: 'Apogeo (más lejos)' },
    apsRow: (d, km) => `${when(d)}, ${k(km)}`,
    fullHeading: 'Próximas lunas llenas',
    fullDay: day,
    supermoon: 'superluna',
    micromoon: 'microluna',
    fullKm: k,
    whyHeading: 'Por qué cambia la distancia',
    why1: 'La órbita de la Luna es una elipse, así que cada mes pasa de unos 356.500 km en el perigeo a unos 406.700 km en el apogeo. Una luna llena cerca del perigeo se ve un 14 % más grande y un 30 % más brillante que una cerca del apogeo: es lo que se llama superluna. El nombre es popular, no oficial, y el límite varía. Aquí, una superluna es una luna llena a menos de 362.000 km.',
    why2: 'Además, la Luna se aleja poco a poco, unos 3,8 cm al año, según las mediciones con láser que rebotan en los espejos que dejaron los astronautas del Apolo. Consulta las fases en el [calendario lunar](/es/calendario-lunar).',
    credit: 'Calculado en tu navegador con astronomy-engine; las distancias son de centro a centro.',
    faq: [
      {
        q: '¿A qué distancia está la Luna?',
        a: 'De media, a unos 384.400 km. Varía entre unos 356.500 km en su punto más cercano (perigeo) y 406.700 km en el más lejano (apogeo). La distancia de este momento aparece arriba.',
      },
      {
        q: '¿Se está alejando la Luna de la Tierra?',
        a: 'Sí, unos 3,8 cm al año, según las mediciones con láser que rebotan en los reflectores que dejaron los astronautas del Apolo. Las mareas pasan energía del giro de la Tierra a la órbita de la Luna.',
      },
      {
        q: '¿Cuánto se tarda en llegar a la Luna?',
        a: 'Las misiones Apolo tardaron unos tres días. La luz tarda alrededor de 1,3 segundos. Mira cuánto tarda la luz en llegar a los planetas en [cuánto tarda la luz](/es/cuanto-tarda-la-luz).',
      },
      {
        q: '¿A qué distancia estaba la Luna el día que nací?',
        a: 'Elige la fecha y la hora en «Distancia en otra fecha» y la página calcula la distancia de ese momento, entre 1900 y 2100, con el tamaño aparente de la Luna y el perigeo y el apogeo de antes y de después.',
      },
    ],
  };
})();

const pt: MoonDistanceMessages = (() => {
  const { f, k, day, when } = metric('pt');
  const aps = { perigee: 'perigeu', apogee: 'apogeu' } as const;
  return {
    path: '/pt/distancia-da-lua',
    metaTitle: 'Distância da Lua agora: quão longe está e superluas',
    description:
      'A que distância a Lua está da Terra neste minuto ou em qualquer data, o próximo perigeu e apogeu, o mais próximo do ano e quais luas cheias são superluas.',
    crumb: 'Distância da Lua',
    calendarCrumb: 'Calendário lunar',
    title: 'A que distância a Lua está agora?',
    lede: 'A distância da Lua até a Terra neste minuto, a rapidez com que ela muda, a distância em qualquer data que você escolher, quando a Lua estará mais perto e mais longe e quais luas cheias deste ano são superluas.',
    big: k,
    vsAverage: (d, closer) => `${k(d)} mais ${closer ? 'perto' : 'longe'} que a média.`,
    heading: (kind, d, km) => `A caminho do ${aps[kind]}, que acontece ${onDayAt('pt', d)}, a ${k(km)}.`,
    closest: 'O mais perto possível',
    farthest: 'O mais longe possível',
    motion: (away, kmh, arc, wider) =>
      `${away ? 'Afastando-se' : 'Aproximando-se'} a cerca de ${f.int(Math.round(Math.abs(kmh)))} km/h. O diâmetro aparente é de ${f.num(arc, 1)} minutos de arco, ${wider === 0 ? 'mais ou menos o mesmo que' : wider > 0 ? `${wider}% maior que` : `${-wider}% menor que`} na distância média.`,
    light: (s) => `A luz da Lua leva ${f.num(s, 2)} ${s < 2 ? 'segundo' : 'segundos'} para chegar até você. Atualizado a cada minuto.`,
    whenHeading: 'Distância em outra data',
    whenIntro: 'Escolha uma data e uma hora entre 1900 e 2100 (um aniversário, um lançamento ou uma foto que você tirou) para ver a que distância a Lua estava ou vai estar.',
    whenLabel: 'Data e hora (seu fuso horário)',
    backToNow: 'Voltar para agora',
    pickedLine: (d, km, diff, closer, arc) =>
      `${dtf('pt', { weekday: 'long' }).format(d).replace(/^./, (c) => c.toUpperCase())}, ${longDay('pt', d)}, ${atClock('pt', d)}: ${k(km)}, ${k(diff)} mais ${closer ? 'perto' : 'longe'} que a média, com diâmetro aparente de ${f.num(arc, 1)} minutos de arco.`,
    pickedMore: (pct, away, b, a) =>
      `A ${f.int(Math.round(pct))}% do caminho entre o ponto mais próximo e o mais distante que a Lua alcança, ${away ? 'afastando-se' : 'aproximando-se'}. ${b.kind === 'perigee' ? 'Perigeu' : 'Apogeu'} anterior: ${when(b.date)} (${k(b.km)}); ${a.kind === 'perigee' ? 'perigeu' : 'apogeu'} seguinte: ${when(a.date)} (${k(a.km)}).`,
    apsHeading: 'Mais perto e mais longe',
    extremesLine: (c, fa) => `O mais perto nos próximos 12 meses: ${when(c.date)}, ${k(c.km)}. O mais longe: ${when(fa.date)}, ${k(fa.km)}.`,
    apsName: { perigee: 'Perigeu (mais perto)', apogee: 'Apogeu (mais longe)' },
    apsRow: (d, km) => `${when(d)}, ${k(km)}`,
    fullHeading: 'Próximas luas cheias',
    fullDay: day,
    supermoon: 'superlua',
    micromoon: 'microlua',
    fullKm: k,
    whyHeading: 'Por que a distância muda',
    why1: 'A órbita da Lua é uma elipse, então a cada mês ela vai de cerca de 356.500 km no perigeu a cerca de 406.700 km no apogeu. Uma lua cheia perto do perigeu parece 14% maior e 30% mais brilhante que uma perto do apogeu: é o que se chama de superlua. O nome é popular, não oficial, e o limite varia. Aqui, superlua é uma lua cheia a menos de 362.000 km.',
    why2: 'A Lua também está se afastando aos poucos, cerca de 3,8 cm por ano, medidos com lasers refletidos nos espelhos deixados pelos astronautas da Apollo. Veja as fases no [calendário lunar](/pt/calendario-lunar).',
    credit: 'Calculado no seu navegador com astronomy-engine; as distâncias são de centro a centro.',
    faq: [
      {
        q: 'A que distância está a Lua?',
        a: 'Em média, cerca de 384.400 km. A distância varia entre uns 356.500 km no ponto mais próximo (perigeu) e 406.700 km no mais distante (apogeu). A distância deste momento aparece acima.',
      },
      {
        q: 'A Lua está se afastando da Terra?',
        a: 'Sim, cerca de 3,8 cm por ano, medidos com lasers refletidos nos espelhos deixados pelos astronautas da Apollo. As marés transferem energia da rotação da Terra para a órbita da Lua.',
      },
      {
        q: 'Quanto tempo leva para chegar à Lua?',
        a: 'As missões Apollo levaram cerca de três dias. A luz leva cerca de 1,3 segundo. Veja quanto tempo a luz leva para chegar aos planetas em [quanto tempo a luz leva](/pt/quanto-tempo-a-luz-leva).',
      },
      {
        q: 'A que distância estava a Lua no dia em que nasci?',
        a: 'Escolha a data e a hora em “Distância em outra data” e a página calcula a distância naquele momento, de 1900 a 2100, com o tamanho aparente da Lua e o perigeu e o apogeu antes e depois.',
      },
    ],
  };
})();

const de: MoonDistanceMessages = (() => {
  const { f, k, day, when } = metric('de');
  return {
    path: '/de/mondentfernung',
    metaTitle: 'Mondentfernung jetzt: Wie weit ist der Mond? Mit Supermonden',
    description:
      'Wie weit der Mond gerade oder an jedem Datum von der Erde entfernt ist, das nächste Perigäum und Apogäum und welche Vollmonde Supermonde sind.',
    crumb: 'Mondentfernung',
    calendarCrumb: 'Mondkalender',
    title: 'Wie weit ist der Mond gerade entfernt?',
    lede: 'Die Entfernung des Mondes von der Erde in dieser Minute, wie schnell sie sich ändert, seine Entfernung an einem Datum Ihrer Wahl, wann er als Nächstes am nächsten und am fernsten ist und welche Vollmonde dieses Jahr Supermonde sind.',
    big: k,
    vsAverage: (d, closer) => `${k(d)} ${closer ? 'näher' : 'weiter entfernt'} als im Mittel.`,
    heading: (kind, d, km) => `Auf dem Weg zum ${kind === 'perigee' ? 'Perigäum' : 'Apogäum'} ${onDayAt('de', d)}, dann ${k(km)} entfernt.`,
    closest: 'Am nächsten',
    farthest: 'Am fernsten',
    motion: (away, kmh, arc, wider) =>
      `${away ? 'Entfernt sich' : 'Nähert sich'} mit etwa ${f.int(Math.round(Math.abs(kmh)))} km/h. Er erscheint ${f.num(arc, 1)} Bogenminuten groß, ${wider === 0 ? 'etwa so groß wie' : wider > 0 ? `${wider} % größer als` : `${-wider} % kleiner als`} in mittlerer Entfernung.`,
    light: (s) => `Das Licht des Mondes braucht ${f.num(s, 2)} Sekunden bis zu Ihnen. Jede Minute aktualisiert.`,
    whenHeading: 'Entfernung an einem anderen Datum',
    whenIntro: 'Wählen Sie ein Datum und eine Uhrzeit zwischen 1900 und 2100 (einen Geburtstag, einen Raketenstart oder ein Foto), um zu sehen, wie weit der Mond entfernt war oder sein wird.',
    whenLabel: 'Datum und Uhrzeit (Ihre Zeitzone)',
    backToNow: 'Zurück zu jetzt',
    pickedLine: (d, km, diff, closer, arc) =>
      `${dtf('de', { weekday: 'long' }).format(d)}, ${longDay('de', d)}, ${atClock('de', d)}: ${k(km)}, ${k(diff)} ${closer ? 'näher' : 'weiter entfernt'} als im Mittel und ${f.num(arc, 1)} Bogenminuten groß.`,
    pickedMore: (pct, away, b, a) =>
      `${f.int(Math.round(pct))} % des Weges vom nächsten zum fernsten Punkt der Mondbahn, ${away ? 'er entfernt sich' : 'er nähert sich'}. Voriges ${b.kind === 'perigee' ? 'Perigäum' : 'Apogäum'}: ${when(b.date)} (${k(b.km)}); nächstes ${a.kind === 'perigee' ? 'Perigäum' : 'Apogäum'}: ${when(a.date)} (${k(a.km)}).`,
    apsHeading: 'Am nächsten und am fernsten',
    extremesLine: (c, fa) => `Am nächsten in den kommenden 12 Monaten: ${when(c.date)}, ${k(c.km)}. Am fernsten: ${when(fa.date)}, ${k(fa.km)}.`,
    apsName: { perigee: 'Perigäum (erdnächster Punkt)', apogee: 'Apogäum (erdfernster Punkt)' },
    apsRow: (d, km) => `${when(d)}, ${k(km)}`,
    fullHeading: 'Die nächsten Vollmonde',
    fullDay: day,
    supermoon: 'Supermond',
    micromoon: 'Minimond',
    fullKm: k,
    whyHeading: 'Warum sich die Entfernung ändert',
    why1: 'Die Mondbahn ist eine Ellipse, deshalb schwankt die Entfernung jeden Monat zwischen etwa 356.500 km im Perigäum und etwa 406.700 km im Apogäum. Ein Vollmond nahe dem Perigäum wirkt etwa 14 % größer und 30 % heller als einer nahe dem Apogäum: Das nennt man Supermond. Der Name ist volkstümlich, nicht offiziell, und die Grenze ist nicht einheitlich. Hier ist ein Supermond ein Vollmond, der näher als 362.000 km ist.',
    why2: 'Außerdem entfernt sich der Mond langsam, um etwa 3,8 cm pro Jahr. Das zeigen Laserstrahlen, die an den Spiegeln der Apollo-Astronauten reflektiert werden. Die Mondphasen finden Sie im [Mondkalender](/de/mondkalender).',
    credit: 'In Ihrem Browser mit astronomy-engine berechnet; Entfernungen von Mittelpunkt zu Mittelpunkt.',
    faq: [
      {
        q: 'Wie weit ist der Mond entfernt?',
        a: 'Im Mittel etwa 384.400 km. Die Entfernung schwankt zwischen etwa 356.500 km am erdnächsten Punkt (Perigäum) und 406.700 km am erdfernsten (Apogäum). Die aktuelle Entfernung steht oben.',
      },
      {
        q: 'Entfernt sich der Mond von der Erde?',
        a: 'Ja, um etwa 3,8 cm pro Jahr, gemessen mit Laserstrahlen, die an den Reflektoren der Apollo-Astronauten zurückgeworfen werden. Die Gezeiten übertragen Energie von der Erddrehung auf die Mondbahn.',
      },
      {
        q: 'Wie lange dauert es bis zum Mond?',
        a: 'Die Apollo-Missionen brauchten etwa drei Tage. Das Licht braucht etwa 1,3 Sekunden. Wie lange das Licht zu den Planeten braucht, zeigt die [Lichtlaufzeit](/de/lichtlaufzeit).',
      },
      {
        q: 'Wie weit war der Mond an meinem Geburtstag entfernt?',
        a: 'Wählen Sie unter „Entfernung an einem anderen Datum“ Datum und Uhrzeit, und die Seite berechnet die Entfernung für diesen Moment zwischen 1900 und 2100, mit der scheinbaren Größe des Mondes und dem Perigäum und Apogäum davor und danach.',
      },
    ],
  };
})();

const fr: MoonDistanceMessages = (() => {
  const { f, k, day, when } = metric('fr');
  return {
    path: '/fr/distance-terre-lune',
    metaTitle: 'Distance Terre-Lune en ce moment : périgée et super lunes',
    description:
      'La distance entre la Terre et la Lune en ce moment ou à toute date, le prochain périgée et apogée, et les pleines lunes qui sont des super lunes.',
    crumb: 'Distance Terre-Lune',
    calendarCrumb: 'Calendrier lunaire',
    title: 'À quelle distance est la Lune en ce moment ?',
    lede: 'La distance de la Lune à la Terre à cette minute, la vitesse à laquelle elle change, sa distance à la date de votre choix, quand elle sera au plus près et au plus loin, et quelles pleines lunes de l’année sont des super lunes.',
    big: k,
    vsAverage: (d, closer) => `${k(d)} plus ${closer ? 'près' : 'loin'} que la moyenne.`,
    heading: (kind, d, km) => `En route vers ${kind === 'perigee' ? 'le périgée' : 'l’apogée'}, atteint ${onDayAt('fr', d)}, à ${k(km)}.`,
    closest: 'Au plus près',
    farthest: 'Au plus loin',
    motion: (away, kmh, arc, wider) =>
      `${away ? 'Elle s’éloigne' : 'Elle se rapproche'} à environ ${f.int(Math.round(Math.abs(kmh)))} km/h. Son diamètre apparent est de ${f.num(arc, 1)} minutes d’arc, ${wider === 0 ? 'à peu près comme ' : wider > 0 ? `${wider} % de plus qu’` : `${-wider} % de moins qu’`}à sa distance moyenne.`,
    light: (s) => `La lumière de la Lune met ${f.num(s, 2)} ${s < 2 ? 'seconde' : 'secondes'} pour vous parvenir. Mis à jour chaque minute.`,
    whenHeading: 'La distance à une autre date',
    whenIntro: 'Choisissez une date et une heure entre 1900 et 2100 (un anniversaire, un lancement ou une photo que vous avez prise) pour voir à quelle distance était ou sera la Lune.',
    whenLabel: 'Date et heure (votre fuseau horaire)',
    backToNow: 'Revenir à maintenant',
    pickedLine: (d, km, diff, closer, arc) =>
      `${dtf('fr', { weekday: 'long' }).format(d).replace(/^./, (c) => c.toUpperCase())} ${longDay('fr', d)} ${atClock('fr', d)} : ${k(km)}, ${k(diff)} plus ${closer ? 'près' : 'loin'} que la moyenne, pour un diamètre apparent de ${f.num(arc, 1)} minutes d’arc.`,
    pickedMore: (pct, away, b, a) =>
      `À ${f.int(Math.round(pct))} % du chemin entre le point le plus proche et le plus lointain de son orbite, ${away ? 'en train de s’éloigner' : 'en train de se rapprocher'}. ${b.kind === 'perigee' ? 'Périgée' : 'Apogée'} précédent : ${when(b.date)} (${k(b.km)}) ; ${a.kind === 'perigee' ? 'périgée' : 'apogée'} suivant : ${when(a.date)} (${k(a.km)}).`,
    apsHeading: 'Au plus près et au plus loin',
    extremesLine: (c, fa) => `Au plus près dans les 12 prochains mois : ${when(c.date)}, ${k(c.km)}. Au plus loin : ${when(fa.date)}, ${k(fa.km)}.`,
    apsName: { perigee: 'Périgée (au plus près)', apogee: 'Apogée (au plus loin)' },
    apsRow: (d, km) => `${when(d)}, ${k(km)}`,
    fullHeading: 'Les prochaines pleines lunes',
    fullDay: day,
    supermoon: 'super lune',
    micromoon: 'mini-lune',
    fullKm: k,
    whyHeading: 'Pourquoi la distance change',
    why1: 'L’orbite de la Lune est une ellipse : chaque mois, la distance passe d’environ 356 500 km au périgée à environ 406 700 km à l’apogée. Une pleine lune proche du périgée paraît environ 14 % plus grande et 30 % plus lumineuse qu’une pleine lune proche de l’apogée : c’est ce qu’on appelle une super lune. Le terme est populaire, pas officiel, et le seuil varie. Ici, une super lune est une pleine lune à moins de 362 000 km.',
    why2: 'La Lune s’éloigne aussi lentement, d’environ 3,8 cm par an, ce que mesurent des lasers renvoyés par les miroirs déposés par les astronautes d’Apollo. Les phases sont dans le [calendrier lunaire](/fr/calendrier-lunaire).',
    credit: 'Calculé dans votre navigateur avec astronomy-engine ; distances de centre à centre.',
    faq: [
      {
        q: 'Quelle est la distance entre la Terre et la Lune ?',
        a: 'En moyenne environ 384 400 km. Elle varie entre environ 356 500 km au plus près (périgée) et 406 700 km au plus loin (apogée). La distance en ce moment est indiquée plus haut.',
      },
      {
        q: 'La Lune s’éloigne-t-elle de la Terre ?',
        a: 'Oui, d’environ 3,8 cm par an, mesurés grâce à des lasers renvoyés par les réflecteurs laissés par les astronautes d’Apollo. Les marées transfèrent de l’énergie de la rotation de la Terre vers l’orbite de la Lune.',
      },
      {
        q: 'Combien de temps faut-il pour aller sur la Lune ?',
        a: 'Les missions Apollo ont mis environ trois jours. La lumière met environ 1,3 seconde. Le temps que met la lumière pour atteindre les planètes est sur la page [temps-lumière](/fr/temps-lumiere).',
      },
      {
        q: 'À quelle distance était la Lune le jour de ma naissance ?',
        a: 'Choisissez la date et l’heure sous « La distance à une autre date » : la page calcule la distance à ce moment-là, entre 1900 et 2100, avec la taille apparente de la Lune et le périgée et l’apogée encadrant la date.',
      },
    ],
  };
})();

export const MOON_DISTANCE_MESSAGES: Record<Locale, MoonDistanceMessages> = { en, es, pt, de, fr };
