import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import EarthquakesPage from './pages/EarthquakesPage';
import EarthquakeEventPage from './pages/EarthquakeEventPage';
import MagnitudeLearnPage from './pages/MagnitudeLearnPage';
import CoveragePage from './pages/CoveragePage';
import MethodologyPage from './pages/MethodologyPage';
import SpaceWeatherPage from './pages/SpaceWeatherPage';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="earthquakes" element={<EarthquakesPage />} />
        <Route path="earthquakes/:id" element={<EarthquakeEventPage />} />
        <Route path="learn/magnitude" element={<MagnitudeLearnPage />} />
        <Route path="space-weather" element={<SpaceWeatherPage />} />
        <Route path="coverage" element={<CoveragePage />} />
        <Route path="methodology" element={<MethodologyPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
