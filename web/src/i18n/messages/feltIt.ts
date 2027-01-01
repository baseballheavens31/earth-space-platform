/**
 * Did you feel that earthquake? (/did-you-feel-it and twins): felt reports near the reader from the USGS.
 * Safety wording: listed in docs/native-review.md.
 */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';

export interface FeltItMessages {
  path: string;
  metaTitle: string;
  description: string;
  pageTitle: string;
  quakesCrumb: string;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  errorTitle: string;
  errorText: string;
  yes: (place: string, ago: string) => string;
  no: (place: string) => string;
  latest: (mag: string, where: string | null, felt: string, n: number) => string;
  maybeElse: string;
  freshHeading: (mag: string, ago: string) => string;
  unnamed: string;
  freshWhere: (distance: string, place: string, depth: string | null) => string;
  reportsSoFar: (n: string, count: number) => string;
  noReports: string;
  freshTell: string;
  nearHeading: string;
  worldHeading: string;
  rowAway: (distance: string) => string;
  rowFelt: (n: string, count: number, words: string | null) => string;
  mapOfReports: string;
  tellUsgs: string;
  /** Modified Mercalli intensity I to X. */
  mmi: string[];
  /** Size words for magnitudes below 2.5, 4, 5.5 and above, then for an unknown size. */
  feltWords: [string, string, string, string, string];
  romanHeading: string;
  roman1: string;
  /** [before, earthquakes link, between, seismograph link, after] */
  roman2: [string, string, string, string, string];
  credit: string;
  faq: Faq[];
}

const en: FeltItMessages = {
  path: '/did-you-feel-it',
  metaTitle: 'Did you feel that earthquake? Felt reports near you',
  description:
    'The newest quake recorded near you, and those people felt in the last 30 days from USGS "Did You Feel It?" reports: how strong the shaking was, and how to report.',
  pageTitle: 'Did you feel that earthquake?',
  quakesCrumb: 'Earthquakes',
  crumb: 'Did you feel it?',
  title: 'Did you feel that earthquake?',
  lede: 'Earthquakes people reported feeling near you in the last 30 days, from the US Geological Survey’s “Did You Feel It?” reports, with how strong the shaking was and a link to add your own report.',
  loading: 'Checking felt reports…',
  errorTitle: 'Felt reports are unavailable',
  errorText: '',
  yes: (p, a) => `Yes, probably: the latest felt near ${p} was ${a}`,
  no: (p) => `No felt earthquakes within 300 miles of ${p} in 30 days`,
  latest: (m, w, felt, n) =>
    `A magnitude ${m} ${w ? `(${w})` : ''}, felt by ${felt} ${n === 1 ? 'person' : 'people'}. If you felt something just now, the USGS may not have posted it yet; new quakes usually appear within 20 minutes.`,
  maybeElse:
    'If you felt something just now, it may be too new, or it may have been something else: thunder, a sonic boom, quarry blasting or heavy trucks can all feel like a small quake. Check back in 20 minutes.',
  freshHeading: (m, a) => `Newest quake recorded nearby: M ${m}, ${a}`,
  unnamed: 'Earthquake',
  freshWhere: (d, p, depth) => `, ${d} from ${p}${depth ? `, ${depth} deep` : ''}.`,
  reportsSoFar: (n, c) => `${n} felt ${c === 1 ? 'report' : 'reports'} so far.`,
  noReports: 'No felt reports yet.',
  freshTell: 'Felt it? Tell the USGS',
  nearHeading: 'Felt within 300 miles, newest first',
  worldHeading: 'Felt by the most people this week, worldwide',
  rowAway: (d) => `, ${d} away`,
  rowFelt: (n, c, w) => `${n} ${c === 1 ? 'person' : 'people'} reported feeling it${w ? `; strongest typical shaking: ${w.toLowerCase()}` : ''}.`,
  mapOfReports: 'Map of reports',
  tellUsgs: 'Tell the USGS you felt it',
  mmi: [],
  feltWords: ['', '', '', '', ''],
  romanHeading: 'What the Roman numerals mean',
  roman1:
    'They are shaking intensity, not magnitude. One earthquake has one magnitude, but its intensity changes from place to place: strongest near the fault, weaker farther away. The USGS works it out from what people say they felt and saw.',
  roman2: [
    'Your report helps even if you felt nothing: it tells scientists where shaking stopped. See every quake on the ',
    'earthquake map',
    ' or the last hour on the ',
    'live seismograph',
    '.',
  ],
  credit: 'Felt reports and intensities from the USGS “Did You Feel It?” system. Not an alert service.',
  faq: [],
};

