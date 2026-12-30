/** Earthquakes-today page for Portuguese, German and French (the Spanish page /es/terremotos is hand-written). */
type QuakeLocale = 'pt' | 'de' | 'fr';

const pt = {
  title: 'Terremotos hoje no mundo',
  crumb: 'Terremotos',
  lede: 'Todos os terremotos de magnitude 4,5 ou mais registrados pelo Serviço Geológico dos EUA (USGS), atualizados a cada poucos minutos. Os horários estão no seu fuso horário.',
  period: 'Período',
  day: 'Últimas 24 horas',
  week: 'Últimos 7 dias',
  loading: 'Carregando terremotos…',
  errorTitle: 'Os dados de terremotos não estão disponíveis',
  errorText: 'Não foi possível conectar ao USGS. Tente de novo em instantes.',
  count: 'Terremotos de magnitude 4,5 ou mais',
  strongest: 'O mais forte',
  magnitude: (m: string) => `Magnitude ${m}`,
  none: 'Nenhum',
  listHeading: 'Lista, do mais recente ao mais antigo',
  depth: (km: number) => `${km} km de profundidade`,
  tsunami: 'zona oceânica: consulte os alertas oficiais de tsunami',
  readHeading: 'Como entender a magnitude',
  read: [
    'A magnitude mede a energia liberada. Cada ponto a mais é cerca de 32 vezes mais energia: um terremoto de magnitude 7 libera umas 1.000 vezes mais que um de magnitude 5. O que se sente num lugar depende também da distância e da profundidade: um tremor raso e próximo sacode muito mais.',
    'No mundo acontecem em média cerca de 15 terremotos de magnitude 7 ou mais por ano. Ninguém consegue prever o dia e o lugar de um terremoto. Se sentir um tremor forte, siga as orientações da Defesa Civil.',
  ],
  source: 'Fonte: Serviço Geológico dos EUA (USGS). Os nomes de lugares aparecem como o USGS os fornece.',
  dirs: { N: 'N', S: 'S', E: 'L', W: 'O' } as Record<string, string>,
  near: (km: string, dir: string, place: string) => `a ${km} km ${dir} de ${place}`,
  unnamed: 'Lugar sem nome',
};

export type QuakeMessages = typeof pt;

const de: QuakeMessages = {
  title: 'Erdbeben heute weltweit',
  crumb: 'Erdbeben',
  lede: 'Alle Erdbeben der Stärke 4,5 oder mehr, die der US Geological Survey (USGS) registriert, alle paar Minuten aktualisiert. Die Zeiten sind in Ihrer Zeitzone.',
  period: 'Zeitraum',
  day: 'Letzte 24 Stunden',
  week: 'Letzte 7 Tage',
  loading: 'Erdbeben werden geladen …',
  errorTitle: 'Erdbebendaten sind nicht verfügbar',
  errorText: 'Keine Verbindung zum USGS. Versuche es gleich noch einmal.',
  count: 'Erdbeben der Stärke 4,5 oder mehr',
  strongest: 'Das stärkste',
  magnitude: (m) => `Stärke ${m}`,
  none: 'Keines',
  listHeading: 'Liste, das neueste zuerst',
  depth: (km) => `${km} km tief`,
  tsunami: 'im Meer: amtliche Tsunami-Warnungen beachten',
  readHeading: 'So liest man die Magnitude',
  read: [
    'Die Magnitude misst die freigesetzte Energie. Jeder Punkt mehr bedeutet etwa 32-mal so viel Energie: Ein Beben der Stärke 7 setzt rund 1.000-mal mehr frei als eines der Stärke 5. Wie stark man es spürt, hängt auch von Entfernung und Tiefe ab: Ein flaches, nahes Beben erschüttert viel stärker.',
    'Weltweit gibt es im Schnitt etwa 15 Beben der Stärke 7 oder mehr pro Jahr. Tag und Ort eines bestimmten Bebens kann niemand vorhersagen. Wenn Sie ein starkes Beben spüren, folgen Sie den Anweisungen des Katastrophenschutzes.',
  ],
  source: 'Quelle: US Geological Survey (USGS). Ortsnamen erscheinen so, wie der USGS sie angibt.',
  dirs: { N: 'N', S: 'S', E: 'O', W: 'W' },
  near: (km, dir, place) => `${km} km ${dir} von ${place}`,
  unnamed: 'Ort ohne Namen',
};

const fr: QuakeMessages = {
  title: 'Séismes aujourd’hui dans le monde',
  crumb: 'Séismes',
  lede: 'Tous les séismes de magnitude 4,5 ou plus enregistrés par l’Institut d’études géologiques des États-Unis (USGS), mis à jour toutes les quelques minutes. Les heures sont dans votre fuseau horaire.',
  period: 'Période',
  day: 'Dernières 24 heures',
  week: '7 derniers jours',
  loading: 'Chargement des séismes…',
  errorTitle: 'Les données sismiques ne sont pas disponibles',
  errorText: 'Impossible de joindre l’USGS. Réessayez dans un instant.',
  count: 'Séismes de magnitude 4,5 ou plus',
  strongest: 'Le plus fort',
  magnitude: (m) => `Magnitude ${m}`,
  none: 'Aucun',
  listHeading: 'Liste, du plus récent au plus ancien',
  depth: (km) => `${km} km de profondeur`,
  tsunami: 'zone océanique : consultez les alertes officielles au tsunami',
  readHeading: 'Comment lire la magnitude',
  read: [
    'La magnitude mesure l’énergie libérée. Chaque point de plus représente environ 32 fois plus d’énergie : un séisme de magnitude 7 libère environ 1 000 fois plus qu’un séisme de magnitude 5. Ce que l’on ressent dépend aussi de la distance et de la profondeur : un séisme superficiel et proche secoue bien davantage.',
    'Il se produit en moyenne une quinzaine de séismes de magnitude 7 ou plus par an dans le monde. Personne ne peut prédire le jour et le lieu d’un séisme. Si vous ressentez une forte secousse, suivez les consignes de la protection civile.',
  ],
  source: 'Source : Institut d’études géologiques des États-Unis (USGS). Les noms de lieux sont ceux fournis par l’USGS.',
  dirs: { N: 'N', S: 'S', E: 'E', W: 'O' },
  near: (km, dir, place) => `à ${km} km ${dir} de ${place}`,
  unnamed: 'Lieu sans nom',
};

export const QUAKE_MESSAGES: Record<QuakeLocale, QuakeMessages> = { pt, de, fr };
export const isQuakeLocale = (l: string): l is QuakeLocale => l in QUAKE_MESSAGES;

/** "12 km SSW of Ojai, CA" in the page's language; other place names are left as USGS gives them. */
export function quakePlace(place: string | null, m: QuakeMessages): string {
  if (!place) return m.unnamed;
  const x = /^(\d+(?:\.\d+)?) km ([NSEW]{1,3}) of (.+)$/.exec(place);
  if (!x) return place;
  return m.near(x[1]!, x[2]!.replace(/[NSEW]/g, (c) => m.dirs[c]!), x[3]!);
}
