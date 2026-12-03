import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useAuth } from '../hooks/useAuth';
import { useGarage } from '../hooks/useGarage';
import { useDashboardStats } from '../hooks/useDashboardStats';
import { selectRaces, selectRacesStatus } from '../store/slices/racesSlice';
import { TRACK_LABELS } from '../logic/performance';
import StatTile from '../components/StatTile';
import BarBreakdown from '../components/BarBreakdown';
import RaceTable from '../components/RaceTable';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import HeatMeter from '../components/HeatMeter';
import { compactMoney, money } from '../utils/format';

const DashboardPage = () => {
  const { player, user } = useAuth();
  const { builds } = useGarage();
  const races = useSelector(selectRaces);
  const racesStatus = useSelector(selectRacesStatus);
  const navigate = useNavigate();
  const stats = useDashboardStats({ builds, races, player });
  const [trackFilter, setTrackFilter] = useState(null);
  const [resultFilter, setResultFilter] = useState('all');

  const filteredRaces = useMemo(
    () => races.filter((race) => (!trackFilter || race.trackType === trackFilter) && (resultFilter === 'all' || race.result === resultFilter)),
    [races, trackFilter, resultFilter]
  );

  if (!player || racesStatus === 'loading') return <div className="container section"><Loader label="Crunching numbers" /></div>;

  return (
    <div className="container section">
      <header className="section-head">
        <div>
          <p className="eyebrow">Career overview</p>
          <h1>Dashboard</h1>
          <p className="muted">{user.displayName} · reputation {player.rep}</p>
        </div>
        <HeatMeter heat={player.heat} />
      </header>

      <div className="tile-grid">
        <StatTile label="Win rate" value={`${stats.winRate}%`} hint={`${stats.wins} wins · ${stats.losses} losses`} accent="orange" />
        <StatTile label="Net race income" value={compactMoney(Math.max(0, stats.net))} hint={`${money(stats.earnings)} won, fees and fines included`} />
        <StatTile label="Garage value" value={compactMoney(stats.garageValue)} hint={`${builds.length} cars · resale price`} to="/garage" />
        <StatTile label="Blacklist" value={`${stats.blacklistProgress}/10`} hint="rivals defeated" to="/blacklist" accent="green" />
        <StatTile label="Escape rate" value={`${stats.escapeRate}%`} hint={`${stats.pursuits} police chases`} />
        <StatTile
          label="Best build"
          value={stats.bestBuild ? stats.bestBuild.pi : '—'}
          hint={stats.bestBuild ? stats.bestBuild.build.name : 'No cars yet'}
          to={stats.bestBuild ? `/garage/${stats.bestBuild.build.id}` : '/dealership'}
        />
      </div>

      <div className="breakdown-grid">
        <BarBreakdown
          title="Wins by track type"
          items={stats.byTrack.map((item) => ({ key: item.key, label: TRACK_LABELS[item.key], value: item.wins, total: item.total }))}
          format={(item) => `${item.value}/${item.total}`}
          activeKey={trackFilter}
          onSelect={(key) => setTrackFilter((current) => (current === key ? null : key))}
        />
        <BarBreakdown
          title="Garage by class"
          items={stats.byClass.map((item) => ({ key: item.key, label: `Class ${item.key}`, value: item.count }))}
          onSelect={(key) => navigate(`/dealership?class=${key}`)}
        />
        <section className="breakdown panel">
          <h3>Top cars by wins</h3>
          {stats.byBuild.length === 0 ? (
            <p className="muted small">Race a few times to see which car carries you.</p>
          ) : (
            <ol className="top-builds">
              {stats.byBuild.slice(0, 5).map(({ build, races: count, wins }) => (
                <li key={build.id}>
                  <Link to={`/garage/${build.id}`}>{build.name}</Link>
                  <span className="muted small">{wins} wins / {count} races</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Race history</h2>
          <div className="chips">
            {['all', 'win', 'loss'].map((value) => (
              <button key={value} type="button" className={`chip ${resultFilter === value ? 'is-active' : ''}`} onClick={() => setResultFilter(value)}>
                {value === 'all' ? 'All' : value === 'win' ? 'Wins' : 'Losses'}
              </button>
            ))}
            {trackFilter && (
              <button type="button" className="chip is-active" onClick={() => setTrackFilter(null)}>
                {TRACK_LABELS[trackFilter]} ×
              </button>
            )}
          </div>
        </div>
        {races.length === 0 ? (
          <EmptyState title="No races yet" message="Your first race result will appear here.">
            <Link to="/blacklist" className="button button-primary">Find a rival</Link>
          </EmptyState>
        ) : filteredRaces.length === 0 ? (
          <p className="muted">No races match this filter.</p>
        ) : (
          <RaceTable races={filteredRaces} />
        )}
      </section>
    </div>
  );
};

export default DashboardPage;
