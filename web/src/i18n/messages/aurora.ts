/** Aurora forecast page for Spanish, Portuguese, German and French (paired with the English space weather page). */
type AuroraLocale = 'es' | 'pt' | 'de' | 'fr';

const es = {
  title: 'Auroras hoy: probabilidad de verlas desde tu ubicación',
  crumb: 'Auroras',
  lede: 'La probabilidad de ver una aurora esta noche donde estás, según el modelo OVATION de la NOAA, y cómo está el campo magnético de la Tierra ahora y en los próximos tres días.',
  chanceHeading: (place: string) => `Probabilidad de aurora: ${place}`,
  forecastFor: (time: string) => `Pronóstico para las ${time} aproximadamente, del modelo OVATION de la NOAA. La aurora solo se ve de noche y con el cielo despejado.`,
  kpHeading: 'Actividad geomagnética',
  kpNow: (kp: string, word: string) => `El índice Kp más reciente es ${kp}: el campo magnético está ${word}.`,
  kpPeak: (kp: string, day: string) => `El pronóstico de la NOAA llega a un Kp de ${kp} el ${day}.`,
  words: { quiet: 'en calma', unsettled: 'algo agitado', active: 'activo, justo por debajo del nivel de tormenta', storm: (g: number) => `en nivel de tormenta (G${g})` },
  kpExplain:
    'El índice Kp va de 0 a 9 y mide cuánto se agita el campo magnético de la Tierra. Con Kp 5 o más hay tormenta geomagnética y las auroras bajan hacia latitudes medias; con Kp 7 o más pueden verse en lugares donde son raras.',
  tipsHeading: 'Cómo ver una aurora',
  tips: [
    'Busca un lugar oscuro con vista despejada hacia el polo: el norte en el hemisferio norte, el sur en el hemisferio sur.',
    'La mejor hora suele ser entre las 22:00 y las 2:00, hora local.',
    'Las cámaras de los móviles captan más color que el ojo: una foto de unos segundos puede mostrar una aurora débil.',
  ],
  credit: 'Pronóstico de auroras e índice Kp del Centro de Predicción del Clima Espacial de la NOAA.',
  loading: 'Cargando el pronóstico…',
  error: 'No se pudo cargar el pronóstico.',
};

export type AuroraMessages = typeof es;

const pt: AuroraMessages = {
  title: 'Auroras hoje: chance de ver da sua localização',
  crumb: 'Auroras',
  lede: 'A chance de ver uma aurora esta noite onde você está, pelo modelo OVATION da NOAA, e como está o campo magnético da Terra agora e nos próximos três dias.',
  chanceHeading: (place) => `Chance de aurora: ${place}`,
  forecastFor: (time) => `Previsão para cerca de ${time}, do modelo OVATION da NOAA. A aurora só aparece à noite e com céu limpo.`,
  kpHeading: 'Atividade geomagnética',
  kpNow: (kp, word) => `O índice Kp mais recente é ${kp}: o campo magnético está ${word}.`,
  kpPeak: (kp, day) => `A previsão da NOAA chega a Kp ${kp} em ${day}.`,
  words: { quiet: 'calmo', unsettled: 'um pouco agitado', active: 'ativo, logo abaixo do nível de tempestade', storm: (g) => `em nível de tempestade (G${g})` },
  kpExplain:
    'O índice Kp vai de 0 a 9 e mede o quanto o campo magnético da Terra está agitado. Com Kp 5 ou mais há tempestade geomagnética e as auroras descem para latitudes médias. No Brasil elas praticamente nunca são visíveis; quem quer ver precisa viajar para o extremo sul da América do Sul ou para o norte da Europa e da América do Norte.',
  tipsHeading: 'Como ver uma aurora',
  tips: [
    'Procure um lugar escuro com vista livre na direção do polo: o norte no Hemisfério Norte, o sul no Hemisfério Sul.',
    'O melhor horário costuma ser entre 22h e 2h, horário local.',
    'A câmera do celular capta mais cor que o olho: uma foto de alguns segundos pode revelar uma aurora fraca.',
  ],
  credit: 'Previsão de auroras e índice Kp do Centro de Previsão do Clima Espacial da NOAA.',
  loading: 'Carregando a previsão…',
  error: 'Não foi possível carregar a previsão.',
};

