import { useEffect, useId, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

export interface MenuLink {
  to: string;
  label: string;
  hint: string;
}

export const EARTH_LINKS: MenuLink[] = [
  { to: '/earthquakes', label: 'Earthquakes', hint: 'Live worldwide, with magnitudes explained' },
  { to: '/severe-storms', label: 'Tornadoes and storms', hint: 'Warnings now and today’s storm reports' },
  { to: '/tsunamis', label: 'Tsunamis', hint: 'Warnings and latest bulletins' },
  { to: '/hurricanes', label: 'Hurricanes', hint: 'Storms being tracked now' },
  { to: '/oceans', label: 'Oceans', hint: 'Waves, wind and water temperature' },
  { to: '/drought', label: 'Drought', hint: 'Every state this week' },
  { to: '/volcanoes', label: 'Volcanoes', hint: 'US volcano alert levels and USGS notices' },
  { to: '/events', label: 'Natural events', hint: 'Wildfires, storms, eruptions and ice' },
  { to: '/wildlife', label: 'Wildlife near you', hint: 'Birds, plants and insects recorded nearby' },
  { to: '/light', label: 'Light and rainbows', hint: 'Golden hour, blue hour, rainbow times' },
  { to: '/magnetic-field', label: 'Magnetic field', hint: 'Where your compass really points' },
  { to: '/earth-from-space', label: 'Earth from space', hint: 'Satellite view of your place this week' },
  { to: '/climate', label: 'Climate and sea ice', hint: 'Carbon dioxide, temperature, polar ice' },
];

export const SPACE_LINKS: MenuLink[] = [
  { to: '/space-weather', label: 'Space weather', hint: 'Geomagnetic storms, aurora, solar wind' },
  { to: '/sky', label: 'Sun, Moon and planets', hint: 'Moon phase, sunrise, planets tonight' },
  { to: '/planets', label: 'The planets', hint: 'Distances now and best viewing dates' },
  { to: '/meteor-showers', label: 'Meteor showers', hint: 'Next peaks and the best time to look' },
  { to: '/eclipses', label: 'Eclipses', hint: 'Solar and lunar, and what you will see' },
  { to: '/launches', label: 'Rocket launches', hint: 'What is going up next, with countdowns' },
  { to: '/satellites', label: 'Space stations', hint: 'When to see the ISS and Tiangong' },
  { to: '/asteroids', label: 'Asteroids', hint: 'Close approaches in the next 60 days' },
];

/**
 * Disclosure menu (a button that shows a list of links), not an ARIA menu: links stay links,
 * Tab moves through them, Escape closes and returns focus to the button.
 */
export function NavMenu({ label, links, linkClass }: { label: string; links: MenuLink[]; linkClass: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  const active = links.some((l) => pathname.startsWith(l.to));

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={wrap}
      className="relative"
      onBlur={(e) => {
        if (!wrap.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={`${linkClass} inline-flex items-center gap-1 ${active ? 'text-text' : 'text-muted hover:text-text'}`}
        aria-current={active ? 'true' : undefined}
      >
        {label} <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <ul id={id} className="absolute left-0 top-full z-50 mt-2 w-80 rounded-md border border-border bg-surface p-2 shadow-lg">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                className={({ isActive }) => `block rounded-md px-3 py-2 no-underline hover:bg-surface-2 ${isActive ? 'bg-surface-2' : ''}`}
              >
                <span className="block font-medium text-text">{l.label}</span>
                <span className="block text-sm text-muted">{l.hint}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
