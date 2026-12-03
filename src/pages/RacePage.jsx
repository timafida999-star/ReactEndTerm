import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { useAuth } from '../hooks/useAuth';
import { useGarage } from '../hooks/useGarage';
import { useRace } from '../hooks/useRace';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useOfflineRedirect } from '../hooks/useOfflineRedirect';
import { rivalsService } from '../services/rivalsService';
import { buildRating, rivalRating, winChance, isRivalUnlocked, pursuitChance, ENTRY_FEE_RATE } from '../logic/raceEngine';
import { TRACK_HINTS, TRACK_LABELS } from '../logic/performance';
import CarPhoto from '../components/CarPhoto';
import ClassBadge from '../components/ClassBadge';
import HeatMeter from '../components/HeatMeter';
import Loader from '../components/Loader';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import { money, seconds } from '../utils/format';

const RaceAnimation = ({ build, rival }) => (
  <div className="race-animation" aria-live="polite">
    <div className="countdown" aria-hidden="true">
      <span>3</span>
      <span>2</span>
      <span>1</span>
      <span className="go">GO</span>
    </div>
    <div className="versus">
      <div className="versus-side">
        <CarPhoto car={build.car} glow={build.color} variant="thumb" />
        <strong>{build.name}</strong>
        <div className="race-progress"><span className="player" /></div>
      </div>
      <span className="versus-mark">VS</span>
      <div className="versus-side">
        <CarPhoto car={rival.car} glow="#ff2d2d" variant="thumb" />
        <strong>{rival.alias}</strong>
        <div className="race-progress"><span className="rival" /></div>
      </div>
    </div>
    <p className="race-status">{rival.track.name}</p>
  </div>
);

const Outcome = ({ outcome, rival, onReset }) => {
  const won = outcome.result === 'win';
  return (
    <section className={`outcome panel ${won ? 'is-win' : 'is-loss'}`} aria-live="polite">
      <p className="eyebrow">{rival.track.name}</p>
      <h2>{won ? 'You won!' : `${rival.alias} wins`}</h2>
      <div className="outcome-times">
        <div><span>You</span><strong>{seconds(outcome.playerTime)}</strong></div>
        <div><span>{rival.alias}</span><strong>{seconds(outcome.rivalTime)}</strong></div>
      </div>
      <ul className="outcome-list">
        <li><span>Entry fee</span><strong className="down">−{money(outcome.entryFee)}</strong></li>
        <li><span>Prize</span><strong className={outcome.reward ? 'up' : ''}>+{money(outcome.reward)}</strong></li>
        <li><span>Reputation</span><strong className="up">+{outcome.repGain}</strong></li>
        <li>
          <span>Police</span>
          <strong className={outcome.pursuit === 'busted' ? 'down' : outcome.pursuit === 'escaped' ? 'up' : ''}>
            {outcome.pursuit === 'none' ? 'No pursuit' : outcome.pursuit === 'escaped' ? 'Chased and escaped' : `Busted · fine ${money(outcome.fine)}`}
          </strong>
        </li>
        <li><span>Heat now</span><HeatMeter heat={outcome.heatAfter} showLabel={false} /></li>
      </ul>
      {outcome.pinkSlip && (
        <div className="pink-slip-banner">
          <strong>Pink slip!</strong> {rival.alias}&apos;s {rival.car.make} {rival.car.model} is now in your garage.
          <Link to={`/garage/${outcome.prizeBuildId}`} className="button button-primary button-small">See it</Link>
        </div>
      )}
      <div className="outcome-actions">
        <button type="button" className="button button-primary" onClick={onReset}>Race again</button>
        <Link to="/blacklist" className="button button-ghost">Back to blacklist</Link>
        <Link to="/dashboard" className="button button-ghost">Dashboard</Link>
      </div>
    </section>
  );
};

