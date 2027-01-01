/** Shadow length calculator (/shadow-length and twins), worked out in the browser. */
import type { Locale } from '../locales';

type Unit = 'ft' | 'm';
/** The shadow the Sun casts at the chosen time, when there is one. */
type Shadow = { dir: string; az: string; ratio: string };

export interface ShadowLengthMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  crumb: string;
  title: string;
  lede: string;
  /** Unit name for an amount (singular or plural as the language needs). */
  unitWord: (n: number, unit: Unit) => string;
  /** Unit name in labels: "(feet)". */
  unitPlural: (unit: Unit) => string;
  unitShort: (unit: Unit) => string;
  heightLabel: (units: string) => string;
  units: string;
  feet: string;
  meters: string;
  date: string;
  time: (t: string, now: boolean) => string;
  backToNow: string;
  enterHeight: string;
  sunDown: string;
  casts: (h: string, hUnit: string, len: string, lenUnit: string) => string;
  sunLine: (dayWord: string | null, time: string, alt: string, above: boolean, dir: string, az: string, shadow: Shadow | null) => string;
  noonLine: (thatDay: boolean, time: string, alt: string, ratio: string, len: string, units: string) => string;
  noNoon: (thatDay: boolean) => string;
  tableHeading: (dayWord: string | null) => string;
  tableFor: (h: string, hUnit: string, place: string) => string;
  tableRegion: string;
  caption: string;
  cols: { time: string; alt: string; shadow: string; ratio: string; points: string };
  measureHeading: string;
  measureIntro: string;
  itsShadow: (units: string) => string;
  knownHeight: (units: string) => string;
  knownShadow: (units: string) => string;
  fromSun: (time: string, alt: string, h: string, units: string) => string;
  tooLow: string;
  fromRatio: (h: string, units: string) => string;
  howHeading: string;
  how: [string, string];
  credit: string;
}

const enWord = (n: number, u: Unit) => (u === 'm' ? 'meter' : 'foot');

const en: ShadowLengthMessages = {
  path: '/shadow-length',
  metaTitle: 'Shadow length calculator: how long is my shadow now?',
  description:
    'How long your shadow is right now, and at any time on any date, from the Sun’s height where you are. Also works out a tree’s or building’s height from its shadow.',
  home: 'Home',
  crumb: 'Shadow length',
  title: 'How long is my shadow right now?',
  lede: 'The length and direction of the shadow cast by a person, a pole or a tree where you are, now or at any time on any date, from the Sun’s exact height in the sky. Or measure a shadow to find how tall something is.',
  unitWord: enWord,
  unitPlural: (u) => (u === 'm' ? 'meters' : 'feet'),
  unitShort: (u) => u,
  heightLabel: (u) => `Height of the object (${u})`,
  units: 'Units',
  feet: 'Feet',
  meters: 'Meters',
  date: 'Date',
  time: (t, now) => `Time: ${t}${now ? ' (now)' : ''}`,
  backToNow: 'Back to now',
  enterHeight: 'Enter a height',
  sunDown: 'No shadow: the Sun is down',
  casts: (h, hu, l, lu) => `A ${h}-${hu} object casts a ${l}-${lu} shadow`,
  sunLine: (day, time, alt, above, dir, az, sh) =>
    `${day ? `On ${day} at ${time}, the` : 'The'} Sun is ${alt}° ${above ? 'above' : 'below'} the horizon in the ${dir} (${az}°)${
      sh ? `, so shadows point ${sh.dir} (${sh.az}°) and are ${sh.ratio} times as long as the object is tall` : ''
    }.`,
  noonLine: (thatDay, time, alt, ratio, len, u) =>
    `Shortest shadow ${thatDay ? 'that day' : 'today'}: at solar noon, ${time}, when the Sun is ${alt}° up and shadows are ${ratio} times the object’s height (${len} ${u} here).`,
  noNoon: (thatDay) => `The Sun does not rise high enough to cast a shadow ${thatDay ? 'that day' : 'today'} here.`,
  tableHeading: (day) => `Hour by hour${day ? `, ${day}` : ' today'}`,
  tableFor: (h, hu, p) => `For a ${h}-${hu} object in ${p}. Hours with the Sun down are left out.`,
  tableRegion: 'Shadow hour by hour, scrolls sideways',
  caption: 'Shadow length through the day',
  cols: { time: 'Time', alt: 'Sun height', shadow: 'Shadow', ratio: '× height', points: 'Points' },
  measureHeading: 'How tall is it? Work it out from its shadow',
  measureIntro:
    'Measure the shadow of a tree, pole or building from its base to the tip, on level ground. The Sun’s height at the time above gives the answer; for a check that needs no clock, also measure the shadow of a person or stick whose height you know, at the same moment.',
  itsShadow: (u) => `Its shadow (${u})`,
  knownHeight: (u) => `Known height, optional (${u})`,
  knownShadow: (u) => `Its shadow, optional (${u})`,
  fromSun: (time, alt, h, u) => `From the Sun’s height at ${time} (${alt}°): about ${h} ${u} tall.`,
  tooLow: 'The Sun is too low at the chosen time to measure by.',
  fromRatio: (h, u) => `From the known height and its shadow: about ${h} ${u} tall.`,
  howHeading: 'How it works',
  how: [
    'Shadow length is height divided by the tangent of the Sun’s altitude. At 45° the shadow equals the height; at 30° it is 1.7 times as long; at 10°, more than five times. The shortest shadows of the day come at solar noon, when the Sun is due south (or north, south of the tropics), and the shortest of the year at the summer solstice.',
    'A handy rule: when your shadow is shorter than you are, the Sun is more than 45° up and sunburn comes fast. See today’s [UV index](/uv-index), or the Sun’s whole path on the [sun path chart](/sun-path).',
  ],
  credit:
    'Sun positions computed in your browser with astronomy-engine, including atmospheric refraction. Times are in the place’s own time zone. Assumes flat, level ground.',
};

