import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Fade, Slide } from 'react-awesome-reveal';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import { useAuth } from '../../contexts/AuthProvider';
import { getUserOrders, deleteOrder, createReview } from '../../services/api';
import './Dashboard.css';

const UserDashboard = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('orders');
  const [rating, setRating] = useState(5);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    if (isAdmin) {
      navigate('/dashboard/admin');
      return;
    }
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
      reset();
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

  const getStatusBadge = (status) => {
    const map = {
      pending: 'badge-pending',
      approved: 'badge-approved',
      shipped: 'badge-shipped',
      delivered: 'badge-delivered',
    };
    return map[status] || 'badge-pending';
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
              </div>
            </div>
          </div>
        </Fade>

        {/* Tabs */}
        <div className="dashboard-tabs">
          <button
            className={`dash-tab ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
            id="tab-orders"
          >
            <i className="fa-solid fa-box"></i> My Orders
          </button>
          <button
            className={`dash-tab ${activeTab === 'review' ? 'active' : ''}`}
            onClick={() => setActiveTab('review')}
            id="tab-review"
          >
            <i className="fa-solid fa-star"></i> Write Review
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
                <button className="btn-primary-custom" onClick={() => navigate('/explore')}>
                  Browse Candles
                </button>
              </div>
            ) : (
              <Slide direction="up" cascade damping={0.08} triggerOnce>
                {orders.map((order) => (
                  <div className="order-card glass-card" key={order._id} id={`order-${order._id}`}>
                    <div className="order-card-header">
                      <div>
                        <span className="order-id">Order #{order._id?.slice(-8).toUpperCase()}</span>
                        <span className="order-date">
                          {new Date(order.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric', month: 'short', day: 'numeric',
                          })}
                        </span>
                      </div>
                      <span className={`badge-status ${getStatusBadge(order.status)}`}>
                        {order.status}
                      </span>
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
                    <div className="order-card-footer">
                      <div className="order-total">
                        Total: <strong>${order.totalPrice?.toFixed(2)}</strong>
                      </div>
                      {order.status === 'pending' && (
                        <button
                          className="btn-danger"
                          onClick={() => handleDeleteOrder(order._id)}
                          style={{ padding: '6px 16px', fontSize: '0.8rem' }}
                        >
                          <i className="fa-solid fa-trash-can"></i> Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </Slide>
            )}
          </div>
        )}

        {/* Review Tab */}
        {activeTab === 'review' && (
          <Fade triggerOnce>
            <div className="review-form-card glass-card">
              <h3>Share Your Experience</h3>
              <p>Your feedback helps us create better candles! ✨</p>

              <form onSubmit={handleSubmit(onReviewSubmit)} id="review-form">
                <div className="form-group">
                  <label className="form-label">Rating</label>
                  <div className="star-rating-input">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className={`star-btn ${star <= rating ? 'active' : ''}`}
                        onClick={() => setRating(star)}
                      >
                        <i className={`fa-${star <= rating ? 'solid' : 'regular'} fa-star`}></i>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Your Review</label>
                  <textarea
                    className="form-input"
                    rows="5"
                    placeholder="Tell us about your experience with CandleGlow..."
                    {...register('comment', {
                      required: 'Please write a review',
                      minLength: { value: 10, message: 'At least 10 characters' },
                    })}
                    id="review-comment"
                  ></textarea>
                  {errors.comment && <span className="form-error">{errors.comment.message}</span>}
                </div>

                <button type="submit" className="btn-primary-custom" id="submit-review-btn">
                  <i className="fa-solid fa-paper-plane"></i> Submit Review
                </button>
              </form>
            </div>
          </Fade>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
