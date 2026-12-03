import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { isNetworkError } from '../api/ApiError';

export const useOfflineRedirect = (error) => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (error && isNetworkError(error)) {
      navigate('/offline', { replace: true, state: { from: `${location.pathname}${location.search}` } });
    }
  }, [error, navigate, location.pathname, location.search]);
};
