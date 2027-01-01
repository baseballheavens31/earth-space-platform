import { seasonsOf } from '@esi/core/calendar';
import { sunDay } from '@esi/core/sky';
import type { Faq } from './faqs';
import { startOfLocalDay } from './places';
import { zoneName, zoneYearWords } from './citySky';
import type { Locale } from '../i18n/locales';
import { atClock, cap, dateIn, hmIn, inCity, MONTH, solstice, zoneNameIn, zoneYearWordsIn, type FaqLocale } from './faqLocale';

interface CityLike {
  name: string;
  lat: number;
  lon: number;
  tz: string;
}

const hm = (min: number) => {
  const r = Math.round(min);
  const h = Math.floor(r / 60),
    m = r % 60;
  const hours = `${h} hour${h === 1 ? '' : 's'}`;
  return m === 0 ? hours : `${hours} ${m} minute${m === 1 ? '' : 's'}`;
};

// Building an Intl formatter is slow; keep one per zone.
const HM = new Map<string, Intl.DateTimeFormat>();
const hmFormat = (tz: string) => {
  let f = HM.get(tz);
  if (!f) HM.set(tz, (f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })));
  return f;
};

/** Clock time of the day (minutes after local midnight) in the city's own zone. */
function localMinutes(d: Date, tz: string): number {
  const p = hmFormat(tz).formatToParts(d);
  return Number(p.find((x) => x.type === 'hour')!.value) * 60 + Number(p.find((x) => x.type === 'minute')!.value);
}

/** The earliest sunset and latest sunrise of the year, searched in the weeks either side of the winter solstice. */
function extremes(c: CityLike, year: number) {
  const north = c.lat >= 0;
  // Winter in the city's hemisphere: November to January in the north, May to July in the south.
  const startMonth = north ? 10 : 4;
  let earliestSet: { d: Date; m: number } | null = null;
  let latestRise: { d: Date; m: number } | null = null;
  // Every third day: these dates move by seconds a day near their extremes, and the answer says "around".
  for (let i = 0; i < 92; i += 3) {
    const day = new Date(Date.UTC(north ? year - 1 : year, startMonth, 1 + i, 12));
    const s = sunDay(c.lat, c.lon, startOfLocalDay(day, c.tz));
    if (s.regime !== 'normal' || !s.sunrise || !s.sunset) continue;
    const set = localMinutes(s.sunset, c.tz);
    const rise = localMinutes(s.sunrise, c.tz);
    if (!earliestSet || set < earliestSet.m) earliestSet = { d: s.sunset, m: set };
    if (!latestRise || rise > latestRise.m) latestRise = { d: s.sunrise, m: rise };
  }
  return { earliestSet, latestRise };
}

/** Questions people search for about sunrise, sunset and daylight in one city, worked out for that city. */
const DONE = new Map<string, Faq[]>();
/** `c.name` is the city's name in the page's language (cityNameIn). */
export function cityFaq(c: CityLike, year: number, locale: Locale = 'en'): Faq[] {
  const key = `${locale}|${c.name}|${c.lat}|${c.lon}|${c.tz}|${year}`;
  const hit = DONE.get(key);
  if (hit) return hit;
  const out = locale === 'en' ? cityFaqUncached(c, year) : cityFaqIn(c, year, locale);
  DONE.set(key, out);
  return out;
}

/**
 * The run of days around a solstice when the Sun never sets (polar-day) or never rises (polar-night), by each
 * local day's own rise and set; null when that day is a normal one. The run may cross New Year (polar night).
 */
export function polarRun(c: CityLike, around: Date, regime: 'polar-day' | 'polar-night'): { from: Date; to: Date } | null {
  const day = (k: number) => startOfLocalDay(new Date(around.getTime() + k * 86_400_000), c.tz);
  const is = (k: number) => sunDay(c.lat, c.lon, day(k)).regime === regime;
  if (!is(0)) return null;
  let a = 0,
    b = 0;
  while (a > -183 && is(a - 1)) a--;
  while (b < 183 && is(b + 1)) b++;
  return { from: day(a), to: day(b) };
}

