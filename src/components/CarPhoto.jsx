import { useState } from 'react';
import { useCarPhoto } from '../hooks/useCarPhoto';
import CarSilhouette from './CarSilhouette';

const CarPhoto = ({ car, glow, variant = 'card', showCredit = false }) => {
  const { src, page, loading, markBroken } = useCarPhoto(car.wiki);
  const [loaded, setLoaded] = useState(false);
  const label = `${car.make} ${car.model}`;

  return (
    <div className={`car-photo car-photo-${variant} ${loaded ? 'is-loaded' : ''}`} style={{ '--glow': glow || car.color }}>
      <div className="car-photo-floor" aria-hidden="true" />
      {src ? (
        <img src={src} alt={label} loading="lazy" decoding="async" referrerPolicy="no-referrer" onLoad={() => setLoaded(true)} onError={markBroken} />
      ) : (
        <div className={`car-photo-fallback ${loading ? 'is-loading' : ''}`}>
          <CarSilhouette body={car.body} color={car.color} label={label} />
        </div>
      )}
      {showCredit && src && page && (
        <a className="car-photo-credit" href={page} target="_blank" rel="noreferrer">
          Photo: Wikipedia / Wikimedia Commons
        </a>
      )}
    </div>
  );
};

export default CarPhoto;
