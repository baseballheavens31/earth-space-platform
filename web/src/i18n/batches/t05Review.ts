/** Translation batch t05: safety texts for the native-review pack (tools/build-review-pack.ts). */
import { ISS_TRANSITS_MESSAGES } from '../messages/issTransits';
import { MAGNITUDE_MESSAGES } from '../messages/magnitude';

type L = 'es' | 'pt' | 'de' | 'fr';
const term = (l: L | 'en', slug: string) => {
  const t = MAGNITUDE_MESSAGES[l === 'en' ? 'es' : l].terms.find((x) => x.slug === slug)!;
  return `${t.quick} ${t.detail}`;
};

export const T05_REVIEW: { what: string; en: string | null; get: (l: L) => string | null }[] = [
  { what: 'ISS transits: never look at the Sun', en: ISS_TRANSITS_MESSAGES.en.safety, get: (l) => ISS_TRANSITS_MESSAGES[l].safety },
  {
    what: 'ISS transits FAQ: photographing a solar transit',
    en: 'With a camera and a proper solar filter, a fast shutter and burst mode started a few seconds before the predicted time. Never look at the Sun without a certified filter.',
    get: (l) => ISS_TRANSITS_MESSAGES[l].faq[1]!.a,
  },
  {
    what: 'Earthquake magnitude: tsunami flag',
    en: 'A flag meaning the earthquake was in an ocean region and large enough that tsunami warning centres should be consulted. It does not mean a tsunami happened or will happen. The flag in the USGS data is only a pointer to official tsunami guidance. For tsunami information, follow the official warning centres (for example the NOAA Tsunami Warning Centers) and local emergency management.',
    get: (l) => term(l, 'tsunami-flag'),
  },
  {
    what: 'Earthquake magnitude: tsunami',
    en: 'A series of ocean waves, usually set off by an undersea earthquake, that can flood coasts far inland. The first wave is often not the largest, and danger can last for hours. Strong shaking at the coast, or the sea pulling back unusually far, is a natural warning to move to high ground at once.',
    get: (l) => term(l, 'tsunami'),
  },
];
