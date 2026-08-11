import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Fade } from 'react-awesome-reveal';
import Swal from 'sweetalert2';
import { useAuth } from '../../contexts/AuthProvider';
import { createOrder } from '../../services/api';
import './Cart.css';

const Cart = ({ cart, setCart }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors }, reset } = useForm();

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
      }
    });
  };

  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const onSubmit = async (data) => {
    try {
      const orderData = {
        userEmail: user.email,
        userName: user.displayName || 'User',
        products: cart,
        totalPrice,
        address: data.address,
        phone: data.phone,
      };
      await createOrder(orderData);
      Swal.fire({
        icon: 'success',
        title: 'Order Placed! 🎉',
        text: 'Your candles are on their way!',
        background: '#1A1A2E',
        color: '#FAF3E0',
        confirmButtonColor: '#D4A373',
      });
      setCart([]);
      reset();
      navigate('/dashboard');
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Order Failed',
        text: err.response?.data?.message || 'Something went wrong',
        background: '#1A1A2E',
        color: '#FAF3E0',
        confirmButtonColor: '#D4A373',
      });
    }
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
                  <button type="submit" className="btn-primary-custom checkout-btn" id="place-order-btn">
                    <i className="fa-solid fa-credit-card"></i> Place Order
                  </button>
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