/** Spanish "a las 14:05", but "a la 1:05". */
const esAt = (t: string) => (/^0?1:/.test(t) ? `a la ${t}` : `a las ${t}`);
/** Portuguese "às 14:05", but "à 1:05". */
const ptAt = (t: string) => (/^0?1:/.test(t) ? `à ${t}` : `às ${t}`);

const es: ShadowLengthMessages = {
  path: '/es/longitud-de-la-sombra',
  metaTitle: 'Longitud de la sombra: calcula cuánto mide tu sombra ahora',
  description:
    'Cuánto mide tu sombra ahora o a cualquier hora de cualquier fecha, según la altura del Sol donde estás, y la altura de un árbol o un edificio por su sombra.',
  home: 'Inicio',
  crumb: 'Longitud de la sombra',
  title: '¿Cuánto mide mi sombra ahora?',
  lede: 'La longitud y la dirección de la sombra de una persona, un poste o un árbol donde estás, ahora o a cualquier hora de cualquier fecha, a partir de la altura exacta del Sol en el cielo. O mide una sombra para saber cuánto mide algo.',
  unitWord: (n, u) => (u === 'm' ? (n === 1 ? 'metro' : 'metros') : n === 1 ? 'pie' : 'pies'),
  unitPlural: (u) => (u === 'm' ? 'metros' : 'pies'),
  unitShort: (u) => (u === 'm' ? 'm' : 'pies'),
  heightLabel: (u) => `Altura del objeto (${u})`,
  units: 'Unidades',
  feet: 'Pies',
  meters: 'Metros',
  date: 'Fecha',
  time: (t, now) => `Hora: ${t}${now ? ' (ahora)' : ''}`,
  backToNow: 'Volver a ahora',
  enterHeight: 'Escribe una altura',
  sunDown: 'No hay sombra: el Sol se ha puesto',
  casts: (h, hu, l, lu) => `Un objeto de ${h} ${hu} proyecta una sombra de ${l} ${lu}`,
  sunLine: (day, time, alt, above, dir, az, sh) =>
    `${day ? `El ${day}, ${esAt(time)}, el` : 'El'} Sol está a ${alt}° ${above ? 'sobre' : 'bajo'} el horizonte, hacia el ${dir} (${az}°)${
      sh ? `, así que las sombras apuntan hacia el ${sh.dir} (${sh.az}°) y miden ${sh.ratio} veces la altura del objeto` : ''
    }.`,
  noonLine: (thatDay, time, alt, ratio, len, u) =>
    `La sombra más corta ${thatDay ? 'de ese día' : 'de hoy'}: al mediodía solar, ${esAt(time)}, cuando el Sol está a ${alt}° de altura y las sombras miden ${ratio} veces la altura del objeto (aquí, ${len} ${u}).`,
  noNoon: (thatDay) => `${thatDay ? 'Ese día' : 'Hoy'} el Sol no sube lo suficiente para proyectar sombra aquí.`,
  tableHeading: (day) => `Hora por hora${day ? `, ${day}` : ', hoy'}`,
  tableFor: (h, hu, p) => `Para un objeto de ${h} ${hu} en ${p}. No se muestran las horas en que el Sol está bajo el horizonte.`,
  tableRegion: 'Sombra hora por hora; se desplaza hacia los lados',
  caption: 'Longitud de la sombra a lo largo del día',
  cols: { time: 'Hora', alt: 'Altura del Sol', shadow: 'Sombra', ratio: '× altura', points: 'Dirección' },
  measureHeading: '¿Cuánto mide? Calcúlalo por su sombra',
  measureIntro:
    'Mide la sombra de un árbol, un poste o un edificio desde la base hasta la punta, en terreno llano. La altura del Sol a la hora elegida arriba da la respuesta; para comprobarlo sin reloj, mide también en el mismo momento la sombra de una persona o de un palo cuya altura conozcas.',
  itsShadow: (u) => `Su sombra (${u})`,
  knownHeight: (u) => `Altura conocida, opcional (${u})`,
  knownShadow: (u) => `Su sombra, opcional (${u})`,
  fromSun: (time, alt, h, u) => `Según la altura del Sol ${esAt(time)} (${alt}°): mide unos ${h} ${u}.`,
  tooLow: 'A la hora elegida el Sol está demasiado bajo para medir con él.',
  fromRatio: (h, u) => `Según la altura conocida y su sombra: mide unos ${h} ${u}.`,
  howHeading: 'Cómo funciona',
  how: [
    'La longitud de la sombra es la altura dividida por la tangente de la altura del Sol. A 45°, la sombra mide lo mismo que el objeto; a 30°, 1,7 veces más; a 10°, más de cinco veces. Las sombras más cortas del día llegan al mediodía solar, cuando el Sol está justo al sur (o al norte, al sur de los trópicos), y las más cortas del año, en el solsticio de verano.',
    'Una regla práctica: cuando tu sombra es más corta que tú, el Sol está a más de 45° de altura y te quemas enseguida. Consulta el [índice UV](/uv-index) (en inglés) de hoy, o todo el recorrido del Sol en el [gráfico de la trayectoria solar](/sun-path) (en inglés).',
  ],
  credit:
    'Posiciones del Sol calculadas en tu navegador con astronomy-engine, teniendo en cuenta la refracción atmosférica. Las horas están en la zona horaria del lugar. Supone un terreno plano y horizontal.',
};

