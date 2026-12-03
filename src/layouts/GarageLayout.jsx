import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useGarage } from '../hooks/useGarage';
import { money } from '../utils/format';
import HeatMeter from '../components/HeatMeter';
import Loader from '../components/Loader';

const GarageLayout = () => {
  const { player } = useAuth();
  const { builds } = useGarage();

  return (
    <div className="container section">
      <header className="section-head garage-head">
        <div>
          <p className="eyebrow">Your hideout</p>
          <h1>Garage</h1>
        </div>
        <div className="garage-summary">
          <div><span>Cash</span><strong>{money(player?.cash)}</strong></div>
          <div><span>Cars</span><strong>{builds.length}</strong></div>
          <div><span>Rep</span><strong>{player?.rep ?? 0}</strong></div>
          <HeatMeter heat={player?.heat ?? 0} />
        </div>
      </header>
      <nav className="sub-nav" aria-label="Garage sections">
        <NavLink end to="/garage">All cars</NavLink>
        {builds.slice(0, 6).map((build) => (
          <NavLink key={build.id} to={`/garage/${build.id}`}>{build.name}</NavLink>
        ))}
      </nav>
      <Suspense fallback={<Loader />}>
        <Outlet />
      </Suspense>
    </div>
  );
};

export default GarageLayout;
