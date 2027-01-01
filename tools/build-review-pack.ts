/**
 * Writes docs/native-review.md: every safety and legal-sensitive text, English beside each translation, for a
 * native speaker to check before the translated pages go public. Rerun after changing any of these texts:
 *   npx tsx tools/build-review-pack.ts
 */
import { writeFileSync } from 'node:fs';
import { ECLIPSE_MESSAGES } from '../web/src/i18n/messages/eclipse';
import { COMMON_MESSAGES } from '../web/src/i18n/messages/common';
import { AURORA_MESSAGES } from '../web/src/i18n/messages/aurora';
import { QUAKE_MESSAGES } from '../web/src/i18n/messages/quakes';
import { HUB_MESSAGES } from '../web/src/i18n/messages/hub';
import { WIDGET_MESSAGES } from '../web/src/i18n/messages/widgets';
import { HURRICANE_MESSAGES } from '../web/src/i18n/messages/hurricanes';
import { CITY_EXONYMS } from '../web/src/i18n/cityNames';
import { ECLIPSE_2027_MESSAGES } from '../web/src/i18n/messages/eclipse2027';
import { SUPPORT_MESSAGES } from '../web/src/i18n/messages/support';
import { constellationName } from '../web/src/i18n/constellationNames';
import { T13_REVIEW } from '../web/src/i18n/batches/t13Review';
import { T12_REVIEW } from '../web/src/i18n/batches/t12.review';
import { T09_REVIEW } from '../web/src/i18n/batches/t09Messages';
import { T11_REVIEW } from '../web/src/i18n/batches/t11Review';
import { T07_REVIEW } from '../web/src/i18n/batches/t07.review';
import { T06_REVIEW } from '../web/src/i18n/batches/t06Review';
import { T05_REVIEW } from '../web/src/i18n/batches/t05Review';
import { T03_REVIEW } from '../web/src/i18n/batches/t03Review';
import { T01_REVIEW } from '../web/src/i18n/batches/t01Review';
import { X3_REVIEW } from '../web/src/i18n/batches/x3Review';
import { FEELS_LIKE_MESSAGES } from '../web/src/i18n/messages/feelsLike';
import { SKY_FAQ_WORDS } from '../web/src/i18n/messages/skyEventFaq';
import { FOSSIL_MESSAGES } from '../web/src/i18n/messages/fossils';

const LANGS = [
  ['es', 'Spanish'],
  ['pt', 'Brazilian Portuguese'],
  ['de', 'German'],
  ['fr', 'French'],
] as const;
type Item = { what: string; en: string | null; get: (l: (typeof LANGS)[number][0]) => string | null };

