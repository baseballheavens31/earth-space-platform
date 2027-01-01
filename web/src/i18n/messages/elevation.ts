/** Elevation (/elevation and twins): height above sea level, what it means, and the land around. */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';

export type Compass = 'north' | 'northeast' | 'east' | 'southeast' | 'south' | 'southwest' | 'west' | 'northwest';

export interface ElevationMessages {
  path: string;
  home: string;
  /** English links the "Your place" page; translations skip it (it is English only). */
  parent: { label: string; to: string } | null;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  /** Feet first (English) or metres first. */
  feet: boolean;
  loading: string;
  errorTitle: string;
  /** null keeps the provider's English message. */
  errorMessage: string | null;
  noValue: string;
  heading: (place: string) => string;
  belowSea: string;
  nearSea: string;
  airPressure: string;
  airValue: (pct: string) => string;
  airNote: string;
  boilsAt: string;
  boilNote: string;
  temperature: string;
  cooler: (deg: string) => string;
  coolerNote: string;
  aroundHeading: string;
  aroundNote: (points: string) => string;
  highest: string;
  lowest: string;
  here: string;
  where: (km: string, miles: string, dir: Compass) => string;
  openWater: string;
  higherThan: string;
  higherValue: (pct: string) => string;
  flat: string;
  relief: (diff: string) => string;
  aroundUse: string;
  compareHeading: string;
  compare: [string, number][];
  you: (place: string) => string;
  aboutHeading: string;
  aboutCopernicus: string;
  aboutUsgs: string;
  aboutEstimates: string;
  seaLevelLink: string;
  sources: string;
  faqHeading: string;
  faq: Faq[];
}

const en: ElevationMessages = {
  path: '/elevation',
  home: 'Home',
  parent: { label: 'Your place', to: '/place' },
  crumb: 'Elevation',
  metaTitle: 'Elevation: how high above sea level am I?',
  description:
    'Height above sea level for any spot in the world, from USGS data in the US and a satellite terrain model elsewhere, and what it means for air and boiling water.',
  title: 'Elevation: how high am I?',
  lede: 'The height above sea level of any spot in the world, from the US Geological Survey’s national elevation data in the US and the Copernicus terrain model elsewhere, with what that height means for air, cooking and weather.',
  feet: true,
  loading: 'Looking up the elevation…',
  errorTitle: 'Elevation is unavailable',
  errorMessage: null,
  noValue: 'No elevation for this exact spot (it may be over water).',
  heading: (p) => `Elevation at ${p}`,
  belowSea: 'Below sea level.',
  nearSea: 'Close to sea level: low enough to watch for coastal flooding and sea level rise.',
  airPressure: 'Air pressure',
  airValue: (p) => `${p} of sea level`,
  airNote: 'Each breath has about this share of the oxygen it would at the beach.',
  boilsAt: 'Water boils at about',
  boilNote: 'Pasta and eggs take a little longer the higher you are.',
  temperature: 'Temperature',
  cooler: (d) => `About ${d} cooler`,
  coolerNote: 'than sea level would be, on average (about 3.5°F per 1,000 ft).',
  aroundHeading: 'The land around you',
  aroundNote: (n) => `Within about 3 miles (5 km), from ${n} points of the Copernicus terrain model.`,
  highest: 'Highest ground nearby',
  lowest: 'Lowest ground nearby',
  here: 'right here',
  where: (km, mi, dir) => `${mi} miles (${km} km) ${dir}`,
  openWater: '; sea level, probably open water',
  higherThan: 'Your spot is higher than',
  higherValue: (p) => `${p} of the land around`,
  flat: 'The ground here is nearly flat.',
  relief: (d) => `A difference of ${d} between the highest and lowest points.`,
  aroundUse:
    'Useful for judging where water drains and which way is uphill. Points are about 0.8 miles apart, so a small hill or a building between them will not show.',
  compareHeading: 'For comparison',
  compare: [
    ['Death Valley, lowest point in North America', -282],
    ['Denver, the Mile High City', 5280],
    ['Mount Washington, New Hampshire', 6288],
    ['Pikes Peak, Colorado', 14115],
    ['Denali, Alaska, highest in North America', 20310],
  ],
  you: (p) => `${p} (you)`,
  aboutHeading: 'About the numbers',
  aboutCopernicus:
    'Elevation is the ground height above mean sea level from the Copernicus 90 m terrain model, made from satellite radar; in cities and forests it can include some of the height of buildings or trees, so it may be off by a few metres.',
  aboutUsgs:
    'Elevation is the ground height above mean sea level (NAVD 88), from the USGS 3D Elevation Program, mostly from aircraft laser scans accurate to within a foot or two.',
  aboutEstimates: 'Air pressure and boiling point are standard-atmosphere estimates; weather changes them a little day to day.',
  seaLevelLink: 'Near the coast, see the [sea level rise map](/sea-level-rise-map).',
  sources:
    'Sources: US Geological Survey, Elevation Point Query Service (3D Elevation Program), in the US; elsewhere, and for the land around you everywhere, the Copernicus DEM (90 m) via Open-Meteo (CC BY 4.0).',
  faqHeading: 'Questions people ask',
  faq: [],
};

