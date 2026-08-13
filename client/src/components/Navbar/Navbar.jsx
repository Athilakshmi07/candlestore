import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthProvider';
import { useState } from 'react';
import './Navbar.css';

const Navbar = ({ cartCount = 0 }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="navbar-custom" id="main-navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand" id="nav-brand">
          <span className="brand-icon">🕯️</span>
          <span className="brand-text">CandleGlow</span>
        </Link>

        <button
          className={`hamburger ${menuOpen ? 'active' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          id="nav-hamburger"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/" className="nav-link" id="nav-home" onClick={() => setMenuOpen(false)}>
            Home
          </Link>
          <Link to="/explore" className="nav-link" id="nav-explore" onClick={() => setMenuOpen(false)}>
            Explore
          </Link>
          <Link to="/custom-candle" className="nav-link" id="nav-custom" onClick={() => setMenuOpen(false)}>
            Custom Candle
          </Link>
          <Link to="/subscribe" className="nav-link" id="nav-subscribe" onClick={() => setMenuOpen(false)}>
            Subscribe
          </Link>

          {user && (
            <>
              <Link to="/cart" className="nav-link cart-link" id="nav-cart" onClick={() => setMenuOpen(false)}>
                <i className="fa-solid fa-cart-shopping"></i>
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </Link>
              <Link to="/dashboard" className="nav-link" id="nav-dashboard" onClick={() => setMenuOpen(false)}>
                Dashboard
              </Link>
            </>
          )}

          {user ? (
            <div className="nav-user-section">
              {user.photoURL && (
                <img src={user.photoURL} alt="avatar" className="nav-avatar" />
              )}
              <button className="btn-outline nav-logout-btn" onClick={handleLogout} id="nav-logout">
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-primary-custom nav-login-btn" id="nav-login" onClick={() => setMenuOpen(false)}>
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
