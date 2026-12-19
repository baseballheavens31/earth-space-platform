import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { CITIES, countryName } from '../lib/cities';

export default function CitiesPage() {
  usePageTitle('Sunrise, sunset and moon phase by city');
  const [q, setQ] = useState('');
  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = CITIES.filter(
      (c) => !needle || c.name.toLowerCase().includes(needle) || countryName(c.country).toLowerCase().includes(needle) || (c.region ?? '').toLowerCase() === needle,
    );
    const m = new Map<string, typeof list>();
    for (const c of list) {
      const k = countryName(c.country);
      m.set(k, [...(m.get(k) ?? []), c]);
    }
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [q]);
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Cities' }]}
        title="Sun, Moon and sky by city"
        lede={`Sunrise, sunset, day length through the year, the Moon and the next eclipses for ${CITIES.length} cities. Not on the list? Every tool on this site also works for any place you choose.`}
      />
      <label className="block max-w-sm text-sm">
        <span className="text-muted">Find a city or country</span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base"
          placeholder="e.g. Chicago, Japan"
        />
      </label>
      <div className="mt-8 columns-1 gap-10 sm:columns-2 lg:columns-3">
        {groups.map(([country, list]) => (
          <section key={country} className="mb-6 break-inside-avoid">
            <h2 className="font-display text-xl">{country}</h2>
            <ul className="mt-1 list-none p-0">
              {list
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((c) => (
                  <li key={c.slug}>
                    <Link to={`/cities/${c.slug}`}>{c.name}</Link>
                    {c.region && <span className="text-sm text-muted">, {c.region}</span>}
                  </li>
                ))}
            </ul>
          </section>
        ))}
        {groups.length === 0 && <p>No city matches. Try a country name.</p>}
      </div>
      <p className="mt-10 text-sm text-muted">
        City locations from <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">GeoNames</a> (CC BY 4.0). Or{' '}
        <Link to="/sky">use your own location</Link>.
      </p>
    </div>
  );
}
