import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useFetch } from '../hooks/useFetch';
import { useFavorites } from '../hooks/useFavorites';
import { carsService } from '../services/carsService';
import CarCard from '../components/CarCard';
import Loader from '../components/Loader';
import ErrorState from '../components/ErrorState';
import CarPhoto from '../components/CarPhoto';
import { money } from '../utils/format';

const HERO_CAR = { make: 'Nissan', model: 'Skyline GT-R', body: 'coupe', color: '#c0c6cf', wiki: 'Nissan Skyline GT-R' };

const FEATURED = { sort: 'hp', order: 'desc', limit: 4, maxPrice: 60000 };

const STEPS = [
  { title: 'Buy a ride', text: 'Start with $25,000. Pick a cheap, light car or save for something with real muscle.' },
  { title: 'Tune it', text: 'Install engine, turbo, nitrous, tires and chassis parts. Every part changes the numbers.' },
  { title: 'Climb the blacklist', text: 'Ten rivals, ten tracks. Match your build to the track type, win their cash and their car.' },
  { title: 'Watch the heat', text: 'Every race draws attention. Too much heat and the next chase can end with a fine.' }
];

const HomePage = () => {
  const { user, player } = useAuth();
  const { isFavorite, toggle } = useFavorites();
  const featured = useFetch(() => carsService.list(FEATURED), 'home-featured');

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">Street racing career</p>
            <h1>
              Own the night.<br />
              <span>Take their cars.</span>
            </h1>
            <p className="lead">
              Build a garage, tune for the track, and beat ten blacklist rivals one by one. Win their bounty, collect their pink slips, and keep the police heat under control.
            </p>
            <div className="hero-actions">
              {user ? (
                <>
                  <Link to="/blacklist" className="button button-primary">Open the blacklist</Link>
                  <Link to="/garage" className="button button-ghost">Go to garage</Link>
                </>
              ) : (
                <>
                  <Link to="/signup" className="button button-primary">Start your career</Link>
                  <Link to="/dealership" className="button button-ghost">Browse cars</Link>
                </>
              )}
            </div>
            {user && player && (
              <p className="hero-status">
                Welcome back, <strong>{user.displayName}</strong> · {money(player.cash)} · {player.defeated?.length || 0}/10 rivals beaten
              </p>
            )}
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-glow" />
            <CarPhoto car={HERO_CAR} variant="stage" glow="#ffd400" />
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="steps">
          {STEPS.map((step, index) => (
            <article key={step.title} className="step panel">
              <span className="step-number">0{index + 1}</span>
              <h3>{step.title}</h3>
              <p className="muted">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Under $60,000</p>
            <h2>Most powerful starters</h2>
          </div>
          <Link to="/dealership?maxPrice=60000&sort=hp&order=desc" className="button button-ghost button-small">See all</Link>
        </div>
        {featured.loading && <Loader label="Loading cars" />}
        {featured.error && <ErrorState error={featured.error} onRetry={featured.refetch} />}
        {featured.data && (
          <div className="car-grid">
            {featured.data.data.map((car) => (
              <CarCard key={car.id} car={car} isFavorite={isFavorite(car.id)} onToggleFavorite={toggle} />
            ))}
          </div>
        )}
      </section>
    </>
  );
};

export default HomePage;
