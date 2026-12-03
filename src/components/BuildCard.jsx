import { Link } from 'react-router-dom';
import CarPhoto from './CarPhoto';
import ClassBadge from './ClassBadge';
import { performanceIndex, tunedStats } from '../logic/performance';
import { PARTS } from '../logic/parts';
import { money } from '../utils/format';
import { sellValue } from '../services/garageService';

const BuildCard = ({ build, onSell }) => {
  const stats = tunedStats(build.car, build.parts);
  const installed = PARTS.reduce((sum, part) => sum + (build.parts[part.key] || 0), 0);
  return (
    <article className="build-card panel">
      <Link to={`/garage/${build.id}`} className="build-visual">
        <CarPhoto car={build.car} glow={build.color} />
        <ClassBadge carClass={build.car.carClass} />
        {build.source === 'pink-slip' && <span className="pink-slip-tag">Pink slip</span>}
      </Link>
      <div className="build-body">
        <h3><Link to={`/garage/${build.id}`}>{build.name}</Link></h3>
        <p className="muted small">{build.car.make} {build.car.model} {build.car.trim}</p>
        <dl className="mini-stats">
          <div><dt>PI</dt><dd>{performanceIndex(stats)}</dd></div>
          <div><dt>Power</dt><dd>{stats.hp}</dd></div>
          <div><dt>Handling</dt><dd>{stats.handling}</dd></div>
          <div><dt>Parts</dt><dd>{installed}/15</dd></div>
        </dl>
        <div className="build-actions">
          <Link to={`/garage/${build.id}`} className="button button-primary button-small">Tune</Link>
          <button type="button" className="button button-ghost button-small" onClick={() => onSell(build)}>
            Sell {money(sellValue(build))}
          </button>
        </div>
      </div>
    </article>
  );
};

export default BuildCard;