const es: ElevationMessages = {
  path: '/es/altitud',
  home: 'Inicio',
  parent: null,
  crumb: 'Altitud',
  metaTitle: 'Altitud: ¿a cuántos metros sobre el nivel del mar estoy?',
  description:
    'La altitud sobre el nivel del mar de cualquier punto del mundo, según datos del USGS y un modelo de terreno satelital, y qué supone para el aire y el agua.',
  title: 'Altitud: ¿a qué altura estoy?',
  lede: 'La altura sobre el nivel del mar de cualquier punto del mundo, con los datos de elevación del Servicio Geológico de EE. UU. (USGS) en ese país y el modelo de terreno Copernicus en el resto, y qué significa esa altura para el aire, la cocina y el tiempo.',
  feet: false,
  loading: 'Buscando la altitud…',
  errorTitle: 'La altitud no está disponible',
  errorMessage: 'No se pudo consultar el servicio de altitud. Inténtalo de nuevo en unos minutos.',
  noValue: 'No hay altitud para este punto exacto (puede que esté sobre el agua).',
  heading: (p) => `Altitud en ${p}`,
  belowSea: 'Por debajo del nivel del mar.',
  nearSea: 'Cerca del nivel del mar: lo bastante bajo como para estar atento a las inundaciones costeras y la subida del nivel del mar.',
  airPressure: 'Presión del aire',
  airValue: (p) => `${p} de la del nivel del mar`,
  airNote: 'Cada respiración lleva aproximadamente esta parte del oxígeno que tendría en la playa.',
  boilsAt: 'El agua hierve a unos',
  boilNote: 'La pasta y los huevos tardan un poco más cuanto más alto estás.',
  temperature: 'Temperatura',
  cooler: (d) => `Unos ${d} menos`,
  coolerNote: 'que a nivel del mar, de media (unos 6,5 °C por cada 1000 m).',
  aroundHeading: 'El terreno a tu alrededor',
  aroundNote: (n) => `En unos 5 km a la redonda, a partir de ${n} puntos del modelo de terreno Copernicus.`,
  highest: 'El punto más alto cerca',
  lowest: 'El punto más bajo cerca',
  here: 'justo aquí',
  where: (km, _mi, dir) =>
    `a ${km} km ${{ north: 'al norte', northeast: 'al noreste', east: 'al este', southeast: 'al sureste', south: 'al sur', southwest: 'al suroeste', west: 'al oeste', northwest: 'al noroeste' }[dir]}`,
  openWater: '; nivel del mar, probablemente agua',
  higherThan: 'Tu punto está más alto que',
  higherValue: (p) => `el ${p} del terreno de alrededor`,
  flat: 'Aquí el terreno es casi llano.',
  relief: (d) => `Hay ${d} de diferencia entre el punto más alto y el más bajo.`,
  aroundUse:
    'Sirve para saber hacia dónde corre el agua y hacia dónde se sube. Los puntos están a aproximadamente 1,3 km unos de otros, así que una colina pequeña o un edificio entre ellos no aparece.',
  compareHeading: 'Para comparar',
  compare: [
    ['Orilla del mar Muerto, el punto más bajo en tierra firme', -430],
    ['Madrid', 657],
    ['Ciudad de México', 2240],
    ['La Paz, Bolivia', 3640],
    ['Aconcagua, el más alto de América', 6961],
    ['Everest, el más alto del mundo', 8849],
  ],
  you: (p) => `${p} (tú)`,
  aboutHeading: 'Sobre las cifras',
  aboutCopernicus:
    'La altitud es la altura del suelo sobre el nivel medio del mar según el modelo de terreno Copernicus de 90 m, hecho con radar desde satélites; en ciudades y bosques puede incluir parte de la altura de edificios o árboles, así que puede desviarse unos metros.',
  aboutUsgs:
    'La altitud es la altura del suelo sobre el nivel medio del mar (NAVD 88), del 3D Elevation Program del USGS, sobre todo con escáneres láser desde aviones, con una precisión de unos 30 a 60 cm.',
  aboutEstimates: 'La presión del aire y el punto de ebullición son estimaciones de atmósfera estándar; el tiempo los cambia un poco de un día a otro.',
  seaLevelLink: 'Cerca de la costa, mira el [mapa de subida del nivel del mar (en inglés)](/sea-level-rise-map).',
  sources:
    'Fuentes: Servicio Geológico de EE. UU., Elevation Point Query Service (3D Elevation Program), en EE. UU.; en el resto del mundo, y para el terreno de alrededor en todas partes, el Copernicus DEM (90 m) a través de Open-Meteo (CC BY 4.0).',
  faqHeading: 'Preguntas frecuentes',
  faq: [
    {
      q: '¿Cómo sé a qué altitud estoy?',
      a: 'Usa tu ubicación o elige un lugar arriba para ver su altura sobre el nivel del mar según un modelo de terreno. El GPS del móvil también da una altitud, pero puede equivocarse entre 10 y 30 metros.',
    },
    {
      q: '¿La altitud cambia el tiempo?',
      a: 'Sí. El aire se enfría unos 6,5 °C por cada 1000 m de subida, así que los lugares altos son más fríos, y las montañas reciben más lluvia y nieve en la ladera expuesta al viento.',
    },
    {
      q: '¿A qué altitud empieza el mal de altura?',
      a: 'Algunas personas lo notan a partir de unos 2500 m. Subir despacio y beber agua ayuda; ante síntomas graves, el remedio es bajar.',
    },
    {
      q: '¿Cuál es el punto más alto cerca de mí?',
      a: 'Elige tu lugar arriba: «El terreno a tu alrededor» muestra el punto más alto y el más bajo en unos 5 km, con su dirección y distancia, y qué parte del terreno de alrededor está más baja que tu punto.',
    },
  ],
};

