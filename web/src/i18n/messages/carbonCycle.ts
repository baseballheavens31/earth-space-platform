/** The carbon cycle (/carbon-cycle and twins). */
import type { Locale } from '../locales';

export type StoreId = 'deep' | 'fossil' | 'soils' | 'air' | 'surface' | 'plants';
type Row = [title: string, amount: string, detail: string];

export interface CarbonCycleMessages {
  path: string;
  home: string;
  crumbParent: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  nowHeading: string;
  loading: string;
  failed: string;
  /** "1,234 billion tonnes of carbon" */
  bigNumber: (gtc: string) => string;
  nowText: (p: { ppm: string; month: string; year: number; extra: string; pct: string; preindustrial: string }) => string;
  added: (gtc: string) => string;
  perPpm: string;
  stores: Record<StoreId, [name: string, note: string]>;
  airNoteLive: (ppm: string, month: string, year: number, before: string) => string;
  about: string;
  storesHeading: string;
  storesNote: string;
  flowsHeading: string;
  flows: Row[];
  movesHeading: string;
  /** lib/carbonCycle PROCESSES, in the same order. */
  processes: Row[];
  cyclesHeading: string;
  /** "[text](/path)" becomes a link. */
  cycles: [string, string, string];
  credit: string;
}

const en: CarbonCycleMessages = {
  path: '/carbon-cycle',
  home: 'Home',
  crumbParent: 'Climate',
  crumb: 'The carbon cycle',
  metaTitle: 'The carbon cycle explained: where our CO₂ goes',
  description:
    'How much carbon the air, oceans, plants, soils and rocks hold, how it flows between them, and where the carbon from fossil fuels ends up.',
  title: 'The carbon cycle',
  lede: 'Carbon moves between the air, oceans, plants, soils and rocks. Here is how much each holds, how it flows, and where the carbon from burning fossil fuels ends up.',
  nowHeading: 'Carbon in the air now',
  loading: 'Reading NOAA’s CO₂ record…',
  failed: 'NOAA’s CO₂ record could not be loaded just now; the figures below are rounded long-term values.',
  bigNumber: (g) => `${g} billion tonnes of carbon`,
  nowText: ({ ppm, month, year, extra, pct, preindustrial }) =>
    `That is the carbon in ${ppm} ppm of CO₂, NOAA’s Mauna Loa monthly average for ${month} ${year}: ${extra} billion tonnes, or ${pct}, more than at ${preindustrial} ppm before industry.`,
  added: (g) =>
    ` Over the past 12 months the air gained about ${g} billion tonnes. People add about 11 billion tonnes a year; on average about half stays in the air, though the share swings from year to year with El Niño, fires and plant growth.`,
  perPpm: '1 ppm of CO₂ holds about 2.12 billion tonnes of carbon. Mauna Loa reads a little above the global average. More on [climate](/climate).',
  stores: {
    deep: ['Deep ocean', 'dissolved carbon, mixing over centuries'],
    fossil: ['Fossil fuel reserves', 'coal, oil and gas, taking millions of years to form'],
    soils: ['Soils and permafrost', 'including about 1,400 GtC in frozen ground'],
    air: ['Atmosphere', 'as carbon dioxide, up from about 590 before industry'],
    surface: ['Surface ocean', 'swaps carbon with the air every year'],
    plants: ['Plants on land', 'forests hold most of it'],
  },
  airNoteLive: (ppm, month, year, before) => `as carbon dioxide, ${ppm} ppm in ${month} ${year}, up from about ${before} before industry`,
  about: 'about ',
  storesHeading: 'Where carbon is stored',
  storesNote: 'Bars use a square-root scale so the small stores stay visible. 1 GtC = 1 billion tonnes of carbon = 3.67 billion tonnes of CO₂.',
  flowsHeading: 'Where our emissions go each year',
  flows: [
    ['Burning fossil fuels and making cement', 'about 10 GtC a year, added', 'A one-way flow out of rock into the air: the main cause of rising CO₂.'],
    ['Land use change, mainly clearing forests', 'about 1 GtC a year, added', 'Carbon stored in trees and soil is released.'],
    ['Taken up by the oceans', 'about 3 GtC a year', 'Seawater absorbs CO₂, which makes it more acidic.'],
    ['Taken up by plants on land', 'about 3 GtC a year', 'Extra growth from more CO₂ and longer seasons soaks up some of our emissions.'],
    ['Staying in the air', 'about 5 GtC a year', 'Roughly half of what we emit builds up in the atmosphere.'],
  ],
  movesHeading: 'How carbon moves naturally',
  processes: [],
  cyclesHeading: 'Fast and slow cycles',
  cycles: [
    'Each year plants and the oceans swap around 200 GtC with the air, so the natural flows dwarf our emissions, but they were nearly in balance. Our extra 10 or so GtC a year tips that balance, and the slow geological cycle that would lock carbon back into rock takes tens of thousands of years. That is why carbon dioxide in the air has climbed from about 280 parts per million before industry to over 420 today.',
    'Extra CO₂ does not simply wear off. The ocean and plants take up most of a burst of emissions within a few centuries, but by IPCC estimates 15 to 40% is still in the air after a thousand years, until rock weathering slowly removes it.',
    'See the climate picture on [climate](/climate) and the water cycle on [the water cycle](/water-cycle).',
  ],
  credit:
    'Figures rounded from IPCC AR6 Working Group I (Figure 5.12) and the Global Carbon Project’s annual budget; stores carry uncertainties of 10 to 30%. Natural flows rounded from IPCC AR5 (Figure 6.1) and AR6. Carbon in the air now from NOAA Global Monitoring Laboratory’s Mauna Loa monthly record.',
};

