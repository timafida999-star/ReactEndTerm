import { MAX_HEAT } from '../logic/raceEngine';

const HeatMeter = ({ heat = 0, showLabel = true }) => (
  <div className={`heat-meter ${heat >= 4 ? 'is-hot' : ''}`} aria-label={`Police heat ${heat} of ${MAX_HEAT}`}>
    {showLabel && <span className="heat-label">Heat</span>}
    <span className="heat-pips">
      {Array.from({ length: MAX_HEAT }, (_, index) => (
        <i key={index} className={index < heat ? (index % 2 ? 'blue' : 'red') : ''} />
      ))}
    </span>
  </div>
);

export default HeatMeter;