const de: AuroraMessages = {
  title: 'Polarlicht-Vorhersage: Chance für Ihren Ort heute',
  crumb: 'Polarlicht',
  lede: 'Wie wahrscheinlich heute Nacht Polarlicht an Ihrem Ort ist, nach dem OVATION-Modell der NOAA, und wie unruhig das Erdmagnetfeld jetzt und in den nächsten drei Tagen ist.',
  chanceHeading: (place) => `Polarlicht-Chance: ${place}`,
  forecastFor: (time) => `Vorhersage für etwa ${time}, aus dem OVATION-Modell der NOAA. Polarlicht ist nur nachts bei klarem Himmel zu sehen.`,
  kpHeading: 'Geomagnetische Aktivität',
  kpNow: (kp, word) => `Der neueste Kp-Index ist ${kp}: Das Magnetfeld ist ${word}.`,
  kpPeak: (kp, day) => `Die Vorhersage der NOAA erreicht Kp ${kp} am ${day}.`,
  words: { quiet: 'ruhig', unsettled: 'leicht unruhig', active: 'aktiv, knapp unter Sturmniveau', storm: (g) => `auf Sturmniveau (G${g})` },
  kpExplain:
    'Der Kp-Index reicht von 0 bis 9 und misst, wie stark das Erdmagnetfeld gestört ist. Ab Kp 5 herrscht ein geomagnetischer Sturm und Polarlichter reichen in mittlere Breiten; in Norddeutschland sind sie dann manchmal tief am Nordhorizont zu sehen, ab Kp 7 auch weiter südlich.',
  tipsHeading: 'So sehen Sie Polarlicht',
  tips: [
    'Suchen Sie sich einen dunklen Ort mit freiem Blick nach Norden (auf der Südhalbkugel nach Süden).',
    'Die beste Zeit liegt meist zwischen 22 und 2 Uhr Ortszeit.',
    'Handykameras sehen mehr Farbe als das Auge: Eine Aufnahme von einigen Sekunden kann schwaches Polarlicht zeigen.',
  ],
  credit: 'Polarlichtvorhersage und Kp-Index vom Space Weather Prediction Center der NOAA.',
  loading: 'Vorhersage wird geladen …',
  error: 'Die Vorhersage konnte nicht geladen werden.',
};

const fr: AuroraMessages = {
  title: 'Aurores boréales : probabilité ce soir chez vous',
  crumb: 'Aurores',
  lede: 'La probabilité de voir une aurore ce soir là où vous êtes, d’après le modèle OVATION de la NOAA, et l’état du champ magnétique terrestre maintenant et pour les trois prochains jours.',
  chanceHeading: (place) => `Probabilité d’aurore : ${place}`,
  forecastFor: (time) => `Prévision pour ${time} environ, d’après le modèle OVATION de la NOAA. Une aurore ne se voit que la nuit, par ciel dégagé.`,
  kpHeading: 'Activité géomagnétique',
  kpNow: (kp, word) => `Le dernier indice Kp est de ${kp} : le champ magnétique est ${word}.`,
  kpPeak: (kp, day) => `La prévision de la NOAA atteint Kp ${kp} le ${day}.`,
  words: { quiet: 'calme', unsettled: 'un peu agité', active: 'actif, juste sous le niveau de tempête', storm: (g) => `au niveau de tempête (G${g})` },
  kpExplain:
    'L’indice Kp va de 0 à 9 et mesure à quel point le champ magnétique terrestre est perturbé. À partir de Kp 5, c’est une tempête géomagnétique et les aurores descendent vers les latitudes moyennes ; dans le nord de la France, on ne les voit que rarement, basses sur l’horizon nord, en général à partir de Kp 7.',
  tipsHeading: 'Comment voir une aurore',
  tips: [
    'Trouvez un endroit sombre avec une vue dégagée vers le pôle : le nord dans l’hémisphère Nord, le sud dans l’hémisphère Sud.',
    'Le meilleur moment se situe souvent entre 22 h et 2 h, heure locale.',
    'L’appareil photo du téléphone voit plus de couleurs que l’œil : une pose de quelques secondes peut révéler une aurore faible.',
  ],
  credit: 'Prévision des aurores et indice Kp du Space Weather Prediction Center de la NOAA.',
  loading: 'Chargement de la prévision…',
  error: 'Impossible de charger la prévision.',
};

export const AURORA_MESSAGES: Record<AuroraLocale, AuroraMessages> = { es, pt, de, fr };
export const isAuroraLocale = (l: string): l is AuroraLocale => l in AURORA_MESSAGES;