const es: CarbonCycleMessages = {
  path: '/es/ciclo-del-carbono',
  home: 'Inicio',
  crumbParent: 'Cambio climático',
  crumb: 'Ciclo del carbono',
  metaTitle: 'El ciclo del carbono explicado: adónde va nuestro CO₂',
  description:
    'Cuánto carbono guardan el aire, los océanos, las plantas, los suelos y las rocas, cómo pasa de unos a otros y adónde va el carbono de los combustibles fósiles.',
  title: 'El ciclo del carbono',
  lede: 'El carbono circula entre el aire, los océanos, las plantas, los suelos y las rocas. Aquí verás cuánto guarda cada uno, cómo se mueve y dónde acaba el carbono que liberamos al quemar combustibles fósiles.',
  nowHeading: 'El carbono que hay ahora en el aire',
  loading: 'Leyendo el registro de CO₂ de la NOAA…',
  failed: 'No se pudo cargar ahora el registro de CO₂ de la NOAA; las cifras de abajo son valores redondeados a largo plazo.',
  bigNumber: (g) => `${g} mil millones de toneladas de carbono`,
  nowText: ({ ppm, month, year, extra, pct, preindustrial }) =>
    `Es el carbono que hay en ${ppm} ppm de CO₂, la media mensual de la NOAA en Mauna Loa en ${month} de ${year}: ${extra} mil millones de toneladas, un ${pct} más que con las ${preindustrial} ppm de antes de la industrialización.`,
  added: (g) =>
    ` En los últimos 12 meses el aire ganó unos ${g} mil millones de toneladas. Los seres humanos añadimos unos 11 mil millones de toneladas al año; de media, cerca de la mitad se queda en el aire, aunque la proporción cambia de un año a otro con El Niño, los incendios y el crecimiento de las plantas.`,
  perPpm:
    '1 ppm de CO₂ contiene unos 2120 millones de toneladas de carbono. Mauna Loa mide un poco por encima de la media mundial. Más en [cambio climático](/es/cambio-climatico).',
  stores: {
    deep: ['Océano profundo', 'carbono disuelto, que se mezcla a lo largo de siglos'],
    fossil: ['Reservas de combustibles fósiles', 'carbón, petróleo y gas, que tardan millones de años en formarse'],
    soils: ['Suelos y permafrost', 'incluidas unas 1400 GtC en el suelo helado'],
    air: ['Atmósfera', 'en forma de dióxido de carbono; antes de la industrialización eran unas 590'],
    surface: ['Océano superficial', 'intercambia carbono con el aire cada año'],
    plants: ['Plantas en tierra firme', 'los bosques guardan la mayor parte'],
  },
  airNoteLive: (ppm, month, year, before) =>
    `en forma de dióxido de carbono, ${ppm} ppm en ${month} de ${year}; antes de la industrialización eran unas ${before}`,
  about: 'unas ',
  storesHeading: 'Dónde se almacena el carbono',
  storesNote:
    'Las barras usan una escala de raíz cuadrada para que los depósitos pequeños se sigan viendo. 1 GtC = mil millones de toneladas de carbono = 3670 millones de toneladas de CO₂.',
  flowsHeading: 'Adónde van nuestras emisiones cada año',
  flows: [
    ['Quema de combustibles fósiles y fabricación de cemento', 'unas 10 GtC al año, añadidas', 'Un flujo en un solo sentido, de las rocas al aire: la causa principal del aumento del CO₂.'],
    ['Cambios de uso del suelo, sobre todo la deforestación', 'alrededor de 1 GtC al año, añadida', 'Se libera el carbono guardado en los árboles y el suelo.'],
    ['Absorbido por los océanos', 'unas 3 GtC al año', 'El agua de mar absorbe CO₂, lo que la vuelve más ácida.'],
    ['Absorbido por las plantas en tierra', 'unas 3 GtC al año', 'El crecimiento extra por el mayor CO₂ y las temporadas más largas absorbe parte de nuestras emisiones.'],
    ['Se queda en el aire', 'unas 5 GtC al año', 'Aproximadamente la mitad de lo que emitimos se acumula en la atmósfera.'],
  ],
  movesHeading: 'Cómo se mueve el carbono de forma natural',
  processes: [
    ['Fotosíntesis en tierra', 'de 120 a 140 GtC al año que salen del aire', 'Las plantas convierten CO₂ y agua en azúcar con la luz del Sol. El plancton hace lo mismo en el mar, como parte del intercambio con el océano (más abajo).'],
    ['Respiración, descomposición e incendios', 'casi lo mismo de vuelta', 'Plantas, animales y microbios del suelo descomponen los azúcares para obtener energía, y los incendios los queman, devolviendo CO₂ al aire.'],
    ['Intercambio con el océano', 'unas 80 GtC al año en cada sentido', 'El CO₂ se disuelve en el agua fría de la superficie y escapa del agua cálida. El agua que se hunde y el plancton muerto llevan carbono al océano profundo.'],
    ['Ríos', 'alrededor de 1 GtC al año hacia el mar', 'La lluvia arrastra carbono de los suelos y las rocas hacia los ríos y luego al océano.'],
    ['Meteorización de las rocas', 'unas 0,3 GtC al año que salen del aire', 'La lluvia, un poco ácida por el CO₂, disuelve lentamente las rocas; el carbono acaba como caliza en el fondo del mar.'],
    ['Enterramiento en sedimentos', 'unas 0,2 GtC al año', 'Las conchas y el plancton muerto se depositan en el fondo del mar y, a lo largo de millones de años, se convierten en caliza, carbón, petróleo y gas.'],
    ['Volcanes', 'unas 0,1 GtC al año hacia el aire', 'El carbono del interior de la Tierra vuelve a salir: alrededor del 1 % de lo que emite hoy la humanidad.'],
  ],
  cyclesHeading: 'Ciclos rápidos y lentos',
  cycles: [
    'Cada año las plantas y los océanos intercambian unas 200 GtC con el aire, así que los flujos naturales son mucho mayores que nuestras emisiones, pero estaban casi en equilibrio. Nuestras 10 GtC de más al año rompen ese equilibrio, y el lento ciclo geológico que volvería a encerrar el carbono en las rocas tarda decenas de miles de años. Por eso el dióxido de carbono del aire ha pasado de unas 280 partes por millón antes de la industrialización a más de 420 hoy.',
    'El CO₂ de más no desaparece sin más. El océano y las plantas absorben la mayor parte de una emisión en unos pocos siglos, pero según las estimaciones del IPCC entre el 15 y el 40 % sigue en el aire al cabo de mil años, hasta que la meteorización de las rocas lo retira poco a poco.',
    'Mira el panorama del clima en [cambio climático](/es/cambio-climatico) y el ciclo del agua en [el ciclo del agua (en inglés)](/water-cycle).',
  ],
  credit:
    'Cifras redondeadas del Grupo de Trabajo I del Sexto Informe del IPCC (figura 5.12) y del balance anual del Global Carbon Project; los depósitos tienen incertidumbres del 10 al 30 %. Flujos naturales redondeados del Quinto Informe del IPCC (figura 6.1) y del Sexto. El carbono que hay ahora en el aire, del registro mensual de Mauna Loa del Laboratorio de Monitoreo Global de la NOAA.',
};

