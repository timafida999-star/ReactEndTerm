import { useEffect, useRef, useState } from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

const OnlineIndicator = () => {
  const online = useOnlineStatus();
  const [showBack, setShowBack] = useState(false);
  const wasOffline = useRef(!online);

  useEffect(() => {
    if (!online) {
      wasOffline.current = true;
      return undefined;
    }
    if (!wasOffline.current) return undefined;
    wasOffline.current = false;
    setShowBack(true);
    const timer = setTimeout(() => setShowBack(false), 3000);
    return () => clearTimeout(timer);
  }, [online]);

  if (online && !showBack) return null;

  return (
    <div className={`connection-banner ${online ? 'is-online' : 'is-offline'}`} role="status" aria-live="polite">
      <span className="dot" />
      {online ? 'Back online. Data is syncing.' : 'You are offline. Showing cached data, actions will sync when you reconnect.'}
    </div>
  );
};

export const ConnectionDot = () => {
  const online = useOnlineStatus();
  return (
    <span className={`connection-dot ${online ? 'is-online' : 'is-offline'}`} title={online ? 'Online' : 'Offline'}>
      {online ? 'Online' : 'Offline'}
    </span>
  );
};

export default OnlineIndicator;
