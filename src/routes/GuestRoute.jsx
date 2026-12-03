import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useAuth } from '../hooks/useAuth';
import { PageLoader } from '../components/Loader';

const GuestRoute = () => {
  const { user, ready } = useAuth();
  const pending = useSelector((state) => state.auth.pending);
  const location = useLocation();
  if (!ready) return <PageLoader />;
  if (user && !pending) return <Navigate to={location.state?.from?.pathname || '/garage'} replace />;
  return <Outlet />;
};

export default GuestRoute;
