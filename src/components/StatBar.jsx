const StatBar = ({ label, ratio, display, delta = 0, lowerIsBetter = false, unit = '' }) => {
  const width = Math.max(3, Math.min(100, ratio * 100));
  const improved = lowerIsBetter ? delta < 0 : delta > 0;
  return (
    <div className="stat-bar">
      <div className="stat-bar-label">
        <span>{label}</span>
        <strong>
          {display}
          {delta !== 0 && (
            <em className={improved ? 'up' : 'down'}>
              {' '}
              {delta > 0 ? '+' : ''}
              {Number.isInteger(delta) ? delta : delta.toFixed(1)}
              {unit}
            </em>
          )}
        </strong>
      </div>
      <div className="stat-bar-track">
        <span style={{ width: `${width}%` }} />
      </div>
    </div>
  );
};

export const statRatios = {
  hp: (value) => value / 1100,
  topSpeed: (value) => (value - 120) / 300,
  acceleration: (value) => (16 - value) / 14,
  handling: (value) => value / 100,
  weight: (value) => 1 - (value - 800) / 1400
};

export default StatBar;
