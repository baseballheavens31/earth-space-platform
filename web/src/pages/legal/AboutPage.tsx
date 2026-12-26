import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { usePageTitle } from '../../hooks/usePageTitle';
import { ContactLine, Section } from './LegalShared';

export default function AboutPage() {
  usePageTitle('About this site');
  return (
    <article>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'About' }]}
        title="About this site"
        lede="What is happening on Earth and in the sky right now, for the place you care about, explained in plain language."
      />

      <Section id="what" title="What it is">
        <p>
          The site brings together live data that is public but scattered across dozens of agency websites: earthquakes, storms and
          warnings, the aurora, the Moon and planets, eclipses, rivers, wildfires, air, ice and climate records. Each page answers a plain
          question, such as “will I see the aurora tonight?” or “how strong was that earthquake?”, and shows where the answer comes from and
          how fresh it is.
        </p>
        <p>It is free, with no accounts, no ads and no tracking.</p>
      </Section>

      <Section id="independent" title="Independent">
        <p>
          The site is independent. It is not run by, or affiliated with, NASA, NOAA, USGS, the National Weather Service or any other agency,
          though it relies on their work and credits it on every page. It is not an official warning service: in an emergency, follow your
          local authorities.
        </p>
      </Section>

      <Section id="how" title="How it is made">
        <p>
          Live data is read from the agencies that publish it. Sky events are calculated with astronomy-engine, an open-source astronomy
          library. Where a page shows a copy of data rather than the live feed, it says how old the copy is. The{' '}
          <Link to="/methodology">sources and methodology</Link> page has the details, and <Link to="/coverage">what is covered</Link> lists
          every page.
        </p>
        <p>
          Some pages are also in Spanish, Portuguese, German and French. Translated safety advice is checked by native speakers before those
          pages are listed in search engines.
        </p>
      </Section>

      <Section id="contact" title="Corrections">
        <p>If something looks wrong, it may be the data or it may be us. Either way, we want to know.</p>
        <ContactLine before="Write to" />
      </Section>
    </article>
  );
}
