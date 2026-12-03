import { Link, useLocation } from 'react-router-dom';

const NotFoundPage = () => {
  const { pathname } = useLocation();
  return (
    <div className="container section narrow center-page">
      <p className="not-found-code">404</p>
      <h1>Wrong turn</h1>
      <p className="lead">
        There is nothing at <code>{pathname}</code>. The street you are looking for does not exist.
      </p>
      <div className="hero-actions">
        <Link to="/" className="button button-primary">Back home</Link>
        <Link to="/dealership" className="button button-ghost">Dealership</Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
