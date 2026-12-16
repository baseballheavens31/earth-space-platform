import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { LoadingBlock } from './components/States';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import EarthquakesPage from './pages/EarthquakesPage';
import EarthquakeEventPage from './pages/EarthquakeEventPage';
import MagnitudeLearnPage from './pages/MagnitudeLearnPage';
import CoveragePage from './pages/CoveragePage';
import MethodologyPage from './pages/MethodologyPage';
import SpaceWeatherPage from './pages/SpaceWeatherPage';
import NotFound from './pages/NotFound';

// Astronomy maths is large; only the Sky page pays for it.
const SkyPage = lazy(() => import('./pages/SkyPage'));
const AsteroidsPage = lazy(() => import('./pages/AsteroidsPage'));
const SatellitesPage = lazy(() => import('./pages/SatellitesPage'));
const EventsPage = lazy(() => import('./pages/EventsPage'));
const PlacePage = lazy(() => import('./pages/PlacePage'));
const ClimatePage = lazy(() => import('./pages/ClimatePage'));

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="earthquakes" element={<EarthquakesPage />} />
        <Route path="earthquakes/:id" element={<EarthquakeEventPage />} />
        <Route path="learn/magnitude" element={<MagnitudeLearnPage />} />
        <Route path="space-weather" element={<SpaceWeatherPage />} />
        <Route
          path="events"
          element={
            <Suspense fallback={<LoadingBlock className="mt-6" label="Loading…" />}>
              <EventsPage />
            </Suspense>
          }
        />
        <Route
          path="climate"
          element={
            <Suspense fallback={<LoadingBlock className="mt-6" label="Loading…" />}>
              <ClimatePage />
            </Suspense>
          }
        />
        <Route
          path="place"
          element={
            <Suspense fallback={<LoadingBlock className="mt-6" label="Loading…" />}>
              <PlacePage />
            </Suspense>
          }
        />
        <Route
          path="asteroids"
          element={
            <Suspense fallback={<LoadingBlock className="mt-6" label="Loading…" />}>
              <AsteroidsPage />
            </Suspense>
          }
        />
        <Route
          path="satellites"
          element={
            <Suspense fallback={<LoadingBlock className="mt-6" label="Loading the pass calculator…" />}>
              <SatellitesPage />
            </Suspense>
          }
        />
        <Route
          path="sky"
          element={
            <Suspense fallback={<LoadingBlock className="mt-6" label="Loading the sky calculator…" />}>
              <SkyPage />
            </Suspense>
          }
        />
        <Route path="coverage" element={<CoveragePage />} />
        <Route path="methodology" element={<MethodologyPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
