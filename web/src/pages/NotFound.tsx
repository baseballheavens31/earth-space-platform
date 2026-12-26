import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePageTitle } from '../hooks/usePageTitle';

export default function NotFound() {
  usePageTitle('Page not found');
  // Dynamic addresses (an unknown earthquake ID, say) reach this page through the app shell with status 200:
  // tell search engines not to index it.
  useEffect(() => {
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex';
    document.head.appendChild(m);
    return () => m.remove();
  }, []);
  return (
    <div className="max-w-3xl pt-6">
      <div className="paper relative h-28" aria-hidden="true">
        <div className="paper-baseline" />
      </div>
      <h1 className="mt-8 text-4xl leading-tight sm:text-6xl">Nothing recorded at this address.</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">The page may have moved, or the address may be mistyped. These pages exist today:</p>
      <ul className="mt-6 space-y-3 text-lg">
        <li>
          <Link to="/earthquakes">Live earthquake monitor</Link>
        </li>
        <li>
          <Link to="/learn/magnitude">What is earthquake magnitude?</Link>
        </li>
        <li>
          <Link to="/coverage">What is covered today</Link>
        </li>
        <li>
          <Link to="/">Home</Link>
        </li>
      </ul>
    </div>
  );
}
