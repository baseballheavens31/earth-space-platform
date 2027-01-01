/** Plant hardiness zone (/hardiness-zone and twins). Temperatures arrive already formatted ("−18 °C"). */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import { T05_PATHS } from '../batches/t05';

export type PlantKind = 'Tree' | 'Shrub' | 'Perennial' | 'Fruit' | 'Bulb';

export interface HardinessMessages {
  path: string;
  metaTitle: string;
  description: string;
  crumbClimate: string;
  crumb: string;
  title: string;
  lede: string;
  scaleLabel: (zone: string) => string;
  /** One half zone on the scale: "Zone 7a: 0 to 5°F" with " (yours)" when it is the reader's. */
  scaleItem: (zone: string, lo: string, hi: string, yours: boolean) => string;
  /** A temperature range with its unit: "de −18 a −15 °C". */
  range: (lo: string, hi: string, unit: string) => string;
  plantsHeading: (n: number) => string;
  plantsNote: string;
  thrives: string;
  tooCold: string;
  tooWarm: string;
  none: string;
  goodLine: (kind: string, min: number, max: number) => string;
  coldLine: (min: number) => string;
  warmLine: (max: number) => string;
  mildNote: string;
  kinds: Record<PlantKind, string>;
  /** Plant names by their English name (the English page uses the English names). */
  plants: Record<string, string>;
  zipLabel: string;
  lookUp: string;
  outsideUs: (place: string) => string;
  estLoading: string;
  estError: string;
  estHeading: (place: string, years: number) => string;
  zone: (z: string) => string;
  estColdest: (temp: string) => string;
  estNote: string;
  loading: string;
  unavailable: string;
  noZip: (zip: string) => string;
  noArea: string;
  zipHeading: (zip: string) => string;
  placeZipHeading: (place: string, zip: string) => string;
  coldest: (range: string) => string;
  survive: (n: string, half: 'a' | 'b' | null) => string;
  meansHeading: string;
  means: [string, [string, string, string], string];
  faq: Faq[];
}

const en: HardinessMessages = {
  path: T05_PATHS.hardiness.en,
  metaTitle: 'Plant hardiness zone',
  description:
    'Your USDA hardiness zone from the 2023 map by place or ZIP code, or estimated anywhere in the world, with the coldest night and what grows there.',
  crumbClimate: 'Climate',
  crumb: 'Hardiness zone',
  title: 'What is my plant hardiness zone?',
  lede: 'Your USDA plant hardiness zone from the official 2023 map, by place or ZIP code, or estimated for anywhere in the world: the coldest winter night to expect, and which common plants will survive it.',
  scaleLabel: (z) => `Hardiness zone scale from 1a to 13b, with zone ${z} marked`,
  scaleItem: (z, lo, hi, yours) => `Zone ${z}: ${lo} to ${hi}°F${yours ? ' (yours)' : ''}`,
  range: (lo, hi, u) => `${lo} to ${hi}${u}`,
  plantsHeading: (n) => `What grows in zone ${n}`,
  plantsNote: 'General nursery ranges for common plants; varieties differ, so check the label.',
  thrives: 'Usually thrives',
  tooCold: 'Too cold here (needs shelter or a pot)',
  tooWarm: 'Winters too mild',
  none: 'None on this list.',
  goodLine: (kind, min, max) => `· ${kind}, zones ${min}–${max}`,
  coldLine: (min) => `· from zone ${min}`,
  warmLine: (max) => `· up to zone ${max}`,
  mildNote:
    '“Winters too mild” mostly means not enough winter chill for flowers or fruit, or summers too hot; such plants can still grow, but often poorly.',
  kinds: { Tree: 'tree', Shrub: 'shrub', Perennial: 'perennial', Fruit: 'fruit', Bulb: 'bulb' },
  plants: {},
  zipLabel: 'Or enter a US ZIP code',
  lookUp: 'Look up',
  outsideUs: (p) =>
    `The USDA map covers the US and Puerto Rico. For ${p}, the zone is estimated the same way from 30 years of reanalysis data (ERA5 via Open-Meteo).`,
  estLoading: 'Working out the zone from 30 years of winters…',
  estError: 'The climate record for this place could not be loaded. Try again later.',
  estHeading: (p, y) => `${p}, estimated from ${y} winters`,
  zone: (z) => `Zone ${z}`,
  estColdest: (t) => `Coldest night of the year, on average: about ${t}`,
  estNote:
    'Reanalysis averages over a few kilometres, so it can miss the coldest hollows and the mildest town centres: treat this as half a zone either way. Plant labels in Europe and Australia often use the same USDA zones.',
  loading: 'Looking up your zone…',
  unavailable: 'Hardiness zones are unavailable',
  noZip: (zip) => `No zone found for ZIP code ${zip}.`,
  noArea: 'No ZIP code area found near this place.',
  zipHeading: (zip) => `ZIP code ${zip}`,
  placeZipHeading: (p, zip) => `${p} (ZIP code ${zip})`,
  coldest: (r) => `Coldest winter night, on average: ${r}`,
  survive: (n, half) =>
    `Plants labelled hardy to zone ${n} or lower (colder) should survive a typical winter here. Zone ${n}${
      half === 'a' ? 'a is the colder half' : half === 'b' ? 'b is the warmer half' : ''
    } of the zone.`,
  meansHeading: 'What the zone means',
  means: [
    'Each zone is a 10°F band of the average coldest night of the year, measured over 1991 to 2020, split into a colder “a” and warmer “b” half of 5°F each. Zone 1 (below −50°F) is interior Alaska; zone 13 (above 60°F) is parts of Puerto Rico and Hawaii. The 2023 map moved about half the country half a zone warmer than the 2012 map.',
    ['The zone says what survives winter, not when to plant: for that see your ', 'frost dates', '. Heat, rain and soil matter too.'],
    'Source: 2023 USDA Plant Hardiness Zone Map, USDA Agricultural Research Service and the PRISM Climate Group, Oregon State University. A place uses the zone of its nearest ZIP code; zones can vary within a ZIP code in hilly areas.',
  ],
  faq: [],
};