const pt: ShadowLengthMessages = {
  path: '/pt/comprimento-da-sombra',
  metaTitle: 'Comprimento da sombra: calcule o tamanho da sua sombra agora',
  description:
    'O comprimento da sua sombra agora ou a qualquer hora de qualquer data, pela altura do Sol onde você está, e a altura de uma árvore ou prédio pela sombra.',
  home: 'Início',
  crumb: 'Comprimento da sombra',
  title: 'Qual o tamanho da minha sombra agora?',
  lede: 'O comprimento e a direção da sombra de uma pessoa, um poste ou uma árvore onde você está, agora ou a qualquer hora de qualquer data, a partir da altura exata do Sol no céu. Ou meça uma sombra para descobrir a altura de algo.',
  unitWord: (n, u) => (u === 'm' ? (n < 2 ? 'metro' : 'metros') : n < 2 ? 'pé' : 'pés'),
  unitPlural: (u) => (u === 'm' ? 'metros' : 'pés'),
  unitShort: (u) => (u === 'm' ? 'm' : 'pés'),
  heightLabel: (u) => `Altura do objeto (${u})`,
  units: 'Unidades',
  feet: 'Pés',
  meters: 'Metros',
  date: 'Data',
  time: (t, now) => `Hora: ${t}${now ? ' (agora)' : ''}`,
  backToNow: 'Voltar para agora',
  enterHeight: 'Informe uma altura',
  sunDown: 'Sem sombra: o Sol já se pôs',
  casts: (h, hu, l, lu) => `Um objeto de ${h} ${hu} projeta uma sombra de ${l} ${lu}`,
  sunLine: (day, time, alt, above, dir, az, sh) =>
    `${day ? `${day.charAt(0).toUpperCase() + day.slice(1)}, ${ptAt(time)}: o` : 'O'} Sol está a ${alt}° ${above ? 'acima' : 'abaixo'} do horizonte, na direção ${dir} (${az}°)${
      sh ? `, então as sombras apontam para ${sh.dir} (${sh.az}°) e medem ${sh.ratio} vezes a altura do objeto` : ''
    }.`,
  noonLine: (thatDay, time, alt, ratio, len, u) =>
    `Sombra mais curta ${thatDay ? 'nesse dia' : 'hoje'}: ao meio-dia solar, ${ptAt(time)}, quando o Sol está a ${alt}° de altura e as sombras medem ${ratio} vezes a altura do objeto (aqui, ${len} ${u}).`,
  noNoon: (thatDay) => `${thatDay ? 'Nesse dia' : 'Hoje'} o Sol não sobe o bastante para projetar sombra aqui.`,
  tableHeading: (day) => `Hora a hora${day ? `, ${day}` : ', hoje'}`,
  tableFor: (h, hu, p) => `Para um objeto de ${h} ${hu} (${p}). As horas com o Sol abaixo do horizonte ficam de fora.`,
  tableRegion: 'Sombra hora a hora; rola para os lados',
  caption: 'Comprimento da sombra ao longo do dia',
  cols: { time: 'Hora', alt: 'Altura do Sol', shadow: 'Sombra', ratio: '× altura', points: 'Direção' },
  measureHeading: 'Qual a altura? Calcule pela sombra',
  measureIntro:
    'Meça a sombra de uma árvore, um poste ou um prédio da base até a ponta, em terreno plano. A altura do Sol na hora escolhida acima dá a resposta; para conferir sem relógio, meça também, no mesmo momento, a sombra de uma pessoa ou de uma vara cuja altura você conhece.',
  itsShadow: (u) => `Sombra medida (${u})`,
  knownHeight: (u) => `Altura conhecida, opcional (${u})`,
  knownShadow: (u) => `Sombra do objeto de altura conhecida, opcional (${u})`,
  fromSun: (time, alt, h, u) => `Pela altura do Sol ${ptAt(time)} (${alt}°): cerca de ${h} ${u} de altura.`,
  tooLow: 'Na hora escolhida o Sol está baixo demais para medir por ele.',
  fromRatio: (h, u) => `Pela altura conhecida e a sombra correspondente: cerca de ${h} ${u} de altura.`,
  howHeading: 'Como funciona',
  how: [
    'O comprimento da sombra é a altura dividida pela tangente da altura do Sol. A 45°, a sombra é igual à altura; a 30°, é 1,7 vez maior; a 10°, mais de cinco vezes. As sombras mais curtas do dia acontecem ao meio-dia solar, quando o Sol está exatamente ao sul (ou ao norte, ao sul dos trópicos), e as mais curtas do ano, no solstício de verão.',
    'Uma regra prática: quando a sua sombra é mais curta que você, o Sol está a mais de 45° de altura e a pele se queima rápido. Veja o [índice UV](/uv-index) (em inglês) de hoje, ou todo o caminho do Sol no [gráfico da trajetória do Sol](/sun-path) (em inglês).',
  ],
  credit:
    'Posições do Sol calculadas no seu navegador com astronomy-engine, considerando a refração atmosférica. Os horários estão no fuso horário do local. Supõe um terreno plano e nivelado.',
};

