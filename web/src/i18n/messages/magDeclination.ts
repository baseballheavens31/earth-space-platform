/** Magnetic declination near me (/magnetic-declination and twins). */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';
import { formats } from '../format';

export interface MagDeclinationMessages {
  path: string;
  metaTitle: string;
  description: string;
  crumb: string;
  title: string;
  lede: string;
  /** "3.2° east" / "3,2° al este". */
  dir: (deg: number) => string;
  /** Compass letters N, E, S, W on the diagram. */
  nesw: [string, string, string, string];
  compassLabel: (dir: string) => string;
  heading: (place: string, dir: string) => string;
  drift: (perYear: number, dip: number, nT: number) => string;
  toTrue: (add: boolean, deg: number) => string;
  expires: string;
  useHeading: (place: string) => string;
  mapToCompass: (add: boolean, deg: number, reads: number) => string;
  compassToMap: (add: boolean, deg: number) => string;
  offCourse: (deg: number) => string;
  tenYears: (dir: string) => string;
  worldHeading: string;
  region: string;
  caption: string;
  cols: { place: string; points: string; dip: string; strength: string };
  dipCell: (deg: number) => string;
  strengthCell: (nT: number) => string;
  whyHeading: string;
  why: { title: string; text: string }[];
  creditPre: string;
  creditLink: string;
  creditPost: string;
  faq: Faq[];
}

const fx = (n: number, d: number) => n.toFixed(d);

const en: MagDeclinationMessages = {
  path: '/magnetic-declination',
  metaTitle: 'Magnetic declination near me: compass vs true north',
  description:
    'How far a compass points from true north where you are, from the World Magnetic Model 2025, how fast it is changing and how to correct a bearing.',
  crumb: 'Magnetic declination',
  title: 'Magnetic declination near me',
  lede: 'A compass points to magnetic north, not true north. The difference, called declination, depends on where you are and slowly changes. Here it is for your place, from the World Magnetic Model.',
  dir: (d) => `${fx(Math.abs(d), 1)}° ${d >= 0 ? 'east' : 'west'}`,
  nesw: ['N', 'E', 'S', 'W'],
  compassLabel: (d) => `Compass diagram: magnetic north is ${d} of true north.`,
  heading: (p, d) => `In ${p}, a compass points ${d} of true north`,
  drift: (y, dip, nT) =>
    `It is moving about ${fx(Math.abs(y), 2)}° ${y >= 0 ? 'east' : 'west'} each year. The field here dips ${fx(Math.abs(dip), 0)}° ${dip >= 0 ? 'down into' : 'up out of'} the ground and has a strength of about ${(Math.round(nT / 100) * 100).toLocaleString('en-US')} nanotesla, roughly a hundredth as strong as a fridge magnet.`,
  toTrue: (add, d) =>
    `To turn a compass bearing into a true bearing here, ${add ? 'add' : 'subtract'} ${fx(d, 1)}°. Local rocks, buildings and cars can deflect a compass by more than this.`,
  expires: 'This model expires in November 2029; values after that are extrapolated.',
  useHeading: (p) => `Correcting a bearing in ${p}`,
  mapToCompass: (add, d, r) => `Map to compass: ${add ? 'add' : 'subtract'} ${fx(d, 1)}°. A true bearing of 90° (due east) reads ${r}° on your compass.`,
  compassToMap: (add, d) => `Compass to map: ${add ? 'add' : 'subtract'} ${fx(d, 1)}°.`,
  offCourse: (d) => {
    const t = Math.tan((d * Math.PI) / 180);
    return `Over one mile, ignoring a ${fx(d, 1)}° difference puts you about ${Math.round(t * 5280).toLocaleString('en-US')} feet (${Math.round(t * 1609)} m) off course.`;
  },
  tenYears: (d) => `In ten years the declination here will be about ${d}, so a map printed long ago needs its printed value updated.`,
  worldHeading: 'Declination around the world',
  region: 'Declination table, scrolls sideways on small screens',
  caption: 'Magnetic declination, dip and field strength for cities around the world',
  cols: { place: 'Place', points: 'Compass points', dip: 'Dip', strength: 'Strength (nT)' },
  dipCell: (d) => `${fx(d, 0)}°`,
  strengthCell: (nT) => (Math.round(nT / 100) * 100).toLocaleString('en-US'),
  whyHeading: 'Where the field comes from',
  why: [
    {
      title: 'A dynamo in the core',
      text: "About 2,900 km down, Earth's outer core is liquid iron and nickel. As it churns, it acts as a self-sustaining dynamo that generates the field. The solid inner core, about two-thirds the size of the Moon, sits at the centre.",
    },
    {
      title: 'Why it moves',
      text: 'The flow in the core keeps changing, so the field drifts. The north magnetic pole has moved from Arctic Canada towards Siberia over the past century, which is why the model is updated every five years.',
    },
    {
      title: 'How we know what is inside',
      text: 'Nobody has drilled deeper than about 12 km. The layers are mapped from how earthquake waves bend, speed up and vanish on their way through the planet: some waves cannot cross the liquid outer core. See [earthquakes](/earthquakes).',
    },
    {
      title: 'The shield overhead',
      text: 'The field deflects most of the solar wind. When the Sun disturbs it, we get geomagnetic storms and aurora: see [space weather](/aurora-forecast).',
    },
  ],
  creditPre: 'Calculated in your browser from the ',
  creditLink: 'World Magnetic Model 2025',
  creditPost:
    ' (NOAA National Centers for Environmental Information and the British Geological Survey), valid to November 2029, and checked against its official test values. It describes the main field from the core; local rocks and magnetic storms add smaller variations.',
  faq: [],
};

