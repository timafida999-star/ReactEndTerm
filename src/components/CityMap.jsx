import { useNavigate } from 'react-router-dom';
import { money } from '../utils/format';

const DISTRICTS = {
  'rival-03': { points: [[300, 12], [500, 12], [472, 92], [328, 92]] },
  'rival-04': { points: [[520, 104], [720, 100], [742, 212], [560, 222]] },
  'rival-10': { points: [[80, 112], [300, 102], [320, 212], [110, 232]] },
  'rival-09': { points: [[110, 244], [320, 222], [330, 332], [130, 348]] },
  'rival-05': { points: [[332, 222], [550, 232], [546, 336], [342, 332]] },
  'rival-02': { points: [[562, 232], [742, 222], [760, 342], [560, 344]] },
  'rival-07': { points: [[150, 358], [560, 350], [572, 414], [170, 424]] },
  'rival-06': { points: [[200, 432], [560, 422], [578, 504], [222, 508]] },
  'rival-08': { points: [[584, 424], [760, 354], [782, 504], [602, 506]] }
};

const RING = { cx: 430, cy: 300, rx: 360, ry: 230 };

const centroid = (points) => [points.reduce((sum, [x]) => sum + x, 0) / points.length, points.reduce((sum, [, y]) => sum + y, 0) / points.length];

const CityMap = ({ ladder }) => {
  const navigate = useNavigate();
  const owned = ladder.filter((entry) => entry.status === 'defeated').length;

  const open = (entry) => {
    if (entry.status !== 'locked') navigate(`/blacklist/${entry.rival.id}`);
  };

  const keyOpen = (entry) => (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      open(entry);
    }
  };

  const ring = ladder.find((entry) => entry.rival.id === 'rival-01');

  return (
    <section className="city-map" aria-label="Almaty territory map">
      <div className="city-map-head">
        <h2 className="hud-title">Almaty · Territory</h2>
        <div className="city-control">
          <span>City control</span>
          <strong>{owned}<small>/10</small></strong>
          <div className="city-control-bar"><i style={{ width: `${owned * 10}%` }} /></div>
        </div>
      </div>
      <svg viewBox="0 0 800 520" className="city-svg" role="group">
        <defs>
          <pattern id="streets" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M0 12h24M12 0v24" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
          </pattern>
          <linearGradient id="mountains" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgba(255,255,255,0)" />
            <stop offset="1" stopColor="rgba(160,180,210,0.12)" />
          </linearGradient>
        </defs>
        <rect width="800" height="520" fill="url(#streets)" />
        <path d="M0 520 L90 440 L160 480 L260 410 L360 470 L460 400 L560 470 L660 395 L740 450 L800 420 L800 520 Z" fill="url(#mountains)" />
        {ring && (
          <ellipse
            className={`district ring is-${ring.status}`}
            {...RING}
            tabIndex={ring.status === 'locked' ? -1 : 0}
            role="link"
            aria-label={`${ring.rival.district}: #${ring.rival.rank} ${ring.rival.alias}, ${ring.status}`}
            aria-disabled={ring.status === 'locked'}
            onClick={() => open(ring)}
            onKeyDown={keyOpen(ring)}
          />
        )}
        {ladder
          .filter((entry) => DISTRICTS[entry.rival.id])
          .map((entry) => {
            const { points } = DISTRICTS[entry.rival.id];
            const [x, y] = centroid(points);
            return (
              <g
                key={entry.rival.id}
                className={`district is-${entry.status}`}
                tabIndex={entry.status === 'locked' ? -1 : 0}
                role="link"
                aria-label={`${entry.rival.district}: #${entry.rival.rank} ${entry.rival.alias}, ${entry.status}`}
                aria-disabled={entry.status === 'locked'}
                onClick={() => open(entry)}
                onKeyDown={keyOpen(entry)}
              >
                <polygon points={points.map((point) => point.join(',')).join(' ')} />
                <text x={x} y={y - 8} className="district-name">{entry.rival.district}</text>
                <text x={x} y={y + 12} className="district-owner">
                  {entry.status === 'defeated' ? 'YOURS' : entry.status === 'open' ? `#${entry.rival.rank} ${entry.rival.alias} · ${money(entry.rival.bounty)}` : `#${entry.rival.rank} ???`}
                </text>
              </g>
            );
          })}
        {ring && (
          <text x={RING.cx + RING.rx - 70} y={RING.cy - RING.ry + 34} className={`ring-label is-${ring.status}`}>
            Ring Road · #1 {ring.status === 'locked' ? '???' : ring.rival.alias}
          </text>
        )}
      </svg>
      <ul className="map-legend">
        <li><i className="is-defeated" /> Your territory</li>
        <li><i className="is-open" /> Next challenge</li>
        <li><i className="is-locked" /> Locked</li>
      </ul>
    </section>
  );
};

export default CityMap;
