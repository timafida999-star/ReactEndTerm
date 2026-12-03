import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../hooks/useAuth';
import { useFavorites } from '../hooks/useFavorites';
import { useGarage } from '../hooks/useGarage';
import { logout } from '../store/slices/authSlice';
import { selectRaces } from '../store/slices/racesSlice';
import ClassBadge from '../components/ClassBadge';
import HeatMeter from '../components/HeatMeter';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import { date, dateTime, money } from '../utils/format';

const ProfilePage = () => {
  const { user, player } = useAuth();
  const { favorites, remove } = useFavorites();
  const { builds } = useGarage();
  const races = useSelector(selectRaces);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/');
  };

  if (!player) return <div className="container section"><Loader label="Loading profile" /></div>;

  return (
    <div className="container section">
      <header className="profile-head panel">
        <div className="avatar-large" aria-hidden="true">{user.displayName.charAt(0).toUpperCase()}</div>
        <div>
          <p className="eyebrow">Racer profile</p>
          <h1>{user.displayName}</h1>
          <p className="muted">{user.email}</p>
          <p className="muted small">Member since {date(player.createdAt || Date.parse(user.createdAt))} · last login {dateTime(Date.parse(user.lastLoginAt))}</p>
        </div>
        <button type="button" className="button button-ghost" onClick={handleLogout}>Log out</button>
      </header>

      <div className="tile-grid">
        <div className="stat-tile"><span className="stat-tile-label">Cash</span><strong className="stat-tile-value">{money(player.cash)}</strong></div>
        <div className="stat-tile"><span className="stat-tile-label">Reputation</span><strong className="stat-tile-value">{player.rep}</strong></div>
        <div className="stat-tile"><span className="stat-tile-label">Record</span><strong className="stat-tile-value">{player.wins}–{player.losses}</strong></div>
        <div className="stat-tile"><span className="stat-tile-label">Busted / escaped</span><strong className="stat-tile-value">{player.busts} / {player.escapes}</strong></div>
        <div className="stat-tile"><span className="stat-tile-label">Garage</span><strong className="stat-tile-value">{builds.length} cars</strong></div>
        <div className="stat-tile"><span className="stat-tile-label">Heat</span><HeatMeter heat={player.heat} showLabel={false} /></div>
      </div>

      <div className="profile-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Watchlist</h2>
            <span className="muted small">{favorites.length} cars</span>
          </div>
          {favorites.length === 0 ? (
            <EmptyState title="Nothing saved" message="Tap the heart on any car in the dealership to track it here.">
              <Link to="/dealership" className="button button-primary button-small">Browse cars</Link>
            </EmptyState>
          ) : (
            <ul className="watchlist">
              {favorites.map((favorite) => (
                <li key={favorite.carId}>
                  <ClassBadge carClass={favorite.carClass} />
                  <Link to={`/dealership/${favorite.carId}`}>{favorite.title}</Link>
                  <span className="muted small">{money(favorite.price)}</span>
                  <button type="button" className="link-button" onClick={() => remove(favorite.carId)} aria-label={`Remove ${favorite.title}`}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Recent activity</h2>
            <Link to="/dashboard" className="button button-ghost button-small">Full history</Link>
          </div>
          {races.length === 0 ? (
            <p className="muted">No races yet. Your activity will show up here.</p>
          ) : (
            <ul className="race-log">
              {races.slice(0, 6).map((race) => (
                <li key={race.id} className={`race-${race.result}`}>
                  <span className="result-pill">{race.result}</span>
                  <span>
                    {race.buildName} vs #{race.rivalRank} {race.rivalAlias}
                  </span>
                  <span className="muted small">{dateTime(race.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProfilePage;
