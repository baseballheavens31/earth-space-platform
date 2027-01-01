/**
 * Translation batch t10: sky and space pages in Spanish, Portuguese, German and French. Each shared table
 * (twins, prerendered routes, app routes, menu labels, language home pages, FAQs) spreads its part from here.
 * No React and no imports from twins.ts, so every table can import this file.
 */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import { SKY_TONIGHT_MESSAGES } from '../messages/skyTonight';
import { SKY_CHART_MESSAGES } from '../messages/skyChart';
import { STARGAZING_MESSAGES } from '../messages/stargazing';
import { SUN_PATH_MESSAGES } from '../messages/sunPath';
import { SOLAR_CYCLE_MESSAGES } from '../messages/solarCycle';
import { STARLINK_MESSAGES } from '../messages/starlink';
import { SPACE_JUNK_MESSAGES } from '../messages/spaceJunk';
import { SPACECRAFT_MESSAGES } from '../messages/spacecraft';
import { T10_FAQ_TEXT } from './t10Faqs';

type Twin = Partial<Record<Locale, string>> & { en: string };
type Meta = { path: string; metaTitle: string; description: string };
type Tr = Exclude<Locale, 'en'>;

/** Message files whose title and description are the search result of each language version. */
export const T10_PAGES: Record<Locale, Meta>[] = [
  SKY_TONIGHT_MESSAGES,
  SKY_CHART_MESSAGES,
  STARGAZING_MESSAGES,
  SUN_PATH_MESSAGES,
  SOLAR_CYCLE_MESSAGES,
  STARLINK_MESSAGES,
  SPACE_JUNK_MESSAGES,
  SPACECRAFT_MESSAGES,
];
const PAGES = T10_PAGES;

/** Language versions of each page (all four translations are complete). */
export const T10_TWINS: Twin[] = PAGES.map((msgs) => ({ en: msgs.en.path, es: msgs.es.path, pt: msgs.pt.path, de: msgs.de.path, fr: msgs.fr.path }));

/** For simpleRoutes: [messages, English page already listed in routeMeta]. */
export const T10_SIMPLE: [Record<Locale, Meta>, boolean][] = PAGES.map((msgs) => [msgs, true]);

/** For App.tsx: translated address (no leading slash) and the English address whose page draws it. */
export const T10_ALIASES: [string, string][] = PAGES.flatMap((msgs) =>
  (['es', 'pt', 'de', 'fr'] as const).map((l): [string, string] => [msgs[l].path.slice(1), msgs.en.path.slice(1)]),
);

/** Menu labels on translated pages. */
const NAV: Record<Tr, string[]> = {
  es: ['Cielo esta noche', 'Mapa estelar', 'Previsión astronómica', 'Trayectoria del sol', 'Ciclo solar', 'Starlink', 'Basura espacial', 'Voyager'],
  pt: ['Céu esta noite', 'Mapa celeste', 'Previsão astronômica', 'Trajetória do sol', 'Ciclo solar', 'Starlink', 'Lixo espacial', 'Voyager'],
  de: ['Sternenhimmel heute', 'Sternkarte', 'Astrowetter', 'Sonnenverlauf', 'Sonnenzyklus', 'Starlink', 'Weltraumschrott', 'Voyager'],
  fr: ['Ciel ce soir', 'Carte du ciel', 'Météo astronomique', 'Course du soleil', 'Cycle solaire', 'Starlink', 'Débris spatiaux', 'Voyager'],
};
export const T10_NAV = Object.fromEntries(
  (['es', 'pt', 'de', 'fr'] as const).map((l) => [l, Object.fromEntries(PAGES.map((msgs, i) => [msgs[l].path, NAV[l][i]!]))]),
) as Record<Tr, Record<string, string>>;