const RacePage = () => {
  const { rivalId } = useParams();
  const { player } = useAuth();
  const { builds, status: garageStatus } = useGarage();
  const online = useOnlineStatus();
  const { outcome, racing, startRace, reset } = useRace();
  const fetchRival = useCallback(() => rivalsService.getById(rivalId), [rivalId]);
  const { data: rival, loading, error, refetch } = useFetch(fetchRival, `rival-${rivalId}`);
  const [buildId, setBuildId] = useState('');
  useOfflineRedirect(error);

  const options = useMemo(() => {
    if (!rival) return [];
    const opponent = rivalRating(rival);
    return builds
      .map((build) => {
        const rating = buildRating(build, rival.track.type);
        return { build, rating, chance: winChance(rating, opponent) };
      })
      .sort((a, b) => b.rating - a.rating);
  }, [builds, rival]);

  useEffect(() => {
    if (!buildId && options.length) setBuildId(options[0].build.id);
  }, [options, buildId]);

  if (loading) return <div className="container section"><Loader label="Finding rival" /></div>;
  if (error?.status === 404) {
    return (
      <div className="container section">
        <EmptyState title="Rival not found" message="This racer is not on the blacklist.">
          <Link to="/blacklist" className="button button-primary">Back to blacklist</Link>
        </EmptyState>
      </div>
    );
  }
  if (error) return <div className="container section"><ErrorState error={error} onRetry={refetch} /></div>;
  if (!rival || !player) return <div className="container section"><Loader /></div>;

  const unlocked = isRivalUnlocked(rival, player.defeated);
  const defeated = player.defeated.includes(rival.id);
  const entryFee = Math.round(rival.bounty * ENTRY_FEE_RATE);
  const selected = options.find((option) => option.build.id === buildId);
  const opponent = Math.round(rivalRating(rival) * 10) / 10;

  return (
    <div className="container section">
      <nav className="breadcrumbs" aria-label="Breadcrumbs">
        <Link to="/blacklist">Blacklist</Link> / <span>#{rival.rank} {rival.alias}</span>
      </nav>

      <div className="race-layout">
        <section className="rival-profile panel">
          <p className="eyebrow">Blacklist #{rival.rank} · {rival.crew}</p>
          <h1>{rival.alias}</h1>
          <p className="muted">{rival.bio}</p>
          <div className="rival-car">
            <CarPhoto car={rival.car} glow="#ff2d2d" variant="stage" />
            <div>
              <ClassBadge carClass={rival.car.carClass} />
              <strong>{rival.car.make} {rival.car.model}</strong>
              <span className="muted small">Track rating {opponent}</span>
            </div>
          </div>
          <dl className="spec-grid compact">
            <div><dt>Track</dt><dd>{rival.track.name}</dd></div>
            <div><dt>Type</dt><dd>{TRACK_LABELS[rival.track.type]}</dd></div>
            <div><dt>Length</dt><dd>{rival.track.lengthKm} km</dd></div>
            <div><dt>Bounty</dt><dd>{money(defeated ? Math.round(rival.bounty * 0.35) : rival.bounty)}</dd></div>
            <div><dt>Entry fee</dt><dd>{money(entryFee)}</dd></div>
            <div><dt>Status</dt><dd>{defeated ? 'Defeated · rematch' : unlocked ? 'Open' : 'Locked'}</dd></div>
          </dl>
          <p className="track-hint"><span className={`track-tag track-${rival.track.type}`}>{TRACK_LABELS[rival.track.type]}</span> {TRACK_HINTS[rival.track.type]}</p>
        </section>

        <section className="race-setup">
          {!unlocked ? (
            <EmptyState title="Locked" message={`Beat rival #${rival.rank + 1} first to unlock ${rival.alias}.`}>
              <Link to="/blacklist" className="button button-primary">Back to blacklist</Link>
            </EmptyState>
          ) : racing ? (
            <RaceAnimation build={selected.build} rival={rival} />
          ) : outcome ? (
            <Outcome outcome={outcome} rival={rival} onReset={reset} />
          ) : garageStatus !== 'ready' ? (
            <Loader label="Loading garage" />
          ) : !builds.length ? (
            <EmptyState title="You need a car" message="Buy a car at the dealership before you challenge anyone.">
              <Link to="/dealership" className="button button-primary">Go to dealership</Link>
            </EmptyState>
          ) : (
            <div className="panel">
              <h2>Choose your car</h2>
              <ul className="build-picker" role="radiogroup" aria-label="Your cars">
                {options.map(({ build, rating, chance }) => (
                  <li key={build.id}>
                    <label className={`pick ${buildId === build.id ? 'is-active' : ''}`}>
                      <input type="radio" name="build" value={build.id} checked={buildId === build.id} onChange={() => setBuildId(build.id)} />
                      <CarPhoto car={build.car} glow={build.color} variant="thumb" />
                      <span className="pick-name">
                        <strong>{build.name}</strong>
                        <span className="muted small">{build.car.make} {build.car.model} · rating {rating}</span>
                      </span>
                      <span className={`chance ${chance >= 0.6 ? 'good' : chance >= 0.35 ? 'even' : 'bad'}`}>{Math.round(chance * 100)}%</span>
                    </label>
                  </li>
                ))}
              </ul>
              <div className="race-cta">
                <div className="muted small">
                  Wallet {money(player.cash)} · Entry {money(entryFee)} · Pursuit risk after race {Math.round(pursuitChance(Math.min(5, player.heat + (rival.rank <= 3 ? 2 : 1))) * 100)}%
                </div>
                <button
                  type="button"
                  className="button button-primary button-large"
                  disabled={!selected || player.cash < entryFee || !online}
                  onClick={() => startRace(buildId, rival)}
                >
                  {!online ? 'Offline' : player.cash < entryFee ? 'Not enough cash' : `Race ${rival.alias}`}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default RacePage;
