import { Link } from 'react-router-dom';

const StatTile = ({ label, value, hint, to, accent }) => {
  const content = (
    <>
      <span className="stat-tile-label">{label}</span>
      <strong className="stat-tile-value">{value}</strong>
      {hint && <span className="stat-tile-hint">{hint}</span>}
    </>
  );
  return to ? (
    <Link to={to} className={`stat-tile is-link ${accent ? `accent-${accent}` : ''}`}>
      {content}
    </Link>
  ) : (
    <div className={`stat-tile ${accent ? `accent-${accent}` : ''}`}>{content}</div>
  );
};

export default StatTile;