/** Entries on each language's home page. */
const HUB_TEXT: Record<Tr, [title: string, text: string][]> = {
  es: [
    ['Cielo esta noche', 'La fase de la Luna, la salida y la puesta del Sol, el crepúsculo y qué planetas se ven esta noche desde tu lugar.'],
    ['Mapa estelar', 'Todo el cielo sobre tu lugar, con planetas, estrellas y constelaciones, ahora o en cualquier fecha.'],
    ['Previsión astronómica', 'La mejor noche de la semana para ver las estrellas, según las nubes, la Luna y la oscuridad.'],
    ['Trayectoria del sol', 'Por dónde sale y se pone el Sol a lo largo del año, y la mejor inclinación para las placas solares.'],
    ['Ciclo solar', 'Las manchas solares de este mes, si ya pasó el máximo solar y la previsión de la NOAA.'],
    ['Satélites Starlink', 'Cuándo pasan sobre ti los trenes de Starlink, los próximos lanzamientos y cuántos hay en órbita.'],
    ['Basura espacial', 'Cuántos objetos giran alrededor de la Tierra: satélites activos y muertos, cohetes y restos.'],
    ['¿Dónde está la Voyager?', 'A qué distancia están ahora las Voyager y otras 14 naves, y cuánto tarda su señal en llegar.'],
  ],
  pt: [
    ['Céu esta noite', 'A fase da Lua, o nascer e o pôr do sol, o crepúsculo e quais planetas dá para ver esta noite onde você está.'],
    ['Mapa celeste', 'Todo o céu acima de você, com planetas, estrelas e constelações, agora ou em qualquer data.'],
    ['Previsão astronômica', 'A melhor noite da semana para ver as estrelas, pelas nuvens, pela Lua e pela escuridão.'],
    ['Trajetória do sol', 'Onde o Sol nasce e se põe ao longo do ano, e a melhor inclinação para placas solares.'],
    ['Ciclo solar', 'As manchas solares deste mês, se o máximo solar já passou e a previsão da NOAA.'],
    ['Satélites Starlink', 'Quando os trens da Starlink passam sobre você, os próximos lançamentos e quantos estão em órbita.'],
    ['Lixo espacial', 'Quantos objetos giram em volta da Terra: satélites ativos e mortos, foguetes e detritos.'],
    ['Onde está a Voyager?', 'A que distância estão agora as Voyager e mais 14 naves, e quanto tempo o sinal delas leva para chegar.'],
  ],
  de: [
    ['Sternenhimmel heute', 'Mondphase, Sonnenauf- und -untergang, Dämmerung und welche Planeten heute Nacht an Ihrem Ort zu sehen sind.'],
    ['Sternkarte', 'Der ganze Himmel über Ihnen, mit Planeten, Sternen und Sternbildern, jetzt oder zu jedem Datum.'],
    ['Astrowetter', 'Die beste Nacht der Woche zum Sterne beobachten, nach Wolken, Mond und Dunkelheit.'],
    ['Sonnenverlauf', 'Wo die Sonne im Lauf des Jahres auf- und untergeht, und der beste Neigungswinkel für Solarmodule.'],
    ['Sonnenzyklus', 'Die Sonnenflecken dieses Monats, ob das Sonnenmaximum vorbei ist, und die Prognose der NOAA.'],
    ['Starlink-Satelliten', 'Wann Starlink-Ketten über Sie ziehen, die nächsten Starts und wie viele im Orbit sind.'],
    ['Weltraumschrott', 'Wie viele Objekte die Erde umkreisen: aktive und ausgediente Satelliten, Raketenstufen und Trümmer.'],
    ['Wo ist Voyager?', 'Wie weit die Voyager-Sonden und 14 weitere Raumsonden jetzt entfernt sind und wie lange ihr Signal braucht.'],
  ],
  fr: [
    ['Ciel ce soir', 'La phase de la Lune, le lever et le coucher du Soleil, le crépuscule et les planètes visibles ce soir depuis chez vous.'],
    ['Carte du ciel', 'Tout le ciel au-dessus de vous, avec planètes, étoiles et constellations, maintenant ou à toute date.'],
    ['Météo astronomique', 'La meilleure nuit de la semaine pour observer les étoiles, selon les nuages, la Lune et l’obscurité.'],
    ['Course du soleil', 'Où le Soleil se lève et se couche au fil de l’année, et la meilleure inclinaison pour des panneaux solaires.'],
    ['Cycle solaire', 'Les taches solaires du mois, si le maximum solaire est passé et la prévision de la NOAA.'],
    ['Satellites Starlink', 'Quand les trains Starlink passent au-dessus de vous, les prochains lancements et combien sont en orbite.'],
    ['Débris spatiaux', 'Combien d’objets tournent autour de la Terre : satellites actifs et morts, étages de fusées et débris.'],
    ['Où est Voyager ?', 'À quelle distance sont les Voyager et 14 autres sondes en ce moment, et le temps que met leur signal.'],
  ],
};
export const T10_HUB = Object.fromEntries(
  (['es', 'pt', 'de', 'fr'] as const).map((l) => [l, PAGES.map((msgs, i) => ({ to: msgs[l].path, title: HUB_TEXT[l][i]![0], text: HUB_TEXT[l][i]![1] }))]),
) as Record<Tr, { to: string; title: string; text: string }[]>;

/** Questions people ask, per translated page (keyed by address, like the English ones). */
export const T10_FAQS: Record<string, Faq[]> = Object.fromEntries(
  PAGES.flatMap((msgs) => (['es', 'pt', 'de', 'fr'] as const).flatMap((l) => (T10_FAQ_TEXT[msgs.en.path]?.[l] ? [[msgs[l].path, T10_FAQ_TEXT[msgs.en.path]![l]]] : []))),
);
