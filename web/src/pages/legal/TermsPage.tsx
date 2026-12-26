import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { usePageTitle } from '../../hooks/usePageTitle';
import { ContactLine, Section, Updated } from './LegalShared';

export default function TermsPage() {
  usePageTitle('Terms of use');
  return (
    <article>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Terms of use' }]}
        title="Terms of use"
        lede="The site is free to use. These terms explain what you can rely on it for, and what you cannot."
      />

      <Section id="warnings" title="Not an official warning service">
        <p className="font-medium">
          This site is not a warning system. In an emergency, follow your local authorities and your national weather, geological and civil
          protection services.
        </p>
        <p>
          Pages summarise data published by agencies such as USGS, NOAA, NASA and the National Weather Service, and calculations made from
          it. Data can arrive late, change after it is published, or stop. Alerts can be delayed or not arrive. Never decide whether you are
          safe from this site alone.
        </p>
      </Section>

      <Section id="accuracy" title="Accuracy">
        <p>
          We work to show the data correctly and to say how fresh it is and where it comes from. The site is still provided as it is,
          without any promise that it is complete, correct, available or fit for a particular purpose. To the extent the law allows, we are
          not liable for loss or harm from using it or relying on it.
        </p>
        <p>
          Eclipse pages give safety advice for watching the Sun. Follow it, and the instructions that come with any eclipse glasses or
          filter you use.
        </p>
      </Section>

      <Section id="data" title="Data and credits">
        <p>
          The data belongs to its publishers and is used under their terms; each page credits its sources, and the{' '}
          <Link to="/methodology">sources page</Link> lists them all. Map data is © OpenStreetMap contributors. The site’s own text, design
          and code are ours.
        </p>
      </Section>

      <Section id="use" title="Using the site">
        <p>
          You may use the site and link to any page. You may place the <Link to="/widgets">widgets</Link> on your own website for free, as
          long as you keep the credit link they carry. Please do not copy the site wholesale, present it as your own, or send automated
          traffic heavy enough to slow it down for others.
        </p>
      </Section>

      <Section id="changes" title="Changes">
        <p>We may change these terms. The date below shows the latest version.</p>
        <ContactLine before="Questions or corrections: write to" />
      </Section>
      <Updated />
    </article>
  );
}
