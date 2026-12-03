import { memo } from 'react';
import { Link } from 'react-router-dom';
import CarPhoto from './CarPhoto';
import ClassBadge from './ClassBadge';
import FavoriteButton from './FavoriteButton';
import { money } from '../utils/format';

const CarCard = ({ car, isFavorite, onToggleFavorite }) => (
  <article className="car-card">
    <Link to={`/dealership/${car.id}`} className="car-card-visual" aria-label={`${car.make} ${car.model} details`}>
      <CarPhoto car={car} />
      <ClassBadge carClass={car.carClass} />
    </Link>
    <div className="car-card-body">
      <div className="car-card-head">
        <div>
          <p className="eyebrow">{car.make} · {car.year}</p>
          <h3>
            <Link to={`/dealership/${car.id}`}>{car.model}</Link>
          </h3>
          <p className="muted small">{car.trim} · {car.drivetrain} · {car.body}</p>
        </div>
        <FavoriteButton compact active={isFavorite} onClick={() => onToggleFavorite(car)} />
      </div>
      <dl className="car-card-stats">
        <div><dt>Power</dt><dd>{car.hp} hp</dd></div>
        <div><dt>0–100</dt><dd>{car.acceleration}s</dd></div>
        <div><dt>Top</dt><dd>{car.topSpeed}</dd></div>
      </dl>
      <div className="car-card-foot">
        <strong className="price">{money(car.price)}</strong>
        <Link to={`/dealership/${car.id}`} className="button button-ghost button-small">Details</Link>
      </div>
    </div>
  </article>
);

export default memo(CarCard);
