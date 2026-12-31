/** Webb's four science instruments, in plain words (from NASA and ESA mission pages, our own wording). */
export const WEBB_INSTRUMENTS = {
  NIRCam: { full: 'Near-Infrared Camera', range: '0.6 to 5 microns', what: 'Webb’s main camera: sharp pictures of galaxies, star clusters and the glowing edges of nebulae.' },
  MIRI: { full: 'Mid-Infrared Instrument', range: '5 to 28 microns', what: 'Sees warm dust and cool gas, so nebulae look smoky and stars fade; kept colder than any other instrument.' },
  NIRSpec: { full: 'Near-Infrared Spectrograph', range: '0.6 to 5 microns', what: 'Splits light into its colours to measure what distant galaxies and planet atmospheres are made of.' },
  NIRISS: { full: 'Near-Infrared Imager and Slitless Spectrograph', range: '0.8 to 5 microns', what: 'Studies exoplanet atmospheres and very bright objects; built by the Canadian Space Agency with the guidance sensor.' },
} as const;

export type WebbInstrument = keyof typeof WEBB_INSTRUMENTS;

/** Instruments named in an ESA/Webb release title, e.g. "Cat’s Paw Nebula (NIRCam and MIRI image)". */
export function instrumentsIn(title: string): WebbInstrument[] {
  const out: WebbInstrument[] = [];
  for (const k of Object.keys(WEBB_INSTRUMENTS) as WebbInstrument[]) if (new RegExp(`\\b${k}\\b`, 'i').test(title)) out.push(k);
  return out;
}

/** Webb's launch, 25 December 2021 at 12:20 UTC (Ariane 5 from Kourou). */
export const WEBB_LAUNCH = Date.UTC(2021, 11, 25, 12, 20);
/** First full-colour science images released 12 July 2022. */
export const WEBB_FIRST_IMAGES = Date.UTC(2022, 6, 12);

/** Whole days between two moments. */
export const wholeDays = (from: number, to: number) => Math.floor((to - from) / 86_400_000);
