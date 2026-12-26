import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { usePageTitle } from '../../hooks/usePageTitle';
import { ContactLine, Section, Updated } from './LegalShared';

/** What the site collects, written from what the code actually does. Keep it in step with the code. */
export default function PrivacyPage() {
  usePageTitle('Privacy');
  return (
    <article>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Privacy' }]}
        title="Privacy"
        lede="This site has no accounts, no ads and no tracking. Here is everything it does with information about you, and how to remove it."
      />

      <Section id="short" title="In short">
        <ul className="list-disc space-y-2 pl-6">
          <li>We do not ask for your name or email, and there is nothing to sign up for.</li>
          <li>We use no analytics, advertising or tracking cookies, and we do not sell or share personal information.</li>
          <li>Your location is used to work out what a page shows. It is kept on your device, except when you turn on alerts.</li>
          <li>If you turn on alerts, we keep the place you chose (rounded to about 1 km) until you turn them off.</li>
        </ul>
      </Section>

      <Section id="location" title="Your location">
        <p>
          Many pages work for a place: sunrise times, the aurora chance, nearby earthquakes, the forecast. You can pick a city, type
          coordinates or let your browser share your location. Your browser asks you first, and you can say no and still use every page by
          choosing a city.
        </p>
        <p>
          The calculations (sunrise, Moon, planets, eclipses) run in your browser. For live data, your browser sends the coordinates to the
          data source to ask for that place: for example the US National Weather Service for a forecast, or USGS for nearby earthquakes. A
          few lookups (the aurora chance, nearby tide stations, air quality) go through this site’s own server, which answers them without
          storing the coordinates.
        </p>
      </Section>

      <Section id="device" title="What stays on your device">
        <p>
          The site saves a few settings in your browser’s storage so they are there next time: your light or dark theme, places you saved,
          and your recent searches. They never leave your device. Clearing your browser’s site data removes them.
        </p>
      </Section>

      <Section id="alerts" title="Alerts">
        <p>
          <Link to="/alerts">Alerts</Link> are optional. If you turn them on, our server keeps: the place you chose, rounded to about 1 km,
          and its name; which alerts you picked; and the anonymous delivery address your browser creates for notifications. It also logs
          which alerts it sent, so it does not send the same one twice. There is no name, email or account attached.
        </p>
        <p>
          Notifications travel through your browser maker’s push service (for example Google, Mozilla or Apple), as all web notifications
          do. Turning alerts off on the alerts page deletes everything above from our server straight away. If your browser stops accepting
          notifications, we delete the subscription the next time a delivery fails.
        </p>
      </Section>

      <Section id="others" title="Other services your browser talks to">
        <p>
          Live data comes straight from its publishers, mostly US government agencies such as USGS, NOAA, NASA and the National Weather
          Service, and maps come from OpenFreeMap. When a page loads their data, your browser connects to them, so they see your IP address
          like any website you visit, under their own privacy policies. The <Link to="/methodology">sources page</Link> lists them.
        </p>
        <p>
          The site is hosted by Vercel and its database runs on Supabase. Like all web hosts, they keep short-lived server logs, which
          include IP addresses, for security and to keep the service running.
        </p>
        <p>Widgets you place on your own site load from this site and work the same way: they keep nothing about your visitors.</p>
      </Section>

      <Section id="children" title="Children">
        <p>The site is for a general audience and does not knowingly collect personal information from anyone, including children.</p>
      </Section>

      <Section id="changes" title="Changes and questions">
        <p>If what the site collects ever changes, this page will change first, with a new date below.</p>
        <ContactLine before="Questions about privacy, or a request about your data: write to" />
      </Section>
      <Updated />
    </article>
  );
}