const pt: ElevationMessages = {
  path: '/pt/altitude',
  home: 'Início',
  parent: null,
  crumb: 'Altitude',
  metaTitle: 'Altitude: a quantos metros acima do nível do mar estou?',
  description:
    'A altitude acima do nível do mar de qualquer ponto do mundo, com dados do USGS e um modelo de terreno por satélite, e o que ela muda no ar e na água.',
  title: 'Altitude: a que altura estou?',
  lede: 'A altura acima do nível do mar de qualquer ponto do mundo, com os dados de elevação do Serviço Geológico dos EUA (USGS) nos EUA e o modelo de terreno Copernicus no resto, e o que essa altura significa para o ar, a cozinha e o tempo.',
  feet: false,
  loading: 'Buscando a altitude…',
  errorTitle: 'A altitude não está disponível',
  errorMessage: 'Não foi possível consultar o serviço de altitude. Tente de novo em alguns minutos.',
  noValue: 'Não há altitude para este ponto exato (ele pode estar sobre a água).',
  heading: (p) => `Altitude: ${p}`,
  belowSea: 'Abaixo do nível do mar.',
  nearSea: 'Perto do nível do mar: baixo o suficiente para ficar de olho em inundações costeiras e na elevação do nível do mar.',
  airPressure: 'Pressão do ar',
  airValue: (p) => `${p} da pressão ao nível do mar`,
  airNote: 'Cada respiração tem mais ou menos essa parte do oxigênio que teria na praia.',
  boilsAt: 'A água ferve a cerca de',
  boilNote: 'Macarrão e ovos demoram um pouco mais quanto mais alto você está.',
  temperature: 'Temperatura',
  cooler: (d) => `Cerca de ${d} a menos`,
  coolerNote: 'do que ao nível do mar, em média (cerca de 6,5 °C a cada 1.000 m).',
  aroundHeading: 'O terreno ao seu redor',
  aroundNote: (n) => `Num raio de cerca de 5 km, a partir de ${n} pontos do modelo de terreno Copernicus.`,
  highest: 'O ponto mais alto por perto',
  lowest: 'O ponto mais baixo por perto',
  here: 'exatamente aqui',
  where: (km, _mi, dir) =>
    `a ${km} km ${{ north: 'ao norte', northeast: 'a nordeste', east: 'a leste', southeast: 'a sudeste', south: 'ao sul', southwest: 'a sudoeste', west: 'a oeste', northwest: 'a noroeste' }[dir]}`,
  openWater: '; nível do mar, provavelmente água',
  higherThan: 'O seu ponto é mais alto que',
  higherValue: (p) => `${p} do terreno ao redor`,
  flat: 'O terreno aqui é quase plano.',
  relief: (d) => `Uma diferença de ${d} entre o ponto mais alto e o mais baixo.`,
  aroundUse:
    'Ajuda a saber para onde a água escorre e para que lado é subida. Os pontos ficam a cerca de 1,3 km uns dos outros, então um morro pequeno ou um prédio entre eles não aparece.',
  compareHeading: 'Para comparar',
  compare: [
    ['Margem do mar Morto, o ponto mais baixo em terra firme', -430],
    ['Brasília', 1172],
    ['Pico da Neblina, o mais alto do Brasil', 2995],
    ['La Paz, Bolívia', 3640],
    ['Aconcágua, o mais alto das Américas', 6961],
    ['Everest, o mais alto do mundo', 8849],
  ],
  you: (p) => `${p} (você)`,
  aboutHeading: 'Sobre os números',
  aboutCopernicus:
    'A altitude é a altura do chão acima do nível médio do mar segundo o modelo de terreno Copernicus de 90 m, feito com radar de satélite; em cidades e florestas pode incluir parte da altura de prédios ou árvores, então pode errar por alguns metros.',
  aboutUsgs:
    'A altitude é a altura do chão acima do nível médio do mar (NAVD 88), do 3D Elevation Program do USGS, feita principalmente com varreduras a laser de avião, com precisão de cerca de 30 a 60 cm.',
  aboutEstimates: 'A pressão do ar e o ponto de ebulição são estimativas de atmosfera padrão; o tempo muda esses valores um pouco de um dia para o outro.',
  seaLevelLink: 'Perto do litoral, veja o [mapa da elevação do nível do mar (em inglês)](/sea-level-rise-map).',
  sources:
    'Fontes: Serviço Geológico dos EUA, Elevation Point Query Service (3D Elevation Program), nos EUA; no resto do mundo, e para o terreno ao redor em toda parte, o Copernicus DEM (90 m) via Open-Meteo (CC BY 4.0).',
  faqHeading: 'Perguntas frequentes',
  faq: [
    {
      q: 'Como descobrir a minha altitude?',
      a: 'Use a sua localização ou escolha um lugar acima para ver a altura acima do nível do mar segundo um modelo de terreno. O GPS do celular também mostra uma altitude, mas pode errar de 10 a 30 metros.',
    },
    {
      q: 'A altitude muda o tempo?',
      a: 'Sim. O ar esfria cerca de 6,5 °C a cada 1.000 m de subida, então lugares altos são mais frios, e as montanhas recebem mais chuva e neve no lado de onde vem o vento.',
    },
    {
      q: 'A partir de que altitude começa o mal da altitude?',
      a: 'Algumas pessoas sentem a partir de cerca de 2.500 m. Subir devagar e beber água ajuda; diante de sintomas graves, o remédio é descer.',
    },
    {
      q: 'Qual é o ponto mais alto perto de mim?',
      a: 'Escolha o seu lugar acima: "O terreno ao seu redor" mostra o ponto mais alto e o mais baixo num raio de cerca de 5 km, com direção e distância, e quanto do terreno ao redor é mais baixo que o seu ponto.',
    },
  ],
};