const pt: CarbonCycleMessages = {
  path: '/pt/ciclo-do-carbono',
  home: 'Início',
  crumbParent: 'Mudanças climáticas',
  crumb: 'Ciclo do carbono',
  metaTitle: 'O ciclo do carbono explicado: para onde vai o nosso CO₂',
  description:
    'Quanto carbono o ar, os oceanos, as plantas, os solos e as rochas guardam, como ele passa de um para o outro e onde vai parar o carbono dos combustíveis fósseis.',
  title: 'O ciclo do carbono',
  lede: 'O carbono circula entre o ar, os oceanos, as plantas, os solos e as rochas. Veja quanto cada um guarda, como o carbono se move e onde vai parar o que liberamos ao queimar combustíveis fósseis.',
  nowHeading: 'O carbono que está no ar agora',
  loading: 'Lendo o registro de CO₂ da NOAA…',
  failed: 'Não foi possível carregar agora o registro de CO₂ da NOAA; os números abaixo são valores arredondados de longo prazo.',
  bigNumber: (g) => `${g} bilhões de toneladas de carbono`,
  nowText: ({ ppm, month, year, extra, pct, preindustrial }) =>
    `É o carbono contido em ${ppm} ppm de CO₂, a média mensal da NOAA em Mauna Loa em ${month} de ${year}: ${extra} bilhões de toneladas, ou ${pct} a mais do que com as ${preindustrial} ppm de antes da industrialização.`,
  added: (g) =>
    ` Nos últimos 12 meses o ar ganhou cerca de ${g} bilhões de toneladas. A humanidade acrescenta cerca de 11 bilhões de toneladas por ano; em média, quase metade fica no ar, embora a proporção varie de um ano para outro com o El Niño, as queimadas e o crescimento das plantas.`,
  perPpm:
    '1 ppm de CO₂ contém cerca de 2,12 bilhões de toneladas de carbono. Mauna Loa mede um pouco acima da média mundial. Mais em [mudanças climáticas](/pt/mudancas-climaticas).',
  stores: {
    deep: ['Oceano profundo', 'carbono dissolvido, que se mistura ao longo de séculos'],
    fossil: ['Reservas de combustíveis fósseis', 'carvão, petróleo e gás, que levam milhões de anos para se formar'],
    soils: ['Solos e permafrost', 'incluindo cerca de 1.400 GtC no solo congelado'],
    air: ['Atmosfera', 'na forma de dióxido de carbono; antes da industrialização eram cerca de 590'],
    surface: ['Oceano superficial', 'troca carbono com o ar todos os anos'],
    plants: ['Plantas em terra firme', 'as florestas guardam a maior parte'],
  },
  airNoteLive: (ppm, month, year, before) =>
    `na forma de dióxido de carbono, ${ppm} ppm em ${month} de ${year}; antes da industrialização eram cerca de ${before}`,
  about: 'cerca de ',
  storesHeading: 'Onde o carbono fica guardado',
  storesNote:
    'As barras usam uma escala de raiz quadrada para os depósitos pequenos continuarem visíveis. 1 GtC = 1 bilhão de toneladas de carbono = 3,67 bilhões de toneladas de CO₂.',
  flowsHeading: 'Para onde vão as nossas emissões a cada ano',
  flows: [
    ['Queima de combustíveis fósseis e produção de cimento', 'cerca de 10 GtC por ano, acrescentadas', 'Um fluxo de mão única, das rochas para o ar: a principal causa do aumento do CO₂.'],
    ['Mudança no uso da terra, principalmente desmatamento', 'cerca de 1 GtC por ano, acrescentada', 'O carbono guardado nas árvores e no solo é liberado.'],
    ['Absorvido pelos oceanos', 'cerca de 3 GtC por ano', 'A água do mar absorve CO₂, o que a deixa mais ácida.'],
    ['Absorvido pelas plantas em terra', 'cerca de 3 GtC por ano', 'O crescimento extra com mais CO₂ e estações mais longas absorve parte das nossas emissões.'],
    ['Fica no ar', 'cerca de 5 GtC por ano', 'Mais ou menos metade do que emitimos se acumula na atmosfera.'],
  ],
  movesHeading: 'Como o carbono se move naturalmente',
  processes: [
    ['Fotossíntese em terra', 'de 120 a 140 GtC por ano retiradas do ar', 'As plantas transformam CO₂ e água em açúcar usando a luz do Sol. O plâncton faz o mesmo no mar, como parte da troca com o oceano (abaixo).'],
    ['Respiração, decomposição e fogo', 'quase o mesmo de volta', 'Plantas, animais e micróbios do solo quebram os açúcares para obter energia, e os incêndios os queimam, devolvendo CO₂ ao ar.'],
    ['Troca com o oceano', 'cerca de 80 GtC por ano em cada sentido', 'O CO₂ se dissolve na água fria da superfície e escapa da água quente. A água que afunda e o plâncton morto levam carbono para o oceano profundo.'],
    ['Rios', 'cerca de 1 GtC por ano para o mar', 'A chuva leva carbono dos solos e das rochas para os rios e depois para o oceano.'],
    ['Intemperismo das rochas', 'cerca de 0,3 GtC por ano retiradas do ar', 'A chuva, levemente ácida por causa do CO₂, dissolve as rochas devagar; o carbono acaba virando calcário no fundo do mar.'],
    ['Soterramento em sedimentos', 'cerca de 0,2 GtC por ano', 'Conchas e plâncton morto se depositam no fundo do mar e, ao longo de milhões de anos, viram calcário, carvão, petróleo e gás.'],
    ['Vulcões', 'cerca de 0,1 GtC por ano para o ar', 'O carbono do interior da Terra volta para fora: cerca de 1% do que a humanidade emite hoje.'],
  ],
  cyclesHeading: 'Ciclos rápidos e lentos',
  cycles: [
    'Todo ano as plantas e os oceanos trocam cerca de 200 GtC com o ar, então os fluxos naturais são muito maiores que as nossas emissões, mas estavam quase em equilíbrio. As nossas 10 GtC a mais por ano desequilibram essa balança, e o lento ciclo geológico que voltaria a prender o carbono nas rochas leva dezenas de milhares de anos. Por isso o dióxido de carbono no ar subiu de cerca de 280 partes por milhão antes da industrialização para mais de 420 hoje.',
    'O CO₂ a mais não some sozinho. O oceano e as plantas absorvem a maior parte de uma emissão em poucos séculos, mas pelas estimativas do IPCC de 15% a 40% ainda estão no ar depois de mil anos, até que o intemperismo das rochas os retire aos poucos.',
    'Veja o panorama do clima em [mudanças climáticas](/pt/mudancas-climaticas) e o ciclo da água em [o ciclo da água (em inglês)](/water-cycle).',
  ],
  credit:
    'Números arredondados do Grupo de Trabalho I do Sexto Relatório do IPCC (figura 5.12) e do balanço anual do Global Carbon Project; os depósitos têm incertezas de 10% a 30%. Fluxos naturais arredondados do Quinto Relatório do IPCC (figura 6.1) e do Sexto. O carbono no ar agora vem do registro mensal de Mauna Loa do Laboratório de Monitoramento Global da NOAA.',
};

