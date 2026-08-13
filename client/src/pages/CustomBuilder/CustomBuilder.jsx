import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Fade, Slide } from 'react-awesome-reveal';
import Swal from 'sweetalert2';
import { useAuth } from '../../contexts/AuthProvider';
import './CustomBuilder.css';

const CustomBuilder = ({ setCart }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [step, setStep] = useState(1);
  const [jarSize, setJarSize] = useState('8oz'); // 8oz or 16oz
  const [scent, setScent] = useState('Vanilla Bean');
  const [labelText, setLabelText] = useState('');

  const scents = [
    'Vanilla Bean', 'Lavender Breeze', 'Citrus Splash', 
    'Sandalwood Rose', 'Fresh Linen', 'Autumn Spices'
  ];

  const price = jarSize === '8oz' ? 25 : 35;

  const handleNext = () => setStep(prev => Math.min(prev + 1, 3));
  const handlePrev = () => setStep(prev => Math.max(prev - 1, 1));

  const handleAddToCart = () => {
    if (!user) {
      Swal.fire({
        icon: 'warning',
        title: 'Login Required',
        text: 'Please login to add custom candles to your cart',
        confirmButtonText: 'Go to Login',
        background: '#1A1A2E',
        color: '#FAF3E0',
        confirmButtonColor: '#D4A373',
      }).then((result) => {
        if (result.isConfirmed) navigate('/login');
      });
      return;
    }

    const customItem = {
      productId: 'custom_' + Date.now(), // Unique ID for cart
      name: `Custom Candle (${jarSize})`,
      price: price,
      quantity: 1,
      image: 'https://images.unsplash.com/photo-1605810731057-0b1a039d5690?q=80&w=600&auto=format&fit=crop', // generic custom candle image
      isCustom: true,
      customDetails: {
        jarSize,
        scent,
        labelText: labelText || 'My Custom Candle'
      }
    };

    setCart(prev => [...prev, customItem]);
    
    Swal.fire({
      icon: 'success',
      title: 'Custom Candle Added! 🛠️',
      background: '#1A1A2E',
      color: '#FAF3E0',
      confirmButtonColor: '#D4A373',
      timer: 2000,
      showConfirmButton: false,
    });
    
    navigate('/cart');
  };

  return (
    <div className="custom-builder-page">
      <div className="container">
        <Fade direction="down" triggerOnce>
          <div className="builder-header">
            <h1>Build Your Custom Candle</h1>
            <p>Design a candle that is uniquely yours in 3 easy steps.</p>
          </div>
        </Fade>

        <div className="builder-content">
          {/* Left Side: Preview */}
          <Fade direction="right" triggerOnce>
            <div className="builder-preview glass-card">
              <div className="preview-jar">
                <div className={`jar-glass ${jarSize === '16oz' ? 'jar-16oz' : 'jar-8oz'}`}>
                  <div className="jar-label">
                    <h3>{labelText || 'Your Label Here'}</h3>
                    <p className="jar-scent">{scent}</p>
                    <p className="jar-size">{jarSize}</p>
                  </div>
                </div>
              </div>
              <div className="preview-details">
                <h2>Total: ${price}</h2>
              </div>
            </div>
          </Fade>

          {/* Right Side: Form Controls */}
          <Slide direction="up" triggerOnce>
            <div className="builder-controls glass-card">
              <div className="step-indicator">
                <div className={`step-dot ${step >= 1 ? 'active' : ''}`}>1</div>
                <div className="step-line"></div>
                <div className={`step-dot ${step >= 2 ? 'active' : ''}`}>2</div>
                <div className="step-line"></div>
                <div className={`step-dot ${step >= 3 ? 'active' : ''}`}>3</div>
              </div>

              <div className="step-content">
                {step === 1 && (
                  <div className="step-panel">
                    <h2>Step 1: Choose Jar Size</h2>
                    <div className="options-grid">
                      <button 
                        className={`option-btn ${jarSize === '8oz' ? 'selected' : ''}`}
                        onClick={() => setJarSize('8oz')}
                      >
                        <strong>8 oz</strong>
                        <span>$25.00</span>
                      </button>
                      <button 
                        className={`option-btn ${jarSize === '16oz' ? 'selected' : ''}`}
                        onClick={() => setJarSize('16oz')}
                      >
                        <strong>16 oz</strong>
                        <span>$35.00</span>
                      </button>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="step-panel">
                    <h2>Step 2: Choose Your Scent</h2>
                    <div className="options-grid">
                      {scents.map(s => (
                        <button 
                          key={s}
                          className={`option-btn ${scent === s ? 'selected' : ''}`}
                          onClick={() => setScent(s)}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="step-panel">
                    <h2>Step 3: Custom Label</h2>
                    <p>What should your candle say?</p>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. Happy Birthday Sarah!" 
                      value={labelText}
                      onChange={e => setLabelText(e.target.value)}
                      maxLength={30}
                    />
                    <small style={{ color: 'var(--text-light)' }}>{30 - labelText.length} characters remaining</small>
                  </div>
                )}
              </div>

              <div className="builder-actions">
                {step > 1 ? (
                  <button className="btn-outline" onClick={handlePrev}>Back</button>
                ) : <div></div>}
                
                {step < 3 ? (
                  <button className="btn-primary-custom" onClick={handleNext}>Next Step</button>
                ) : (
                  <button className="btn-primary-custom" onClick={handleAddToCart}>
                    <i className="fa-solid fa-cart-plus"></i> Add to Cart
                  </button>
                )}
              </div>
            </div>
          </Slide>
        </div>
      </div>
    </div>
  );
};

export default CustomBuilder;