const de: ElevationMessages = {
  path: '/de/hoehe-ueber-meeresspiegel',
  home: 'Startseite',
  parent: null,
  crumb: 'Höhe über dem Meer',
  metaTitle: 'Höhe über dem Meeresspiegel: Wie hoch liege ich?',
  description:
    'Die Höhe über dem Meeresspiegel für jeden Ort der Welt, aus USGS-Daten und einem Satelliten-Geländemodell, und was sie für Luft und Siedepunkt bedeutet.',
  title: 'Höhe über dem Meer: Wie hoch liege ich?',
  lede: 'Die Höhe über dem Meeresspiegel für jeden Punkt der Welt, in den USA aus den Höhendaten des US Geological Survey, anderswo aus dem Copernicus-Geländemodell, und was diese Höhe für Luft, Kochen und Wetter bedeutet.',
  feet: false,
  loading: 'Höhe wird abgefragt…',
  errorTitle: 'Die Höhe ist nicht verfügbar',
  errorMessage: 'Der Höhendienst ist gerade nicht erreichbar. Bitte versuchen Sie es in ein paar Minuten erneut.',
  noValue: 'Für genau diesen Punkt gibt es keine Höhe (vielleicht liegt er im Wasser).',
  heading: (p) => `Höhe von ${p}`,
  belowSea: 'Unter dem Meeresspiegel.',
  nearSea: 'Nahe dem Meeresspiegel: tief genug, um auf Sturmfluten und den Anstieg des Meeresspiegels zu achten.',
  airPressure: 'Luftdruck',
  airValue: (p) => `${p} des Werts auf Meereshöhe`,
  airNote: 'Jeder Atemzug enthält etwa diesen Anteil des Sauerstoffs, den er am Strand hätte.',
  boilsAt: 'Wasser kocht bei etwa',
  boilNote: 'Nudeln und Eier brauchen etwas länger, je höher Sie sind.',
  temperature: 'Temperatur',
  cooler: (d) => `Etwa ${d} kühler`,
  coolerNote: 'als auf Meereshöhe, im Mittel (etwa 6,5 °C pro 1.000 m).',
  aroundHeading: 'Das Gelände um Sie herum',
  aroundNote: (n) => `Im Umkreis von etwa 5 km, aus ${n} Punkten des Copernicus-Geländemodells.`,
  highest: 'Höchster Punkt in der Nähe',
  lowest: 'Tiefster Punkt in der Nähe',
  here: 'genau hier',
  where: (km, _mi, dir) =>
    `${km} km ${{ north: 'nördlich', northeast: 'nordöstlich', east: 'östlich', southeast: 'südöstlich', south: 'südlich', southwest: 'südwestlich', west: 'westlich', northwest: 'nordwestlich' }[dir]}`,
  openWater: '; Meereshöhe, wahrscheinlich Wasser',
  higherThan: 'Ihr Punkt liegt höher als',
  higherValue: (p) => `${p} des Geländes ringsum`,
  flat: 'Das Gelände hier ist fast eben.',
  relief: (d) => `${d} Unterschied zwischen dem höchsten und dem tiefsten Punkt.`,
  aroundUse:
    'Hilfreich, um zu sehen, wohin Wasser abfließt und wo es bergauf geht. Die Punkte liegen etwa 1,3 km auseinander, daher fehlt ein kleiner Hügel oder ein Gebäude dazwischen.',
  compareHeading: 'Zum Vergleich',
  compare: [
    ['Ufer des Toten Meeres, tiefster Punkt an Land', -430],
    ['München', 519],
    ['Zugspitze, höchster Berg Deutschlands', 2962],
    ['Mont Blanc, höchster Berg der Alpen', 4806],
    ['Mount Everest, höchster Berg der Welt', 8849],
  ],
  you: (p) => `${p} (Sie)`,
  aboutHeading: 'Zu den Zahlen',
  aboutCopernicus:
    'Die Höhe ist die Geländehöhe über dem mittleren Meeresspiegel aus dem Copernicus-Geländemodell mit 90 m Auflösung, gewonnen aus Satellitenradar; in Städten und Wäldern kann sie einen Teil der Höhe von Gebäuden oder Bäumen enthalten und daher um einige Meter abweichen.',
  aboutUsgs:
    'Die Höhe ist die Geländehöhe über dem mittleren Meeresspiegel (NAVD 88) aus dem 3D Elevation Program des USGS, meist aus Laserscans vom Flugzeug aus, auf etwa 30 bis 60 cm genau.',
  aboutEstimates: 'Luftdruck und Siedepunkt sind Schätzungen nach der Standardatmosphäre; das Wetter verändert sie von Tag zu Tag ein wenig.',
  seaLevelLink: 'In Küstennähe siehe die [Karte zum Meeresspiegelanstieg (auf Englisch)](/sea-level-rise-map).',
  sources:
    'Quellen: US Geological Survey, Elevation Point Query Service (3D Elevation Program), in den USA; anderswo und für das Gelände ringsum überall das Copernicus DEM (90 m) über Open-Meteo (CC BY 4.0).',
  faqHeading: 'Häufige Fragen',
  faq: [
    {
      q: 'Wie finde ich heraus, wie hoch ich wohne?',
      a: 'Nutzen Sie Ihren Standort oder wählen Sie oben einen Ort, um seine Höhe über dem Meeresspiegel aus einem Geländemodell zu sehen. Auch das GPS im Handy zeigt eine Höhe, die aber um 10 bis 30 Meter danebenliegen kann.',
    },
    {
      q: 'Verändert die Höhe das Wetter?',
      a: 'Ja. Die Luft kühlt sich pro 1.000 m Aufstieg um etwa 6,5 °C ab, daher ist es in der Höhe kälter, und Gebirge fangen auf der dem Wind zugewandten Seite mehr Regen und Schnee ab.',
    },
    {
      q: 'Ab welcher Höhe beginnt die Höhenkrankheit?',
      a: 'Manche Menschen spüren sie ab etwa 2.500 m. Langsam aufsteigen und viel trinken hilft; bei ernsten Beschwerden hilft nur der Abstieg.',
    },
    {
      q: 'Wo ist der höchste Punkt in meiner Nähe?',
      a: 'Wählen Sie oben Ihren Ort: „Das Gelände um Sie herum“ zeigt den höchsten und den tiefsten Punkt im Umkreis von etwa 5 km, mit Richtung und Entfernung, und wie viel des Geländes ringsum tiefer liegt als Ihr Punkt.',
    },
  ],
};

