import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { useFavorites } from '../hooks/useFavorites';
import { useOfflineRedirect } from '../hooks/useOfflineRedirect';
import { carsService } from '../services/carsService';
import CarPhoto from '../components/CarPhoto';
import ClassBadge from '../components/ClassBadge';
import FavoriteButton from '../components/FavoriteButton';
import StatBar, { statRatios } from '../components/StatBar';
import BuyPanel from '../components/BuyPanel';
import Loader from '../components/Loader';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import { capitalize, money } from '../utils/format';
import { performanceIndex, tunedStats } from '../logic/performance';

const CarDetailsPage = () => {
  const { carId } = useParams();
  const fetchCar = useCallback(() => carsService.getById(carId), [carId]);
  const { data: car, loading, error, refetch } = useFetch(fetchCar, `car-${carId}`);
  const { isFavorite, toggle } = useFavorites();
  useOfflineRedirect(error);

  if (loading) return <div className="container section"><Loader label="Loading car" /></div>;
  if (error?.status === 404) {
    return (
      <div className="container section">
        <EmptyState title="Car not found" message={`There is no car with id "${carId}" in the dealership.`}>
          <Link to="/dealership" className="button button-primary">Back to dealership</Link>
        </EmptyState>
      </div>
    );
  }
  if (error) return <div className="container section"><ErrorState error={error} onRetry={refetch} /></div>;
  if (!car) return null;

  const specs = [
    ['Make', car.make],
    ['Model', `${car.model} ${car.trim}`],
    ['Year', car.year],
    ['Country', car.country],
    ['Body', capitalize(car.body)],
    ['Drivetrain', car.drivetrain],
    ['Engine', car.engine],
    ['Power', `${car.hp} hp`],
    ['Torque', `${car.torque} Nm`],
    ['Weight', `${car.weight} kg`],
    ['0–100 km/h', `${car.acceleration} s`],
    ['Top speed', `${car.topSpeed} km/h`],
    ['Handling', `${car.handling} / 100`],
    ['Performance index', performanceIndex(tunedStats(car))]
  ];

  return (
    <div className="container section">
      <nav className="breadcrumbs" aria-label="Breadcrumbs">
        <Link to="/dealership">Dealership</Link> / <span>{car.make} {car.model}</span>
      </nav>
      <div className="details">
        <div className="details-main">
          <div className="details-visual panel">
            <ClassBadge carClass={car.carClass} />
            <CarPhoto car={car} variant="stage" glow="#ffd400" showCredit />
          </div>
          <div className="details-head">
            <div>
              <p className="eyebrow">{car.make} · {car.year}</p>
              <h1>{car.model} <span className="trim">{car.trim}</span></h1>
              <p className="lead">{car.description}</p>
            </div>
            <FavoriteButton active={isFavorite(car.id)} onClick={() => toggle(car)} />
          </div>
          <section className="panel">
            <h2>Performance</h2>
            <StatBar label="Power" ratio={statRatios.hp(car.hp)} display={`${car.hp} hp`} />
            <StatBar label="Top speed" ratio={statRatios.topSpeed(car.topSpeed)} display={`${car.topSpeed} km/h`} />
            <StatBar label="0–100 km/h" ratio={statRatios.acceleration(car.acceleration)} display={`${car.acceleration} s`} />
            <StatBar label="Handling" ratio={statRatios.handling(car.handling)} display={car.handling} />
          </section>
          <section className="panel">
            <h2>Specifications</h2>
            <dl className="spec-grid">
              {specs.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
        <aside className="details-side">
          <div className="price-tag panel">
            <span className="muted small">Dealer price</span>
            <strong>{money(car.price)}</strong>
            <span className="muted small">Class {car.carClass} · ID {car.id}</span>
          </div>
          <BuyPanel car={car} />
        </aside>
      </div>
    </div>
  );
};

export default CarDetailsPage;
