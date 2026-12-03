import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import OnlineIndicator from '../components/OnlineIndicator';
import ToastStack from '../components/ToastStack';
import { PageLoader } from '../components/Loader';
import ErrorBoundary from '../components/ErrorBoundary';
import { useBackdrop } from '../hooks/useBackdrop';

const RootLayout = () => {
  const { pathname } = useLocation();
  useBackdrop();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar />
      <OnlineIndicator />
      <main id="main" className="main">
        <ErrorBoundary resetKey={pathname}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <ToastStack />
    </div>
  );
};

export default RootLayout;
