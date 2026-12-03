import { Link } from 'react-router-dom';
import CarPhoto from './CarPhoto';
import ClassBadge from './ClassBadge';
import { TRACK_LABELS } from '../logic/performance';
import { money } from '../utils/format';

const STAMPS = { defeated: 'Taken down', locked: 'Classified' };

const RivalCard = ({ rival, status }) => {
  const content = (
    <>
      <header className="wanted-head">
        <span className="wanted-word">Wanted</span>
        <span className="wanted-rank">#{rival.rank}</span>
      </header>
      <div className="wanted-photo">
        <CarPhoto car={rival.car} glow="#ff2d2d" variant="thumb" />
      </div>
      <div className="wanted-body">
        <h3>{status === 'locked' ? '? ? ?' : rival.alias}</h3>
        <p className="wanted-crew">{rival.crew} · {rival.district}</p>
        <p className="wanted-car">
          <ClassBadge carClass={rival.car.carClass} /> {rival.car.make} {rival.car.model}
        </p>
        <p className="wanted-track">
          <span className={`track-tag track-${rival.track.type}`}>{TRACK_LABELS[rival.track.type]}</span>
          {rival.track.name}
        </p>
        <div className="wanted-reward">
          <span>Reward</span>
          <strong>{money(rival.bounty)}</strong>
        </div>
      </div>
      {STAMPS[status] && <span className={`wanted-stamp stamp-${status}`}>{STAMPS[status]}</span>}
      {status === 'open' && <span className="wanted-cta">Challenge ›</span>}
    </>
  );

  if (status === 'locked') return <article className="wanted is-locked" aria-disabled="true">{content}</article>;
  return (
    <Link to={`/blacklist/${rival.id}`} className={`wanted is-${status}`}>
      {content}
    </Link>
  );
};

export default RivalCard;