const es: FeltItMessages = {
  path: '/es/sentiste-un-sismo',
  metaTitle: '¿Sentiste un sismo? Temblores que se sintieron cerca de ti',
  description:
    'El último sismo registrado cerca de ti y los que la gente sintió en 30 días, según los reportes «Did You Feel It?» del USGS: cuánto se sacudió y cómo reportarlo.',
  pageTitle: '¿Sentiste un sismo? Temblores que se sintieron cerca de ti',
  quakesCrumb: 'Terremotos',
  crumb: '¿Sentiste un sismo?',
  title: '¿Sentiste ese sismo?',
  lede: 'Los sismos que la gente dijo haber sentido cerca de ti en los últimos 30 días, según los reportes «Did You Feel It?» (¿Lo sintió?) del Servicio Geológico de EE. UU. (USGS), con la intensidad de la sacudida y un enlace para enviar tu propio reporte.',
  loading: 'Consultando los reportes…',
  errorTitle: 'Los reportes no están disponibles',
  errorText: 'No se pudo conectar con el catálogo del USGS. Inténtalo de nuevo en unos minutos.',
  yes: (p, a) => `Probablemente sí: el último sismo que se sintió cerca de ${p} fue ${a}`,
  no: (p) => `Ningún sismo sentido a menos de 500 km de ${p} en 30 días`,
  latest: (m, w, felt, n) =>
    `Un sismo de magnitud ${m}${w ? ` (${w})` : ''}, sentido por ${felt} ${n === 1 ? 'persona' : 'personas'}. Si acabas de sentir algo, puede que el USGS aún no lo haya publicado; los sismos nuevos suelen aparecer en menos de 20 minutos.`,
  maybeElse:
    'Si acabas de sentir algo, puede que sea demasiado reciente o que fuera otra cosa: un trueno, un estampido sónico, una voladura en una cantera o el paso de camiones pesados pueden parecer un sismo pequeño. Vuelve a mirar dentro de 20 minutos.',
  freshHeading: (m, a) => `Último sismo registrado cerca: M ${m}, ${a}`,
  unnamed: 'Sismo',
  freshWhere: (d, p, depth) => `, a ${d} de ${p}${depth ? `, a ${depth} de profundidad` : ''}.`,
  reportsSoFar: (n, c) => `${n} ${c === 1 ? 'reporte' : 'reportes'} de personas que lo sintieron hasta ahora.`,
  noReports: 'Aún nadie ha reportado haberlo sentido.',
  freshTell: '¿Lo sentiste? Avisa al USGS (en inglés)',
  nearHeading: 'Sentidos a menos de 500 km, del más reciente al más antiguo',
  worldHeading: 'Los que más gente sintió esta semana en el mundo',
  rowAway: (d) => `, a ${d}`,
  rowFelt: (n, c, w) =>
    `${n} ${c === 1 ? 'persona dijo' : 'personas dijeron'} haberlo sentido${w ? `; sacudida típica más fuerte: ${w.toLowerCase()}` : ''}.`,
  mapOfReports: 'Mapa de reportes (en inglés)',
  tellUsgs: 'Avisa al USGS de que lo sentiste (en inglés)',
  mmi: [
    'No se siente',
    'Débil: lo notan pocas personas en reposo',
    'Débil: se nota en interiores, como el paso de un camión',
    'Ligero: lo notan muchas personas en interiores; vibra la vajilla',
    'Moderado: lo nota casi todo el mundo; se rompe algo de vajilla',
    'Fuerte: lo nota todo el mundo; se mueven los muebles, daños leves',
    'Muy fuerte: daños en edificios mal construidos',
    'Severo: daños graves en edificios corrientes',
    'Violento: daños serios incluso en edificios sólidos',
    'Extremo: la mayoría de los edificios destruidos',
  ],
  feltWords: [
    'Los sismos tan pequeños no suelen sentirse, salvo justo encima del epicentro y por personas quietas.',
    'Los sismos de este tamaño suelen sentirse cerca del epicentro como una sacudida o un traqueteo, normalmente a unas pocas decenas de kilómetros como mucho.',
    'Los sismos de este tamaño se sienten a decenas de kilómetros, los mayores a 150 km o más, y rara vez causan más que daños leves.',
    'Los sismos de este tamaño se sienten a cientos de kilómetros y pueden causar daños cerca del epicentro.',
    'Aún no se conoce su tamaño.',
  ],
  romanHeading: 'Qué significan los números romanos',
  roman1:
    'Indican la intensidad de la sacudida, no la magnitud. Un terremoto tiene una sola magnitud, pero su intensidad cambia de un lugar a otro: es máxima cerca de la falla y menor cuanto más lejos. El USGS la calcula a partir de lo que la gente dice que sintió y vio.',
  roman2: [
    'Tu reporte ayuda aunque no hayas sentido nada: indica a los científicos dónde dejó de notarse la sacudida. Consulta todos los sismos en ',
    'terremotos hoy',
    ' o la última hora en el ',
    'sismógrafo en directo (en inglés)',
    '.',
  ],
  credit:
    'Reportes e intensidades del sistema «Did You Feel It?» del USGS. No es un servicio de alertas: en caso de sismo fuerte, sigue las indicaciones de protección civil.',
  faq: [
    {
      q: '¿Por qué debería reportar un sismo que sentí?',
      a: 'Los reportes de quienes sintieron la sacudida ayudan a los científicos a cartografiar su intensidad calle a calle, más rápido y en más lugares que los instrumentos solos. El USGS los usa para sus mapas de intensidad y para mejorar los modelos de peligro sísmico.',
    },
    {
      q: 'Sentí una sacudida, pero no aparece ningún sismo. ¿Por qué?',
      a: 'Los sismos pequeños pueden tardar unos minutos en aparecer. La sacudida también puede deberse a voladuras en canteras, camiones pesados, truenos, estampidos sónicos o al propio movimiento del edificio con el viento. Vuelve a mirar en 10 minutos en [terremotos hoy](/es/terremotos); si el sismo fue lo bastante grande para sentirse en una zona amplia, aparecerá en la lista.',
    },
    {
      q: '¿A qué distancia se siente un terremoto?',
      a: 'Uno de magnitud 4 suele sentirse a unas decenas de kilómetros; uno de magnitud 6, a unos cientos de kilómetros, y un gran terremoto, a más de 1000 km. Los suelos blandos y los edificios altos hacen que la sacudida se note más.',
    },
  ],
};