const metric = (l: Exclude<Locale, 'en'>) => {
  const f = formats(l);
  return {
    deg1: (d: number) => `${f.num(d, 1)}°`,
    n: f,
    strengthCell: (nT: number) => f.int(Math.round(nT / 100) * 100),
    dipCell: (d: number) => `${f.int(Math.round(d))}°`,
    perKm: (d: number) => f.int(Math.round(Math.tan((d * Math.PI) / 180) * 1000)),
  };
};

const es: MagDeclinationMessages = (() => {
  const x = metric('es');
  return {
    path: '/es/declinacion-magnetica',
    metaTitle: 'Declinación magnética: brújula frente a norte verdadero',
    description:
      'Cuánto se desvía la brújula del norte verdadero donde estás, según el World Magnetic Model 2025, lo rápido que cambia y cómo corregir un rumbo.',
    crumb: 'Declinación magnética',
    title: 'Declinación magnética en tu lugar',
    lede: 'La brújula apunta al norte magnético, no al norte verdadero. La diferencia, llamada declinación, depende de dónde estés y cambia poco a poco. Aquí la tienes para tu lugar, según el World Magnetic Model.',
    dir: (d) => `${x.deg1(Math.abs(d))} al ${d >= 0 ? 'este' : 'oeste'}`,
    nesw: ['N', 'E', 'S', 'O'],
    compassLabel: (d) => `Diagrama de brújula: el norte magnético está ${d} del norte verdadero.`,
    heading: (p, d) => `En ${p}, la brújula apunta ${d} del norte verdadero`,
    drift: (y, dip, nT) =>
      `Se desplaza unos ${x.n.num(Math.abs(y), 2)}° al ${y >= 0 ? 'este' : 'oeste'} cada año. Aquí el campo se inclina ${x.n.int(Math.round(Math.abs(dip)))}° ${dip >= 0 ? 'hacia el interior del' : 'hacia fuera del'} suelo y tiene una intensidad de unos ${x.strengthCell(nT)} nanoteslas, más o menos la centésima parte de un imán de nevera.`,
    toTrue: (add, d) =>
      `Para pasar un rumbo de brújula a rumbo verdadero aquí, ${add ? 'suma' : 'resta'} ${x.deg1(d)}. Las rocas, los edificios y los coches cercanos pueden desviar la brújula más que eso.`,
    expires: 'Este modelo caduca en noviembre de 2029; los valores posteriores son una extrapolación.',
    useHeading: (p) => `Cómo corregir un rumbo en ${p}`,
    mapToCompass: (add, d, r) =>
      `Del mapa a la brújula: ${add ? 'suma' : 'resta'} ${x.deg1(d)}. Un rumbo verdadero de 90° (este exacto) se lee como ${r}° en tu brújula.`,
    compassToMap: (add, d) => `De la brújula al mapa: ${add ? 'suma' : 'resta'} ${x.deg1(d)}.`,
    offCourse: (d) => `En cada kilómetro, no tener en cuenta una diferencia de ${x.deg1(d)} te desvía unos ${x.perKm(d)} m del rumbo.`,
    tenYears: (d) => `Dentro de diez años, la declinación aquí será de unos ${d}, así que un mapa impreso hace mucho necesita actualizar el valor que trae.`,
    worldHeading: 'La declinación en el mundo',
    region: 'Tabla de declinación; en pantallas pequeñas, desplázate de lado',
    caption: 'Declinación magnética, inclinación e intensidad del campo en ciudades de todo el mundo',
    cols: { place: 'Lugar', points: 'La brújula apunta', dip: 'Inclinación', strength: 'Intensidad (nT)' },
    dipCell: x.dipCell,
    strengthCell: x.strengthCell,
    whyHeading: 'De dónde viene el campo',
    why: [
      {
        title: 'Una dinamo en el núcleo',
        text: 'A unos 2900 km de profundidad, el núcleo externo de la Tierra es hierro y níquel líquidos. Al removerse, funciona como una dinamo que se mantiene sola y genera el campo. En el centro está el núcleo interno, sólido, de unos dos tercios del tamaño de la Luna.',
      },
      {
        title: 'Por qué se mueve',
        text: 'El flujo del núcleo cambia sin parar, así que el campo se desplaza. El polo norte magnético ha pasado del Ártico canadiense hacia Siberia en el último siglo; por eso el modelo se actualiza cada cinco años.',
      },
      {
        title: 'Cómo sabemos lo que hay dentro',
        text: 'Nadie ha perforado a más de unos 12 km. Las capas se conocen por cómo las ondas de los terremotos se curvan, se aceleran y desaparecen al atravesar el planeta: algunas no pueden cruzar el núcleo externo líquido. Consulta los [terremotos](/es/terremotos).',
      },
      {
        title: 'El escudo sobre nosotros',
        text: 'El campo desvía la mayor parte del viento solar. Cuando el Sol lo altera, hay tormentas geomagnéticas y auroras: consulta las [auroras](/es/auroras).',
      },
    ],
    creditPre: 'Calculado en tu navegador con el ',
    creditLink: 'World Magnetic Model 2025',
    creditPost:
      ' (Centros Nacionales de Información Ambiental de la NOAA y British Geological Survey), válido hasta noviembre de 2029 y comprobado con sus valores de prueba oficiales. Describe el campo principal, el del núcleo; las rocas locales y las tormentas magnéticas añaden variaciones más pequeñas.',
    faq: [
      {
        q: '¿Qué es la declinación magnética?',
        a: 'El ángulo entre el norte verdadero (la dirección al Polo Norte geográfico) y el norte magnético (adonde apunta la aguja de la brújula). Es hacia el este o hacia el oeste según dónde estés, y cambia poco a poco cada año porque los polos magnéticos se mueven.',
      },
      {
        q: '¿Hay que sumar o restar la declinación?',
        a: 'Para pasar un rumbo de brújula a rumbo verdadero (de mapa), suma la declinación este y resta la declinación oeste. Para pasar un rumbo de mapa a rumbo de brújula, haz lo contrario. La sección de arriba lo calcula para tu lugar.',
      },
      {
        q: '¿Por qué se mueve el polo norte magnético?',
        a: 'El campo lo genera el hierro fundido que fluye en el núcleo externo, y ese flujo cambia constantemente. El polo norte magnético ha pasado del Ártico canadiense hacia Siberia en el último siglo; por eso el World Magnetic Model se actualiza cada cinco años.',
      },
    ],
  };
})();

