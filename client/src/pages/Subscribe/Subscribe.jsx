import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Fade, Slide } from 'react-awesome-reveal';
import Swal from 'sweetalert2';
import { useAuth } from '../../contexts/AuthProvider';
import './Subscribe.css';

const Subscribe = ({ setCart }) => {
  const navigate = useNavigate();
  const { user, dbUser } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleSubscribe = () => {
    if (!user) {
      Swal.fire({
        icon: 'warning',
        title: 'Login Required',
        text: 'Please login to subscribe to the Candle of the Month box',
        confirmButtonText: 'Go to Login',
        background: '#1A1A2E',
        color: '#FAF3E0',
        confirmButtonColor: '#D4A373',
      }).then((result) => {
        if (result.isConfirmed) navigate('/login');
      });
      return;
    }

    if (dbUser?.subscription?.isActive) {
      Swal.fire({
        icon: 'info',
        title: 'Already Subscribed!',
        text: 'You already have an active subscription.',
        background: '#1A1A2E',
        color: '#FAF3E0',
        confirmButtonColor: '#D4A373',
      });
      return;
    }

    const subscriptionItem = {
      productId: 'sub_' + Date.now(), 
      name: 'Candle of the Month Subscription Box',
      price: 29.99,
      quantity: 1,
      image: 'https://images.unsplash.com/photo-1572979282582-7484df09831d?q=80&w=600&auto=format&fit=crop',
      isSubscription: true,
    };

    setCart(prev => {
      // Don't add duplicate subscription boxes
      if (prev.some(item => item.isSubscription)) return prev;
      return [...prev, subscriptionItem];
    });
    
    Swal.fire({
      icon: 'success',
      title: 'Added to Cart! 📦',
      text: 'Complete checkout to activate your subscription.',
      background: '#1A1A2E',
      color: '#FAF3E0',
      confirmButtonColor: '#D4A373',
      timer: 2000,
      showConfirmButton: false,
    });
    
    navigate('/cart');
  };

  return (
    <div className="subscribe-page">
      <div className="subscribe-hero">
        <div className="container">
          <Fade direction="down" triggerOnce>
            <h1>Candle of the Month Club</h1>
            <p>Discover a new, hand-poured seasonal scent delivered to your door every month.</p>
          </Fade>
        </div>
      </div>

      <div className="container" style={{ marginTop: '-50px' }}>
        <div className="subscribe-content">
          <Slide direction="up" triggerOnce>
            <div className="pricing-card glass-card">
              <div className="pricing-header">
                <h2>Monthly Box</h2>
                <div className="price">
                  <span className="currency">$</span>
                  <span className="amount">29.99</span>
                  <span className="period">/month</span>
                </div>
                <p>Free shipping on every box.</p>
              </div>
              <ul className="benefits-list">
                <li><i className="fa-solid fa-check"></i> One exclusive 16oz seasonal candle</li>
                <li><i className="fa-solid fa-check"></i> Free surprise sample (tea lights, wax melts)</li>
                <li><i className="fa-solid fa-check"></i> 15% off all other purchases while subscribed</li>
                <li><i className="fa-solid fa-check"></i> Cancel anytime from your dashboard</li>
              </ul>
              <button 
                className="btn-primary-custom subscribe-btn" 
                onClick={handleSubscribe}
                disabled={dbUser?.subscription?.isActive}
              >
                {dbUser?.subscription?.isActive ? 'Active Subscription' : 'Subscribe Now'}
              </button>
            </div>
          </Slide>

          <Fade direction="right" triggerOnce delay={200}>
            <div className="how-it-works glass-card">
              <h2>How it Works</h2>
              <div className="steps-list">
                <div className="step-item">
                  <div className="step-icon"><i className="fa-solid fa-box-open"></i></div>
                  <div className="step-text">
                    <h4>1. We Curate</h4>
                    <p>Our expert chandlers select the perfect scent profile for the season.</p>
                  </div>
                </div>
                <div className="step-item">
                  <div className="step-icon"><i className="fa-solid fa-truck-fast"></i></div>
                  <div className="step-text">
                    <h4>2. We Ship</h4>
                    <p>Your box ships on the 1st of every month with free delivery.</p>
                  </div>
                </div>
                <div className="step-item">
                  <div className="step-icon"><i className="fa-solid fa-face-smile"></i></div>
                  <div className="step-text">
                    <h4>3. You Enjoy</h4>
                    <p>Unbox, light the wick, and transform your space's ambiance.</p>
                  </div>
                </div>
              </div>
            </div>
          </Fade>
        </div>
      </div>
    </div>
  );
};

export default Subscribe;
