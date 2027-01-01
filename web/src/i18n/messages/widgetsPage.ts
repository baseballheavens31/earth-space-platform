/** Free widgets for your website (/widgets and twins): the copy-and-paste page, not the widgets themselves. */
import type { Locale } from '../locales';

export type WidgetId = 'aurora' | 'moon' | 'earthquakes' | 'sun' | 'eclipse' | 'meteors';

export interface WidgetsPageMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  placeFor: string;
  placeHint: string;
  style: string;
  dark: string;
  light: string;
  language: string;
  widgets: Record<WidgetId, { name: string; note: string }>;
  preview: (name: string) => string;
  code: string;
  copy: string;
  copied: string;
  footer: string;
}

const en: WidgetsPageMessages = {
  path: '/widgets',
  home: 'Home',
  crumb: 'Widgets',
  metaTitle: 'Free widgets for your website',
  description:
    'Free widgets for your own website: aurora outlook, Moon phase, sunrise and sunset, the next eclipse and meteor shower, and today’s earthquakes. Copy and paste.',
  title: 'Free widgets for your website',
  lede: 'Put a live aurora outlook, tonight’s Moon, today’s earthquakes, sunrise and sunset, or the next eclipse or meteor shower on your own site, in English, Spanish, Portuguese, German or French. Copy the code and paste it where you want the widget. Free, no sign-up, and they update by themselves.',
  placeFor: 'Place for the aurora, sunrise and eclipse widgets:',
  placeHint: '(change it on any page with a place picker)',
  style: 'Style',
  dark: 'Dark',
  light: 'Light',
  language: 'Language',
  widgets: {
    aurora: { name: 'Aurora chance', note: 'The aurora outlook for a place you choose, updated every 10 minutes.' },
    moon: { name: 'Moon tonight', note: 'Today’s Moon phase and how much is lit.' },
    earthquakes: { name: 'Earthquakes today', note: 'The latest magnitude 4.5+ earthquakes worldwide, from USGS.' },
    sun: { name: 'Sunrise and sunset', note: 'Today’s sunrise, sunset and hours of daylight for a place you choose.' },
    eclipse: { name: 'Next solar eclipse', note: 'The next solar eclipse visible from a place you choose, and how much of the Sun it covers.' },
    meteors: { name: 'Next meteor shower', note: 'The next meteor shower peak and how much moonlight will interfere.' },
  },
  preview: (name) => `${name} preview`,
  code: 'Code to paste',
  copy: 'Copy code',
  copied: 'Copied',
  footer:
    'Widgets show data from NOAA and USGS through this site. Please keep the link to Planetary Now at the bottom of each. They do not use cookies or tracking.',
};

const es: WidgetsPageMessages = {
  path: '/es/widgets-gratis',
  home: 'Inicio',
  crumb: 'Widgets',
  metaTitle: 'Widgets gratis para tu web: auroras, Luna, sismos y eclipses',
  description:
    'Widgets gratuitos para tu web: previsión de auroras, fase lunar, salida y puesta del Sol, próximo eclipse y lluvia de estrellas, y sismos de hoy. Copia y pega.',
  title: 'Widgets gratis para tu web',
  lede: 'Pon en tu propia web la previsión de auroras en directo, la Luna de esta noche, los sismos de hoy, la salida y puesta del Sol, o el próximo eclipse o lluvia de estrellas, en español, inglés, portugués, alemán o francés. Copia el código y pégalo donde quieras el widget. Gratis, sin registro y se actualizan solos.',
  placeFor: 'Lugar para los widgets con ubicación:',
  placeHint: '(cámbialo en cualquier página que tenga selector de lugar)',
  style: 'Estilo',
  dark: 'Oscuro',
  light: 'Claro',
  language: 'Idioma',
  widgets: {
    aurora: { name: 'Probabilidad de auroras', note: 'La previsión de auroras para el lugar que elijas, actualizada cada 10 minutos.' },
    moon: { name: 'La Luna esta noche', note: 'La fase lunar de hoy y qué parte está iluminada.' },
    earthquakes: { name: 'Sismos de hoy', note: 'Los últimos sismos de magnitud 4,5 o más en todo el mundo, según el USGS.' },
    sun: { name: 'Salida y puesta del Sol', note: 'La salida y la puesta del Sol de hoy y las horas de luz en el lugar que elijas.' },
    eclipse: { name: 'Próximo eclipse solar', note: 'El próximo eclipse solar visible desde el lugar que elijas y cuánto cubrirá del Sol.' },
    meteors: { name: 'Próxima lluvia de estrellas', note: 'El próximo máximo de una lluvia de estrellas y cuánto molestará la luz de la Luna.' },
  },
  preview: (name) => `Vista previa: ${name}`,
  code: 'Código para pegar',
  copy: 'Copiar el código',
  copied: 'Copiado',
  footer:
    'Los widgets muestran datos de la NOAA y del USGS a través de este sitio. Por favor, mantén el enlace a Planetary Now al pie de cada uno. No usan cookies ni seguimiento.',
};