const de: CarbonCycleMessages = {
  path: '/de/kohlenstoffkreislauf',
  home: 'Startseite',
  crumbParent: 'Klimawandel',
  crumb: 'Kohlenstoffkreislauf',
  metaTitle: 'Der Kohlenstoffkreislauf erklärt: Wohin unser CO₂ geht',
  description:
    'Wie viel Kohlenstoff Luft, Ozeane, Pflanzen, Böden und Gestein speichern, wie er zwischen ihnen fließt und wo der Kohlenstoff aus fossilen Brennstoffen landet.',
  title: 'Der Kohlenstoffkreislauf',
  lede: 'Kohlenstoff wandert zwischen Luft, Ozeanen, Pflanzen, Böden und Gestein. Hier sehen Sie, wie viel jeder Speicher hält, wie der Kohlenstoff fließt und wo der Kohlenstoff aus der Verbrennung fossiler Brennstoffe landet.',
  nowHeading: 'Kohlenstoff in der Luft jetzt',
  loading: 'Die CO₂-Messreihe der NOAA wird gelesen…',
  failed: 'Die CO₂-Messreihe der NOAA konnte gerade nicht geladen werden; die Zahlen unten sind gerundete Langzeitwerte.',
  bigNumber: (g) => `${g} Milliarden Tonnen Kohlenstoff`,
  nowText: ({ ppm, month, year, extra, pct, preindustrial }) =>
    `So viel Kohlenstoff steckt in ${ppm} ppm CO₂, dem Monatsmittel der NOAA auf dem Mauna Loa im ${month} ${year}: ${extra} Milliarden Tonnen oder ${pct} mehr als bei ${preindustrial} ppm vor der Industrialisierung.`,
  added: (g) =>
    ` In den letzten 12 Monaten kamen in der Luft etwa ${g} Milliarden Tonnen hinzu. Der Mensch setzt etwa 11 Milliarden Tonnen im Jahr frei; im Schnitt bleibt etwa die Hälfte in der Luft, doch der Anteil schwankt von Jahr zu Jahr mit El Niño, Bränden und Pflanzenwachstum.`,
  perPpm:
    '1 ppm CO₂ enthält etwa 2,12 Milliarden Tonnen Kohlenstoff. Der Mauna Loa misst etwas über dem weltweiten Mittel. Mehr unter [Klimawandel](/de/klimawandel).',
  stores: {
    deep: ['Tiefsee', 'gelöster Kohlenstoff, der sich über Jahrhunderte vermischt'],
    fossil: ['Vorräte fossiler Brennstoffe', 'Kohle, Öl und Gas, deren Bildung Jahrmillionen dauert'],
    soils: ['Böden und Permafrost', 'darunter etwa 1.400 GtC in gefrorenem Boden'],
    air: ['Atmosphäre', 'als Kohlendioxid; vor der Industrialisierung waren es etwa 590'],
    surface: ['Oberflächenozean', 'tauscht jedes Jahr Kohlenstoff mit der Luft'],
    plants: ['Landpflanzen', 'das meiste steckt in Wäldern'],
  },
  airNoteLive: (ppm, month, year, before) =>
    `als Kohlendioxid, ${ppm} ppm im ${month} ${year}; vor der Industrialisierung waren es etwa ${before}`,
  about: 'etwa ',
  storesHeading: 'Wo Kohlenstoff gespeichert ist',
  storesNote:
    'Die Balken folgen einer Quadratwurzel-Skala, damit die kleinen Speicher sichtbar bleiben. 1 GtC = 1 Milliarde Tonnen Kohlenstoff = 3,67 Milliarden Tonnen CO₂.',
  flowsHeading: 'Wohin unsere Emissionen jedes Jahr gehen',
  flows: [
    ['Verbrennung fossiler Brennstoffe und Zementherstellung', 'etwa 10 GtC pro Jahr, zusätzlich', 'Ein Fluss in nur eine Richtung, aus dem Gestein in die Luft: die Hauptursache für den CO₂-Anstieg.'],
    ['Landnutzungsänderung, vor allem Abholzung', 'etwa 1 GtC pro Jahr, zusätzlich', 'In Bäumen und Böden gespeicherter Kohlenstoff wird frei.'],
    ['Von den Ozeanen aufgenommen', 'etwa 3 GtC pro Jahr', 'Meerwasser nimmt CO₂ auf und wird dadurch saurer.'],
    ['Von Landpflanzen aufgenommen', 'etwa 3 GtC pro Jahr', 'Stärkeres Wachstum durch mehr CO₂ und längere Vegetationszeiten nimmt einen Teil unserer Emissionen auf.'],
    ['Bleibt in der Luft', 'etwa 5 GtC pro Jahr', 'Ungefähr die Hälfte dessen, was wir ausstoßen, reichert sich in der Atmosphäre an.'],
  ],
  movesHeading: 'Wie sich Kohlenstoff natürlich bewegt',
  processes: [
    ['Fotosynthese an Land', 'etwa 120 bis 140 GtC pro Jahr aus der Luft', 'Pflanzen machen mit Sonnenlicht aus CO₂ und Wasser Zucker. Plankton tut im Meer dasselbe, als Teil des Austauschs mit dem Ozean (unten).'],
    ['Atmung, Zersetzung und Feuer', 'fast genauso viel zurück', 'Pflanzen, Tiere und Bodenmikroben bauen Zucker zur Energiegewinnung wieder ab, und Brände verbrennen ihn; so kommt CO₂ in die Luft zurück.'],
    ['Austausch mit dem Ozean', 'etwa 80 GtC pro Jahr in jede Richtung', 'CO₂ löst sich in kaltem Oberflächenwasser und perlt aus warmem Wasser aus. Absinkendes Wasser und totes Plankton tragen Kohlenstoff in die Tiefsee.'],
    ['Flüsse', 'etwa 1 GtC pro Jahr ins Meer', 'Regen spült Kohlenstoff aus Böden und Gestein in Bäche und weiter ins Meer.'],
    ['Verwitterung von Gestein', 'etwa 0,3 GtC pro Jahr aus der Luft', 'Regen, durch CO₂ leicht sauer, löst Gestein langsam auf; der Kohlenstoff endet als Kalkstein am Meeresboden.'],
    ['Einlagerung in Sedimente', 'etwa 0,2 GtC pro Jahr', 'Muschelschalen und totes Plankton sinken auf den Meeresboden und werden über Jahrmillionen zu Kalkstein, Kohle, Öl und Gas.'],
    ['Vulkane', 'etwa 0,1 GtC pro Jahr in die Luft', 'Kohlenstoff aus dem Erdinneren kommt wieder heraus: rund 1 % dessen, was der Mensch heute ausstößt.'],
  ],
  cyclesHeading: 'Schnelle und langsame Kreisläufe',
  cycles: [
    'Jedes Jahr tauschen Pflanzen und Ozeane rund 200 GtC mit der Luft aus; die natürlichen Flüsse sind also viel größer als unsere Emissionen, waren aber nahezu im Gleichgewicht. Unsere zusätzlichen rund 10 GtC pro Jahr bringen es aus dem Lot, und der langsame geologische Kreislauf, der Kohlenstoff wieder in Gestein bindet, braucht Zehntausende Jahre. Deshalb ist das Kohlendioxid in der Luft von etwa 280 Teilen pro Million vor der Industrialisierung auf heute über 420 gestiegen.',
    'Zusätzliches CO₂ verschwindet nicht einfach. Ozean und Pflanzen nehmen den größten Teil eines Emissionsschubs innerhalb einiger Jahrhunderte auf, doch nach Schätzungen des IPCC sind nach tausend Jahren noch 15 bis 40 % in der Luft, bis die Verwitterung von Gestein sie langsam entfernt.',
    'Das Gesamtbild des Klimas finden Sie unter [Klimawandel](/de/klimawandel), den Wasserkreislauf unter [der Wasserkreislauf (auf Englisch)](/water-cycle).',
  ],
  credit:
    'Zahlen gerundet nach dem Sechsten Sachstandsbericht des IPCC, Arbeitsgruppe I (Abbildung 5.12), und dem jährlichen Budget des Global Carbon Project; die Speicher haben Unsicherheiten von 10 bis 30 %. Natürliche Flüsse gerundet nach dem Fünften Sachstandsbericht des IPCC (Abbildung 6.1) und dem Sechsten. Kohlenstoff in der Luft jetzt aus der monatlichen Mauna-Loa-Messreihe des NOAA Global Monitoring Laboratory.',
};