const es: HardinessMessages = {
  path: T05_PATHS.hardiness.es,
  metaTitle: 'Zona de rusticidad de las plantas: cuál es la tuya (USDA)',
  description:
    'Tu zona de rusticidad USDA según el mapa de 2023, o estimada en cualquier lugar del mundo, con la noche más fría del año y qué plantas aguantan el invierno.',
  crumbClimate: 'Clima',
  crumb: 'Zona de rusticidad',
  title: '¿Cuál es mi zona de rusticidad?',
  lede: 'Tu zona de rusticidad USDA según el mapa oficial de 2023, por lugar o por código postal de EE. UU., o estimada para cualquier lugar del mundo: la noche más fría del invierno que cabe esperar y qué plantas comunes la resisten.',
  scaleLabel: (z) => `Escala de zonas de rusticidad de la 1a a la 13b, con la zona ${z} marcada`,
  scaleItem: (z, lo, hi, yours) => `Zona ${z}: de ${lo} a ${hi}${yours ? ' (la tuya)' : ''}`,
  range: (lo, hi, u) => `de ${lo} a ${hi} ${u}`,
  plantsHeading: (n) => `Qué crece en la zona ${n}`,
  plantsNote: 'Rangos generales de vivero para plantas comunes; cada variedad es distinta, así que mira la etiqueta.',
  thrives: 'Suele ir bien',
  tooCold: 'Demasiado frío (necesita protección o maceta)',
  tooWarm: 'Inviernos demasiado suaves',
  none: 'Ninguna de la lista.',
  goodLine: (kind, min, max) => `· ${kind}, zonas ${min}–${max}`,
  coldLine: (min) => `· desde la zona ${min}`,
  warmLine: (max) => `· hasta la zona ${max}`,
  mildNote:
    '«Inviernos demasiado suaves» quiere decir sobre todo que no hace el frío invernal que necesitan para florecer o dar fruto, o que los veranos son demasiado calurosos; pueden crecer, pero a menudo mal.',
  kinds: { Tree: 'árbol', Shrub: 'arbusto', Perennial: 'vivaz', Fruit: 'frutal', Bulb: 'bulbo' },
  plants: {
    'Sugar maple': 'Arce de azúcar',
    'Japanese maple': 'Arce japonés',
    'Southern magnolia': 'Magnolio',
    'Eastern redbud': 'Ciclamor del Canadá',
    'Crepe myrtle': 'Árbol de Júpiter',
    'Windmill palm': 'Palmera excelsa',
    Lilac: 'Lila',
    'Bigleaf hydrangea': 'Hortensia',
    'Panicle hydrangea': 'Hortensia paniculata',
    Rhododendron: 'Rododendro',
    Boxwood: 'Boj',
    Gardenia: 'Gardenia',
    Bougainvillea: 'Buganvilla',
    'Lavender (English)': 'Lavanda (inglesa)',
    Rosemary: 'Romero',
    Hosta: 'Hosta',
    Peony: 'Peonía',
    Coneflower: 'Equinácea',
    Agapanthus: 'Agapanto',
    Tulip: 'Tulipán',
    Daffodil: 'Narciso',
    Apple: 'Manzano',
    Peach: 'Melocotonero',
    Fig: 'Higuera',
    'Blueberry (highbush)': 'Arándano (alto)',
    Lemon: 'Limonero',
    Avocado: 'Aguacate',
    Olive: 'Olivo',
  },
  zipLabel: 'O escribe un código postal (ZIP) de EE. UU.',
  lookUp: 'Buscar',
  outsideUs: (p) =>
    `El mapa del USDA cubre EE. UU. y Puerto Rico. Para ${p}, la zona se estima del mismo modo a partir de 30 años de datos de reanálisis (ERA5, vía Open-Meteo).`,
  estLoading: 'Calculando la zona a partir de 30 inviernos…',
  estError: 'No se pudo cargar el registro climático de este lugar. Vuelve a intentarlo más tarde.',
  estHeading: (p, y) => `${p}, estimada a partir de ${y} inviernos`,
  zone: (z) => `Zona ${z}`,
  estColdest: (t) => `Noche más fría del año, de media: unos ${t}`,
  estNote:
    'El reanálisis promedia varios kilómetros, así que puede no captar las hondonadas más frías ni los centros urbanos más templados: tómalo con media zona de margen. Las etiquetas de las plantas en Europa y Australia suelen usar las mismas zonas USDA.',
  loading: 'Buscando tu zona…',
  unavailable: 'Las zonas de rusticidad no están disponibles',
  noZip: (zip) => `No hay zona para el código postal ${zip}.`,
  noArea: 'No hay ningún código postal cerca de este lugar.',
  zipHeading: (zip) => `Código postal ${zip}`,
  placeZipHeading: (p, zip) => `${p} (código postal ${zip})`,
  coldest: (r) => `Noche más fría del invierno, de media: ${r}`,
  survive: (n, half) =>
    `Las plantas resistentes hasta la zona ${n} o una inferior (más fría) deberían aguantar un invierno normal aquí.${
      half === 'a' ? ` La zona ${n}a es la mitad más fría de la zona.` : half === 'b' ? ` La zona ${n}b es la mitad más templada de la zona.` : ''
    }`,
  meansHeading: 'Qué significa la zona',
  means: [
    'Cada zona es una franja de 10 °F (unos 5,6 °C) de la temperatura media de la noche más fría del año, medida entre 1991 y 2020, dividida en una mitad «a» más fría y una «b» más templada de 5 °F cada una. La zona 1 (menos de −46 °C) es el interior de Alaska; la 13 (más de 16 °C), partes de Puerto Rico y Hawái. El mapa de 2023 subió media zona, respecto al de 2012, a casi la mitad del país.',
    ['La zona dice qué sobrevive al invierno, no cuándo plantar: para eso, mira tus ', 'fechas de heladas', '. El calor, la lluvia y el suelo también cuentan.'],
    'Fuente: mapa de zonas de rusticidad del USDA de 2023 (USDA Plant Hardiness Zone Map), del Servicio de Investigación Agrícola del USDA y el PRISM Climate Group de la Universidad Estatal de Oregón. Cada lugar toma la zona de su código postal más cercano; en zonas de relieve, la zona puede variar dentro de un mismo código postal.',
  ],
  faq: [
    {
      q: '¿Cuál es mi zona de rusticidad?',
      a: 'La zona de arriba sale del mapa de zonas de rusticidad del USDA de 2023, basado en la temperatura media de la noche más fría del año entre 1991 y 2020. Fuera de EE. UU. se estima igual con datos climáticos de 30 años. Cada zona abarca 10 °F y se divide en dos mitades, a y b.',
    },
    {
      q: '¿Cambiaron las zonas de rusticidad en 2023?',
      a: 'Sí. Casi la mitad de EE. UU. pasó a una media zona más templada que en el mapa de 2012, por inviernos más suaves y mejores datos.',
    },
  ],
};