const pt: FeltItMessages = {
  path: '/pt/sentiu-um-terremoto',
  metaTitle: 'Sentiu um tremor? Terremotos sentidos perto de você',
  description:
    'O terremoto mais recente registrado perto de você e os que as pessoas sentiram em 30 dias, pelos relatos “Did You Feel It?” do USGS: a intensidade e como relatar.',
  pageTitle: 'Sentiu um tremor? Terremotos sentidos perto de você',
  quakesCrumb: 'Terremotos',
  crumb: 'Sentiu um tremor?',
  title: 'Você sentiu esse tremor?',
  lede: 'Os terremotos que as pessoas relataram ter sentido perto de você nos últimos 30 dias, pelos relatos “Did You Feel It?” (Você sentiu?) do Serviço Geológico dos EUA (USGS), com a intensidade do tremor e um link para enviar o seu relato.',
  loading: 'Verificando os relatos…',
  errorTitle: 'Os relatos não estão disponíveis',
  errorText: 'Não foi possível conectar ao catálogo do USGS. Tente de novo em alguns minutos.',
  yes: (p, a) => `Provavelmente sim: o tremor mais recente sentido perto de ${p} foi ${a}`,
  no: (p) => `Nenhum terremoto sentido a menos de 500 km de ${p} em 30 dias`,
  latest: (m, w, felt, n) =>
    `Um terremoto de magnitude ${m}${w ? ` (${w})` : ''}, sentido por ${felt} ${n === 1 ? 'pessoa' : 'pessoas'}. Se você acabou de sentir algo, talvez o USGS ainda não tenha publicado; terremotos novos costumam aparecer em até 20 minutos.`,
  maybeElse:
    'Se você acabou de sentir algo, pode ser recente demais ou pode ter sido outra coisa: trovão, estrondo sônico, explosão em pedreira ou caminhões pesados podem parecer um pequeno tremor. Volte a olhar daqui a 20 minutos.',
  freshHeading: (m, a) => `Terremoto mais recente registrado por perto: M ${m}, ${a}`,
  unnamed: 'Terremoto',
  freshWhere: (d, p, depth) => `, a ${d} de ${p}${depth ? `, ${depth} de profundidade` : ''}.`,
  reportsSoFar: (n, c) => `${n} ${c === 1 ? 'relato' : 'relatos'} de quem sentiu até agora.`,
  noReports: 'Ninguém relatou ter sentido ainda.',
  freshTell: 'Sentiu? Avise o USGS (em inglês)',
  nearHeading: 'Sentidos a menos de 500 km, do mais recente ao mais antigo',
  worldHeading: 'Os mais sentidos da semana no mundo',
  rowAway: (d) => `, a ${d}`,
  rowFelt: (n, c, w) =>
    `${n} ${c === 1 ? 'pessoa relatou' : 'pessoas relataram'} ter sentido${w ? `; tremor típico mais forte: ${w.toLowerCase()}` : ''}.`,
  mapOfReports: 'Mapa dos relatos (em inglês)',
  tellUsgs: 'Avise o USGS que você sentiu (em inglês)',
  mmi: [
    'Não sentido',
    'Fraco, sentido por poucas pessoas em repouso',
    'Fraco, sentido dentro de casa, como a passagem de um caminhão',
    'Leve, sentido por muitos dentro de casa; a louça chacoalha',
    'Moderado, sentido por quase todos; parte da louça quebra',
    'Forte, sentido por todos; móveis se mexem, danos leves',
    'Muito forte, danos em construções precárias',
    'Severo, danos graves em construções comuns',
    'Violento, danos sérios até em construções sólidas',
    'Extremo, a maioria das construções destruída',
  ],
  feltWords: [
    'Tremores tão pequenos em geral não são sentidos, a não ser bem em cima do epicentro, por pessoas paradas.',
    'Tremores deste tamanho costumam ser sentidos perto do epicentro, como um solavanco ou uma trepidação, em geral a no máximo algumas dezenas de quilômetros.',
    'Tremores deste tamanho são sentidos a dezenas de quilômetros, os maiores a 150 km ou mais, e raramente causam mais que danos leves.',
    'Tremores deste tamanho são sentidos a centenas de quilômetros e podem causar danos perto do epicentro.',
    'O tamanho ainda não é conhecido.',
  ],
  romanHeading: 'O que os algarismos romanos significam',
  roman1:
    'Eles indicam a intensidade do tremor, não a magnitude. Um terremoto tem uma só magnitude, mas a intensidade muda de lugar para lugar: é mais forte perto da falha e mais fraca mais longe. O USGS calcula a intensidade a partir do que as pessoas dizem ter sentido e visto.',
  roman2: [
    'O seu relato ajuda mesmo que você não tenha sentido nada: ele mostra aos cientistas onde o tremor deixou de ser sentido. Veja todos os terremotos em ',
    'terremotos hoje',
    ' ou a última hora no ',
    'sismógrafo ao vivo (em inglês)',
    '.',
  ],
  credit:
    'Relatos e intensidades do sistema “Did You Feel It?” do USGS. Não é um serviço de alertas: num tremor forte, siga as orientações da Defesa Civil.',
  faq: [
    {
      q: 'Por que relatar um terremoto que eu senti?',
      a: 'Os relatos de quem sentiu o tremor ajudam os cientistas a mapear a intensidade rua a rua, mais rápido e em mais lugares do que os instrumentos sozinhos. O USGS usa esses relatos nos mapas de intensidade e para melhorar os modelos de risco.',
    },
    {
      q: 'Senti um tremor, mas nenhum terremoto aparece. Por quê?',
      a: 'Terremotos pequenos podem levar alguns minutos para aparecer. O tremor também pode vir de explosões em pedreiras, caminhões pesados, trovões, estrondos sônicos ou do próprio movimento do prédio com o vento. Olhe de novo em 10 minutos em [terremotos hoje](/pt/terremotos); se o terremoto foi grande o bastante para ser sentido numa área ampla, ele vai estar na lista.',
    },
    {
      q: 'A que distância dá para sentir um terremoto?',
      a: 'Um de magnitude 4 costuma ser sentido a algumas dezenas de quilômetros; um de magnitude 6, a algumas centenas de quilômetros; e um grande terremoto, a mais de 1.000 km. Solo mole e prédios altos deixam o tremor mais perceptível.',
    },
  ],
};

