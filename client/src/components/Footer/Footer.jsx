import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer" id="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <h3>
              <span className="brand-icon">🕯️</span> CandleGlow
            </h3>
            <p>
              Handcrafted candles that illuminate your space and soothe your soul.
              Every candle tells a story of warmth and tranquility.
            </p>
            <div className="footer-socials">
              <a href="#" aria-label="Facebook" className="social-icon"><i className="fa-brands fa-facebook-f"></i></a>
              <a href="#" aria-label="Instagram" className="social-icon"><i className="fa-brands fa-instagram"></i></a>
              <a href="#" aria-label="Twitter" className="social-icon"><i className="fa-brands fa-x-twitter"></i></a>
              <a href="#" aria-label="Pinterest" className="social-icon"><i className="fa-brands fa-pinterest-p"></i></a>
            </div>
          </div>

          <div className="footer-links-group">
            <h4>Quick Links</h4>
            <Link to="/">Home</Link>
            <Link to="/explore">Explore Candles</Link>
            <Link to="/cart">My Cart</Link>
            <Link to="/dashboard">Dashboard</Link>
          </div>

          <div className="footer-links-group">
            <h4>Categories</h4>
            <Link to="/explore?category=soy">Soy Candles</Link>
            <Link to="/explore?category=beeswax">Beeswax Candles</Link>
            <Link to="/explore?category=scented">Scented Candles</Link>
            <Link to="/explore?category=decorative">Decorative</Link>
          </div>

          <div className="footer-newsletter">
            <h4>Stay Illuminated</h4>
            <p>Subscribe for new arrivals and special offers.</p>
            <div className="newsletter-form">
              <input
                type="email"
                placeholder="Your email"
                className="form-input newsletter-input"
                id="footer-newsletter-input"
              />
              <button className="btn-primary-custom newsletter-btn" id="footer-newsletter-btn">
                <i className="fa-solid fa-paper-plane"></i>
              </button>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} CandleGlow. Handcrafted with ❤️</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
