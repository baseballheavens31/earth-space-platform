/**
 * Text shared by every page: the place picker, the site header and footer, and the language switch.
 * Spanish and Portuguese must match the English keys and signatures (TypeScript enforces it).
 */
import type { Locale } from '../locales';

const en = {
  skip: 'Skip to main content',
  languageSwitch: 'Language',
  translatedNote: (lang: string) => `Only some pages are in ${lang} so far; the menu leads to English pages.`,
  allPagesInLanguage: 'All pages in this language',
  picker: {
    coords: (lat: string, ns: string, lon: string, ew: string) => `${lat}° ${ns}, ${lon}° ${ew}.`,
    north: 'N', south: 'S', east: 'E', west: 'W',
    timesIn: (zone: string) => `Times are in ${zone}.`,
    deviceZone: (zone: string) => `${zone}, your device's time zone`,
    chooseCity: 'Choose a city',
    custom: 'Custom location',
    useMine: 'Use my location',
    noGeo: 'This browser cannot share a location. Pick a city or enter coordinates instead.',
    asking: 'Asking your browser for your location…',
    yourLocation: 'Your location',
    notShared: 'Location was not shared. Pick a city or enter coordinates instead.',
    badCoords: 'Latitude must be between -90 and 90, and longitude between -180 and 180.',
    latitude: 'Latitude',
    longitude: 'Longitude',
    show: 'Show this place',
    privacy: 'Your location is used to calculate and look up what this page shows. This site does not store it.',
    saved: 'Saved:',
    defaultMark: ' (default)',
    remove: (name: string) => `Remove ${name} from saved places`,
    save: (name: string) => `Save ${name}`,
    makeDefault: (name: string) => `Make ${name} the default`,
  },
};

export type CommonMessages = typeof en;

const es: CommonMessages = {
  skip: 'Ir al contenido principal',
  languageSwitch: 'Idioma',
  translatedNote: () => 'Por ahora solo algunas páginas están en español; el menú lleva a páginas en inglés.',
  allPagesInLanguage: 'Todas las páginas en español',
  picker: {
    coords: (lat, ns, lon, ew) => `${lat}° ${ns}, ${lon}° ${ew}.`,
    north: 'N', south: 'S', east: 'E', west: 'O',
    timesIn: (zone) => `Las horas están en ${zone}.`,
    deviceZone: (zone) => `${zone}, la zona horaria de tu dispositivo`,
    chooseCity: 'Elige una ciudad',
    custom: 'Ubicación personalizada',
    useMine: 'Usar mi ubicación',
    noGeo: 'Este navegador no puede compartir la ubicación. Elige una ciudad o escribe las coordenadas.',
    asking: 'Pidiendo tu ubicación al navegador…',
    yourLocation: 'Tu ubicación',
    notShared: 'No se compartió la ubicación. Elige una ciudad o escribe las coordenadas.',
    badCoords: 'La latitud debe estar entre -90 y 90, y la longitud entre -180 y 180.',
    latitude: 'Latitud',
    longitude: 'Longitud',
    show: 'Mostrar este lugar',
    privacy: 'Tu ubicación se usa para calcular y consultar lo que muestra esta página. Este sitio no la guarda.',
    saved: 'Guardados:',
    defaultMark: ' (predeterminado)',
    remove: (name) => `Quitar ${name} de los lugares guardados`,
    save: (name) => `Guardar ${name}`,
    makeDefault: (name) => `Usar ${name} como predeterminado`,
  },
};

const pt: CommonMessages = {
  skip: 'Ir para o conteúdo principal',
  languageSwitch: 'Idioma',
  translatedNote: () => 'Por enquanto só algumas páginas estão em português; o menu leva a páginas em inglês.',
  allPagesInLanguage: 'Todas as páginas em português',
  picker: {
    coords: (lat, ns, lon, ew) => `${lat}° ${ns}, ${lon}° ${ew}.`,
    north: 'N', south: 'S', east: 'L', west: 'O',
    timesIn: (zone) => `Horários em ${zone}.`,
    deviceZone: (zone) => `${zone}, o fuso horário do seu aparelho`,
    chooseCity: 'Escolha uma cidade',
    custom: 'Local personalizado',
    useMine: 'Usar minha localização',
    noGeo: 'Este navegador não consegue compartilhar a localização. Escolha uma cidade ou digite as coordenadas.',
    asking: 'Pedindo a sua localização ao navegador…',
    yourLocation: 'Sua localização',
    notShared: 'A localização não foi compartilhada. Escolha uma cidade ou digite as coordenadas.',
    badCoords: 'A latitude precisa estar entre -90 e 90, e a longitude entre -180 e 180.',
    latitude: 'Latitude',
    longitude: 'Longitude',
    show: 'Mostrar este local',
    privacy: 'A sua localização é usada para calcular e consultar o que esta página mostra. Este site não a armazena.',
    saved: 'Salvos:',
    defaultMark: ' (padrão)',
    remove: (name) => `Remover ${name} dos locais salvos`,
    save: (name) => `Salvar ${name}`,
    makeDefault: (name) => `Usar ${name} como padrão`,
  },
};

export const COMMON_MESSAGES: Record<Locale, CommonMessages> = { en, es, pt };