const de: FeltItMessages = {
  path: '/de/erdbeben-gespuert',
  metaTitle: 'Erdbeben gespürt? Spürbare Beben in Ihrer Nähe',
  description:
    'Das jüngste Beben in Ihrer Nähe und die in 30 Tagen gespürten Erdbeben aus den USGS-Meldungen „Did You Feel It?“: wie stark es bebte und wie Sie es melden.',
  pageTitle: 'Erdbeben gespürt? Spürbare Beben in Ihrer Nähe',
  quakesCrumb: 'Erdbeben',
  crumb: 'Erdbeben gespürt?',
  title: 'Haben Sie das Erdbeben gespürt?',
  lede: 'Erdbeben, die Menschen in Ihrer Nähe in den letzten 30 Tagen gespürt und gemeldet haben, aus den Meldungen „Did You Feel It?“ (Haben Sie es gespürt?) des US Geological Survey (USGS), mit der Stärke der Erschütterung und einem Link für Ihre eigene Meldung.',
  loading: 'Meldungen werden abgerufen…',
  errorTitle: 'Die Meldungen sind nicht verfügbar',
  errorText: 'Der USGS-Katalog ist gerade nicht erreichbar. Versuchen Sie es in ein paar Minuten noch einmal.',
  yes: (p, a) => `Wahrscheinlich ja: Das letzte gespürte Beben nahe ${p} war ${a}`,
  no: (p) => `Keine gespürten Erdbeben im Umkreis von 500 km um ${p} in 30 Tagen`,
  latest: (m, w, felt, n) =>
    `Ein Beben der Magnitude ${m}${w ? ` (${w})` : ''}, von ${felt} ${n === 1 ? 'Person' : 'Personen'} gespürt. Wenn Sie gerade eben etwas gespürt haben, hat der USGS es vielleicht noch nicht veröffentlicht; neue Beben erscheinen meist innerhalb von 20 Minuten.`,
  maybeElse:
    'Wenn Sie gerade eben etwas gespürt haben, ist es vielleicht noch zu neu, oder es war etwas anderes: Donner, ein Überschallknall, Sprengungen im Steinbruch oder schwere Lkw können sich wie ein kleines Beben anfühlen. Schauen Sie in 20 Minuten noch einmal nach.',
  freshHeading: (m, a) => `Jüngstes registriertes Beben in der Nähe: M ${m}, ${a}`,
  unnamed: 'Erdbeben',
  freshWhere: (d, p, depth) => `, ${d} von ${p} entfernt${depth ? `, in ${depth} Tiefe` : ''}.`,
  reportsSoFar: (n, c) => `Bisher ${n} ${c === 1 ? 'Meldung' : 'Meldungen'} von Menschen, die es gespürt haben.`,
  noReports: 'Noch keine Meldungen.',
  freshTell: 'Gespürt? Dem USGS melden (auf Englisch)',
  nearHeading: 'Gespürt im Umkreis von 500 km, das neueste zuerst',
  worldHeading: 'Diese Woche weltweit von den meisten gespürt',
  rowAway: (d) => `, ${d} entfernt`,
  rowFelt: (n, c, w) =>
    `${n} ${c === 1 ? 'Person hat' : 'Personen haben'} es gespürt${w ? `; stärkste typische Erschütterung: ${w.charAt(0).toLowerCase() + w.slice(1)}` : ''}.`,
  mapOfReports: 'Karte der Meldungen (auf Englisch)',
  tellUsgs: 'Dem USGS melden, dass Sie es gespürt haben (auf Englisch)',
  mmi: [
    'Nicht gespürt',
    'Schwach, von wenigen ruhenden Personen gespürt',
    'Schwach, in Gebäuden gespürt, wie ein vorbeifahrender Lkw',
    'Leicht, von vielen in Gebäuden gespürt; Geschirr klirrt',
    'Mäßig, von fast allen gespürt; etwas Geschirr zerbricht',
    'Stark, von allen gespürt; Möbel verrutschen, leichte Schäden',
    'Sehr stark, Schäden an schlecht gebauten Gebäuden',
    'Schwer, große Schäden an gewöhnlichen Gebäuden',
    'Heftig, ernste Schäden selbst an stabilen Gebäuden',
    'Extrem, die meisten Gebäude zerstört',
  ],
  feltWords: [
    'So kleine Beben spürt man meist nicht, außer direkt darüber und in Ruhe.',
    'Beben dieser Stärke spürt man oft nahe dem Epizentrum als Ruck oder Rütteln, meist im Umkreis von einigen Dutzend Kilometern.',
    'Beben dieser Stärke spürt man im Umkreis von Dutzenden Kilometern, die stärkeren auch 150 km und weiter entfernt; sie verursachen selten mehr als leichte Schäden.',
    'Beben dieser Stärke spürt man in Hunderten Kilometern Entfernung, und nahe dem Epizentrum können sie Schäden verursachen.',
    'Die Stärke ist noch nicht bekannt.',
  ],
  romanHeading: 'Was die römischen Zahlen bedeuten',
  roman1:
    'Sie geben die Intensität der Erschütterung an, nicht die Magnitude. Ein Erdbeben hat eine Magnitude, seine Intensität aber ändert sich von Ort zu Ort: nahe der Verwerfung am stärksten, weiter weg schwächer. Der USGS ermittelt sie aus dem, was Menschen gespürt und gesehen haben.',
  roman2: [
    'Ihre Meldung hilft auch, wenn Sie nichts gespürt haben: Sie zeigt der Wissenschaft, wo die Erschütterung endete. Alle Beben sehen Sie unter ',
    'Erdbeben heute',
    ', die letzte Stunde im ',
    'Live-Seismogramm (auf Englisch)',
    '.',
  ],
  credit:
    'Meldungen und Intensitäten aus dem System „Did You Feel It?“ des USGS. Kein Warndienst: Folgen Sie bei einem starken Beben den Anweisungen der Behörden und des Katastrophenschutzes.',
  faq: [
    {
      q: 'Warum sollte ich ein gespürtes Erdbeben melden?',
      a: 'Meldungen von Menschen, die die Erschütterung gespürt haben, helfen der Wissenschaft, ihre Stärke Straße für Straße zu kartieren, schneller und an mehr Orten als mit Messgeräten allein. Der USGS nutzt sie für seine Intensitätskarten und um Gefährdungsmodelle zu verbessern.',
    },
    {
      q: 'Ich habe ein Beben gespürt, aber es wird keines angezeigt. Warum?',
      a: 'Kleine Beben erscheinen oft erst nach einigen Minuten. Erschütterungen können auch von Sprengungen im Steinbruch, schweren Lkw, Donner, Überschallknallen oder der Bewegung eines Gebäudes im Wind kommen. Schauen Sie in 10 Minuten unter [Erdbeben heute](/de/erdbeben) nach; war ein Beben stark genug, um weithin gespürt zu werden, steht es dort.',
    },
    {
      q: 'Wie weit entfernt spürt man ein Erdbeben?',
      a: 'Ein Beben der Magnitude 4 spürt man meist im Umkreis von einigen Dutzend Kilometern, eines der Magnitude 6 auch einige Hundert Kilometer entfernt und ein sehr großes Beben über 1000 km weit. Weicher Untergrund und hohe Gebäude machen Erschütterungen leichter spürbar.',
    },
  ],
};

