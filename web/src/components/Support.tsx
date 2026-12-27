import affiliate from '../data/affiliate.json';
import { useI18n } from '../i18n/useLocale';
import { AAS_SOLAR_FILTERS_URL, SUPPORT_MESSAGES } from '../i18n/messages/support';

interface Item {
  topic: string;
  name: string;
  url: string;
  note?: string;
}
const ITEMS = (affiliate.items as Item[]).filter((i) => /^https:\/\//.test(i.url));
export const hasAffiliate = (topic?: string) => ITEMS.some((i) => !topic || i.topic === topic);

/** Where to buy safe eclipse glasses: the AAS list (no commission). */
export function EclipseGlasses() {
  const { locale } = useI18n();
  const m = SUPPORT_MESSAGES[locale];
  return (
    <section aria-labelledby="glasses" className="mt-8 max-w-prose">
      <h3 id="glasses" className="text-xl">
        {m.glassesHeading}
      </h3>
      <p className="mt-2">
        {m.glasses}{' '}
        <a href={AAS_SOLAR_FILTERS_URL} rel="noopener" hrefLang="en">
          {m.glassesLink}
        </a>
        .
      </p>
    </section>
  );
}

/** Affiliate links for a topic, with the disclosure; renders nothing until data/affiliate.json has items. */
export function GearPicks({ topic }: { topic: string }) {
  const { locale } = useI18n();
  const m = SUPPORT_MESSAGES[locale];
  const items = ITEMS.filter((i) => i.topic === topic);
  if (!items.length) return null;
  return (
    <section aria-labelledby={`gear-${topic}`} className="mt-8 max-w-prose rounded-xl border border-border bg-surface px-5 py-4">
      <h3 id={`gear-${topic}`} className="text-xl">
        {m.gearHeading}
      </h3>
      <ul className="mt-2 list-none space-y-2 p-0">
        {items.map((i) => (
          <li key={i.url}>
            <a href={i.url} rel="sponsored nofollow noopener" target="_blank">
              {i.name}
            </a>
            {i.note && <span className="block text-sm text-muted">{i.note}</span>}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted">{m.disclosure}</p>
    </section>
  );
}