const fr: CarbonCycleMessages = {
  path: '/fr/cycle-du-carbone',
  home: 'Accueil',
  crumbParent: 'Changement climatique',
  crumb: 'Cycle du carbone',
  metaTitle: 'Le cycle du carbone expliqué : où va notre CO₂',
  description:
    'Combien de carbone stockent l’air, les océans, les plantes, les sols et les roches, comment il circule entre eux et où finit le carbone des combustibles fossiles.',
  title: 'Le cycle du carbone',
  lede: 'Le carbone circule entre l’air, les océans, les plantes, les sols et les roches. Voici ce que chacun contient, comment le carbone se déplace et où finit celui que nous libérons en brûlant des combustibles fossiles.',
  nowHeading: 'Le carbone dans l’air aujourd’hui',
  loading: 'Lecture des mesures de CO₂ de la NOAA…',
  failed: 'Les mesures de CO₂ de la NOAA n’ont pas pu être chargées pour le moment ; les chiffres ci-dessous sont des valeurs arrondies de long terme.',
  bigNumber: (g) => `${g} milliards de tonnes de carbone`,
  nowText: ({ ppm, month, year, extra, pct, preindustrial }) =>
    `C’est le carbone contenu dans ${ppm} ppm de CO₂, la moyenne mensuelle de la NOAA au Mauna Loa en ${month} ${year} : ${extra} milliards de tonnes, soit ${pct} de plus qu’avec les ${preindustrial} ppm d’avant l’ère industrielle.`,
  added: (g) =>
    ` Au cours des 12 derniers mois, l’air a gagné environ ${g} milliards de tonnes. L’humanité en ajoute environ 11 milliards de tonnes par an ; en moyenne, la moitié environ reste dans l’air, mais la part varie d’une année à l’autre avec El Niño, les incendies et la croissance des plantes.`,
  perPpm:
    '1 ppm de CO₂ contient environ 2,12 milliards de tonnes de carbone. Le Mauna Loa mesure un peu au-dessus de la moyenne mondiale. Plus sur [changement climatique](/fr/changement-climatique).',
  stores: {
    deep: ['Océan profond', 'carbone dissous, qui se mélange sur des siècles'],
    fossil: ['Réserves de combustibles fossiles', 'charbon, pétrole et gaz, qui mettent des millions d’années à se former'],
    soils: ['Sols et pergélisol', 'dont environ 1 400 GtC dans les sols gelés'],
    air: ['Atmosphère', 'sous forme de dioxyde de carbone ; environ 590 avant l’ère industrielle'],
    surface: ['Océan de surface', 'échange du carbone avec l’air chaque année'],
    plants: ['Végétation terrestre', 'surtout dans les forêts'],
  },
  airNoteLive: (ppm, month, year, before) =>
    `sous forme de dioxyde de carbone, ${ppm} ppm en ${month} ${year} ; environ ${before} avant l’ère industrielle`,
  about: 'environ ',
  storesHeading: 'Où le carbone est stocké',
  storesNote:
    'Les barres suivent une échelle en racine carrée pour que les petits réservoirs restent visibles. 1 GtC = 1 milliard de tonnes de carbone = 3,67 milliards de tonnes de CO₂.',
  flowsHeading: 'Où vont nos émissions chaque année',
  flows: [
    ['Combustion d’énergies fossiles et production de ciment', 'environ 10 GtC par an, ajoutées', 'Un flux à sens unique, des roches vers l’air : la principale cause de la hausse du CO₂.'],
    ['Changement d’usage des terres, surtout la déforestation', 'environ 1 GtC par an, ajoutée', 'Le carbone stocké dans les arbres et les sols est libéré.'],
    ['Absorbé par les océans', 'environ 3 GtC par an', 'L’eau de mer absorbe du CO₂, ce qui la rend plus acide.'],
    ['Absorbé par la végétation terrestre', 'environ 3 GtC par an', 'La croissance accrue grâce à plus de CO₂ et à des saisons plus longues absorbe une partie de nos émissions.'],
    ['Reste dans l’air', 'environ 5 GtC par an', 'À peu près la moitié de ce que nous émettons s’accumule dans l’atmosphère.'],
  ],
  movesHeading: 'Comment le carbone circule naturellement',
  processes: [
    ['Photosynthèse sur les terres', 'environ 120 à 140 GtC par an retirées de l’air', 'Les plantes transforment le CO₂ et l’eau en sucre grâce à la lumière du Soleil. Le plancton fait de même en mer, dans le cadre des échanges avec l’océan (ci-dessous).'],
    ['Respiration, décomposition et feux', 'presque autant en retour', 'Plantes, animaux et microbes du sol dégradent les sucres pour en tirer de l’énergie, et les incendies les brûlent, ce qui renvoie du CO₂ dans l’air.'],
    ['Échanges avec l’océan', 'environ 80 GtC par an dans chaque sens', 'Le CO₂ se dissout dans l’eau froide de surface et s’échappe de l’eau chaude. Les eaux qui plongent et le plancton mort emportent du carbone vers l’océan profond.'],
    ['Fleuves', 'environ 1 GtC par an vers la mer', 'La pluie entraîne le carbone des sols et des roches vers les cours d’eau, puis vers l’océan.'],
    ['Altération des roches', 'environ 0,3 GtC par an retirées de l’air', 'La pluie, un peu acide à cause du CO₂, dissout lentement les roches ; le carbone finit en calcaire au fond des mers.'],
    ['Enfouissement dans les sédiments', 'environ 0,2 GtC par an', 'Coquilles et plancton mort se déposent au fond des mers et deviennent, en des millions d’années, calcaire, charbon, pétrole et gaz.'],
    ['Volcans', 'environ 0,1 GtC par an vers l’air', 'Du carbone venu des profondeurs de la Terre ressort : environ 1 % de ce que l’humanité émet aujourd’hui.'],
  ],
  cyclesHeading: 'Cycles rapides et cycles lents',
  cycles: [
    'Chaque année, les plantes et les océans échangent environ 200 GtC avec l’air : les flux naturels sont bien plus grands que nos émissions, mais ils étaient presque à l’équilibre. Nos quelque 10 GtC supplémentaires par an rompent cet équilibre, et le lent cycle géologique qui ramènerait le carbone dans les roches prend des dizaines de milliers d’années. C’est pourquoi le dioxyde de carbone dans l’air est passé d’environ 280 parties par million avant l’ère industrielle à plus de 420 aujourd’hui.',
    'Le CO₂ en trop ne disparaît pas tout seul. L’océan et les plantes absorbent l’essentiel d’une émission en quelques siècles, mais selon les estimations du GIEC, 15 à 40 % restent dans l’air au bout de mille ans, jusqu’à ce que l’altération des roches les retire lentement.',
    'Voyez le tableau d’ensemble du climat sur [changement climatique](/fr/changement-climatique) et le cycle de l’eau sur [le cycle de l’eau (en anglais)](/water-cycle).',
  ],
  credit:
    'Chiffres arrondis d’après le groupe de travail I du sixième rapport du GIEC (figure 5.12) et le bilan annuel du Global Carbon Project ; les réservoirs comportent des incertitudes de 10 à 30 %. Flux naturels arrondis d’après le cinquième rapport du GIEC (figure 6.1) et le sixième. Carbone actuel dans l’air d’après la série mensuelle du Mauna Loa du Global Monitoring Laboratory de la NOAA.',
};

export const CARBON_CYCLE_MESSAGES: Record<Locale, CarbonCycleMessages> = { en, es, pt, de, fr };