const items: Item[] = [
  { what: 'Eclipse: never look at the Sun', en: ECLIPSE_MESSAGES.en.safety1, get: (l) => ECLIPSE_MESSAGES[l].safety1 },
  { what: 'Eclipse: only during totality', en: ECLIPSE_MESSAGES.en.safetyTotal, get: (l) => ECLIPSE_MESSAGES[l].safetyTotal },
  {
    what: 'Eclipse: no safe moment (annular)',
    en: ECLIPSE_MESSAGES.en.safetyNoSafeMoment,
    get: (l) => ECLIPSE_MESSAGES[l].safetyNoSafeMoment,
  },
  { what: 'Eclipse: filters for optics', en: ECLIPSE_MESSAGES.en.safetyOptics, get: (l) => ECLIPSE_MESSAGES[l].safetyOptics },
  { what: 'Lunar eclipse: safe to watch', en: ECLIPSE_MESSAGES.en.lunarSafety, get: (l) => ECLIPSE_MESSAGES[l].lunarSafety },
  ...(['total', 'annular', 'partial', 'lunar'] as const).map((k) => ({
    what: `Eclipse page question “Is it safe to look?” (${k === 'lunar' ? 'lunar eclipse' : `${k} solar eclipse`})`,
    en: SKY_FAQ_WORDS.en.eSafeA(k),
    get: (l: (typeof LANGS)[number][0]) => SKY_FAQ_WORDS[l].eSafeA(k),
  })),
  { what: 'Shallow lunar eclipse: nothing to see by eye', en: SKY_FAQ_WORDS.en.eNoticeA(25), get: (l) => SKY_FAQ_WORDS[l].eNoticeA(25) },
  {
    what: 'Eclipse list pages: safety paragraph',
    en: null,
    get: (l) => (l === 'es' ? '(hand-written in web/src/pages/es/EsEclipsesPage.tsx)' : HUB_MESSAGES[l].safety.join(' ')),
  },
  { what: 'Widget: eclipse glasses line', en: WIDGET_MESSAGES.en.glasses, get: (l) => WIDGET_MESSAGES[l].glasses },
  {
    what: 'Earthquakes: what to do (civil protection)',
    en: null,
    get: (l) => (l === 'es' ? '(hand-written in web/src/pages/es/EsTerremotosPage.tsx)' : QUAKE_MESSAGES[l].read[1]!),
  },
  {
    what: 'Earthquakes: tsunami note',
    en: null,
    get: (l) => (l === 'es' ? 'zona oceánica: consulta los avisos de tsunami oficiales' : QUAKE_MESSAGES[l].tsunami),
  },
  {
    what: 'Hurricanes: follow the authorities (French only; Spanish is hand-written in EsHuracanesPage.tsx)',
    en: null,
    get: (l) =>
      l === 'fr'
        ? HURRICANE_MESSAGES.fr.safety
        : l === 'es'
          ? '(hand-written in web/src/pages/es/EsHuracanesPage.tsx)'
          : '(no hurricane page in this language)',
  },
  {
    what: 'Hurricanes: season and categories (French)',
    en: null,
    get: (l) => (l === 'fr' ? `${HURRICANE_MESSAGES.fr.noneOutOfSeason} ${HURRICANE_MESSAGES.fr.categories}` : '—'),
  },
  { what: '2027 eclipse: heat and travel advice', en: ECLIPSE_2027_MESSAGES.en.cautions.join(' '), get: (l) => ECLIPSE_2027_MESSAGES[l].cautions.join(' ') },
  { what: 'Eclipse: where to buy safe glasses', en: SUPPORT_MESSAGES.en.glasses, get: (l) => SUPPORT_MESSAGES[l].glasses },
  { what: 'Aurora: regional visibility', en: null, get: (l) => AURORA_MESSAGES[l].kpExplain },
  {
    what: 'Site: not an official warning system',
    en: COMMON_MESSAGES.en.chrome.disclaimer,
    get: (l) => COMMON_MESSAGES[l].chrome.disclaimer,
  },
  { what: 'Place picker: privacy', en: COMMON_MESSAGES.en.picker.privacy, get: (l) => COMMON_MESSAGES[l].picker.privacy },
  {
    what: 'Feels-like: frostbite bands (30, 10, 5 minutes)',
    en: [FEELS_LIKE_MESSAGES.en.cold.frost30, FEELS_LIKE_MESSAGES.en.cold.frost10, FEELS_LIKE_MESSAGES.en.cold.frost5, FEELS_LIKE_MESSAGES.en.nowNoFrost].join(' '),
    get: (l) => [FEELS_LIKE_MESSAGES[l].cold.frost30, FEELS_LIKE_MESSAGES[l].cold.frost10, FEELS_LIKE_MESSAGES[l].cold.frost5, FEELS_LIKE_MESSAGES[l].nowNoFrost].join(' '),
  },
  { what: 'Feels-like: frostbite chart note', en: FEELS_LIKE_MESSAGES.en.nwsNote, get: (l) => FEELS_LIKE_MESSAGES[l].nwsNote },
  ...FEELS_LIKE_MESSAGES.en.safety.map((en, i) => ({
    what: `Feels-like: cold safety (${['frostbite', 'hypothermia', 'while waiting for help', 'when to get medical help'][i]})`,
    en,
    get: (l: (typeof LANGS)[number][0]) => FEELS_LIKE_MESSAGES[l].safety[i] ?? null,
  })),
  // translation batches
  {
    what: 'Fossils: collecting rule at each public site (look only, guided, loose finds, allowed, paid dig, permit)',
    en: Object.values(FOSSIL_MESSAGES.en.sites.short).map((x, i) => `${x}: ${Object.values(FOSSIL_MESSAGES.en.sites.rule)[i]}`).join(' '),
    get: (l) => Object.values(FOSSIL_MESSAGES[l].sites.short).map((x, i) => `${x}: ${Object.values(FOSSIL_MESSAGES[l].sites.rule)[i]}`).join(' '),
  },
  { what: 'Fossils: illegal in US national parks; check the official page', en: FOSSIL_MESSAGES.en.sites.note, get: (l) => FOSSIL_MESSAGES[l].sites.note },
  ...T13_REVIEW,
  ...T12_REVIEW,
  ...T09_REVIEW,
  ...T11_REVIEW,
  ...T07_REVIEW,
  ...T06_REVIEW,
  ...T05_REVIEW,
  ...T03_REVIEW,
  ...T01_REVIEW,
  ...X3_REVIEW,
];

