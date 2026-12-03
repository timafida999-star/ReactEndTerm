import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="footer">
    <div className="container footer-inner">
      <p>
        <strong>Redline Syndicate</strong> · street racing career manager
      </p>
      <nav aria-label="Footer">
        <Link to="/about">About</Link>
        <Link to="/dealership">Dealership</Link>
        <Link to="/profile">Profile</Link>
      </nav>
    </div>
  </footer>
);

export default Footer;