const pt: WidgetsPageMessages = {
  path: '/pt/widgets-gratis',
  home: 'Início',
  crumb: 'Widgets',
  metaTitle: 'Widgets grátis para o seu site: auroras, Lua e terremotos',
  description:
    'Widgets gratuitos para o seu site: previsão de auroras, fase da Lua, nascer e pôr do sol, próximo eclipse e chuva de meteoros, e terremotos de hoje. Copie e cole.',
  title: 'Widgets grátis para o seu site',
  lede: 'Coloque no seu site a previsão de auroras ao vivo, a Lua desta noite, os terremotos de hoje, o nascer e o pôr do sol, ou o próximo eclipse ou chuva de meteoros, em português, inglês, espanhol, alemão ou francês. Copie o código e cole onde quiser o widget. Grátis, sem cadastro, e eles se atualizam sozinhos.',
  placeFor: 'Lugar para os widgets com localização:',
  placeHint: '(mude em qualquer página que tenha seletor de lugar)',
  style: 'Estilo',
  dark: 'Escuro',
  light: 'Claro',
  language: 'Idioma',
  widgets: {
    aurora: { name: 'Chance de auroras', note: 'A previsão de auroras para o lugar que você escolher, atualizada a cada 10 minutos.' },
    moon: { name: 'A Lua esta noite', note: 'A fase da Lua de hoje e quanto dela está iluminado.' },
    earthquakes: { name: 'Terremotos de hoje', note: 'Os últimos terremotos de magnitude 4,5 ou mais no mundo todo, segundo o USGS.' },
    sun: { name: 'Nascer e pôr do sol', note: 'O nascer e o pôr do sol de hoje e as horas de luz no lugar que você escolher.' },
    eclipse: { name: 'Próximo eclipse solar', note: 'O próximo eclipse solar visível do lugar que você escolher e quanto do Sol ele cobre.' },
    meteors: { name: 'Próxima chuva de meteoros', note: 'O próximo pico de uma chuva de meteoros e quanto o luar vai atrapalhar.' },
  },
  preview: (name) => `Prévia: ${name}`,
  code: 'Código para colar',
  copy: 'Copiar o código',
  copied: 'Copiado',
  footer:
    'Os widgets mostram dados da NOAA e do USGS por meio deste site. Por favor, mantenha o link para o Planetary Now no rodapé de cada um. Eles não usam cookies nem rastreamento.',
};

