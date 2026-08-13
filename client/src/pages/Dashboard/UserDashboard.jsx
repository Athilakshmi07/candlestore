import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Fade, Slide } from 'react-awesome-reveal';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import { useAuth } from '../../contexts/AuthProvider';
import { getUserOrders, deleteOrder, createReview, updateAddresses, cancelSubscription } from '../../services/api';
import './Dashboard.css';

const UserDashboard = ({ setCart }) => {
  const { user, dbUser, setDbUser, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('orders');
  
  // Reviews
  const [rating, setRating] = useState(5);
  const { register: registerReview, handleSubmit: handleSubmitReview, reset: resetReview, formState: { errors: reviewErrors } } = useForm();
  
  // Addresses
  const { register: registerAddress, handleSubmit: handleSubmitAddress, reset: resetAddress } = useForm();
  const [showAddressForm, setShowAddressForm] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, [user, isAdmin]);

  const fetchOrders = async () => {
    if (!user?.email) return;
    try {
      const res = await getUserOrders(user.email);
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  const handleDeleteOrder = async (id) => {
    const result = await Swal.fire({
      title: 'Cancel Order?',
      text: 'This action cannot be undone',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, cancel it',
      cancelButtonText: 'Keep order',
      background: '#1A1A2E',
      color: '#FAF3E0',
      confirmButtonColor: '#EF5350',
      cancelButtonColor: '#D4A373',
    });

    if (result.isConfirmed) {
      try {
        await deleteOrder(id);
        setOrders((prev) => prev.filter((o) => o._id !== id));
        Swal.fire({
          icon: 'success',
          title: 'Order Cancelled',
          background: '#1A1A2E',
          color: '#FAF3E0',
          confirmButtonColor: '#D4A373',
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (err) {
        Swal.fire({
          icon: 'error',
          title: 'Failed',
          text: err.response?.data?.message || 'Could not cancel order',
          background: '#1A1A2E',
          color: '#FAF3E0',
          confirmButtonColor: '#D4A373',
        });
      }
    }
  };

  const handleReorder = (order) => {
    order.products.forEach(item => {
      setCart(prev => {
        const existing = prev.find((i) => i.productId === item.productId);
        if (existing) {
          return prev.map((i) => i.productId === item.productId ? { ...i, quantity: i.quantity + item.quantity } : i);
        }
        return [...prev, item];
      });
    });
    
    Swal.fire({
      icon: 'success',
      title: 'Items Added to Cart',
      text: 'Redirecting to checkout...',
      background: '#1A1A2E',
      color: '#FAF3E0',
      timer: 1500,
      showConfirmButton: false,
    });
    setTimeout(() => navigate('/cart'), 1500);
  };

  const handleCancelSubscription = async () => {
    const result = await Swal.fire({
      title: 'Cancel Subscription?',
      text: 'You will no longer receive the Candle of the Month.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, cancel it',
      cancelButtonText: 'Keep subscription',
      background: '#1A1A2E',
      color: '#FAF3E0',
      confirmButtonColor: '#EF5350',
      cancelButtonColor: '#D4A373',
    });

    if (result.isConfirmed) {
      try {
        await cancelSubscription(user.email);
        setDbUser(prev => ({ ...prev, subscription: { isActive: false } }));
        Swal.fire({
          icon: 'success',
          title: 'Subscription Cancelled',
          background: '#1A1A2E',
          color: '#FAF3E0',
          confirmButtonColor: '#D4A373',
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (err) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err.response?.data?.message || 'Could not cancel subscription',
          background: '#1A1A2E',
          color: '#FAF3E0',
          confirmButtonColor: '#D4A373',
        });
      }
    }
  };

  const onReviewSubmit = async (data) => {
    try {
      await createReview({
        userEmail: user.email,
        userName: user.displayName || 'Anonymous',
        userPhoto: user.photoURL || '',
        rating,
        comment: data.comment,
      });
      Swal.fire({
        icon: 'success',
        title: 'Review Submitted! ⭐',
        text: 'Thank you for your feedback',
        background: '#1A1A2E',
        color: '#FAF3E0',
        confirmButtonColor: '#D4A373',
      });
      resetReview();
      setRating(5);
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Failed',
        text: 'Could not submit review',
        background: '#1A1A2E',
        color: '#FAF3E0',
        confirmButtonColor: '#D4A373',
      });
    }
  };

  const onAddAddress = async (data) => {
    try {
      const newAddresses = [...(dbUser?.addresses || []), data];
      const res = await updateAddresses(user.email, newAddresses);
      setDbUser(prev => ({ ...prev, addresses: res.data }));
      setShowAddressForm(false);
      resetAddress();
      Swal.fire({ icon: 'success', title: 'Address Added', background: '#1A1A2E', color: '#FAF3E0', timer: 1500, showConfirmButton: false });
    } catch (err) {
      console.error(err);
      Swal.fire({ icon: 'error', title: 'Failed to add address', background: '#1A1A2E', color: '#FAF3E0' });
    }
  };

  const removeAddress = async (index) => {
    try {
      const newAddresses = [...dbUser.addresses];
      newAddresses.splice(index, 1);
      const res = await updateAddresses(user.email, newAddresses);
      setDbUser(prev => ({ ...prev, addresses: res.data }));
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      pending: 'badge-pending',
      approved: 'badge-approved',
      shipped: 'badge-shipped',
      delivered: 'badge-delivered',
    };
    return map[status] || 'badge-pending';
  };

  // Timeline Step logic
  const getTimelineSteps = (status) => {
    const steps = ['pending', 'approved', 'shipped', 'delivered'];
    const currentIdx = steps.indexOf(status);
    return steps.map((s, i) => ({
      name: s,
      active: i <= currentIdx,
      isCurrent: i === currentIdx
    }));
  };

  return (
    <div className="dashboard-page">
      <div className="container">
        <Fade direction="up" triggerOnce>
          <div className="dashboard-header">
            <div className="dashboard-user-info">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="avatar" className="dashboard-avatar" />
              ) : (
                <div className="dashboard-avatar-placeholder">
                  {user?.displayName?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              )}
              <div>
                <h1>Hello, {user?.displayName || 'User'}!</h1>
                <p>{user?.email}</p>
                <div style={{ marginTop: '0.5rem', display: 'inline-block', background: 'rgba(255,255,255,0.1)', padding: '5px 10px', borderRadius: '20px', fontSize: '0.9rem' }}>
                  🔥 <strong style={{ color: 'var(--primary)' }}>{dbUser?.wickPoints || 0}</strong> Wick Points
                </div>
                {dbUser?.subscription?.isActive && (
                  <div style={{ marginTop: '0.5rem', marginLeft: '10px', display: 'inline-block', background: 'rgba(212,163,115,0.2)', border: '1px solid var(--primary)', padding: '5px 10px', borderRadius: '20px', fontSize: '0.9rem' }}>
                    📦 <strong style={{ color: 'var(--primary)' }}>Active Subscriber</strong>
                    <button onClick={handleCancelSubscription} style={{ background: 'none', border: 'none', color: '#EF5350', marginLeft: '10px', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.8rem' }}>Cancel</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Fade>

        {/* Tabs */}
        <div className="dashboard-tabs">
          <button className={`dash-tab ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
            <i className="fa-solid fa-box"></i> My Orders
          </button>
          <button className={`dash-tab ${activeTab === 'addresses' ? 'active' : ''}`} onClick={() => setActiveTab('addresses')}>
            <i className="fa-solid fa-map-location-dot"></i> Saved Addresses
          </button>
          <button className={`dash-tab ${activeTab === 'review' ? 'active' : ''}`} onClick={() => setActiveTab('review')}>
            <i className="fa-solid fa-star"></i> Site Review
          </button>
        </div>

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="dashboard-content">
            {orders.length === 0 ? (
              <div className="dashboard-empty">
                <span className="dashboard-empty-icon">📦</span>
                <h3>No orders yet</h3>
                <p>Start exploring our candle collection!</p>
                <button className="btn-primary-custom" onClick={() => navigate('/explore')}>Browse Candles</button>
              </div>
            ) : (
              <Slide direction="up" cascade damping={0.08} triggerOnce>
                {orders.map((order) => (
                  <div className="order-card glass-card" key={order._id}>
                    <div className="order-card-header">
                      <div>
                        <span className="order-id">Order #{order._id?.slice(-8).toUpperCase()}</span>
                        <span className="order-date">
                          {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <span className={`badge-status ${getStatusBadge(order.status)}`}>{order.status}</span>
                    </div>

                    {/* Timeline */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', margin: '2rem 0', position: 'relative' }}>
                      <div style={{ position: 'absolute', top: '15px', left: '10%', right: '10%', height: '2px', background: 'rgba(255,255,255,0.1)', zIndex: 0 }}></div>
                      {getTimelineSteps(order.status).map((step, idx) => (
                        <div key={step.name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1 }}>
                          <div style={{ 
                            width: '30px', height: '30px', borderRadius: '50%', 
                            background: step.active ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                            display: 'flex', justifyContent: 'center', alignItems: 'center',
                            color: step.active ? '#fff' : 'var(--text-light)',
                            boxShadow: step.isCurrent ? '0 0 10px var(--primary)' : 'none'
                          }}>
                            {step.active ? '✓' : idx + 1}
                          </div>
                          <span style={{ fontSize: '0.8rem', marginTop: '0.5rem', textTransform: 'capitalize', color: step.active ? '#fff' : 'var(--text-light)' }}>
                            {step.name}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="order-items">
                      {order.products?.map((item, i) => (
                        <div className="order-item" key={i}>
                          {item.image && <img src={item.image} alt={item.name} className="order-item-img" />}
                          <span className="order-item-name">{item.name}</span>
                          <span className="order-item-qty">×{item.quantity}</span>
                          <span className="order-item-price">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="order-card-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div className="order-total">
                        Total: <strong>${order.totalPrice?.toFixed(2)}</strong>
                      </div>
                      <div style={{ display: 'flex', gap: '1rem' }}>
                        <button className="btn-outline" onClick={() => handleReorder(order)} style={{ padding: '6px 16px', fontSize: '0.8rem' }}>
                          <i className="fa-solid fa-rotate-right"></i> Reorder
                        </button>
                        {order.status === 'pending' && (
                          <button className="btn-danger" onClick={() => handleDeleteOrder(order._id)} style={{ padding: '6px 16px', fontSize: '0.8rem' }}>
                            <i className="fa-solid fa-trash-can"></i> Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </Slide>
            )}
          </div>
        )}

        {/* Addresses Tab */}
        {activeTab === 'addresses' && (
          <div className="dashboard-content">
            <Fade triggerOnce>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2>My Addresses</h2>
                <button className="btn-primary-custom" onClick={() => setShowAddressForm(!showAddressForm)}>
                  {showAddressForm ? 'Cancel' : 'Add New Address'}
                </button>
              </div>

              {showAddressForm && (
                <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
                  <form onSubmit={handleSubmitAddress(onAddAddress)}>
                    <div className="form-group">
                      <label className="form-label">Street Address</label>
                      <input className="form-input" {...registerAddress('street', { required: true })} />
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <div className="form-group" style={{ flex: 1 }}>
                        <label className="form-label">City</label>
                        <input className="form-input" {...registerAddress('city', { required: true })} />
                      </div>
                      <div className="form-group" style={{ flex: 1 }}>
                        <label className="form-label">State</label>
                        <input className="form-input" {...registerAddress('state', { required: true })} />
                      </div>
                      <div className="form-group" style={{ flex: 1 }}>
                        <label className="form-label">Zip Code</label>
                        <input className="form-input" {...registerAddress('zip', { required: true })} />
                      </div>
                    </div>
                    <button type="submit" className="btn-primary-custom">Save Address</button>
                  </form>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {dbUser?.addresses?.map((addr, idx) => (
                  <div key={idx} className="glass-card" style={{ padding: '1.5rem', position: 'relative' }}>
                    <p style={{ margin: 0, fontSize: '1.1rem' }}>{addr.street}</p>
                    <p style={{ margin: '5px 0', color: 'var(--text-light)' }}>{addr.city}, {addr.state} {addr.zip}</p>
                    <button 
                      onClick={() => removeAddress(idx)}
                      style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', color: '#EF5350', cursor: 'pointer' }}
                    >
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </div>
                ))}
                {(!dbUser?.addresses || dbUser.addresses.length === 0) && !showAddressForm && (
                  <p style={{ color: 'var(--text-light)' }}>No saved addresses found.</p>
                )}
              </div>
            </Fade>
          </div>
        )}

        {/* Review Tab */}
        {activeTab === 'review' && (
          <Fade triggerOnce>
            <div className="review-form-card glass-card">
              <h3>Share Your Experience</h3>
              <p>Your feedback helps us create better candles! ✨</p>
              <form onSubmit={handleSubmitReview(onReviewSubmit)} id="review-form">
                <div className="form-group">
                  <label className="form-label">Rating</label>
                  <div className="star-rating-input">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} type="button" className={`star-btn ${star <= rating ? 'active' : ''}`} onClick={() => setRating(star)}>
                        <i className={`fa-${star <= rating ? 'solid' : 'regular'} fa-star`}></i>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Your Review</label>
                  <textarea
                    className="form-input" rows="5" placeholder="Tell us about your overall experience..."
                    {...registerReview('comment', { required: 'Please write a review', minLength: { value: 10, message: 'At least 10 characters' } })}
                  ></textarea>
                  {reviewErrors.comment && <span className="form-error">{reviewErrors.comment.message}</span>}
                </div>
                <button type="submit" className="btn-primary-custom"><i className="fa-solid fa-paper-plane"></i> Submit Site Review</button>
              </form>
            </div>
          </Fade>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
