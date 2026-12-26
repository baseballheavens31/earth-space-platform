/** Moon page text for Portuguese, German and French (the Spanish page /es/luna is hand-written). */
type MoonLocale = 'pt' | 'de' | 'fr';

const pt = {
  title: 'Fase da Lua hoje e próximas luas cheias',
  crumb: 'A Lua',
  lede: 'Como a Lua está hoje, quanto está iluminada e as datas e horários das luas cheias do próximo ano, com as superluas e os eclipses.',
  today: 'A Lua hoje',
  litLine: (pct: string, waxing: boolean, age: string) => `${pct} iluminada, ${waxing ? 'crescendo' : 'minguando'}. Idade: ${age} dias desde a lua nova.`,
  nextFull: (day: string, days: number) => `Próxima lua cheia: ${day}${days > 0 ? `, daqui a ${days} ${days === 1 ? 'dia' : 'dias'}` : ', hoje'}.`,
  listHeading: 'Luas cheias dos próximos 12 meses',
  localTimes: 'Horários no seu fuso horário.',
  utcTimes: 'Horários em tempo universal (UTC).',
  supermoon: 'superlua',
  micromoon: 'microlua',
  lunarEclipse: (kind: 'penumbral' | 'partial' | 'total') => `eclipse lunar ${{ penumbral: 'penumbral', partial: 'parcial', total: 'total' }[kind]}`,
  whyHeading: 'Por que a Lua muda',
  why: [
    'O Sol sempre ilumina metade da Lua. Enquanto ela gira em volta da Terra, vemos uma parte maior ou menor dessa metade iluminada: de lua nova a lua cheia e de volta, em cerca de 29,5 dias.',
    'No Brasil e no resto do Hemisfério Sul a Lua aparece invertida em relação à Europa e aos Estados Unidos: na lua crescente, a parte iluminada fica à esquerda.',
    'Uma superlua é uma lua cheia perto do ponto da órbita mais próximo da Terra: parece um pouco maior e mais brilhante, embora a diferença seja difícil de notar a olho nu.',
  ],
  credit: 'Cálculos astronômicos próprios com a biblioteca Astronomy Engine.',
};

export type MoonMessages = typeof pt;

const de: MoonMessages = {
  title: 'Mondphase heute und nächste Vollmonde',
  crumb: 'Der Mond',
  lede: 'Wie der Mond heute aussieht, wie viel von ihm beleuchtet ist und wann die Vollmonde des nächsten Jahres sind, mit Supermonden und Finsternissen.',
  today: 'Der Mond heute',
  litLine: (pct, waxing, age) => `Zu ${pct} beleuchtet, ${waxing ? 'zunehmend' : 'abnehmend'}. Alter: ${age} Tage seit Neumond.`,
  nextFull: (day, days) => `Nächster Vollmond: ${day}${days > 0 ? `, in ${days} ${days === 1 ? 'Tag' : 'Tagen'}` : ', heute'}.`,
  listHeading: 'Vollmonde der nächsten 12 Monate',
  localTimes: 'Zeiten in deiner Zeitzone.',
  utcTimes: 'Zeiten in Weltzeit (UTC).',
  supermoon: 'Supermond',
  micromoon: 'Minimond',
  lunarEclipse: (kind) => `${{ penumbral: 'Halbschatten-Mondfinsternis', partial: 'partielle Mondfinsternis', total: 'totale Mondfinsternis' }[kind]}`,
  whyHeading: 'Warum sich der Mond verändert',
  why: [
    'Die Sonne beleuchtet immer eine Hälfte des Mondes. Während er die Erde umkreist, sehen wir mal mehr, mal weniger von dieser hellen Hälfte: von Neumond zu Vollmond und zurück in etwa 29,5 Tagen.',
    'Auf der Südhalbkugel erscheint der Mond seitenverkehrt: Beim zunehmenden Mond ist dort die linke Seite hell.',
    'Ein Supermond ist ein Vollmond nahe dem erdnächsten Punkt der Mondbahn: Er wirkt etwas größer und heller, mit bloßem Auge ist der Unterschied aber kaum zu bemerken.',
  ],
  credit: 'Eigene astronomische Berechnungen mit der Bibliothek Astronomy Engine.',
};

const fr: MoonMessages = {
  title: 'Phase de la Lune aujourd’hui et prochaines pleines lunes',
  crumb: 'La Lune',
  lede: 'L’aspect de la Lune ce soir, la part éclairée, et les dates et heures des pleines lunes de l’année à venir, avec les super-lunes et les éclipses.',
  today: 'La Lune aujourd’hui',
  litLine: (pct, waxing, age) => `Éclairée à ${pct}, ${waxing ? 'croissante' : 'décroissante'}. Âge : ${age} jours depuis la nouvelle lune.`,
  nextFull: (day, days) => `Prochaine pleine lune : ${day}${days > 0 ? `, dans ${days} ${days === 1 ? 'jour' : 'jours'}` : ', aujourd’hui'}.`,
  listHeading: 'Pleines lunes des 12 prochains mois',
  localTimes: 'Heures dans votre fuseau horaire.',
  utcTimes: 'Heures en temps universel (UTC).',
  supermoon: 'super-lune',
  micromoon: 'mini-lune',
  lunarEclipse: (kind) => `éclipse de Lune ${{ penumbral: 'pénombrale', partial: 'partielle', total: 'totale' }[kind]}`,
  whyHeading: 'Pourquoi la Lune change',
  why: [
    'Le Soleil éclaire toujours une moitié de la Lune. En tournant autour de la Terre, elle nous montre une part plus ou moins grande de cette moitié éclairée : de la nouvelle lune à la pleine lune et retour, en 29,5 jours environ.',
    'Dans l’hémisphère Sud, la Lune apparaît inversée : au premier croissant, c’est la gauche qui est éclairée.',
    'Une super-lune est une pleine lune proche du point de son orbite le plus proche de la Terre : elle paraît un peu plus grande et plus lumineuse, mais la différence se remarque difficilement à l’œil nu.',
  ],
  credit: 'Calculs astronomiques réalisés avec la bibliothèque Astronomy Engine.',
};

export const MOON_MESSAGES: Record<MoonLocale, MoonMessages> = { pt, de, fr };
export const isMoonLocale = (l: string): l is MoonLocale => l in MOON_MESSAGES;