function cityFaqUncached(c: CityLike, year: number): Faq[] {
  const date = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: c.tz, month: 'long', day: 'numeric' }).format(d);
  const clock = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: c.tz, hour: 'numeric', minute: '2-digit' }).format(d);
  const ss = seasonsOf(year);
  const north = c.lat >= 0;
  const longD = north ? ss.juneSolstice : ss.decemberSolstice;
  const shortD = north ? ss.decemberSolstice : ss.juneSolstice;
  const long = sunDay(c.lat, c.lon, startOfLocalDay(longD, c.tz));
  const short = sunDay(c.lat, c.lon, startOfLocalDay(shortD, c.tz));
  const faqs: Faq[] = [];

  const dayWords = (s: typeof long) =>
    s.regime === 'polar-day'
      ? '24 hours of daylight: the Sun does not set at all'
      : s.regime === 'polar-night'
        ? 'no daylight at all: the Sun does not rise'
        : `${hm(s.dayLengthMin ?? 0)} of daylight, from sunrise at ${clock(s.sunrise!)} to sunset at ${clock(s.sunset!)}`;
  faqs.push({
    q: `When is the longest day of the year in ${c.name}?`,
    a: `On the ${north ? 'June' : 'December'} solstice, ${date(longD)}, ${year}, with ${dayWords(long)}. The shortest day is ${date(shortD)}, with ${dayWords(short)}. Day length changes fastest around the equinoxes in March and September${Math.abs(c.lat) < 15 ? ', though this close to the equator it hardly changes through the year' : ''}.`,
  });

  if (Math.abs(c.lat) >= 10 && short.regime === 'normal') {
    const { earliestSet, latestRise } = extremes(c, year);
    if (earliestSet && latestRise) {
      faqs.push({
        q: `When is the earliest sunset in ${c.name}?`,
        a: `Around ${date(earliestSet.d)}, at about ${clock(earliestSet.d)}, a little before the shortest day. The latest sunrise comes after it, around ${date(latestRise.d)}, at about ${clock(latestRise.d)}. They fall either side of the solstice because solar noon drifts later through ${north ? 'December' : 'June'}, an effect of Earth’s tilted, elliptical orbit.`,
      });
    }
  }

  if (long.regime === 'polar-day' || short.regime === 'polar-night') {
    const day = polarRun(c, longD, 'polar-day'),
      night = polarRun(c, shortD, 'polar-night');
    faqs.push({
      q: `Does ${c.name} have the midnight sun?`,
      a: `${day ? `Yes. The Sun stays above the horizon all night from ${date(day.from)} to ${date(day.to)}.` : 'Not quite, but summer nights stay light.'} ${night ? `From ${date(night.from)} to ${date(night.to)} it does not rise at all (polar night), though there is twilight at midday.` : ''}`.trim(),
    });
  } else if (Math.abs(c.lat) >= 49 && long.regime === 'normal') {
    // At midnight on the solstice the Sun is 90° − latitude − 23.44° below the horizon; full darkness needs 18°.
    const dip = 90 - Math.abs(c.lat) - 23.44;
    // Darkness returns when the Sun's declination falls to 72° − latitude: days after the solstice from a cosine year.
    const k = (72 - Math.abs(c.lat)) / 23.44;
    const darkAgain =
      k > -1 && k < 1
        ? new Intl.DateTimeFormat('en-US', { timeZone: c.tz, month: 'long', day: 'numeric' }).format(
            new Date(longD.getTime() + ((Math.acos(k) * 365.24) / (2 * Math.PI)) * 86_400_000),
          )
        : null;
    faqs.push({
      q: `Does it get fully dark in ${c.name} in summer?`,
      a: `No, not around the ${north ? 'June' : 'December'} solstice. The Sun sets at ${clock(long.sunset!)} but at midnight is only about ${Math.round(dip)}° below the horizon, and the sky is fully dark only when it is 18° below, so a glow of twilight stays in the ${north ? 'north' : 'south'} all night${dip < 6 ? ' and it stays light enough to read outside (white nights)' : ''}. ${darkAgain ? `Truly dark nights return around ${darkAgain}.` : ''}`,
    });
  }
  faqs.push({
    q: `What time zone is ${c.name} in?`,
    a: `${c.name} is on ${zoneName(c.tz, year)} (time zone ${c.tz.replace(/_/g, ' ')}): ${zoneYearWords(c.tz, year)}. Every time on this page is local time there.`,
  });
  return faqs;
}

