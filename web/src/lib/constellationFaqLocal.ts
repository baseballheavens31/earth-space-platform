/**
 * The constellation FAQ in Spanish, Portuguese (Brazil), German and French: the same questions and the same sums
 * as the English one in constellationFaq.ts, worded for each language. Sentences about the constellation use
 * "la constelación / a constelação / das Sternbild / la constellation" as their subject, so no verb or adjective
 * has to agree with its name; questions use the name with its article (conWith).
 */
import type { Faq } from './faqs';
import { bestMonthIndex, constellations, visibleLatitudes, type Constellation } from './constellations';
import { deepSkyIn, neighbours, ORIGIN, signpost, sizeRank } from './constellationGuide';
import { CONSTELLATION_MESSAGES } from '../i18n/messages/constellation';
import { BRIGHTEST_STARS_MESSAGES } from '../i18n/messages/brightestStars';
import { SKY_CHART_MESSAGES } from '../i18n/messages/skyChart';
import { conWith, dsoLocal, FAQ_REGIONS, frDe, meaningSentence, type FaqLocale } from '../i18n/messages/constellationFaq';
import { LOCALES } from '../i18n/locales';
import { storyLead } from './constellationStories';
import { constellationName } from '../i18n/constellationNames';
import { findingSteps } from './constellationFinding';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

interface Words {
  whenQ: (the: string) => string;
  best: (month: string) => string;
  circumNorth: (lat: string) => string;
  circumSouth: (lat: string) => string;
  window: (from: string, to: string) => string;
  riseEarlier: (chart: string) => string;
  whereQ: (the: string) => string;
  whole: (south: string, north: string) => string;
  noneNorth: (lat: string) => string;
  noneSouth: (lat: string) => string;
  neverSetsNorth: (lat: string) => string;
  neverSetsSouth: (lat: string) => string;
  fully: (list: string) => string;
  /** `first`: no "seen whole from" part before it. */
  never: (list: string, first: boolean) => string;
  partly: (list: string, side: 'south' | 'north') => string;
  sizeQ: (of: string) => string;
  covers: (area: string) => string;
  borders: (list: string) => string;
  findQ: (the: string) => string;
  findOwn: (star: string, mag: string) => string;
  findFrom: (star: string, deg: string, fists: string, one: boolean) => string;
  findEnd: (month: string, chart: string) => string;
  dsoQ: (inside: string) => string;
  dsoList: (n: number, list: string) => string;
  dsoEyes: (label: string) => string;
  dsoGear: (one: boolean) => string;
  nameQ: (name: string) => string;
  brightQ: (of: string) => string;
  brightNamed: (star: string, mag: string, how: 'top' | 'easy' | 'dark' | null, others: string | null, count: number) => string;
  brightUnnamed: (mag: string, dark: boolean, count: number) => string;
}