const de: ShadowLengthMessages = {
  path: '/de/schattenlaenge',
  metaTitle: 'Schattenlänge berechnen: Wie lang ist mein Schatten jetzt?',
  description:
    'Wie lang Ihr Schatten jetzt oder zu jeder Uhrzeit an jedem Datum ist, aus dem Sonnenstand an Ihrem Ort, und wie hoch ein Baum oder Haus nach seinem Schatten ist.',
  home: 'Startseite',
  crumb: 'Schattenlänge',
  title: 'Wie lang ist mein Schatten gerade?',
  lede: 'Länge und Richtung des Schattens, den ein Mensch, ein Mast oder ein Baum an Ihrem Ort wirft, jetzt oder zu jeder Uhrzeit an jedem Datum, aus der genauen Höhe der Sonne am Himmel. Oder messen Sie einen Schatten, um herauszufinden, wie hoch etwas ist.',
  unitWord: (n, u) => (u === 'm' ? 'Meter' : 'Fuß'),
  unitPlural: (u) => (u === 'm' ? 'Meter' : 'Fuß'),
  unitShort: (u) => (u === 'm' ? 'm' : 'ft'),
  heightLabel: (u) => `Höhe des Gegenstands (${u})`,
  units: 'Einheit',
  feet: 'Fuß',
  meters: 'Meter',
  date: 'Datum',
  time: (t, now) => `Uhrzeit: ${t}${now ? ' (jetzt)' : ''}`,
  backToNow: 'Zurück zu jetzt',
  enterHeight: 'Geben Sie eine Höhe ein',
  sunDown: 'Kein Schatten: Die Sonne ist untergegangen',
  casts: (h, hu, l, lu) => `Ein ${h} ${hu} hoher Gegenstand wirft einen ${l} ${lu} langen Schatten`,
  sunLine: (day, time, alt, above, dir, az, sh) =>
    `${day ? `Am ${day} um ${time} Uhr steht die` : 'Die'} Sonne ${day ? '' : 'steht '}${alt}° ${above ? 'über' : 'unter'} dem Horizont im ${dir} (${az}°)${
      sh ? `, also zeigen die Schatten nach ${sh.dir} (${sh.az}°) und sind ${sh.ratio}-mal so lang, wie der Gegenstand hoch ist` : ''
    }.`,
  noonLine: (thatDay, time, alt, ratio, len, u) =>
    `Kürzester Schatten ${thatDay ? 'an diesem Tag' : 'heute'}: am wahren Mittag um ${time} Uhr, wenn die Sonne ${alt}° hoch steht und die Schatten ${ratio}-mal so lang sind wie der Gegenstand hoch (hier ${len} ${u}).`,
  noNoon: (thatDay) => `Die Sonne steigt hier ${thatDay ? 'an diesem Tag' : 'heute'} nicht hoch genug, um einen Schatten zu werfen.`,
  tableHeading: (day) => `Stunde für Stunde${day ? `, ${day}` : ', heute'}`,
  tableFor: (h, hu, p) => `Für einen ${h} ${hu} hohen Gegenstand in ${p}. Stunden, in denen die Sonne unter dem Horizont steht, fehlen.`,
  tableRegion: 'Schatten Stunde für Stunde, seitlich scrollbar',
  caption: 'Schattenlänge im Lauf des Tages',
  cols: { time: 'Uhrzeit', alt: 'Sonnenhöhe', shadow: 'Schatten', ratio: '× Höhe', points: 'Richtung' },
  measureHeading: 'Wie hoch ist das? Aus dem Schatten berechnen',
  measureIntro:
    'Messen Sie den Schatten eines Baums, Masts oder Gebäudes auf ebenem Boden vom Fuß bis zur Spitze. Die Sonnenhöhe zur oben gewählten Zeit liefert die Antwort; zur Kontrolle ohne Uhr messen Sie im selben Moment auch den Schatten eines Menschen oder Stabs, dessen Höhe Sie kennen.',
  itsShadow: (u) => `Gemessener Schatten (${u})`,
  knownHeight: (u) => `Bekannte Höhe, optional (${u})`,
  knownShadow: (u) => `Schatten des bekannten Gegenstands, optional (${u})`,
  fromSun: (time, alt, h, u) => `Aus der Sonnenhöhe um ${time} Uhr (${alt}°): etwa ${h} ${u} hoch.`,
  tooLow: 'Zur gewählten Zeit steht die Sonne zu tief, um damit zu messen.',
  fromRatio: (h, u) => `Aus der bekannten Höhe und ihrem Schatten: etwa ${h} ${u} hoch.`,
  howHeading: 'So funktioniert es',
  how: [
    'Die Schattenlänge ist die Höhe geteilt durch den Tangens der Sonnenhöhe. Bei 45° ist der Schatten so lang wie der Gegenstand hoch, bei 30° 1,7-mal so lang, bei 10° mehr als fünfmal. Die kürzesten Schatten des Tages gibt es am wahren Mittag, wenn die Sonne genau im Süden steht (südlich der Tropen im Norden), die kürzesten des Jahres zur Sommersonnenwende.',
    'Eine Faustregel: Ist Ihr Schatten kürzer als Sie selbst, steht die Sonne höher als 45° und ein Sonnenbrand kommt schnell. Sehen Sie sich den heutigen [UV-Index](/uv-index) (auf Englisch) an oder den ganzen Lauf der Sonne im [Sonnenbahn-Diagramm](/sun-path) (auf Englisch).',
  ],
  credit:
    'Sonnenstand in Ihrem Browser mit astronomy-engine berechnet, einschließlich der Lichtbrechung in der Atmosphäre. Die Zeiten gelten in der Zeitzone des Ortes. Angenommen wird ebener, waagrechter Boden.',
};

