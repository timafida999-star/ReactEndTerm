import { Link } from 'react-router-dom';
import { TRACK_HINTS, TRACK_LABELS } from '../logic/performance';
import { PARTS } from '../logic/parts';

const AboutPage = () => (
  <div className="container section narrow">
    <p className="eyebrow">About</p>
    <h1>How Redline Syndicate works</h1>
    <p className="lead">
      Redline Syndicate is a street racing career manager. You buy cars from the dealership, tune them in your garage and race the ten members of the
      blacklist. Each win against a new rival pays a bounty and hands you their car.
    </p>

    <section className="panel about-block">
      <h2>Tracks decide the build</h2>
      <p className="muted">Each rival races on their home track. The race result depends on how well your tuned stats fit the track type.</p>
      <ul className="track-list">
        {Object.keys(TRACK_LABELS).map((type) => (
          <li key={type}>
            <span className={`track-tag track-${type}`}>{TRACK_LABELS[type]}</span>
            <span>{TRACK_HINTS[type]}</span>
          </li>
        ))}
      </ul>
    </section>

    <section className="panel about-block">
      <h2>Parts</h2>
      <ul className="parts-list">
        {PARTS.map((part) => (
          <li key={part.key}>
            <strong>{part.label}</strong>
            <span className="muted">{part.description}</span>
          </li>
        ))}
      </ul>
    </section>

    <section className="panel about-block">
      <h2>Rules of the street</h2>
      <ul className="rules">
        <li>Every race costs an entry fee of 10% of the rival bounty.</li>
        <li>Beat a rival for the first time to get the full bounty, a big rep boost and their car as a pink slip.</li>
        <li>Rivals unlock in order, from #10 up to #1.</li>
        <li>Each race raises your heat. High heat means a police chase is likely. Escape for extra rep or get busted and pay a fine.</li>
        <li>Pay to lay low and reduce heat, or sell cars for 60% of what you put into them.</li>
      </ul>
    </section>

    <section className="panel about-block">
      <h2>Built with</h2>
      <p className="muted">
        React, React Router, Redux Toolkit, Firebase Authentication, Cloud Firestore and a service worker for offline play. The car catalog and the rival list
        are served by an asynchronous API with search, filters, sorting and pagination.
      </p>
      <Link to="/dealership" className="button button-primary">Visit the dealership</Link>
    </section>
  </div>
);

export default AboutPage;