const fr: ElevationMessages = {
  path: '/fr/altitude',
  home: 'Accueil',
  parent: null,
  crumb: 'Altitude',
  metaTitle: 'Altitude : à combien de mètres au-dessus de la mer suis-je ?',
  description:
    'L’altitude de n’importe quel point du monde, d’après l’USGS et un modèle de terrain satellite, et ce qu’elle change pour l’air et l’eau qui bout.',
  title: 'Altitude : à quelle hauteur suis-je ?',
  lede: 'La hauteur au-dessus du niveau de la mer de n’importe quel point du monde, avec les données d’altitude de l’Institut d’études géologiques des États-Unis (USGS) aux États-Unis et le modèle de terrain Copernicus ailleurs, et ce que cette hauteur change pour l’air, la cuisine et la météo.',
  feet: false,
  loading: 'Recherche de l’altitude…',
  errorTitle: 'L’altitude n’est pas disponible',
  errorMessage: 'Impossible de joindre le service d’altitude. Réessayez dans quelques minutes.',
  noValue: 'Pas d’altitude pour ce point précis (il est peut-être sur l’eau).',
  heading: (p) => `Altitude : ${p}`,
  belowSea: 'Sous le niveau de la mer.',
  nearSea: 'Proche du niveau de la mer : assez bas pour surveiller les submersions marines et la montée du niveau de la mer.',
  airPressure: 'Pression de l’air',
  airValue: (p) => `${p} de celle au niveau de la mer`,
  airNote: 'Chaque respiration contient à peu près cette part de l’oxygène qu’elle aurait à la plage.',
  boilsAt: 'L’eau bout à environ',
  boilNote: 'Les pâtes et les œufs cuisent un peu plus longtemps quand on est plus haut.',
  temperature: 'Température',
  cooler: (d) => `Environ ${d} de moins`,
  coolerNote: 'qu’au niveau de la mer, en moyenne (environ 6,5 °C par 1\u202f000 m).',
  aroundHeading: 'Le terrain autour de vous',
  aroundNote: (n) => `Dans un rayon d’environ 5 km, à partir de ${n} points du modèle de terrain Copernicus.`,
  highest: 'Point le plus haut à proximité',
  lowest: 'Point le plus bas à proximité',
  here: 'juste ici',
  where: (km, _mi, dir) =>
    `à ${km} km ${{ north: 'au nord', northeast: 'au nord-est', east: 'à l’est', southeast: 'au sud-est', south: 'au sud', southwest: 'au sud-ouest', west: 'à l’ouest', northwest: 'au nord-ouest' }[dir]}`,
  openWater: ' ; niveau de la mer, sans doute de l’eau',
  higherThan: 'Votre point est plus haut que',
  higherValue: (p) => `${p} du terrain alentour`,
  flat: 'Le terrain est presque plat ici.',
  relief: (d) => `Une différence de ${d} entre le point le plus haut et le plus bas.`,
  aroundUse:
    'Utile pour savoir où l’eau s’écoule et dans quel sens ça monte. Les points sont espacés d’environ 1,3 km : une petite colline ou un bâtiment entre eux n’apparaît pas.',
  compareHeading: 'Pour comparer',
  compare: [
    ['Rive de la mer Morte, point le plus bas sur la terre ferme', -430],
    ['Puy de Dôme', 1465],
    ['Mont Blanc, plus haut sommet des Alpes', 4806],
    ['Kilimandjaro, plus haut sommet d’Afrique', 5895],
    ['Everest, plus haut sommet du monde', 8849],
  ],
  you: (p) => `${p} (vous)`,
  aboutHeading: 'À propos des chiffres',
  aboutCopernicus:
    'L’altitude est la hauteur du sol au-dessus du niveau moyen de la mer selon le modèle de terrain Copernicus à 90 m, issu de radars satellites ; en ville et en forêt, elle peut inclure une partie de la hauteur des bâtiments ou des arbres et donc s’écarter de quelques mètres.',
  aboutUsgs:
    'L’altitude est la hauteur du sol au-dessus du niveau moyen de la mer (NAVD 88), issue du 3D Elevation Program de l’USGS, surtout à partir de relevés laser aériens précis à 30 ou 60 cm près.',
  aboutEstimates: 'La pression de l’air et le point d’ébullition sont des estimations en atmosphère standard ; la météo les fait varier un peu d’un jour à l’autre.',
  seaLevelLink: 'Près des côtes, voyez la [carte de la montée des eaux (en anglais)](/sea-level-rise-map).',
  sources:
    'Sources : US Geological Survey, Elevation Point Query Service (3D Elevation Program), aux États-Unis ; ailleurs, et pour le terrain alentour partout, le Copernicus DEM (90 m) via Open-Meteo (CC BY 4.0).',
  faqHeading: 'Questions fréquentes',
  faq: [
    {
      q: 'Comment connaître mon altitude ?',
      a: 'Utilisez votre position ou choisissez un lieu ci-dessus pour voir sa hauteur au-dessus du niveau de la mer d’après un modèle de terrain. Le GPS du téléphone donne aussi une altitude, mais elle peut être fausse de 10 à 30 mètres.',
    },
    {
      q: 'L’altitude change-t-elle la météo ?',
      a: 'Oui. L’air se refroidit d’environ 6,5 °C tous les 1\u202f000 m d’altitude : les lieux élevés sont donc plus froids, et les montagnes reçoivent plus de pluie et de neige sur leur versant exposé au vent.',
    },
    {
      q: 'À partir de quelle altitude commence le mal des montagnes ?',
      a: 'Certaines personnes le ressentent dès 2\u202f500 m environ. Monter lentement et boire de l’eau aide ; en cas de symptômes graves, le remède est de redescendre.',
    },
    {
      q: 'Quel est le point le plus haut près de chez moi ?',
      a: 'Choisissez votre lieu ci-dessus : « Le terrain autour de vous » montre le point le plus haut et le plus bas dans un rayon d’environ 5 km, avec la direction et la distance, et quelle part du terrain alentour est plus basse que votre point.',
    },
  ],
};

export const ELEVATION_MESSAGES: Record<Locale, ElevationMessages> = { en, es, pt, de, fr };