const fr: ShadowLengthMessages = {
  path: '/fr/longueur-de-l-ombre',
  metaTitle: 'Longueur de l’ombre : calculez la taille de votre ombre',
  description:
    'La longueur de votre ombre maintenant ou à toute heure, à n’importe quelle date, selon la hauteur du Soleil chez vous, et la hauteur d’un arbre d’après son ombre.',
  home: 'Accueil',
  crumb: 'Longueur de l’ombre',
  title: 'Quelle est la longueur de mon ombre en ce moment ?',
  lede: 'La longueur et la direction de l’ombre d’une personne, d’un poteau ou d’un arbre là où vous êtes, maintenant ou à toute heure de n’importe quelle date, d’après la hauteur exacte du Soleil dans le ciel. Ou mesurez une ombre pour connaître la hauteur de quelque chose.',
  unitWord: (n, u) => (u === 'm' ? (n < 2 ? 'mètre' : 'mètres') : n < 2 ? 'pied' : 'pieds'),
  unitPlural: (u) => (u === 'm' ? 'mètres' : 'pieds'),
  unitShort: (u) => (u === 'm' ? 'm' : 'pi'),
  heightLabel: (u) => `Hauteur de l’objet (${u})`,
  units: 'Unité',
  feet: 'Pieds',
  meters: 'Mètres',
  date: 'Date',
  time: (t, now) => `Heure : ${t}${now ? ' (maintenant)' : ''}`,
  backToNow: 'Revenir à maintenant',
  enterHeight: 'Saisissez une hauteur',
  sunDown: 'Pas d’ombre : le Soleil est couché',
  casts: (h, hu, l, lu) => `Un objet de ${h} ${hu} projette une ombre de ${l} ${lu}`,
  sunLine: (day, time, alt, above, dir, az, sh) =>
    `${day ? `Le ${day} à ${time}, le` : 'Le'} Soleil est à ${alt}° ${above ? 'au-dessus' : 'au-dessous'} de l’horizon, direction ${dir} (${az}°)${
      sh ? `, donc les ombres pointent vers le ${sh.dir} (${sh.az}°) et mesurent ${sh.ratio} fois la hauteur de l’objet` : ''
    }.`,
  noonLine: (thatDay, time, alt, ratio, len, u) =>
    `Ombre la plus courte ${thatDay ? 'ce jour-là' : 'aujourd’hui'} : au midi solaire, à ${time}, quand le Soleil est à ${alt}° de hauteur et que les ombres mesurent ${ratio} fois la hauteur de l’objet (ici ${len} ${u}).`,
  noNoon: (thatDay) => `Le Soleil ne monte pas assez haut pour projeter une ombre ici ${thatDay ? 'ce jour-là' : 'aujourd’hui'}.`,
  tableHeading: (day) => `Heure par heure${day ? `, ${day}` : ', aujourd’hui'}`,
  tableFor: (h, hu, p) => `Pour un objet de ${h} ${hu} (${p}). Les heures où le Soleil est couché ne sont pas indiquées.`,
  tableRegion: 'Ombre heure par heure, défile sur le côté',
  caption: 'Longueur de l’ombre au fil de la journée',
  cols: { time: 'Heure', alt: 'Hauteur du Soleil', shadow: 'Ombre', ratio: '× hauteur', points: 'Direction' },
  measureHeading: 'Quelle hauteur ? Calculez-la d’après son ombre',
  measureIntro:
    'Mesurez l’ombre d’un arbre, d’un poteau ou d’un bâtiment, du pied jusqu’à la pointe, sur un sol plat. La hauteur du Soleil à l’heure choisie plus haut donne la réponse ; pour vérifier sans montre, mesurez aussi au même moment l’ombre d’une personne ou d’un bâton dont vous connaissez la hauteur.',
  itsShadow: (u) => `Son ombre (${u})`,
  knownHeight: (u) => `Hauteur connue, facultatif (${u})`,
  knownShadow: (u) => `Son ombre, facultatif (${u})`,
  fromSun: (time, alt, h, u) => `D’après la hauteur du Soleil à ${time} (${alt}°) : environ ${h} ${u} de haut.`,
  tooLow: 'À l’heure choisie, le Soleil est trop bas pour mesurer.',
  fromRatio: (h, u) => `D’après la hauteur connue et son ombre : environ ${h} ${u} de haut.`,
  howHeading: 'Comment ça marche',
  how: [
    'La longueur de l’ombre est la hauteur divisée par la tangente de la hauteur du Soleil. À 45°, l’ombre est aussi longue que l’objet est haut ; à 30°, 1,7 fois plus longue ; à 10°, plus de cinq fois. Les ombres les plus courtes de la journée arrivent au midi solaire, quand le Soleil est plein sud (ou plein nord au sud des tropiques), et les plus courtes de l’année au solstice d’été.',
    'Une règle pratique : quand votre ombre est plus courte que vous, le Soleil est à plus de 45° et les coups de soleil arrivent vite. Consultez l’[indice UV](/uv-index) (en anglais) du jour, ou toute la course du Soleil sur le [diagramme de la course du Soleil](/sun-path) (en anglais).',
  ],
  credit:
    'Positions du Soleil calculées dans votre navigateur avec astronomy-engine, réfraction atmosphérique comprise. Les heures sont dans le fuseau horaire du lieu. Suppose un sol plat et horizontal.',
};

export const SHADOW_LENGTH_MESSAGES: Record<Locale, ShadowLengthMessages> = { en, es, pt, de, fr };