const pt: MagDeclinationMessages = (() => {
  const x = metric('pt');
  return {
    path: '/pt/declinacao-magnetica',
    metaTitle: 'Declinação magnética: bússola e norte verdadeiro onde você está',
    description:
      'Quanto a bússola se desvia do norte verdadeiro onde você está, pelo World Magnetic Model 2025, a rapidez com que isso muda e como corrigir um rumo.',
    crumb: 'Declinação magnética',
    title: 'Declinação magnética onde você está',
    lede: 'A bússola aponta para o norte magnético, não para o norte verdadeiro. A diferença, chamada declinação, depende de onde você está e muda aos poucos. Veja o valor para o seu lugar, pelo World Magnetic Model.',
    dir: (d) => `${x.deg1(Math.abs(d))} a ${d >= 0 ? 'leste' : 'oeste'}`,
    nesw: ['N', 'L', 'S', 'O'],
    compassLabel: (d) => `Diagrama da bússola: o norte magnético fica ${d} do norte verdadeiro.`,
    heading: (p, d) => `${p}: a bússola aponta ${d} do norte verdadeiro`,
    drift: (y, dip, nT) =>
      `Ela se desloca cerca de ${x.n.num(Math.abs(y), 2)}° para ${y >= 0 ? 'leste' : 'oeste'} a cada ano. Aqui o campo se inclina ${x.n.int(Math.round(Math.abs(dip)))}° ${dip >= 0 ? 'para dentro do' : 'para fora do'} chão e tem intensidade de cerca de ${x.strengthCell(nT)} nanoteslas, mais ou menos um centésimo da força de um ímã de geladeira.`,
    toTrue: (add, d) =>
      `Para transformar um rumo da bússola em rumo verdadeiro aqui, ${add ? 'some' : 'subtraia'} ${x.deg1(d)}. Rochas, prédios e carros por perto podem desviar a bússola mais do que isso.`,
    expires: 'Este modelo vale até novembro de 2029; os valores depois disso são extrapolados.',
    useHeading: (p) => `Como corrigir um rumo (${p})`,
    mapToCompass: (add, d, r) =>
      `Do mapa para a bússola: ${add ? 'some' : 'subtraia'} ${x.deg1(d)}. Um rumo verdadeiro de 90° (leste exato) aparece como ${r}° na sua bússola.`,
    compassToMap: (add, d) => `Da bússola para o mapa: ${add ? 'some' : 'subtraia'} ${x.deg1(d)}.`,
    offCourse: (d) => `A cada quilômetro, ignorar uma diferença de ${x.deg1(d)} tira você cerca de ${x.perKm(d)} m do rumo.`,
    tenYears: (d) => `Daqui a dez anos, a declinação aqui será de cerca de ${d}, então um mapa impresso há muito tempo precisa ter o valor impresso atualizado.`,
    worldHeading: 'A declinação pelo mundo',
    region: 'Tabela de declinação; em telas pequenas, role para o lado',
    caption: 'Declinação magnética, inclinação e intensidade do campo em cidades do mundo todo',
    cols: { place: 'Lugar', points: 'A bússola aponta', dip: 'Inclinação', strength: 'Intensidade (nT)' },
    dipCell: x.dipCell,
    strengthCell: x.strengthCell,
    whyHeading: 'De onde vem o campo',
    why: [
      {
        title: 'Um dínamo no núcleo',
        text: 'A cerca de 2.900 km de profundidade, o núcleo externo da Terra é ferro e níquel líquidos. Ao se agitar, ele funciona como um dínamo que se mantém sozinho e gera o campo. No centro fica o núcleo interno, sólido, com cerca de dois terços do tamanho da Lua.',
      },
      {
        title: 'Por que ele se move',
        text: 'O fluxo no núcleo muda o tempo todo, então o campo se desloca. O polo norte magnético saiu do Ártico canadense em direção à Sibéria no último século; por isso o modelo é atualizado a cada cinco anos.',
      },
      {
        title: 'Como sabemos o que há lá dentro',
        text: 'Ninguém perfurou mais fundo que cerca de 12 km. As camadas são mapeadas pela forma como as ondas dos terremotos se curvam, aceleram e somem ao atravessar o planeta: algumas ondas não conseguem cruzar o núcleo externo líquido. Veja os [terremotos](/pt/terremotos).',
      },
      {
        title: 'O escudo acima de nós',
        text: 'O campo desvia a maior parte do vento solar. Quando o Sol o perturba, surgem tempestades geomagnéticas e auroras: veja as [auroras](/pt/auroras).',
      },
    ],
    creditPre: 'Calculado no seu navegador a partir do ',
    creditLink: 'World Magnetic Model 2025',
    creditPost:
      ' (Centros Nacionais de Informação Ambiental da NOAA e British Geological Survey), válido até novembro de 2029 e conferido com os valores de teste oficiais. Ele descreve o campo principal, o do núcleo; rochas locais e tempestades magnéticas acrescentam variações menores.',
    faq: [
      {
        q: 'O que é declinação magnética?',
        a: 'O ângulo entre o norte verdadeiro (a direção do Polo Norte geográfico) e o norte magnético (para onde aponta a agulha da bússola). Ela é para leste ou para oeste conforme o lugar, e muda devagar a cada ano porque os polos magnéticos se movem.',
      },
      {
        q: 'Devo somar ou subtrair a declinação?',
        a: 'Para passar de um rumo da bússola para um rumo verdadeiro (do mapa), some a declinação leste e subtraia a declinação oeste. Do mapa para a bússola, faça o contrário. A seção acima faz essa conta para o seu lugar.',
      },
      {
        q: 'Por que o polo norte magnético está se movendo?',
        a: 'O campo é gerado pelo ferro derretido que corre no núcleo externo, e esse fluxo muda sem parar. O polo norte magnético saiu do Ártico canadense em direção à Sibéria no último século; por isso o World Magnetic Model é atualizado a cada cinco anos.',
      },
    ],
  };
})();

