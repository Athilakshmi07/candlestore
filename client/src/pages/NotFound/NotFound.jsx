import { Link } from 'react-router-dom';
import { Fade } from 'react-awesome-reveal';

const NotFound = () => {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: '20px',
    }}>
      <Fade triggerOnce>
        <div>
          <span style={{ fontSize: '6rem', display: 'block', marginBottom: '16px' }}>🕯️</span>
          <h1 style={{ fontSize: 'clamp(4rem, 10vw, 8rem)', color: 'var(--color-primary)', marginBottom: '8px' }}>
            404
          </h1>
          <h2 style={{ marginBottom: '16px' }}>Page Not Found</h2>
          <p style={{ marginBottom: '32px', maxWidth: '400px', margin: '0 auto 32px' }}>
            The candle you&apos;re looking for seems to have burned out. Let&apos;s get you back on track.
          </p>
          <Link to="/" className="btn-primary-custom" id="go-home-btn">
            <i className="fa-solid fa-house"></i> Back to Home
          </Link>
        </div>
      </Fade>
    </div>
  );
};

export default NotFound;
