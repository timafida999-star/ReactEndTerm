import { Link } from 'react-router-dom';
import { TRACK_LABELS } from '../logic/performance';
import { dateTime, money, seconds } from '../utils/format';

const RaceTable = ({ races }) => (
  <div className="table-wrap">
    <table className="race-table">
      <thead>
        <tr>
          <th scope="col">Result</th>
          <th scope="col">Rival</th>
          <th scope="col">Car</th>
          <th scope="col">Track</th>
          <th scope="col">Time</th>
          <th scope="col">Cash</th>
          <th scope="col">Police</th>
          <th scope="col">When</th>
        </tr>
      </thead>
      <tbody>
        {races.map((race) => {
          const cash = race.reward - race.entryFee - race.fine;
          return (
            <tr key={race.id} className={`race-${race.result}`}>
              <td><span className="result-pill">{race.result}</span>{race.pinkSlip && <span className="pink-slip-tag inline">Pink slip</span>}</td>
              <td><Link to={`/blacklist/${race.rivalId}`}>#{race.rivalRank} {race.rivalAlias}</Link></td>
              <td><Link to={`/garage/${race.buildId}`}>{race.buildName}</Link></td>
              <td><span className={`track-tag track-${race.trackType}`}>{TRACK_LABELS[race.trackType]}</span></td>
              <td>{seconds(race.playerTime)} <span className="muted small">vs {seconds(race.rivalTime)}</span></td>
              <td className={cash >= 0 ? 'up' : 'down'}>{cash >= 0 ? '+' : '−'}{money(Math.abs(cash))}</td>
              <td>{race.pursuit === 'none' ? '—' : race.pursuit}</td>
              <td className="muted small">{dateTime(race.createdAt)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

export default RaceTable;
