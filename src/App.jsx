import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import RootLayout from './layouts/RootLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import GuestRoute from './routes/GuestRoute';
import HomePage from './pages/HomePage';
import { useSessionSync } from './hooks/useSessionSync';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const CarsPage = lazy(() => import('./pages/CarsPage'));
const CarDetailsPage = lazy(() => import('./pages/CarDetailsPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const GarageLayout = lazy(() => import('./layouts/GarageLayout'));
const GaragePage = lazy(() => import('./pages/GaragePage'));
const BuildPage = lazy(() => import('./pages/BuildPage'));
const BlacklistPage = lazy(() => import('./pages/BlacklistPage'));
const RacePage = lazy(() => import('./pages/RacePage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const OfflinePage = lazy(() => import('./pages/OfflinePage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const App = () => {
  useSessionSync();

  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="dealership">
          <Route index element={<CarsPage />} />
          <Route path=":carId" element={<CarDetailsPage />} />
        </Route>
        <Route element={<GuestRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<SignupPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="garage" element={<GarageLayout />}>
            <Route index element={<GaragePage />} />
            <Route path=":buildId" element={<BuildPage />} />
          </Route>
          <Route path="blacklist">
            <Route index element={<BlacklistPage />} />
            <Route path=":rivalId" element={<RacePage />} />
          </Route>
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route path="offline" element={<OfflinePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};

export default App;
