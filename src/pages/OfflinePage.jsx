import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

const OfflinePage = () => {
  const online = useOnlineStatus();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  useEffect(() => {
    if (online && from) navigate(from, { replace: true });
  }, [online, from, navigate]);

  return (
    <div className="container section narrow center-page">
      <div className="offline-art" aria-hidden="true">
        <span />
      </div>
      <p className="eyebrow">{online ? 'Connection restored' : 'No signal'}</p>
      <h1>{online ? 'You are back online' : 'You are offline'}</h1>
      <p className="lead">
        {online
          ? 'The page you wanted can load now.'
          : 'This page needs data that has not been saved for offline use yet. Pages you already opened, your garage and your profile still work.'}
      </p>
      <div className="hero-actions">
        {from && (
          <button type="button" className="button button-primary" onClick={() => navigate(from, { replace: true })} disabled={!online}>
            {online ? 'Retry' : 'Waiting for connection…'}
          </button>
        )}
        <Link to="/garage" className="button button-ghost">Open garage</Link>
        <Link to="/" className="button button-ghost">Home</Link>
      </div>
    </div>
  );
};

export default OfflinePage;