const de: MagDeclinationMessages = (() => {
  const x = metric('de');
  return {
    path: '/de/magnetische-deklination',
    metaTitle: 'Magnetische Deklination: Kompass und geografisch Nord',
    description:
      'Wie weit der Kompass an Ihrem Ort von geografisch Nord abweicht, nach dem World Magnetic Model 2025, wie schnell sich das ändert und wie Sie einen Kurs korrigieren.',
    crumb: 'Magnetische Deklination',
    title: 'Magnetische Deklination an Ihrem Ort',
    lede: 'Ein Kompass zeigt nach magnetisch Nord, nicht nach geografisch Nord. Der Unterschied, die Deklination oder Missweisung, hängt vom Ort ab und ändert sich langsam. Hier ist er für Ihren Ort, nach dem World Magnetic Model.',
    dir: (d) => `${x.deg1(Math.abs(d))} ${d >= 0 ? 'östlich' : 'westlich'}`,
    nesw: ['N', 'O', 'S', 'W'],
    compassLabel: (d) => `Kompassdiagramm: Magnetisch Nord liegt ${d} von geografisch Nord.`,
    heading: (p, d) => `In ${p} zeigt der Kompass ${d} von geografisch Nord`,
    drift: (y, dip, nT) =>
      `Die Deklination wandert jedes Jahr um etwa ${x.n.num(Math.abs(y), 2)}° nach ${y >= 0 ? 'Osten' : 'Westen'}. Das Feld ist hier um ${x.n.int(Math.round(Math.abs(dip)))}° ${dip >= 0 ? 'in den Boden hinein' : 'aus dem Boden heraus'} geneigt und hat eine Stärke von etwa ${x.strengthCell(nT)} Nanotesla, rund ein Hundertstel eines Kühlschrankmagneten.`,
    toTrue: (add, d) =>
      `Um hier eine Kompasspeilung in eine rechtweisende Richtung umzurechnen, ${add ? 'addieren' : 'subtrahieren'} Sie ${x.deg1(d)}. Gestein, Gebäude und Autos in der Nähe können den Kompass stärker ablenken.`,
    expires: 'Dieses Modell gilt bis November 2029; spätere Werte sind hochgerechnet.',
    useHeading: (p) => `Einen Kurs in ${p} korrigieren`,
    mapToCompass: (add, d, r) =>
      `Von der Karte zum Kompass: ${x.deg1(d)} ${add ? 'addieren' : 'subtrahieren'}. Eine rechtweisende Richtung von 90° (genau Ost) zeigt Ihr Kompass als ${r}° an.`,
    compassToMap: (add, d) => `Vom Kompass zur Karte: ${x.deg1(d)} ${add ? 'addieren' : 'subtrahieren'}.`,
    offCourse: (d) => `Wer einen Unterschied von ${x.deg1(d)} ignoriert, liegt pro Kilometer etwa ${x.perKm(d)} m neben dem Kurs.`,
    tenYears: (d) => `In zehn Jahren wird die Deklination hier etwa ${d} betragen; auf einer alten Karte muss der aufgedruckte Wert also aktualisiert werden.`,
    worldHeading: 'Deklination weltweit',
    region: 'Deklinationstabelle, auf kleinen Bildschirmen seitlich scrollbar',
    caption: 'Magnetische Deklination, Inklination und Feldstärke für Städte in aller Welt',
    cols: { place: 'Ort', points: 'Der Kompass zeigt', dip: 'Inklination', strength: 'Stärke (nT)' },
    dipCell: x.dipCell,
    strengthCell: x.strengthCell,
    whyHeading: 'Woher das Feld kommt',
    why: [
      {
        title: 'Ein Dynamo im Erdkern',
        text: 'In etwa 2.900 km Tiefe besteht der äußere Erdkern aus flüssigem Eisen und Nickel. Seine Strömungen wirken wie ein selbsterhaltender Dynamo, der das Feld erzeugt. In der Mitte sitzt der feste innere Kern, etwa zwei Drittel so groß wie der Mond.',
      },
      {
        title: 'Warum es wandert',
        text: 'Die Strömung im Kern ändert sich ständig, deshalb verschiebt sich das Feld. Der magnetische Nordpol ist im letzten Jahrhundert aus der kanadischen Arktis Richtung Sibirien gewandert; deshalb wird das Modell alle fünf Jahre erneuert.',
      },
      {
        title: 'Woher wir wissen, was drinnen ist',
        text: 'Niemand hat tiefer als etwa 12 km gebohrt. Die Schichten kennt man daraus, wie Erdbebenwellen auf ihrem Weg durch den Planeten abgelenkt, schneller oder ausgelöscht werden: Manche Wellen kommen nicht durch den flüssigen äußeren Kern. Siehe [Erdbeben](/de/erdbeben).',
      },
      {
        title: 'Der Schutzschild über uns',
        text: 'Das Feld lenkt den größten Teil des Sonnenwinds ab. Wenn die Sonne es stört, gibt es geomagnetische Stürme und Polarlichter: siehe [Polarlicht](/de/polarlicht).',
      },
    ],
    creditPre: 'In Ihrem Browser berechnet mit dem ',
    creditLink: 'World Magnetic Model 2025',
    creditPost:
      ' (NOAA National Centers for Environmental Information und British Geological Survey), gültig bis November 2029 und mit den offiziellen Testwerten geprüft. Es beschreibt das Hauptfeld aus dem Erdkern; Gestein vor Ort und magnetische Stürme kommen mit kleineren Schwankungen hinzu.',
    faq: [
      {
        q: 'Was ist die magnetische Deklination?',
        a: 'Der Winkel zwischen geografisch Nord (der Richtung zum geografischen Nordpol) und magnetisch Nord (wohin die Kompassnadel zeigt). Sie ist je nach Ort östlich oder westlich und ändert sich jedes Jahr ein wenig, weil die Magnetpole wandern.',
      },
      {
        q: 'Muss ich die Deklination addieren oder subtrahieren?',
        a: 'Von der Kompasspeilung zur rechtweisenden Richtung (auf der Karte): östliche Deklination addieren, westliche subtrahieren. Von der Karte zum Kompass umgekehrt. Der Abschnitt oben rechnet das für Ihren Ort aus.',
      },
      {
        q: 'Warum wandert der magnetische Nordpol?',
        a: 'Das Feld entsteht durch flüssiges Eisen, das im äußeren Kern strömt, und diese Strömung ändert sich ständig. Der magnetische Nordpol ist im letzten Jahrhundert aus der kanadischen Arktis Richtung Sibirien gewandert; deshalb wird das World Magnetic Model alle fünf Jahre erneuert.',
      },
    ],
  };
})();

