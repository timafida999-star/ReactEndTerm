import { useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import CarPhoto from './CarPhoto';
import ClassBadge from './ClassBadge';
import { tunedStats } from '../logic/performance';
import { streetRating } from '../logic/rating';
import { statRatios } from './StatBar';
import { sellValue } from '../services/garageService';
import { money } from '../utils/format';

const HudBar = ({ label, ratio }) => (
  <div className="hud-bar">
    <span>{label}</span>
    <div className="hud-bar-track">
      <i style={{ width: `${Math.max(4, Math.min(100, ratio * 100))}%` }} />
    </div>
  </div>
);

const Showroom = ({ builds, index, onIndexChange, onSell }) => {
  const total = builds.length;
  const build = builds[index];

  const step = useCallback((delta) => onIndexChange((index + delta + total) % total), [index, total, onIndexChange]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.target.closest('input, select, textarea, dialog')) return;
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'ArrowRight') step(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step]);

  if (!build) return null;
  const stats = tunedStats(build.car, build.parts);
  const rating = streetRating(build.car, build.parts);

  return (
    <section className="showroom" aria-label="Garage showroom">
      <div className="showroom-top">
        <h2 className="hud-title">Garage · Car Select</h2>
        <div className="showroom-switch">
          <button type="button" className="hud-arrow" onClick={() => step(-1)} disabled={total < 2} aria-label="Previous car">‹</button>
          <div className="showroom-name">
            <span className="showroom-make">{build.car.make}</span>
            <strong>{build.car.model}</strong>
          </div>
          <button type="button" className="hud-arrow" onClick={() => step(1)} disabled={total < 2} aria-label="Next car">›</button>
        </div>
      </div>

      <div className="showroom-stage">
        <div className="showroom-meta">
          <span className="hud-chip">Slot {index + 1} / {total}</span>
          <span className="hud-chip"><ClassBadge carClass={build.car.carClass} /> {build.name}</span>
          {build.source === 'pink-slip' && <span className="hud-chip pink">Pink slip</span>}
        </div>
        <div className="showroom-rating">
          <span>Street rating</span>
          <strong>{rating.toFixed(2)} <em aria-hidden="true">★</em></strong>
        </div>
        <CarPhoto key={build.id} car={build.car} glow={build.color} variant="showroom" />
      </div>

      <div className="showroom-hud">
        <HudBar label="Acceleration" ratio={statRatios.acceleration(stats.acceleration)} />
        <HudBar label="Top speed" ratio={statRatios.topSpeed(stats.topSpeed)} />
        <HudBar label="Handling" ratio={statRatios.handling(stats.handling)} />
      </div>

      <div className="showroom-actions">
        <span className="showroom-value">Resale {money(sellValue(build))}</span>
        <div>
          <Link to={`/garage/${build.id}`} className="hud-button">Tune</Link>
          <Link to="/blacklist" className="hud-button">Race</Link>
          <button type="button" className="hud-button ghost" onClick={() => onSell(build)}>Sell</button>
        </div>
      </div>
    </section>
  );
};

export default Showroom;