const pt: HardinessMessages = {
  path: T05_PATHS.hardiness.pt,
  metaTitle: 'Zona de rusticidade das plantas: descubra a sua (USDA)',
  description:
    'Sua zona de rusticidade USDA pelo mapa de 2023, ou estimada em qualquer lugar do mundo, com a noite mais fria do ano e quais plantas aguentam o inverno.',
  crumbClimate: 'Clima',
  crumb: 'Zona de rusticidade',
  title: 'Qual é a minha zona de rusticidade?',
  lede: 'Sua zona de rusticidade USDA pelo mapa oficial de 2023, por local ou por CEP dos EUA (ZIP), ou estimada para qualquer lugar do mundo: a noite mais fria do inverno que se pode esperar e quais plantas comuns aguentam.',
  scaleLabel: (z) => `Escala de zonas de rusticidade de 1a a 13b, com a zona ${z} marcada`,
  scaleItem: (z, lo, hi, yours) => `Zona ${z}: de ${lo} a ${hi}${yours ? ' (a sua)' : ''}`,
  range: (lo, hi, u) => `de ${lo} a ${hi} ${u}`,
  plantsHeading: (n) => `O que cresce na zona ${n}`,
  plantsNote: 'Faixas gerais de viveiro para plantas comuns; cada variedade é diferente, então confira a etiqueta.',
  thrives: 'Costuma ir bem',
  tooCold: 'Frio demais (precisa de abrigo ou vaso)',
  tooWarm: 'Inverno ameno demais',
  none: 'Nenhuma da lista.',
  goodLine: (kind, min, max) => `· ${kind}, zonas ${min}–${max}`,
  coldLine: (min) => `· a partir da zona ${min}`,
  warmLine: (max) => `· até a zona ${max}`,
  mildNote:
    '“Inverno ameno demais” quer dizer sobretudo que falta o frio de inverno de que a planta precisa para florescer ou frutificar, ou que o verão é quente demais; ela ainda pode crescer, mas muitas vezes mal.',
  kinds: { Tree: 'árvore', Shrub: 'arbusto', Perennial: 'perene', Fruit: 'frutífera', Bulb: 'bulbo' },
  plants: {
    'Sugar maple': 'Bordo-açucareiro',
    'Japanese maple': 'Bordo-japonês',
    'Southern magnolia': 'Magnólia',
    'Eastern redbud': 'Olaia-americana',
    'Crepe myrtle': 'Resedá',
    'Windmill palm': 'Palmeira-moinho',
    Lilac: 'Lilás',
    'Bigleaf hydrangea': 'Hortênsia',
    'Panicle hydrangea': 'Hortênsia-paniculada',
    Rhododendron: 'Rododendro',
    Boxwood: 'Buxinho',
    Gardenia: 'Gardênia',
    Bougainvillea: 'Primavera (buganvília)',
    'Lavender (English)': 'Lavanda (inglesa)',
    Rosemary: 'Alecrim',
    Hosta: 'Hosta',
    Peony: 'Peônia',
    Coneflower: 'Equinácea',
    Agapanthus: 'Agapanto',
    Tulip: 'Tulipa',
    Daffodil: 'Narciso',
    Apple: 'Macieira',
    Peach: 'Pessegueiro',
    Fig: 'Figueira',
    'Blueberry (highbush)': 'Mirtilo (highbush)',
    Lemon: 'Limoeiro',
    Avocado: 'Abacateiro',
    Olive: 'Oliveira',
  },
  zipLabel: 'Ou digite um CEP dos EUA (ZIP)',
  lookUp: 'Buscar',
  outsideUs: (p) =>
    `O mapa do USDA cobre os EUA e Porto Rico. Para ${p}, a zona é estimada do mesmo jeito a partir de 30 anos de dados de reanálise (ERA5, via Open-Meteo).`,
  estLoading: 'Calculando a zona a partir de 30 invernos…',
  estError: 'Não foi possível carregar o registro climático deste local. Tente de novo mais tarde.',
  estHeading: (p, y) => `${p}, estimada a partir de ${y} invernos`,
  zone: (z) => `Zona ${z}`,
  estColdest: (t) => `Noite mais fria do ano, em média: cerca de ${t}`,
  estNote:
    'A reanálise tira a média de alguns quilômetros, então pode não captar as baixadas mais frias nem os centros urbanos mais amenos: considere meia zona de margem. Etiquetas de plantas na Europa e na Austrália costumam usar as mesmas zonas USDA.',
  loading: 'Buscando a sua zona…',
  unavailable: 'As zonas de rusticidade não estão disponíveis',
  noZip: (zip) => `Nenhuma zona encontrada para o CEP ${zip}.`,
  noArea: 'Nenhuma área de CEP encontrada perto deste local.',
  zipHeading: (zip) => `CEP ${zip}`,
  placeZipHeading: (p, zip) => `${p} (CEP ${zip})`,
  coldest: (r) => `Noite mais fria do inverno, em média: ${r}`,
  survive: (n, half) =>
    `Plantas resistentes até a zona ${n} ou abaixo (mais fria) devem aguentar um inverno normal aqui.${
      half === 'a' ? ` A zona ${n}a é a metade mais fria da zona.` : half === 'b' ? ` A zona ${n}b é a metade mais amena da zona.` : ''
    }`,
  meansHeading: 'O que a zona quer dizer',
  means: [
    'Cada zona é uma faixa de 10 °F (cerca de 5,6 °C) da temperatura média da noite mais fria do ano, medida de 1991 a 2020, dividida numa metade “a” mais fria e numa “b” mais amena, de 5 °F cada. A zona 1 (abaixo de −46 °C) é o interior do Alasca; a 13 (acima de 16 °C), partes de Porto Rico e do Havaí. O mapa de 2023 deixou cerca de metade do país meia zona mais quente que o de 2012.',
    ['A zona diz o que sobrevive ao inverno, não quando plantar: para isso, veja suas ', 'datas de geada', '. Calor, chuva e solo também contam.'],
    'Fonte: mapa de zonas de rusticidade do USDA de 2023 (USDA Plant Hardiness Zone Map), do Serviço de Pesquisa Agrícola do USDA e do PRISM Climate Group, Universidade Estadual do Oregon. Cada local usa a zona do CEP mais próximo; em áreas montanhosas, a zona pode variar dentro de um mesmo CEP.',
  ],
  faq: [
    {
      q: 'Qual é a minha zona de rusticidade?',
      a: 'A zona acima vem do mapa de zonas de rusticidade do USDA de 2023, baseado na temperatura média da noite mais fria do ano de 1991 a 2020. Fora dos EUA, ela é estimada do mesmo jeito com 30 anos de dados climáticos. Cada zona tem 10 °F de largura e se divide em duas metades, a e b.',
    },
    {
      q: 'As zonas de rusticidade mudaram em 2023?',
      a: 'Sim. Cerca de metade dos EUA passou para uma meia zona mais quente que no mapa de 2012, por causa de invernos mais amenos e de dados melhores.',
    },
  ],
};

