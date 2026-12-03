import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useAuth } from '../hooks/useAuth';
import { logout } from '../store/slices/authSlice';
import { money } from '../utils/format';
import HeatMeter from './HeatMeter';

const LINKS = [
  { to: '/dealership', label: 'Dealership' },
  { to: '/garage', label: 'Garage', auth: true },
  { to: '/blacklist', label: 'Blacklist', auth: true },
  { to: '/dashboard', label: 'Dashboard', auth: true },
  { to: '/about', label: 'About' }
];

const Navbar = () => {
  const { user, player, ready } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [location.pathname]);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="brand" aria-label="Redline Syndicate home">
          <span className="brand-mark">RS</span>
          <span className="brand-text">Redline<span>Syndicate</span></span>
        </Link>
        <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen((value) => !value)}>
          <span className="visually-hidden">Menu</span>
          <span aria-hidden="true" />
        </button>
        <nav id="main-nav" className={`nav-links ${open ? 'is-open' : ''}`}>
          {LINKS.filter((link) => !link.auth || user).map((link) => (
            <NavLink key={link.to} to={link.to} className={({ isActive }) => (isActive ? 'is-active' : '')}>
              {link.label}
            </NavLink>
          ))}
          <div className="nav-user">
            {!ready ? null : user ? (
              <>
                {player && (
                  <div className="nav-wallet">
                    <span className="cash">{money(player.cash)}</span>
                    <HeatMeter heat={player.heat} showLabel={false} />
                  </div>
                )}
                <NavLink to="/profile" className={({ isActive }) => `nav-avatar ${isActive ? 'is-active' : ''}`} title="Profile">
                  <span aria-hidden="true">{user.displayName.charAt(0).toUpperCase()}</span>
                  <span className="nav-name">{user.displayName}</span>
                </NavLink>
                <button type="button" className="button button-ghost button-small" onClick={handleLogout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="button button-ghost button-small">Log in</NavLink>
                <NavLink to="/signup" className="button button-primary button-small">Sign up</NavLink>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