const fr: MagDeclinationMessages = (() => {
  const x = metric('fr');
  return {
    path: '/fr/declinaison-magnetique',
    metaTitle: 'Déclinaison magnétique : boussole et nord géographique',
    description:
      'L’écart entre la boussole et le nord géographique là où vous êtes, d’après le World Magnetic Model 2025, sa vitesse d’évolution et comment corriger un cap.',
    crumb: 'Déclinaison magnétique',
    title: 'Déclinaison magnétique près de chez vous',
    lede: 'Une boussole indique le nord magnétique, pas le nord géographique. L’écart, appelé déclinaison, dépend de l’endroit où vous êtes et change lentement. Le voici pour votre lieu, d’après le World Magnetic Model.',
    dir: (d) => `${x.deg1(Math.abs(d))} ${d >= 0 ? 'Est' : 'Ouest'}`,
    nesw: ['N', 'E', 'S', 'O'],
    compassLabel: (d) => `Schéma de boussole : déclinaison de ${d} entre le nord géographique et le nord magnétique.`,
    heading: (p, d) => `${p} : la boussole indique ${d} par rapport au nord géographique`,
    drift: (y, dip, nT) =>
      `Elle se déplace d’environ ${x.n.num(Math.abs(y), 2)}° vers l’${y >= 0 ? 'est' : 'ouest'} chaque année. Ici, le champ plonge de ${x.n.int(Math.round(Math.abs(dip)))}° ${dip >= 0 ? 'vers le sol' : 'en sortant du sol'} et a une intensité d’environ ${x.strengthCell(nT)} nanoteslas, à peu près un centième d’un aimant de réfrigérateur.`,
    toTrue: (add, d) =>
      `Pour convertir ici un cap boussole en cap vrai, ${add ? 'ajoutez' : 'retranchez'} ${x.deg1(d)}. Les roches, les bâtiments et les voitures à proximité peuvent dévier une boussole davantage.`,
    expires: 'Ce modèle est valable jusqu’en novembre 2029 ; au-delà, les valeurs sont extrapolées.',
    useHeading: (p) => `Corriger un cap (${p})`,
    mapToCompass: (add, d, r) =>
      `De la carte à la boussole : ${add ? 'ajoutez' : 'retranchez'} ${x.deg1(d)}. Un cap vrai de 90° (plein est) se lit ${r}° sur votre boussole.`,
    compassToMap: (add, d) => `De la boussole à la carte : ${add ? 'ajoutez' : 'retranchez'} ${x.deg1(d)}.`,
    offCourse: (d) => `Sur un kilomètre, négliger un écart de ${x.deg1(d)} vous écarte d’environ ${x.perKm(d)} m de votre route.`,
    tenYears: (d) => `Dans dix ans, la déclinaison ici sera d’environ ${d} : la valeur imprimée sur une carte ancienne doit donc être mise à jour.`,
    worldHeading: 'La déclinaison dans le monde',
    region: 'Tableau des déclinaisons, défilement horizontal sur petit écran',
    caption: 'Déclinaison magnétique, inclinaison et intensité du champ dans des villes du monde entier',
    cols: { place: 'Lieu', points: 'La boussole indique', dip: 'Inclinaison', strength: 'Intensité (nT)' },
    dipCell: x.dipCell,
    strengthCell: x.strengthCell,
    whyHeading: 'D’où vient le champ',
    why: [
      {
        title: 'Une dynamo dans le noyau',
        text: 'À environ 2 900 km de profondeur, le noyau externe de la Terre est fait de fer et de nickel liquides. En se brassant, il agit comme une dynamo auto-entretenue qui produit le champ. Au centre se trouve la graine, le noyau interne solide, grande comme deux tiers de la Lune environ.',
      },
      {
        title: 'Pourquoi il se déplace',
        text: 'L’écoulement dans le noyau change sans cesse, donc le champ dérive. Le pôle Nord magnétique est passé de l’Arctique canadien vers la Sibérie au cours du siècle dernier : c’est pourquoi le modèle est mis à jour tous les cinq ans.',
      },
      {
        title: 'Comment on connaît l’intérieur',
        text: 'Personne n’a foré à plus de 12 km environ. Les couches sont cartographiées d’après la façon dont les ondes sismiques se courbent, accélèrent ou disparaissent en traversant la planète : certaines ne peuvent pas franchir le noyau externe liquide. Voir les [séismes](/fr/seismes).',
      },
      {
        title: 'Le bouclier au-dessus de nous',
        text: 'Le champ dévie la plus grande partie du vent solaire. Quand le Soleil le perturbe, on a des orages géomagnétiques et des aurores : voir les [aurores](/fr/aurores).',
      },
    ],
    creditPre: 'Calculé dans votre navigateur à partir du ',
    creditLink: 'World Magnetic Model 2025',
    creditPost:
      ' (NOAA National Centers for Environmental Information et British Geological Survey), valable jusqu’en novembre 2029 et vérifié avec ses valeurs de test officielles. Il décrit le champ principal, celui du noyau ; les roches locales et les orages magnétiques ajoutent de plus petites variations.',
    faq: [
      {
        q: 'Qu’est-ce que la déclinaison magnétique ?',
        a: 'L’angle entre le nord géographique (la direction du pôle Nord géographique) et le nord magnétique (là où pointe l’aiguille de la boussole). Elle est Est ou Ouest selon l’endroit, et change lentement chaque année car les pôles magnétiques se déplacent.',
      },
      {
        q: 'Faut-il ajouter ou retrancher la déclinaison ?',
        a: 'Pour passer d’un cap boussole à un cap vrai (celui de la carte), ajoutez une déclinaison Est et retranchez une déclinaison Ouest. De la carte à la boussole, faites l’inverse. La section ci-dessus fait le calcul pour votre lieu.',
      },
      {
        q: 'Pourquoi le pôle Nord magnétique se déplace-t-il ?',
        a: 'Le champ est produit par le fer en fusion qui circule dans le noyau externe, et cet écoulement change sans cesse. Le pôle Nord magnétique est passé de l’Arctique canadien vers la Sibérie au cours du siècle dernier : c’est pourquoi le World Magnetic Model est mis à jour tous les cinq ans.',
      },
    ],
  };
})();

export const MAG_DECLINATION_MESSAGES: Record<Locale, MagDeclinationMessages> = { en, es, pt, de, fr };