/** The same questions and facts in Spanish, Portuguese, German and French. */
function cityFaqIn(c: CityLike, year: number, l: FaqLocale): Faq[] {
  const n = c.name;
  const at = inCity(l, n);
  const date = (d: Date, y = false) => dateIn(l, c.tz, d, y);
  const clock = (d: Date) => atClock(l, c.tz, d);
  const ss = seasonsOf(year);
  const north = c.lat >= 0;
  const longD = north ? ss.juneSolstice : ss.decemberSolstice;
  const shortD = north ? ss.decemberSolstice : ss.juneSolstice;
  const long = sunDay(c.lat, c.lon, startOfLocalDay(longD, c.tz));
  const short = sunDay(c.lat, c.lon, startOfLocalDay(shortD, c.tz));
  const summer = solstice(l, north);
  const winter = solstice(l, !north);
  const winterMonth = (north ? MONTH.december : MONTH.june)[l];
  const nearEquator = Math.abs(c.lat) < 15;
  const faqs: Faq[] = [];

  // "con 16 horas y 3 minutos de luz, desde la salida del sol a las 05:45 hasta la puesta a las 21:48"
  const dayWords = (s: typeof long) => {
    if (s.regime === 'polar-day') return { es: 'con sol las 24 horas', pt: 'com sol 24 horas por dia', de: 'mit Sonne rund um die Uhr', fr: 'avec du soleil 24 heures sur 24' }[l];
    if (s.regime === 'polar-night') return { es: 'sin que llegue a salir el sol', pt: 'sem que o sol chegue a nascer', de: 'ganz ohne Sonnenaufgang', fr: 'sans aucun lever de soleil' }[l];
    const len = hmIn(l, s.dayLengthMin ?? 0);
    const rise = clock(s.sunrise!),
      set = clock(s.sunset!);
    return {
      es: `con ${len} de luz, desde la salida del sol ${rise} hasta la puesta ${set}`,
      pt: `com ${len} de luz, do nascer do sol ${rise} ao pôr do sol ${set}`,
      de: `mit ${len} Tageslicht, von Sonnenaufgang ${rise} bis Sonnenuntergang ${set}`,
      fr: `avec ${len} de jour, du lever du soleil ${rise} au coucher ${set}`,
    }[l];
  };
  faqs.push({
    q: {
      es: `¿Cuándo es el día más largo del año ${at}?`,
      pt: `Quando é o dia mais longo do ano ${at}?`,
      de: `Wann ist ${at} der längste Tag des Jahres?`,
      fr: `Quel est le jour le plus long de l’année ${at}\u00a0?`,
    }[l],
    a: {
      es: `En el ${summer}, el ${date(longD, true)}, ${dayWords(long)}. El día más corto es el ${date(shortD)}, ${dayWords(short)}. La duración del día cambia más deprisa en torno a los equinoccios de marzo y septiembre${nearEquator ? ', aunque tan cerca del ecuador apenas varía a lo largo del año' : ''}.`,
      pt: `No ${summer}, em ${date(longD, true)}, ${dayWords(long)}. O dia mais curto cai em ${date(shortD)}, ${dayWords(short)}. A duração do dia muda mais rápido perto dos equinócios de março e setembro${nearEquator ? ', embora tão perto do equador quase não varie ao longo do ano' : ''}.`,
      de: `Zur ${summer}, am ${date(longD, true)}, ${dayWords(long)}. Der kürzeste Tag ist der ${date(shortD)}, ${dayWords(short)}. Am schnellsten ändert sich die Tageslänge um die Tagundnachtgleichen im März und September${nearEquator ? ', so nah am Äquator aber kaum im Lauf des Jahres' : ''}.`,
      fr: `Au ${summer}, le ${date(longD, true)}, ${dayWords(long)}. Le jour le plus court est le ${date(shortD)}, ${dayWords(short)}. La durée du jour change le plus vite autour des équinoxes de mars et de septembre${nearEquator ? ', mais si près de l’équateur elle varie à peine au fil de l’année' : ''}.`,
    }[l],
  });

  if (Math.abs(c.lat) >= 10 && short.regime === 'normal') {
    const { earliestSet, latestRise } = extremes(c, year);
    if (earliestSet && latestRise) {
      const es = earliestSet.d,
        lr = latestRise.d;
      faqs.push({
        q: {
          es: `¿Cuándo es la puesta de sol más temprana ${at}?`,
          pt: `Quando é o pôr do sol mais cedo ${at}?`,
          de: `Wann ist ${at} der früheste Sonnenuntergang?`,
          fr: `Quand le soleil se couche-t-il le plus tôt ${at}\u00a0?`,
        }[l],
        a: {
          es: `Hacia el ${date(es)}, ${clock(es).replace(/^a /, 'a eso de ')}, poco antes del día más corto. La salida del sol más tardía llega después, hacia el ${date(lr)}, ${clock(lr).replace(/^a /, 'a eso de ')}. Caen a ambos lados del solsticio porque el mediodía solar se retrasa a lo largo de ${winterMonth}, un efecto de la inclinación de la Tierra y de su órbita elíptica.`,
          pt: `Perto de ${date(es)}, por volta d${clock(es).replace(/^à/, 'a')}, pouco antes do dia mais curto. O nascer do sol mais tardio vem depois, perto de ${date(lr)}, por volta d${clock(lr).replace(/^à/, 'a')}. Eles ficam um de cada lado do solstício porque o meio-dia solar vai ficando mais tarde ao longo de ${winterMonth}, efeito da inclinação da Terra e de sua órbita elíptica.`,
          de: `Um den ${date(es)}, ${clock(es).replace(/^um /, 'gegen ')}, kurz vor dem kürzesten Tag. Der späteste Sonnenaufgang folgt danach, um den ${date(lr)}, ${clock(lr).replace(/^um /, 'gegen ')}. Sie liegen zu beiden Seiten der Sonnenwende, weil der Sonnenmittag im ${winterMonth} immer später kommt, eine Folge der geneigten Erdachse und der elliptischen Erdbahn.`,
          fr: `Vers le ${date(es)}, ${clock(es).replace(/^à /, 'à environ ')}, peu avant le jour le plus court. Le lever du soleil le plus tardif vient après, vers le ${date(lr)}, ${clock(lr).replace(/^à /, 'à environ ')}. Ils tombent de part et d’autre du solstice parce que le midi solaire se décale vers plus tard tout au long du mois de ${winterMonth}, un effet de l’inclinaison de la Terre et de son orbite elliptique.`,
        }[l],
      });
    }
  }

  if (long.regime === 'polar-day' || short.regime === 'polar-night') {
    const run = polarRun(c, longD, 'polar-day'),
      dark = polarRun(c, shortD, 'polar-night');
    const yes = !!run;
    const night = !!dark;
    const span = (r: { from: Date; to: Date }) =>
      ({
        es: `del ${date(r.from)} al ${date(r.to)}`,
        pt: `de ${date(r.from)} a ${date(r.to)}`,
        de: `vom ${date(r.from)} bis zum ${date(r.to)}`,
        fr: `du ${date(r.from)} au ${date(r.to)}`,
      })[l];
    faqs.push({
      q: {
        es: `¿Hay sol de medianoche ${at}?`,
        pt: `Tem sol da meia-noite ${at}?`,
        de: `Gibt es ${at} die Mitternachtssonne?`,
        fr: `Y a-t-il un soleil de minuit ${at}\u00a0?`,
      }[l],
      a: {
        es: `${yes ? `Sí. El Sol se mantiene sobre el horizonte toda la noche ${span(run!)}.` : 'No del todo, pero las noches de verano siguen claras.'} ${night ? `${cap(span(dark!))} el Sol no llega a salir (noche polar), aunque a mediodía hay luz de crepúsculo.` : ''}`,
        pt: `${yes ? `Sim. O Sol fica acima do horizonte a noite toda ${span(run!)}.` : 'Não exatamente, mas as noites de verão continuam claras.'} ${night ? `${cap(span(dark!))} o Sol não chega a nascer (noite polar), embora haja crepúsculo ao meio-dia.` : ''}`,
        de: `${yes ? `Ja. ${cap(span(run!))} bleibt die Sonne die ganze Nacht über dem Horizont.` : 'Nicht ganz, aber die Sommernächte bleiben hell.'} ${night ? `${cap(span(dark!))} geht die Sonne gar nicht auf (Polarnacht), mittags herrscht aber Dämmerung.` : ''}`,
        fr: `${yes ? `Oui. ${cap(span(run!))}, le Soleil reste au-dessus de l’horizon toute la nuit.` : 'Pas tout à fait, mais les nuits d’été restent claires.'} ${night ? `${cap(span(dark!))}, le Soleil ne se lève pas du tout (nuit polaire), même si le crépuscule éclaire le milieu de la journée.` : ''}`,
      }[l].trim(),
    });
  } else if (Math.abs(c.lat) >= 49 && long.regime === 'normal') {
    const dip = Math.round(90 - Math.abs(c.lat) - 23.44);
    const k = (72 - Math.abs(c.lat)) / 23.44;
    const darkAgain = k > -1 && k < 1 ? date(new Date(longD.getTime() + ((Math.acos(k) * 365.24) / (2 * Math.PI)) * 86_400_000)) : null;
    const white = dip < 6;
    const set = clock(long.sunset!);
    faqs.push({
      q: {
        es: `¿Llega a oscurecer del todo ${at} en verano?`,
        pt: `Escurece totalmente ${at} no verão?`,
        de: `Wird es ${at} im Sommer richtig dunkel?`,
        fr: `Fait-il complètement nuit ${at} en été\u00a0?`,
      }[l],
      a: {
        es: `No, no en torno al ${summer}. El Sol se pone ${set}, pero a medianoche está solo unos ${dip}° bajo el horizonte, y el cielo solo queda del todo oscuro cuando está 18° por debajo, así que un resplandor de crepúsculo se mantiene en el ${north ? 'norte' : 'sur'} toda la noche${white ? ' y hay luz suficiente para leer al aire libre (noches blancas)' : ''}. ${darkAgain ? `Las noches realmente oscuras vuelven hacia el ${darkAgain}.` : ''}`,
        pt: `Não perto do ${summer}. O Sol se põe ${set}, mas à meia-noite fica só cerca de ${dip}° abaixo do horizonte, e o céu só fica totalmente escuro quando ele está 18° abaixo; por isso um brilho de crepúsculo fica no ${north ? 'norte' : 'sul'} a noite toda${white ? ' e há luz suficiente para ler ao ar livre (noites brancas)' : ''}. ${darkAgain ? `As noites realmente escuras voltam por volta de ${darkAgain}.` : ''}`,
        de: `Nein, nicht um die ${summer}. Die Sonne geht ${set} unter, steht um Mitternacht aber nur etwa ${dip}° unter dem Horizont; richtig dunkel ist der Himmel erst, wenn sie 18° darunter steht. Deshalb bleibt die ganze Nacht ein Dämmerungsschein im ${north ? 'Norden' : 'Süden'}${white ? ', und es bleibt hell genug, um draußen zu lesen (weiße Nächte)' : ''}. ${darkAgain ? `Wirklich dunkle Nächte kehren um den ${darkAgain} zurück.` : ''}`,
        fr: `Non, pas autour du ${summer}. Le Soleil se couche ${set}, mais à minuit il n’est qu’à environ ${dip}° sous l’horizon, et le ciel n’est complètement noir que lorsqu’il descend à 18° sous l’horizon\u00a0: une lueur crépusculaire reste donc au ${north ? 'nord' : 'sud'} toute la nuit${white ? ' et il fait assez clair pour lire dehors (nuits blanches)' : ''}. ${darkAgain ? `Les nuits vraiment noires reviennent vers le ${darkAgain}.` : ''}`,
      }[l].trim(),
    });
  }

  const tz = c.tz.replace(/_/g, ' ');
  const zn = zoneNameIn(l, c.tz, year);
  const zone = zn ? `${tz} (${zn})` : tz;
  const words = zoneYearWordsIn(l, c.tz, year);
  faqs.push({
    q: {
      es: `¿En qué zona horaria está ${n}?`,
      pt: `Qual é o fuso horário ${at}?`,
      de: `Welche Zeitzone gilt ${at}?`,
      fr: `Quel est le fuseau horaire ${at}\u00a0?`,
    }[l],
    a: {
      es: `${n} está en la zona horaria ${zone}: ${words}. Todas las horas de esta página son la hora local de allí.`,
      pt: `${cap(at)} vale o fuso horário ${zone}: ${words}. Todos os horários desta página estão na hora local de lá.`,
      de: `${cap(at)} gilt die Zeitzone ${zone}: ${words}. Alle Zeiten auf dieser Seite sind Ortszeit.`,
      fr: `${cap(at)}, le fuseau horaire est ${zone}\u00a0: ${words}. Toutes les heures de cette page sont à l’heure locale.`,
    }[l],
  });
  return faqs;
}
