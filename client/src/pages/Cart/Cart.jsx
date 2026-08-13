import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Fade } from 'react-awesome-reveal';
import Swal from 'sweetalert2';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import { useAuth } from '../../contexts/AuthProvider';
import { createOrder, validateCoupon, createPaymentIntent } from '../../services/api';
import CheckoutForm from './CheckoutForm';
import './Cart.css';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_dummy');

const Cart = ({ cart, setCart }) => {
  const { user, dbUser } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [couponData, setCouponData] = useState(null); // { couponId, discount, finalPrice, code, ... }
  const [couponError, setCouponError] = useState('');
  const [validating, setValidating] = useState(false);

  // Points state
  const [usePoints, setUsePoints] = useState(false);
  const maxPointsDiscount = dbUser?.wickPoints ? Math.floor(dbUser.wickPoints / 100) : 0;

  // Payment state
  const [clientSecret, setClientSecret] = useState(null);
  const [preparedOrderData, setPreparedOrderData] = useState(null);
  const [isInitiatingPayment, setIsInitiatingPayment] = useState(false);

  const updateQuantity = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
    // Clear coupon when cart changes (price may change)
    setCouponData(null);
    setCouponError('');
  };

  const removeItem = (productId) => {
    Swal.fire({
      title: 'Remove Item?',
      text: 'This item will be removed from your cart',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, remove it',
      cancelButtonText: 'Keep it',
      background: '#1A1A2E',
      color: '#FAF3E0',
      confirmButtonColor: '#EF5350',
      cancelButtonColor: '#D4A373',
    }).then((result) => {
      if (result.isConfirmed) {
        setCart((prev) => prev.filter((item) => item.productId !== productId));
        setCouponData(null);
      }
    });
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = couponData?.discount || 0;
  const pointsDiscount = usePoints ? maxPointsDiscount : 0;
  const totalPrice = Math.max(0, subtotal - discount - pointsDiscount);

  // Coupon validation
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidating(true);
    setCouponError('');
    setCouponData(null);
    try {
      const res = await validateCoupon(couponCode, subtotal);
      if (res.data.valid) {
        setCouponData(res.data);
        setCouponError('');
      }
    } catch (err) {
      setCouponError(err.response?.data?.message || 'Invalid coupon code');
      setCouponData(null);
    }
    setValidating(false);
  };

  const handleRemoveCoupon = () => {
    setCouponData(null);
    setCouponCode('');
    setCouponError('');
  };

  const onSubmit = async (data) => {
    try {
      setIsInitiatingPayment(true);
      const orderData = {
        userEmail: user.email,
        userName: user.displayName || 'User',
        products: cart,
        totalPrice,
        address: data.address,
        phone: data.phone,
        ...(couponData?.couponId && { couponId: couponData.couponId }),
        ...(usePoints && { pointsRedeemed: maxPointsDiscount * 100 }),
        isSubscription: cart.some(item => item.isSubscription),
      };
      
      // Get Stripe client secret
      const res = await createPaymentIntent(totalPrice);
      
      setPreparedOrderData(orderData);
      setClientSecret(res.data.clientSecret);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Payment Initialization Failed',
        text: err.response?.data?.message || 'Something went wrong',
        background: '#1A1A2E',
        color: '#FAF3E0',
        confirmButtonColor: '#D4A373',
      });
    } finally {
      setIsInitiatingPayment(false);
    }
  };

  const handlePaymentSuccess = () => {
    setCart([]);
    reset();
    setCouponData(null);
    setCouponCode('');
    setClientSecret(null);
    navigate('/dashboard');
  };

  return (
    <div className="cart-page">
      <div className="container">
        <Fade direction="up" triggerOnce>
          <div className="cart-header">
            <h1><i className="fa-solid fa-cart-shopping"></i> Your Cart</h1>
            <p>{cart.length} item{cart.length !== 1 ? 's' : ''} in your cart</p>
          </div>
        </Fade>

        {cart.length === 0 ? (
          <Fade triggerOnce>
            <div className="cart-empty">
              <span className="cart-empty-icon">🛒</span>
              <h3>Your cart is empty</h3>
              <p>Looks like you haven&apos;t added any candles yet</p>
              <button className="btn-primary-custom" onClick={() => navigate('/explore')}>
                Start Shopping <i className="fa-solid fa-arrow-right"></i>
              </button>
            </div>
          </Fade>
        ) : (
          <div className="cart-layout">
            {/* Cart Items */}
            <div className="cart-items">
              {cart.map((item) => (
                <Fade key={item.productId} triggerOnce>
                  <div className="cart-item glass-card" id={`cart-item-${item.productId}`}>
                    <img src={item.image} alt={item.name} className="cart-item-image" />
                    <div className="cart-item-info">
                      <h4>{item.name}</h4>
                      {item.isCustom && item.customDetails && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: '5px' }}>
                          <p style={{ margin: '2px 0' }}>Scent: {item.customDetails.scent}</p>
                          <p style={{ margin: '2px 0' }}>Label: "{item.customDetails.labelText}"</p>
                        </div>
                      )}
                      <p className="cart-item-price">${item.price?.toFixed(2)} each</p>
                      <div className="cart-item-controls">
                        <div className="quantity-controls">
                          <button className="qty-btn" onClick={() => updateQuantity(item.productId, -1)}>−</button>
                          <span className="qty-value">{item.quantity}</span>
                          <button className="qty-btn" onClick={() => updateQuantity(item.productId, 1)}>+</button>
                        </div>
                        <span className="cart-item-subtotal">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                        <button
                          className="cart-item-remove"
                          onClick={() => removeItem(item.productId)}
                          aria-label="Remove item"
                        >
                          <i className="fa-solid fa-trash-can"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </Fade>
              ))}
            </div>

            {/* Order Summary & Checkout Form */}
            <div className="cart-sidebar">
              <Fade triggerOnce>
                <div className="cart-summary glass-card">
                  <h3>Order Summary</h3>
                  <div className="summary-rows">
                    {cart.map((item) => (
                      <div className="summary-row" key={item.productId}>
                        <span>{item.name} × {item.quantity}</span>
                        <span>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Coupon Section */}
                  <div className="coupon-section">
                    {couponData ? (
                      <div className="coupon-applied">
                        <div className="coupon-applied-info">
                          <i className="fa-solid fa-tag" style={{ color: 'var(--color-success)' }}></i>
                          <span>
                            <strong>{couponData.code}</strong> — {couponData.type === 'percentage' ? `${couponData.value}% off` : `$${couponData.value} off`}
                          </span>
                        </div>
                        <button className="coupon-remove-btn" onClick={handleRemoveCoupon} title="Remove coupon">
                          <i className="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    ) : (
                      <div className="coupon-input-row">
                        <input
                          type="text"
                          className="form-input coupon-input"
                          placeholder="Enter coupon code"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleApplyCoupon())}
                          id="coupon-input"
                        />
                        <button
                          className="btn-outline coupon-apply-btn"
                          onClick={handleApplyCoupon}
                          disabled={validating || !couponCode.trim()}
                          id="apply-coupon-btn"
                        >
                          {validating ? <i className="fa-solid fa-spinner fa-spin"></i> : 'Apply'}
                        </button>
                      </div>
                    )}
                    {couponError && <span className="coupon-error"><i className="fa-solid fa-circle-exclamation"></i> {couponError}</span>}
                  </div>

                  {/* Wick Points Section */}
                  {maxPointsDiscount > 0 && (
                    <div className="points-section" style={{ marginTop: '1rem', background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <span><i className="fa-solid fa-fire" style={{ color: 'var(--primary)' }}></i> Wick Points</span>
                        <strong>{dbUser.wickPoints} pts</strong>
                      </div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={usePoints} 
                          onChange={(e) => setUsePoints(e.target.checked)} 
                        />
                        Redeem {maxPointsDiscount * 100} pts for ${maxPointsDiscount.toFixed(2)} off
                      </label>
                    </div>
                  )}

                  <div className="summary-divider"></div>

                  {/* Subtotal & Discount */}
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="summary-row discount-row">
                      <span><i className="fa-solid fa-tag"></i> Discount</span>
                      <span>−${discount.toFixed(2)}</span>
                    </div>
                  )}
                  {pointsDiscount > 0 && (
                    <div className="summary-row discount-row">
                      <span><i className="fa-solid fa-fire"></i> Points Redeemed</span>
                      <span>−${pointsDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="summary-divider"></div>
                  <div className="summary-total">
                    <span>Total</span>
                    <span className="total-amount">${totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </Fade>

              <Fade triggerOnce delay={100}>
                <form className="checkout-form glass-card" onSubmit={handleSubmit(onSubmit)} id="checkout-form">
                  <h3>Shipping Details</h3>
                  {dbUser?.addresses?.length > 0 && (
                    <div className="form-group">
                      <label className="form-label">Saved Addresses</label>
                      <select 
                        className="form-input" 
                        onChange={(e) => {
                          if(e.target.value) {
                            const addr = dbUser.addresses[e.target.value];
                            const formatted = `${addr.street}\n${addr.city}, ${addr.state} ${addr.zip}`;
                            reset({ ...register(), address: formatted });
                          }
                        }}
                      >
                        <option value="">-- Select a saved address --</option>
                        {dbUser.addresses.map((addr, idx) => (
                          <option key={idx} value={idx}>{addr.street}, {addr.city}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="form-group">
                    <label className="form-label">Delivery Address</label>
                    <textarea
                      className="form-input"
                      rows="3"
                      placeholder="Enter your full address"
                      {...register('address', { required: 'Address is required' })}
                      id="checkout-address"
                    ></textarea>
                    {errors.address && <span className="form-error">{errors.address.message}</span>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input
                      type="tel"
                      className="form-input"
                      placeholder="Enter your phone number"
                      {...register('phone', { required: 'Phone number is required' })}
                      id="checkout-phone"
                    />
                    {errors.phone && <span className="form-error">{errors.phone.message}</span>}
                  </div>
                  
                  {!clientSecret ? (
                    <button type="submit" className="btn-primary-custom checkout-btn" disabled={isInitiatingPayment} id="place-order-btn">
                      <i className={`fa-solid fa-${isInitiatingPayment ? 'spinner fa-spin' : 'credit-card'}`}></i> 
                      {isInitiatingPayment ? ' Preparing Payment...' : ' Continue to Payment'}
                    </button>
                  ) : (
                    <div className="payment-element-container" style={{ marginTop: 'var(--space-lg)', padding: 'var(--space-md)', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-md)' }}>
                      <Elements stripe={stripePromise} options={{ clientSecret, theme: 'night' }}>
                        <CheckoutForm orderData={preparedOrderData} onSuccess={handlePaymentSuccess} />
                      </Elements>
                      <button type="button" className="btn-outline" style={{ marginTop: 'var(--space-md)', width: '100%' }} onClick={() => setClientSecret(null)}>
                        Cancel Payment
                      </button>
                    </div>
                  )}
                </form>
              </Fade>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
