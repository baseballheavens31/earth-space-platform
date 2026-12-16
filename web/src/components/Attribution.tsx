import { Link } from 'react-router-dom';

export function UsgsAttribution({ className = '' }: { className?: string }) {
  return (
    <p className={`text-sm text-muted ${className}`}>
      Earthquake data:{' '}
      <a href="https://earthquake.usgs.gov/" target="_blank" rel="noreferrer">
        U.S. Geological Survey, Earthquake Hazards Program
      </a>
      . Magnitudes, locations and depths are estimates and can change as events are reviewed. This site is not an official warning system.
      See <Link to="/methodology">sources and methodology</Link>.
    </p>
  );
}
