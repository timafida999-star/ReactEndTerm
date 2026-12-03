import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useGarage } from '../hooks/useGarage';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import FormField from './FormField';
import { money } from '../utils/format';

export const NEONS = ['#00e5ff', '#ff2d95', '#39ff14', '#ffd400', '#ff7a1a', '#b14dff', '#ff3131', '#ffffff'];

const BuyPanel = ({ car }) => {
  const { user, player } = useAuth();
  const { buy, pending, fieldErrors } = useGarage();
  const online = useOnlineStatus();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState(`My ${car.model}`.slice(0, 24));
  const [color, setColor] = useState(NEONS[0]);

  if (!user) {
    return (
      <div className="buy-panel panel">
        <h3>Want this car?</h3>
        <p className="muted">Create a free account to get $25,000 and start your garage.</p>
        <Link to="/login" state={{ from: location }} className="button button-primary button-block">Log in to buy</Link>
      </div>
    );
  }

  const cash = player?.cash ?? 0;
  const affordable = cash >= car.price;

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const id = await buy(car, { name, color });
      navigate(`/garage/${id}`);
    } catch {
      return;
    }
  };

  return (
    <form className="buy-panel panel" onSubmit={handleSubmit} noValidate>
      <h3>Buy and name it</h3>
      <p className="muted small">
        Wallet {money(cash)} · after purchase {affordable ? money(cash - car.price) : <span className="danger">short by {money(car.price - cash)}</span>}
      </p>
      <FormField
        label="Build name"
        error={fieldErrors.name}
        hint="3–24 characters"
        render={(props) => <input type="text" value={name} maxLength={24} onChange={(event) => setName(event.target.value)} {...props} />}
      />
      <fieldset className="paint-picker">
        <legend>Neon underglow</legend>
        {NEONS.map((paint) => (
          <button
            type="button"
            key={paint}
            className={`paint ${paint === color ? 'is-active' : ''}`}
            style={{ background: paint }}
            onClick={() => setColor(paint)}
            aria-label={`Underglow ${paint}`}
            aria-pressed={paint === color}
          />
        ))}
      </fieldset>
      <button type="submit" className="button button-primary button-block" disabled={!affordable || pending === 'buy' || !online}>
        {pending === 'buy' ? 'Buying…' : !online ? 'Offline' : `Buy for ${money(car.price)}`}
      </button>
    </form>
  );
};

export default BuyPanel;