const de: WidgetsPageMessages = {
  path: '/de/kostenlose-widgets',
  home: 'Startseite',
  crumb: 'Widgets',
  metaTitle: 'Kostenlose Widgets für Ihre Website: Polarlicht, Mond, Erdbeben',
  description:
    'Kostenlose Widgets für Ihre Website: Polarlicht, Mondphase, Sonnenauf- und -untergang, nächste Finsternis und Sternschnuppen, Erdbeben heute. Einfach einfügen.',
  title: 'Kostenlose Widgets für Ihre Website',
  lede: 'Zeigen Sie auf Ihrer eigenen Website die aktuelle Polarlicht-Aussicht, den Mond heute Nacht, die Erdbeben von heute, Sonnenauf- und -untergang oder die nächste Finsternis oder den nächsten Sternschnuppenstrom, auf Deutsch, Englisch, Spanisch, Portugiesisch oder Französisch. Kopieren Sie den Code und fügen Sie ihn dort ein, wo das Widget erscheinen soll. Kostenlos, ohne Anmeldung, und sie aktualisieren sich selbst.',
  placeFor: 'Ort für die Widgets mit Ortsangabe:',
  placeHint: '(ändern Sie ihn auf jeder Seite mit Ortsauswahl)',
  style: 'Design',
  dark: 'Dunkel',
  light: 'Hell',
  language: 'Sprache',
  widgets: {
    aurora: { name: 'Polarlicht-Chance', note: 'Die Polarlicht-Aussicht für einen Ort Ihrer Wahl, alle 10 Minuten aktualisiert.' },
    moon: { name: 'Der Mond heute Nacht', note: 'Die heutige Mondphase und wie viel davon beleuchtet ist.' },
    earthquakes: { name: 'Erdbeben heute', note: 'Die neuesten Erdbeben ab Magnitude 4,5 weltweit, vom USGS.' },
    sun: { name: 'Sonnenaufgang und -untergang', note: 'Sonnenaufgang, Sonnenuntergang und Tageslänge heute für einen Ort Ihrer Wahl.' },
    eclipse: { name: 'Nächste Sonnenfinsternis', note: 'Die nächste Sonnenfinsternis, die an einem Ort Ihrer Wahl zu sehen ist, und wie viel der Sonne sie bedeckt.' },
    meteors: { name: 'Nächster Sternschnuppenstrom', note: 'Das nächste Maximum eines Sternschnuppenstroms und wie stark das Mondlicht stört.' },
  },
  preview: (name) => `Vorschau: ${name}`,
  code: 'Code zum Einfügen',
  copy: 'Code kopieren',
  copied: 'Kopiert',
  footer:
    'Die Widgets zeigen Daten von NOAA und USGS über diese Website. Bitte lassen Sie den Link zu Planetary Now unten in jedem Widget stehen. Sie verwenden weder Cookies noch Tracking.',
};

const fr: WidgetsPageMessages = {
  path: '/fr/widgets-gratuits',
  home: 'Accueil',
  crumb: 'Widgets',
  metaTitle: 'Widgets gratuits pour votre site : aurores, Lune, séismes',
  description:
    'Des widgets gratuits pour votre site : prévision des aurores, phase de la Lune, lever et coucher du Soleil, prochaine éclipse et étoiles filantes, séismes du jour.',
  title: 'Widgets gratuits pour votre site',
  lede: 'Affichez sur votre propre site la prévision des aurores en direct, la Lune de ce soir, les séismes du jour, le lever et le coucher du Soleil, ou la prochaine éclipse ou pluie d’étoiles filantes, en français, anglais, espagnol, portugais ou allemand. Copiez le code et collez-le là où vous voulez le widget. Gratuit, sans inscription, et ils se mettent à jour tout seuls.',
  placeFor: 'Lieu des widgets qui en utilisent un :',
  placeHint: '(modifiable sur toute page dotée d’un sélecteur de lieu)',
  style: 'Style',
  dark: 'Sombre',
  light: 'Clair',
  language: 'Langue',
  widgets: {
    aurora: { name: 'Chance d’aurores', note: 'La prévision des aurores pour le lieu de votre choix, mise à jour toutes les 10 minutes.' },
    moon: { name: 'La Lune ce soir', note: 'La phase de la Lune aujourd’hui et la part éclairée.' },
    earthquakes: { name: 'Séismes du jour', note: 'Les derniers séismes de magnitude 4,5 ou plus dans le monde, d’après l’USGS.' },
    sun: { name: 'Lever et coucher du Soleil', note: 'Le lever, le coucher du Soleil et la durée du jour aujourd’hui pour le lieu de votre choix.' },
    eclipse: { name: 'Prochaine éclipse solaire', note: 'La prochaine éclipse solaire visible depuis le lieu de votre choix, et la part du Soleil qu’elle cache.' },
    meteors: { name: 'Prochaines étoiles filantes', note: 'Le prochain pic d’une pluie d’étoiles filantes et la gêne due au clair de Lune.' },
  },
  preview: (name) => `Aperçu : ${name}`,
  code: 'Code à coller',
  copy: 'Copier le code',
  copied: 'Copié',
  footer:
    'Les widgets affichent des données de la NOAA et de l’USGS via ce site. Merci de conserver le lien vers Planetary Now en bas de chacun. Ils n’utilisent ni cookies ni pistage.',
};

export const WIDGETS_PAGE_MESSAGES: Record<Locale, WidgetsPageMessages> = { en, es, pt, de, fr };
