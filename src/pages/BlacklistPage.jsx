import { useMemo } from 'react';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../hooks/useAuth';
import { useRace } from '../hooks/useRace';
import { useOfflineRedirect } from '../hooks/useOfflineRedirect';
import { rivalsService } from '../services/rivalsService';
import { isRivalUnlocked, COOL_DOWN_COST } from '../logic/raceEngine';
import RivalCard from '../components/RivalCard';
import CityMap from '../components/CityMap';
import HeatMeter from '../components/HeatMeter';
import Loader from '../components/Loader';
import ErrorState from '../components/ErrorState';
import { money } from '../utils/format';

const BlacklistPage = () => {
  const { player } = useAuth();
  const { coolDown } = useRace();
  const { data: rivals, loading, error, refetch } = useFetch(() => rivalsService.list(), 'rivals');
  useOfflineRedirect(error);
  const defeated = player?.defeated || [];

  const ladder = useMemo(
    () =>
      (rivals || []).map((rival) => ({
        rival,
        status: defeated.includes(rival.id) ? 'defeated' : isRivalUnlocked(rival, defeated) ? 'open' : 'locked'
      })),
    [rivals, defeated]
  );

  const next = ladder.find((entry) => entry.status === 'open');

  return (
    <div className="container section">
      <header className="section-head">
        <div>
          <p className="eyebrow">Most wanted racers in the city</p>
          <h1>The Blacklist</h1>
          <p className="muted">Beat each rival in order, from #10 to #1. Each first win pays the full bounty and their car.</p>
        </div>
        <div className="heat-panel panel">
          <HeatMeter heat={player?.heat ?? 0} />
          <p className="muted small">{defeated.length}/10 rivals beaten</p>
          <button type="button" className="button button-ghost button-small" disabled={!player?.heat} onClick={coolDown}>
            Lay low · {money(COOL_DOWN_COST)}
          </button>
        </div>
      </header>

      {next && (
        <p className="notice">
          Next target: <strong>#{next.rival.rank} {next.rival.alias}</strong> on {next.rival.track.name}.
        </p>
      )}
      {defeated.length === 10 && <p className="notice success">You beat the whole blacklist. The city is yours.</p>}

      {ladder.length > 0 && <CityMap ladder={ladder} />}

      {loading && <Loader label="Loading rivals" />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      <h2 className="section-subtitle">Most wanted list</h2>
      <div className="rival-grid">
        {ladder.map(({ rival, status }) => (
          <RivalCard key={rival.id} rival={rival} status={status} />
        ))}
      </div>
    </div>
  );
};

export default BlacklistPage;