const esc = (s: string) => s.replace(/\|/g, '\\|');
let md = `# Native and legal review pack\n\nGenerated by \`tools/build-review-pack.ts\` from the live text files; rerun it after any change. Each text is used on public pages once the site goes live. Safety and legal texts first: a reader may act on them.\n\nFor each language, check that the wording is natural, correct for the audience (neutral Spanish for Mexico, Spain and US Hispanics; Brazilian Portuguese), and says exactly what the English says, no more and no less. Mark changes directly in the text files under \`web/src/i18n/messages/\` or send them back as a list.\n\n`;
for (const it of items) {
  md += `## ${it.what}\n\n`;
  if (it.en) md += `**English:** ${it.en}\n\n`;
  md += `| Language | Text | Reviewed |\n| --- | --- | --- |\n`;
  for (const [l, name] of LANGS) md += `| ${name} | ${esc(it.get(l) ?? '')} | ☐ |\n`;
  md += '\n';
}
md += `## Also to review (not safety)\n\nMeteor shower and comet names (\`messages/meteors.ts\`), Moon phase names (\`messages/widgets.ts\`), Moon page text (\`messages/moon.ts\`), eclipse notes per country (\`messages/hub.ts\`), and the privacy, terms and about pages (\`messages/legal.ts\`), which need a lawyer as well; each translation says the English version applies.\n`;
md += `\n## City names (not safety, but what people search for)\n\nCity names that differ from English, in \`web/src/i18n/cityNames.ts\`. Check that each is the name a reader would type into a search engine; names not listed stay as in English.\n\n`;
for (const [l, name] of LANGS) {
  const list = Object.entries(CITY_EXONYMS[l] ?? {}).map(([en, x]) => `${en} → ${x}`);
  md += `**${name}** (${list.length}): ${list.join('; ')}\n\n`;
}
const ABBR = 'And Ant Aps Aqr Aql Ara Ari Aur Boo Cae Cam Cnc CVn CMa CMi Cap Car Cas Cen Cep Cet Cha Cir Col Com CrA CrB Crv Crt Cru Cyg Del Dor Dra Equ Eri For Gem Gru Her Hor Hya Hyi Ind Lac Leo LMi Lep Lib Lup Lyn Lyr Men Mic Mon Mus Nor Oct Oph Ori Pav Peg Per Phe Pic Psc PsA Pup Pyx Ret Sge Sgr Sco Scl Sct Ser Sex Tau Tel Tri TrA Tuc UMa UMi Vel Vir Vol Vul'.split(' ');
md += `## Constellation names\n\nThe usual name of each of the 88 constellations, in \`web/src/i18n/constellationNames.ts\` (IAU abbreviation → name).\n\n`;
for (const [l, name] of LANGS) md += `**${name}:** ${ABBR.map((a) => `${a} ${constellationName(a, l)}`).join('; ')}\n\n`;
writeFileSync('docs/native-review.md', md);
console.log(`docs/native-review.md: ${items.length} texts x ${LANGS.length} languages`);