const W: Record<FaqLocale, Words> = {
  es: {
    whenQ: (t) => `¿Cuál es la mejor época para ver ${t}?`,
    best: (m) => `La constelación se ve mejor en las noches de ${m}, cuando está más alta en el cielo hacia las 21:00. `,
    circumNorth: (l) =>
      `Al norte de ${l} no se pone nunca: está sobre el horizonte todas las noches despejadas del año, girando alrededor del polo, y el mejor mes es solo cuando está más alta al anochecer. `,
    circumSouth: (l) =>
      `Al sur de ${l} no se pone nunca: está sobre el horizonte todas las noches despejadas del año, girando alrededor del polo sur celeste, y el mejor mes es solo cuando está más alta al anochecer. `,
    window: (a, b) =>
      `Se ve al anochecer unos dos meses antes y después, más o menos de ${a} a ${b}; antes en el año sale de madrugada, y más tarde se pone poco después de oscurecer. `,
    riseEarlier: (ch) =>
      `Las estrellas salen unos cuatro minutos antes cada noche. Mira dónde está esta noche en el [mapa del cielo](${ch}).`,
    whereQ: (t) => `¿Es posible ver ${t} desde donde vivo?`,
    whole: (s, n) => `La constelación entera sale sobre el horizonte en algún momento desde cualquier lugar entre ${s} y ${n}. `,
    noneNorth: (l) => `Al norte de ${l} no sale nunca ninguna parte. `,
    noneSouth: (l) => `Al sur de ${l} no sale nunca ninguna parte. `,
    neverSetsNorth: (l) => `Al norte de ${l} no se pone nunca. `,
    neverSetsSouth: (l) => `Al sur de ${l} no se pone nunca. `,
    fully: (x) => `Se ve entera desde ${x}`,
    never: (x, first) => `${first ? 'No' : 'no'} sale nunca en ${x}.`,
    partly: (x, side) =>
      ` En ${x} solo sale una parte, o solo se ve desde el ${side === 'south' ? 'sur' : 'norte'} del país, baja sobre el horizonte.`,
    sizeQ: (o) => `¿Qué tamaño tiene la constelación ${o} y cuáles son sus vecinas?`,
    covers: (a) => `La constelación ocupa ${a}. `,
    borders: (x) => `Limita con ${x}.`,
    findQ: (t) => `¿Cómo encontrar ${t} en el cielo?`,
    findOwn: (s, mag) => `Empieza por ${s}, su estrella más brillante, de magnitud ${mag}; el resto de la figura está a su alrededor. `,
    findFrom: (s, deg, f, one) =>
      `Empieza por ${s}, la estrella brillante más cercana: el centro de la constelación está a unos ${deg}° de ella, más o menos ${f} ${one ? 'puño' : 'puños'} con el brazo estirado. `,
    findEnd: (m, ch) =>
      `Se ve mejor en las noches de ${m}. La sección de arriba calcula dónde está esta noche desde tu lugar, y el [mapa del cielo](${ch}) muestra todo el cielo.`,
    dsoQ: (i) => `¿Qué objetos de cielo profundo hay ${i}?`,
    dsoList: (n, x) =>
      n === 1
        ? `El único de nuestra lista es ${x}.`
        : n > 4
          ? `Los más brillantes de los ${n} de nuestra lista son ${x}.`
          : `Los ${n} de nuestra lista son ${x}.`,
    dsoEyes: (l) => `${l} se ve sin telescopio desde un lugar oscuro; con prismáticos se ve mejor.`,
    dsoGear: (one) =>
      one
        ? 'Para verlo hacen falta prismáticos o un telescopio pequeño y un cielo oscuro.'
        : 'Para ver la mayoría hacen falta prismáticos o un telescopio pequeño y un cielo oscuro.',
    nameQ: (n) => `¿De dónde viene el nombre ${n}?`,
    brightQ: (o) => `¿Cuál es la estrella más brillante ${o}?`,
    brightNamed: (s, mag, how, others, n) =>
      `${s}, de magnitud ${mag}${how === 'top' ? ', una de las estrellas más brillantes de todo el cielo' : how === 'easy' ? ', fácil de ver a simple vista' : how === 'dark' ? ', visible a simple vista desde un lugar oscuro' : ''}.${others ? ` Otras estrellas con nombre: ${others}.` : ''} La constelación tiene ${n === 1 ? 'una estrella más brillante' : `${n} estrellas más brillantes`} que la magnitud 5.`,
    brightUnnamed: (mag, dark, n) =>
      `Su estrella más brillante no tiene nombre tradicional; brilla con magnitud ${mag}${dark ? ', visible a simple vista desde un lugar oscuro' : ''}. La constelación tiene ${n === 1 ? 'una estrella más brillante' : `${n} estrellas más brillantes`} que la magnitud 5, así que ${n < 10 ? 'es débil: conviene buscarla desde un lugar oscuro' : 'es bastante fácil de seguir lejos de las luces de la ciudad'}.`,
  },
  pt: {
    whenQ: (t) => `Qual é a melhor época para ver ${t}?`,
    best: (m) => `A constelação fica melhor nas noites de ${m}, quando está no ponto mais alto do céu por volta das 21h. `,
    circumNorth: (l) =>
      `Ao norte de ${l} ela nunca se põe: fica acima do horizonte em todas as noites limpas do ano, girando em torno do polo, e o melhor mês é só quando ela está mais alta no começo da noite. `,
    circumSouth: (l) =>
      `Ao sul de ${l} ela nunca se põe: fica acima do horizonte em todas as noites limpas do ano, girando em torno do polo sul celeste, e o melhor mês é só quando ela está mais alta no começo da noite. `,
    window: (a, b) =>
      `Ela aparece no começo da noite por uns dois meses antes e depois, mais ou menos de ${a} a ${b}; antes disso ela nasce de madrugada, e depois se põe logo após escurecer. `,
    riseEarlier: (ch) =>
      `As estrelas nascem uns quatro minutos mais cedo a cada noite. Veja onde ela está hoje à noite no [mapa do céu](${ch}).`,
    whereQ: (t) => `Dá para ver ${t} de onde eu moro?`,
    whole: (s, n) => `A constelação inteira nasce acima do horizonte em algum momento em qualquer lugar entre ${s} e ${n}. `,
    noneNorth: (l) => `Ao norte de ${l} nenhuma parte dela nasce. `,
    noneSouth: (l) => `Ao sul de ${l} nenhuma parte dela nasce. `,
    neverSetsNorth: (l) => `Ao norte de ${l} ela nunca se põe. `,
    neverSetsSouth: (l) => `Ao sul de ${l} ela nunca se põe. `,
    fully: (x) => `Dá para vê-la inteira a partir ${x}`,
    never: (x, first) => `${first ? 'Ela' : 'ela'} nunca nasce ${x}.`,
    partly: (x, side) =>
      ` ${cap(x)}, só parte dela nasce, ou ela só aparece no ${side === 'south' ? 'sul' : 'norte'} do país, baixa no horizonte.`,
    sizeQ: (o) => `Qual é o tamanho ${o} e quais constelações ficam ao lado?`,
    covers: (a) => `A constelação ocupa ${a}. `,
    borders: (x) => `Faz fronteira com ${x}.`,
    findQ: (t) => `Como encontrar ${t} no céu?`,
    findOwn: (s, mag) => `Comece por ${s}, a estrela mais brilhante dela, de magnitude ${mag}; o resto da figura fica em volta. `,
    findFrom: (s, deg, f, one) =>
      `Comece por ${s}, a estrela brilhante mais próxima: o centro da constelação fica a uns ${deg}° dela, cerca de ${f} ${one ? 'punho' : 'punhos'} com o braço esticado. `,
    findEnd: (m, ch) =>
      `Ela fica melhor posicionada nas noites de ${m}. A seção acima calcula onde ela está hoje à noite de onde você está, e o [mapa do céu](${ch}) mostra o céu inteiro.`,
    dsoQ: (i) => `Quais objetos de céu profundo há ${i}?`,
    dsoList: (n, x) =>
      n === 1
        ? `O único da nossa lista é ${x}.`
        : n > 4
          ? `Os mais brilhantes dos ${n} da nossa lista são ${x}.`
          : `Os ${n} da nossa lista são ${x}.`,
    dsoEyes: (l) => `${l} pode ser visto sem telescópio de um lugar escuro; com binóculos fica ainda melhor.`,
    dsoGear: (one) =>
      one
        ? 'Para vê-lo, é preciso binóculos ou um telescópio pequeno e céu escuro.'
        : 'Para a maioria deles, é preciso binóculos ou um telescópio pequeno e céu escuro.',
    nameQ: (n) => `Qual é a origem do nome ${n}?`,
    brightQ: (o) => `Qual é a estrela mais brilhante ${o}?`,
    brightNamed: (s, mag, how, others, n) =>
      `${s}, de magnitude ${mag}${how === 'top' ? ', uma das estrelas mais brilhantes de todo o céu' : how === 'easy' ? ', fácil de ver a olho nu' : how === 'dark' ? ', visível a olho nu de um lugar escuro' : ''}.${others ? ` Outras estrelas com nome: ${others}.` : ''} A constelação tem ${n === 1 ? 'uma estrela mais brilhante' : `${n} estrelas mais brilhantes`} que a magnitude 5.`,
    brightUnnamed: (mag, dark, n) =>
      `A estrela mais brilhante dela não tem nome tradicional; brilha com magnitude ${mag}${dark ? ', visível a olho nu de um lugar escuro' : ''}. A constelação tem ${n === 1 ? 'uma estrela mais brilhante' : `${n} estrelas mais brilhantes`} que a magnitude 5, então ${n < 10 ? 'é uma constelação fraca, melhor procurá-la de um lugar escuro' : 'é razoavelmente fácil de acompanhar longe das luzes da cidade'}.`,
  },
  de: {
    whenQ: (t) => `Wann ist ${t} am besten zu sehen?`,
    best: (m) => `Am besten ist das Sternbild an Abenden im ${m} zu sehen, wenn es gegen 21 Uhr am höchsten steht. `,
    circumNorth: (l) =>
      `Nördlich von ${l} geht es nie unter: Es steht in jeder klaren Nacht des Jahres am Himmel und kreist um den Pol; der beste Monat ist nur der, in dem es abends am höchsten steht. `,
    circumSouth: (l) =>
      `Südlich von ${l} geht es nie unter: Es steht in jeder klaren Nacht des Jahres am Himmel und kreist um den Himmelssüdpol; der beste Monat ist nur der, in dem es abends am höchsten steht. `,
    window: (a, b) =>
      `Am Abendhimmel steht es etwa zwei Monate davor und danach, ungefähr von ${a} bis ${b}; früher im Jahr geht es erst spät in der Nacht auf, später geht es bald nach Einbruch der Dunkelheit unter. `,
    riseEarlier: (ch) =>
      `Die Sterne gehen jede Nacht etwa vier Minuten früher auf. Wo es heute Abend steht, zeigt die [Sternkarte](${ch}).`,
    whereQ: (t) => `Kann man ${t} von meinem Wohnort aus sehen?`,
    whole: (s, n) => `Das ganze Sternbild geht irgendwann über dem Horizont auf, überall zwischen ${s} und ${n}. `,
    noneNorth: (l) => `Nördlich von ${l} geht kein Teil davon je auf. `,
    noneSouth: (l) => `Südlich von ${l} geht kein Teil davon je auf. `,
    neverSetsNorth: (l) => `Nördlich von ${l} geht es nie unter. `,
    neverSetsSouth: (l) => `Südlich von ${l} geht es nie unter. `,
    fully: (x) => `In ${x} ist das ganze Sternbild zu sehen`,
    never: (x, first) => `${first ? 'In' : 'in'} ${x} geht es nie auf.`,
    partly: (x, side) =>
      ` In ${x} geht nur ein Teil davon auf, oder es ist nur im ${side === 'south' ? 'Süden' : 'Norden'} des Landes zu sehen, tief am Horizont.`,
    sizeQ: (o) => `Wie groß ist ${o}, und welche Sternbilder grenzen daran?`,
    covers: (a) => `Das Sternbild umfasst ${a}. `,
    borders: (x) => `Es grenzt an die Sternbilder ${x}.`,
    findQ: (t) => `Wie findet man ${t}?`,
    findOwn: (s, mag) => `Beginnen Sie bei ${s}, seinem hellsten Stern mit Größe ${mag}; der Rest der Figur liegt darum herum. `,
    findFrom: (s, deg, f, one) =>
      `Beginnen Sie bei ${s}, dem nächsten hellen Stern: Die Mitte des Sternbilds liegt etwa ${deg}° davon entfernt, ungefähr ${f} ${one ? 'Faustbreite' : 'Faustbreiten'} bei ausgestrecktem Arm. `,
    findEnd: (m, ch) =>
      `Am besten steht es an Abenden im ${m}. Der Abschnitt oben berechnet, wo es heute Nacht von Ihrem Ort aus steht, und die [Sternkarte](${ch}) zeigt den ganzen Himmel.`,
    dsoQ: (i) => `Welche Deep-Sky-Objekte gibt es ${i}?`,
    dsoList: (n, x) =>
      n === 1
        ? `Das einzige auf unserer Liste ist ${x}.`
        : n > 4
          ? `Die hellsten der ${n} auf unserer Liste sind ${x}.`
          : `Die ${n} auf unserer Liste sind ${x}.`,
    dsoEyes: (l) => `${l} ist an einem dunklen Ort ohne Teleskop zu sehen; im Fernglas wirkt es besser.`,
    dsoGear: (one) =>
      one
        ? 'Dafür brauchen Sie ein Fernglas oder ein kleines Teleskop und einen dunklen Himmel.'
        : 'Für die meisten brauchen Sie ein Fernglas oder ein kleines Teleskop und einen dunklen Himmel.',
    nameQ: (n) => `Woher kommt der Name ${n}?`,
    brightQ: (o) => `Welcher ist der hellste Stern ${o}?`,
    brightNamed: (s, mag, how, others, n) =>
      `${s}, mit Größe ${mag}${how === 'top' ? ', einer der hellsten Sterne am ganzen Himmel' : how === 'easy' ? ', mit bloßem Auge leicht zu sehen' : how === 'dark' ? ', an einem dunklen Ort mit bloßem Auge zu sehen' : ''}.${others ? ` Weitere Sterne mit Namen: ${others}.` : ''} Das Sternbild hat ${n === 1 ? 'einen Stern' : `${n} Sterne`} heller als Größe 5.`,
    brightUnnamed: (mag, dark, n) =>
      `Sein hellster Stern hat keinen traditionellen Namen; er leuchtet mit Größe ${mag}${dark ? ' und ist an einem dunklen Ort mit bloßem Auge zu sehen' : ''}. Das Sternbild hat ${n === 1 ? 'einen Stern' : `${n} Sterne`} heller als Größe 5, ${n < 10 ? 'ist also lichtschwach und am besten von einem dunklen Ort aus zu finden' : 'ist also abseits der Stadtlichter recht leicht nachzuverfolgen'}.`,
  },
  fr: {
    whenQ: (t) => `Quand observer ${t} dans le ciel ?`,
    best: (m) => `La constellation est la mieux placée les soirs ${frDe(m)}, quand elle est au plus haut vers 21 h. `,
    circumNorth: (l) =>
      `Au nord de ${l}, elle ne se couche jamais : elle est levée chaque nuit claire de l’année et tourne autour du pôle ; le meilleur mois est seulement celui où elle est la plus haute en soirée. `,
    circumSouth: (l) =>
      `Au sud de ${l}, elle ne se couche jamais : elle est levée chaque nuit claire de l’année et tourne autour du pôle céleste sud ; le meilleur mois est seulement celui où elle est la plus haute en soirée. `,
    window: (a, b) =>
      `Elle est visible en soirée environ deux mois avant et après, à peu près ${frDe(a)} à ${b} ; plus tôt dans l’année, elle se lève tard dans la nuit, et plus tard, elle se couche peu après la tombée de la nuit. `,
    riseEarlier: (ch) =>
      `Les étoiles se lèvent environ quatre minutes plus tôt chaque nuit. Voyez où elle se trouve ce soir sur la [carte du ciel](${ch}).`,
    whereQ: (t) => `Peut-on voir ${t} depuis chez moi ?`,
    whole: (s, n) => `La constellation entière se lève au-dessus de l’horizon à un moment ou à un autre partout entre ${s} et ${n}. `,
    noneNorth: (l) => `Au nord de ${l}, aucune partie ne se lève jamais. `,
    noneSouth: (l) => `Au sud de ${l}, aucune partie ne se lève jamais. `,
    neverSetsNorth: (l) => `Au nord de ${l}, elle ne se couche jamais. `,
    neverSetsSouth: (l) => `Au sud de ${l}, elle ne se couche jamais. `,
    fully: (x) => `On la voit en entier depuis ${x}`,
    never: (x, first) => `${first ? 'Elle' : 'elle'} ne se lève jamais depuis ${x}.`,
    partly: (x, side) =>
      ` Depuis ${x}, seule une partie se lève, ou elle n’est visible que depuis le ${side === 'south' ? 'sud' : 'nord'} du territoire, basse sur l’horizon.`,
    sizeQ: (o) => `Quelle est la taille de la constellation ${o} et quelles sont ses voisines ?`,
    covers: (a) => `La constellation couvre ${a}. `,
    borders: (x) => `Elle a pour voisines ${x}.`,
    findQ: (t) => `Comment trouver ${t} dans le ciel ?`,
    findOwn: (s, mag) => `Partez ${frDe(s)}, son étoile la plus brillante, de magnitude ${mag} ; le reste de la figure l’entoure. `,
    findFrom: (s, deg, f, one) =>
      `Partez ${frDe(s)}, l’étoile brillante la plus proche : le centre de la constellation se trouve à environ ${deg}° de celle-ci, soit à peu près ${f} ${one ? 'poing' : 'poings'} à bout de bras. `,
    findEnd: (m, ch) =>
      `Elle est la mieux placée les soirs ${frDe(m)}. La section ci-dessus calcule où elle se trouve ce soir depuis chez vous, et la [carte du ciel](${ch}) montre tout le ciel.`,
    dsoQ: (i) => `Quels objets du ciel profond trouve-t-on ${i} ?`,
    dsoList: (n, x) =>
      n === 1
        ? `Le seul de notre liste est ${x}.`
        : n > 4
          ? `Les plus brillants des ${n} de notre liste sont ${x}.`
          : `Les ${n} de notre liste sont ${x}.`,
    dsoEyes: (l) => `${l} se voit sans télescope depuis un site sombre ; aux jumelles, c’est encore mieux.`,
    dsoGear: (one) =>
      one
        ? 'Il faut des jumelles ou un petit télescope et un ciel noir pour l’observer.'
        : 'Pour la plupart, il faut des jumelles ou un petit télescope et un ciel noir.',
    nameQ: (n) => `D’où vient le nom ${n} ?`,
    brightQ: (o) => `Quelle est l’étoile la plus brillante ${o} ?`,
    brightNamed: (s, mag, how, others, n) =>
      `${s}, de magnitude ${mag}${how === 'top' ? ', l’une des étoiles les plus brillantes de tout le ciel' : how === 'easy' ? ', facile à voir à l’œil nu' : how === 'dark' ? ', visible à l’œil nu depuis un site sombre' : ''}.${others ? ` Ses autres étoiles nommées : ${others}.` : ''} La constellation compte ${n === 1 ? 'une étoile plus brillante' : `${n} étoiles plus brillantes`} que la magnitude 5.`,
    brightUnnamed: (mag, dark, n) =>
      `Son étoile la plus brillante n’a pas de nom traditionnel ; elle brille à la magnitude ${mag}${dark ? ', visible à l’œil nu depuis un site sombre' : ''}. La constellation compte ${n === 1 ? 'une étoile plus brillante' : `${n} étoiles plus brillantes`} que la magnitude 5 : ${n < 10 ? 'c’est une constellation discrète, à chercher depuis un endroit sombre' : 'elle est assez facile à suivre loin des lumières de la ville'}.`,
  },
};