const fr: FeltItMessages = {
  path: '/fr/seisme-ressenti',
  metaTitle: 'Séisme ressenti ? Les tremblements de terre près de chez vous',
  description:
    'Le dernier séisme enregistré près de chez vous et ceux ressentis en 30 jours d’après les témoignages « Did You Feel It? » de l’USGS : intensité et comment témoigner.',
  pageTitle: 'Séisme ressenti ? Les tremblements de terre près de chez vous',
  quakesCrumb: 'Séismes',
  crumb: 'Séisme ressenti ?',
  title: 'Avez-vous ressenti ce séisme ?',
  lede: 'Les séismes que des personnes ont dit avoir ressentis près de chez vous ces 30 derniers jours, d’après les témoignages « Did You Feel It? » (L’avez-vous ressenti ?) de l’Institut d’études géologiques des États-Unis (USGS), avec l’intensité des secousses et un lien pour ajouter votre témoignage.',
  loading: 'Recherche des témoignages…',
  errorTitle: 'Les témoignages ne sont pas disponibles',
  errorText: 'Impossible de joindre le catalogue de l’USGS. Réessayez dans quelques minutes.',
  yes: (p, a) => `Probablement. Dernier séisme ressenti près de ce lieu (${p}) : ${a}`,
  no: (p) => `Aucun séisme ressenti à moins de 500 km de ce lieu (${p}) en 30 jours`,
  latest: (m, w, felt, n) =>
    `Un séisme de magnitude ${m}${w ? ` (${w})` : ''}, ressenti par ${felt} ${n === 1 ? 'personne' : 'personnes'}. Si vous venez de ressentir quelque chose, l’USGS ne l’a peut-être pas encore publié ; les nouveaux séismes apparaissent en général en moins de 20 minutes.`,
  maybeElse:
    'Si vous venez de ressentir quelque chose, c’est peut-être trop récent, ou c’était autre chose : le tonnerre, un bang supersonique, un tir de carrière ou des poids lourds peuvent ressembler à un petit séisme. Revenez dans 20 minutes.',
  freshHeading: (m, a) => `Dernier séisme enregistré à proximité : M ${m}, ${a}`,
  unnamed: 'Séisme',
  freshWhere: (d, p, depth) => `, à ${d} de ce lieu (${p})${depth ? `, à ${depth} de profondeur` : ''}.`,
  reportsSoFar: (n, c) => `${n} ${c === 1 ? 'témoignage' : 'témoignages'} pour l’instant.`,
  noReports: 'Aucun témoignage pour l’instant.',
  freshTell: 'Ressenti ? Dites-le à l’USGS (en anglais)',
  nearHeading: 'Ressentis à moins de 500 km, du plus récent au plus ancien',
  worldHeading: 'Les plus ressentis cette semaine dans le monde',
  rowAway: (d) => `, à ${d}`,
  rowFelt: (n, c, w) =>
    `${n} ${c === 1 ? 'personne dit' : 'personnes disent'} l’avoir ressenti${w ? ` ; secousse typique la plus forte : ${w.toLowerCase()}` : ''}.`,
  mapOfReports: 'Carte des témoignages (en anglais)',
  tellUsgs: 'Signaler à l’USGS que vous l’avez ressenti (en anglais)',
  mmi: [
    'Non ressenti',
    'Faible, ressenti par quelques personnes au repos',
    'Faible, ressenti à l’intérieur, comme le passage d’un camion',
    'Léger, ressenti par beaucoup à l’intérieur ; la vaisselle tinte',
    'Modéré, ressenti par presque tous ; un peu de vaisselle se brise',
    'Fort, ressenti par tous ; les meubles bougent, dégâts légers',
    'Très fort, dégâts aux bâtiments mal construits',
    'Sévère, dégâts importants aux bâtiments ordinaires',
    'Violent, dégâts sérieux même aux bâtiments solides',
    'Extrême, la plupart des bâtiments détruits',
  ],
  feltWords: [
    'Les séismes aussi petits ne sont en général pas ressentis, sauf juste au-dessus par des personnes immobiles.',
    'Les séismes de cette taille sont souvent ressentis près de l’épicentre, comme une secousse ou une vibration, en général dans un rayon de quelques dizaines de kilomètres.',
    'Les séismes de cette taille sont ressentis à des dizaines de kilomètres, les plus forts à 150 km ou plus, et causent rarement plus que des dégâts légers.',
    'Les séismes de cette taille sont ressentis à des centaines de kilomètres et peuvent causer des dégâts près de l’épicentre.',
    'Sa taille n’est pas encore connue.',
  ],
  romanHeading: 'Ce que signifient les chiffres romains',
  roman1:
    'Ils indiquent l’intensité des secousses, pas la magnitude. Un séisme n’a qu’une magnitude, mais son intensité change d’un lieu à l’autre : maximale près de la faille, plus faible plus loin. L’USGS l’évalue d’après ce que les gens disent avoir ressenti et vu.',
  roman2: [
    'Votre témoignage aide même si vous n’avez rien ressenti : il indique aux scientifiques où les secousses se sont arrêtées. Voyez tous les séismes sur la page ',
    'séismes du jour',
    ', ou la dernière heure sur le ',
    'sismographe en direct (en anglais)',
    '.',
  ],
  credit:
    'Témoignages et intensités du système « Did You Feel It? » de l’USGS. Ce n’est pas un service d’alerte : en cas de séisme fort, suivez les consignes des autorités et de la sécurité civile.',
  faq: [
    {
      q: 'Pourquoi signaler un séisme que j’ai ressenti ?',
      a: 'Les témoignages des personnes qui ont ressenti les secousses aident les scientifiques à cartographier leur intensité rue par rue, plus vite et en plus d’endroits que les seuls instruments. L’USGS s’en sert pour ses cartes d’intensité et pour améliorer les modèles d’aléa sismique.',
    },
    {
      q: 'J’ai ressenti une secousse mais aucun séisme n’apparaît. Pourquoi ?',
      a: 'Les petits séismes peuvent mettre quelques minutes à apparaître. Les secousses peuvent aussi venir de tirs de carrière, de poids lourds, du tonnerre, d’un bang supersonique ou du mouvement du bâtiment sous le vent. Revenez dans 10 minutes sur [séismes du jour](/fr/seismes) ; si le séisme était assez fort pour être largement ressenti, il y figurera.',
    },
    {
      q: 'À quelle distance peut-on ressentir un séisme ?',
      a: 'Un séisme de magnitude 4 se ressent en général dans un rayon de quelques dizaines de kilomètres ; un séisme de magnitude 6, à quelques centaines de kilomètres, et un très grand séisme, à plus de 1 000 km. Les sols meubles et les immeubles élevés rendent les secousses plus perceptibles.',
    },
  ],
};

export const FELT_IT_MESSAGES: Record<Locale, FeltItMessages> = { en, es, pt, de, fr };

/** "12 km SSW of Ojai, CA" in Spanish: "a 12 km al SSO de Ojai, CA"; other place names as USGS gives them. */
export function quakePlaceEs(place: string | null): string | null {
  if (!place) return null;
  const x = /^(\d+(?:\.\d+)?) km ([NSEW]{1,3}) of (.+)$/.exec(place);
  if (!x) return place;
  return `a ${x[1]} km al ${x[2]!.replace(/W/g, 'O')} de ${x[3]}`;
}