const de: HardinessMessages = {
  path: T05_PATHS.hardiness.de,
  metaTitle: 'Winterhärtezone: welche USDA-Zone gilt bei Ihnen?',
  description:
    'Ihre USDA-Winterhärtezone nach der Karte von 2023 oder geschätzt für jeden Ort der Welt, mit der kältesten Nacht des Jahres und Pflanzen, die sie überstehen.',
  crumbClimate: 'Klima',
  crumb: 'Winterhärtezone',
  title: 'Welche Winterhärtezone habe ich?',
  lede: 'Ihre USDA-Winterhärtezone nach der offiziellen Karte von 2023, nach Ort oder US-Postleitzahl, oder geschätzt für jeden Ort der Welt: die kälteste Winternacht, mit der Sie rechnen müssen, und welche gängigen Pflanzen sie überstehen.',
  scaleLabel: (z) => `Skala der Winterhärtezonen von 1a bis 13b, Zone ${z} markiert`,
  scaleItem: (z, lo, hi, yours) => `Zone ${z}: ${lo} bis ${hi}${yours ? ' (Ihre)' : ''}`,
  range: (lo, hi, u) => `${lo} bis ${hi} ${u}`,
  plantsHeading: (n) => `Was in Zone ${n} wächst`,
  plantsNote: 'Allgemeine Angaben aus dem Gartenhandel für gängige Pflanzen; Sorten unterscheiden sich, achten Sie also auf das Etikett.',
  thrives: 'Gedeiht meist gut',
  tooCold: 'Zu kalt (braucht Schutz oder einen Kübel)',
  tooWarm: 'Winter zu mild',
  none: 'Keine aus dieser Liste.',
  goodLine: (kind, min, max) => `· ${kind}, Zonen ${min}–${max}`,
  coldLine: (min) => `· ab Zone ${min}`,
  warmLine: (max) => `· bis Zone ${max}`,
  mildNote:
    '„Winter zu mild“ heißt meist, dass die Winterkälte für Blüte oder Früchte fehlt oder die Sommer zu heiß sind; solche Pflanzen wachsen zwar, oft aber schlecht.',
  kinds: { Tree: 'Baum', Shrub: 'Strauch', Perennial: 'Staude', Fruit: 'Obst', Bulb: 'Zwiebelpflanze' },
  plants: {
    'Sugar maple': 'Zucker-Ahorn',
    'Japanese maple': 'Fächer-Ahorn',
    'Southern magnolia': 'Immergrüne Magnolie',
    'Eastern redbud': 'Kanadischer Judasbaum',
    'Crepe myrtle': 'Kräuselmyrte',
    'Windmill palm': 'Chinesische Hanfpalme',
    Lilac: 'Flieder',
    'Bigleaf hydrangea': 'Bauernhortensie',
    'Panicle hydrangea': 'Rispenhortensie',
    Rhododendron: 'Rhododendron',
    Boxwood: 'Buchsbaum',
    Gardenia: 'Gardenie',
    Bougainvillea: 'Bougainvillea',
    'Lavender (English)': 'Echter Lavendel',
    Rosemary: 'Rosmarin',
    Hosta: 'Funkie',
    Peony: 'Pfingstrose',
    Coneflower: 'Sonnenhut',
    Agapanthus: 'Schmucklilie',
    Tulip: 'Tulpe',
    Daffodil: 'Narzisse',
    Apple: 'Apfel',
    Peach: 'Pfirsich',
    Fig: 'Feige',
    'Blueberry (highbush)': 'Kulturheidelbeere',
    Lemon: 'Zitrone',
    Avocado: 'Avocado',
    Olive: 'Olive',
  },
  zipLabel: 'Oder eine US-Postleitzahl (ZIP) eingeben',
  lookUp: 'Suchen',
  outsideUs: (p) =>
    `Die USDA-Karte deckt die USA und Puerto Rico ab. Für ${p} wird die Zone auf dieselbe Weise aus 30 Jahren Reanalysedaten geschätzt (ERA5 über Open-Meteo).`,
  estLoading: 'Zone wird aus 30 Wintern berechnet…',
  estError: 'Die Klimadaten für diesen Ort konnten nicht geladen werden. Versuchen Sie es später erneut.',
  estHeading: (p, y) => `${p}, geschätzt aus ${y} Wintern`,
  zone: (z) => `Zone ${z}`,
  estColdest: (t) => `Kälteste Nacht des Jahres im Mittel: etwa ${t}`,
  estNote:
    'Reanalysedaten mitteln über einige Kilometer und können die kältesten Senken und die mildesten Stadtzentren verfehlen: Rechnen Sie mit einer halben Zone Spielraum. Pflanzenetiketten in Europa und Australien verwenden oft dieselben USDA-Zonen.',
  loading: 'Ihre Zone wird gesucht…',
  unavailable: 'Die Winterhärtezonen sind nicht verfügbar',
  noZip: (zip) => `Keine Zone für die Postleitzahl ${zip} gefunden.`,
  noArea: 'Keine Postleitzahl in der Nähe dieses Orts gefunden.',
  zipHeading: (zip) => `Postleitzahl ${zip}`,
  placeZipHeading: (p, zip) => `${p} (Postleitzahl ${zip})`,
  coldest: (r) => `Kälteste Winternacht im Mittel: ${r}`,
  survive: (n, half) =>
    `Pflanzen, die bis Zone ${n} oder darunter (kälter) winterhart sind, sollten einen normalen Winter hier überstehen.${
      half === 'a' ? ` Zone ${n}a ist die kältere Hälfte der Zone.` : half === 'b' ? ` Zone ${n}b ist die mildere Hälfte der Zone.` : ''
    }`,
  meansHeading: 'Was die Zone bedeutet',
  means: [
    'Jede Zone ist ein 10 °F (etwa 5,6 °C) breiter Bereich der mittleren kältesten Nacht des Jahres, gemessen von 1991 bis 2020, geteilt in eine kältere Hälfte „a“ und eine mildere Hälfte „b“ von je 5 °F. Zone 1 (unter −46 °C) ist das Innere Alaskas, Zone 13 (über 16 °C) liegt in Teilen von Puerto Rico und Hawaii. Die Karte von 2023 hat etwa die Hälfte der USA gegenüber der Karte von 2012 um eine halbe Zone wärmer eingestuft.',
    ['Die Zone sagt, was den Winter übersteht, nicht, wann Sie pflanzen: Dafür gibt es Ihre ', 'Frosttermine', '. Hitze, Regen und Boden zählen auch.'],
    'Quelle: USDA Plant Hardiness Zone Map 2023, USDA Agricultural Research Service und PRISM Climate Group der Oregon State University. Ein Ort erhält die Zone der nächstgelegenen Postleitzahl; in hügeligem Gelände kann die Zone innerhalb einer Postleitzahl schwanken.',
  ],
  faq: [
    {
      q: 'Welche Winterhärtezone habe ich?',
      a: 'Die Zone oben stammt aus der USDA-Winterhärtezonenkarte von 2023, die auf der mittleren kältesten Nacht des Jahres von 1991 bis 2020 beruht. Außerhalb der USA wird sie auf dieselbe Weise aus 30 Jahren Klimadaten geschätzt. Jede Zone ist 10 °F breit und in die Hälften a und b geteilt.',
    },
    {
      q: 'Haben sich die Winterhärtezonen 2023 geändert?',
      a: 'Ja. Etwa die Hälfte der USA ist gegenüber der Karte von 2012 in eine um eine halbe Zone wärmere Stufe gerutscht, wegen milderer Winter und besserer Daten.',
    },
  ],
};