export function localFaq(c: Constellation, locale: FaqLocale): Faq[] {
  const w = W[locale];
  const m = CONSTELLATION_MESSAGES[locale];
  const intl = LOCALES[locale].intl;
  const month = (i: number) => new Intl.DateTimeFormat(intl, { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2001, i, 15));
  const num = (x: number, d: number) => new Intl.NumberFormat(intl, { minimumFractionDigits: d, maximumFractionDigits: d }).format(x);
  const mag1 = (x: number) => num(Math.round(x * 10) / 10 || 0, 1);
  const lat = (x: number) => `${Math.abs(Math.round(x))}° ${x >= 0 ? m.n : m.s}`;
  const list = (xs: string[]) => new Intl.ListFormat(intl, { style: 'long', type: 'conjunction' }).format(xs);
  const star = (s: string) => BRIGHTEST_STARS_MESSAGES[locale].names[s] ?? s;
  const chart = SKY_CHART_MESSAGES[locale].path;
  const the = conWith(c.abbr, locale, 'the');
  const of = conWith(c.abbr, locale, 'of');

  const best = bestMonthIndex(c.ra);
  const v = visibleLatitudes(c);
  const anyNorth = Math.min(90, 90 + c.decMax);
  const anySouth = Math.max(-90, -90 + c.decMin);
  const circumNorth = c.decMin > 0 ? 90 - c.decMin : null;
  const circumSouth = c.decMax < 0 ? -90 - c.decMax : null;
  const top = c.stars[0];
  const named = c.stars.filter((s) => s.name);

  const where = FAQ_REGIONS[locale].map((r) => {
    const whole = r.south >= v.south && r.north <= v.north;
    const none = r.south > anyNorth || r.north < anySouth;
    return { r, word: whole ? 'all' : none ? 'none' : 'part' };
  });
  const fully = where.filter((x) => x.word === 'all').map((x) => x.r.from);
  const partly = where.filter((x) => x.word === 'part').map((x) => x.r.in);
  const never = where.filter((x) => x.word === 'none').map((x) => x.r.in);

  const faqs: Faq[] = [
    {
      q: w.whenQ(the),
      a:
        w.best(month(best)) +
        (circumNorth !== null && circumNorth <= 50
          ? w.circumNorth(lat(circumNorth))
          : circumSouth !== null && circumSouth >= -50
            ? w.circumSouth(lat(circumSouth))
            : w.window(month((best + 10) % 12), month((best + 2) % 12))) +
        w.riseEarlier(chart),
    },
    {
      q: w.whereQ(the),
      a: (
        w.whole(lat(v.south), lat(v.north)) +
        (anyNorth < 90 ? w.noneNorth(lat(anyNorth)) : '') +
        (anySouth > -90 ? w.noneSouth(lat(anySouth)) : '') +
        (circumNorth !== null && circumNorth < 90 ? w.neverSetsNorth(lat(circumNorth)) : '') +
        (circumSouth !== null && circumSouth > -90 ? w.neverSetsSouth(lat(circumSouth)) : '') +
        (fully.length ? w.fully(list(fully)) : '') +
        (fully.length && never.length ? '; ' : fully.length ? '.' : '') +
        (never.length ? w.never(list(never), !fully.length) : '') +
        (partly.length ? w.partly(list(partly), anyNorth < 90 ? 'south' : 'north') : '')
      ).trim(),
    },
  ];
  const size = sizeRank(c.abbr);
  // German lists them after "an die Sternbilder", so bare names.
  const next = neighbours(c.abbr).map((a) => (locale === 'de' ? (constellationName(a, locale) ?? a) : conWith(a, locale, 'the')));
  faqs.push({
    q: w.sizeQ(locale === 'de' ? the : of),
    a: `${w.covers(m.areaValue(new Intl.NumberFormat(intl, { maximumFractionDigits: 0 }).format(Math.round(size.area)), size.rank))}${next.length ? w.borders(list(next)) : ''}`.trim(),
  });
  const sp = signpost(c, constellations());
  const steps = findingSteps(c.slug, locale);
  if (steps) {
    // The steps already say when it is up, so only the pointer to the live section and the chart follows.
    faqs.push({ q: w.findQ(the), a: `${steps} ${w.findEnd(month(best), chart).replace(/^[^.]+\. /, '')}` });
  } else if (sp) {
    const fists = Math.max(1, Math.round(sp.sep / 5) / 2);
    faqs.push({
      q: w.findQ(the),
      a:
        (sp.own
          ? w.findOwn(star(sp.name), mag1(sp.mag))
          : w.findFrom(star(sp.name), num(Math.round(sp.sep), 0), num(fists, fists % 1 ? 1 : 0), fists === 1)) +
        w.findEnd(month(best), chart),
    });
  }
  const dso = deepSkyIn(c.abbr);
  if (dso.length) {
    const shown = dso.slice(0, 4).map((d) => dsoLocal(d, locale));
    const names = shown.map((d) => `${d.label}${d.name ? ` (${d.name})` : ''}`);
    faqs.push({
      q: w.dsoQ(conWith(c.abbr, locale, 'in')),
      a: `${w.dsoList(dso.length, list(names))} ${dso[0]!.mag !== null && dso[0]!.mag <= 4.5 ? w.dsoEyes(shown[0]!.label) : w.dsoGear(dso.length === 1)}`,
    });
  }
  const origin = ORIGIN[c.abbr];
  if (origin) {
    faqs.push({ q: w.nameQ(constellationName(c.abbr, locale) ?? c.latin), a: `${meaningSentence(c, locale) || (c.english === c.latin ? storyLead(c.slug, locale) : '')}${m.origins[origin]}` });
  }
  if (top) {
    faqs.push({
      q: w.brightQ(locale === 'de' ? conWith(c.abbr, locale, 'in') : of),
      a: top.name
        ? w.brightNamed(
            star(top.name),
            mag1(top.mag),
            top.mag < 1.5 ? 'top' : top.mag < 4 ? 'easy' : top.mag < 5 ? 'dark' : null,
            named.length > 1 ? list(named.slice(1, 4).map((s) => star(s.name!))) : null,
            c.stars.length,
          )
        : w.brightUnnamed(mag1(top.mag), top.mag < 5, c.stars.length),
    });
  }
  return faqs;
}