const fr: HardinessMessages = {
  path: T05_PATHS.hardiness.fr,
  metaTitle: 'Zone de rusticité des plantes : quelle est la vôtre (USDA) ?',
  description:
    'Votre zone de rusticité USDA d’après la carte de 2023, ou estimée partout dans le monde, avec la nuit la plus froide de l’année et les plantes qui passent l’hiver.',
  crumbClimate: 'Climat',
  crumb: 'Zone de rusticité',
  title: 'Quelle est ma zone de rusticité ?',
  lede: 'Votre zone de rusticité USDA d’après la carte officielle de 2023, par lieu ou par code postal américain, ou estimée pour n’importe quel endroit du monde : la nuit d’hiver la plus froide à prévoir, et les plantes courantes qui y résistent.',
  scaleLabel: (z) => `Échelle des zones de rusticité de 1a à 13b, zone ${z} signalée`,
  scaleItem: (z, lo, hi, yours) => `Zone ${z} : de ${lo} à ${hi}${yours ? ' (la vôtre)' : ''}`,
  range: (lo, hi, u) => `de ${lo} à ${hi} ${u}`,
  plantsHeading: (n) => `Ce qui pousse en zone ${n}`,
  plantsNote: 'Fourchettes indicatives des pépiniéristes pour des plantes courantes ; les variétés diffèrent, vérifiez l’étiquette.',
  thrives: 'Pousse bien en général',
  tooCold: 'Trop froid (à protéger ou en pot)',
  tooWarm: 'Hivers trop doux',
  none: 'Aucune dans cette liste.',
  goodLine: (kind, min, max) => `· ${kind}, zones ${min} à ${max}`,
  coldLine: (min) => `· à partir de la zone ${min}`,
  warmLine: (max) => `· jusqu’à la zone ${max}`,
  mildNote:
    '« Hivers trop doux » signifie surtout qu’il manque le froid hivernal nécessaire à la floraison ou aux fruits, ou que les étés sont trop chauds ; ces plantes peuvent pousser, mais souvent mal.',
  kinds: { Tree: 'arbre', Shrub: 'arbuste', Perennial: 'vivace', Fruit: 'fruitier', Bulb: 'bulbe' },
  plants: {
    'Sugar maple': 'Érable à sucre',
    'Japanese maple': 'Érable du Japon',
    'Southern magnolia': 'Magnolia à grandes fleurs',
    'Eastern redbud': 'Gainier du Canada',
    'Crepe myrtle': 'Lilas des Indes',
    'Windmill palm': 'Palmier de Chine',
    Lilac: 'Lilas',
    'Bigleaf hydrangea': 'Hortensia',
    'Panicle hydrangea': 'Hortensia paniculé',
    Rhododendron: 'Rhododendron',
    Boxwood: 'Buis',
    Gardenia: 'Gardénia',
    Bougainvillea: 'Bougainvillier',
    'Lavender (English)': 'Lavande vraie',
    Rosemary: 'Romarin',
    Hosta: 'Hosta',
    Peony: 'Pivoine',
    Coneflower: 'Échinacée',
    Agapanthus: 'Agapanthe',
    Tulip: 'Tulipe',
    Daffodil: 'Jonquille',
    Apple: 'Pommier',
    Peach: 'Pêcher',
    Fig: 'Figuier',
    'Blueberry (highbush)': 'Myrtillier arbustif',
    Lemon: 'Citronnier',
    Avocado: 'Avocatier',
    Olive: 'Olivier',
  },
  zipLabel: 'Ou saisissez un code postal américain (ZIP)',
  lookUp: 'Chercher',
  outsideUs: (p) =>
    `La carte de l’USDA couvre les États-Unis et Porto Rico. Pour ${p}, la zone est estimée de la même façon à partir de 30 ans de données de réanalyse (ERA5 via Open-Meteo).`,
  estLoading: 'Calcul de la zone à partir de 30 hivers…',
  estError: 'Les données climatiques de ce lieu n’ont pas pu être chargées. Réessayez plus tard.',
  estHeading: (p, y) => `${p}, estimation sur ${y} hivers`,
  zone: (z) => `Zone ${z}`,
  estColdest: (t) => `Nuit la plus froide de l’année, en moyenne : environ ${t}`,
  estNote:
    'La réanalyse fait la moyenne sur quelques kilomètres : elle peut manquer les creux les plus froids et les centres-villes les plus doux. Comptez une demi-zone de marge. En Europe et en Australie, les étiquettes des plantes utilisent souvent les mêmes zones USDA.',
  loading: 'Recherche de votre zone…',
  unavailable: 'Les zones de rusticité sont indisponibles',
  noZip: (zip) => `Aucune zone trouvée pour le code postal ${zip}.`,
  noArea: 'Aucun code postal trouvé près de ce lieu.',
  zipHeading: (zip) => `Code postal ${zip}`,
  placeZipHeading: (p, zip) => `${p} (code postal ${zip})`,
  coldest: (r) => `Nuit d’hiver la plus froide, en moyenne : ${r}`,
  survive: (n, half) =>
    `Les plantes rustiques jusqu’en zone ${n} ou moins (plus froide) devraient passer un hiver normal ici.${
      half === 'a' ? ` La zone ${n}a est la moitié la plus froide de la zone.` : half === 'b' ? ` La zone ${n}b est la moitié la plus douce de la zone.` : ''
    }`,
  meansHeading: 'Ce que signifie la zone',
  means: [
    'Chaque zone est une tranche de 10 °F (environ 5,6 °C) de la température moyenne de la nuit la plus froide de l’année, mesurée de 1991 à 2020, partagée en une moitié « a » plus froide et une moitié « b » plus douce de 5 °F chacune. La zone 1 (moins de −46 °C) correspond à l’intérieur de l’Alaska ; la zone 13 (plus de 16 °C), à une partie de Porto Rico et d’Hawaï. La carte de 2023 a fait passer environ la moitié du pays une demi-zone plus haut que celle de 2012.',
    ['La zone indique ce qui survit à l’hiver, pas quand planter : pour cela, voyez vos ', 'dates de gelées', '. La chaleur, la pluie et le sol comptent aussi.'],
    'Source : carte des zones de rusticité USDA 2023 (USDA Plant Hardiness Zone Map), service de recherche agricole de l’USDA et PRISM Climate Group de l’université d’État de l’Oregon. Chaque lieu prend la zone du code postal le plus proche ; en terrain vallonné, la zone peut varier au sein d’un même code postal.',
  ],
  faq: [
    {
      q: 'Quelle est ma zone de rusticité ?',
      a: 'La zone ci-dessus vient de la carte des zones de rusticité USDA de 2023, fondée sur la température moyenne de la nuit la plus froide de l’année entre 1991 et 2020. Hors des États-Unis, elle est estimée de la même façon à partir de 30 ans de données climatiques. Chaque zone couvre 10 °F et se divise en deux moitiés, a et b.',
    },
    {
      q: 'Les zones de rusticité ont-elles changé en 2023 ?',
      a: 'Oui. Environ la moitié des États-Unis est passée dans une demi-zone plus chaude que sur la carte de 2012, en raison d’hivers plus doux et de meilleures données.',
    },
  ],
};

export const HARDINESS_MESSAGES: Record<Locale, HardinessMessages> = { en, es, pt, de, fr };
