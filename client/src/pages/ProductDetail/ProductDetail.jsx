import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Fade } from 'react-awesome-reveal';
import Swal from 'sweetalert2';
import { getProductById, notifyBackInStock } from '../../services/api';
import { useAuth } from '../../contexts/AuthProvider';
import Spinner from '../../components/Spinner/Spinner';
import ProductReviews from './ProductReviews';
import './ProductDetail.css';

const ProductDetail = ({ onAddToCart }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifyLoading, setNotifyLoading] = useState(false);

  const handleNotifySubmit = async () => {
    if (!notifyEmail) return;
    setNotifyLoading(true);
    try {
      await notifyBackInStock(product._id, notifyEmail);
      Swal.fire({
        icon: 'success',
        title: 'You are on the list!',
        text: 'We will email you when this is back in stock.',
        background: '#1A1A2E',
        color: '#FAF3E0',
        confirmButtonColor: '#D4A373',
      });
      setNotifyEmail('');
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.response?.data?.message || 'Failed to add to waitlist',
        background: '#1A1A2E',
        color: '#FAF3E0',
        confirmButtonColor: '#D4A373',
      });
    }
    setNotifyLoading(false);
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await getProductById(id);
        setProduct(res.data);
      } catch (err) {
        console.error('Error fetching product:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!user) {
      Swal.fire({
        icon: 'warning',
        title: 'Login Required',
        text: 'Please login to add items to your cart',
        confirmButtonText: 'Go to Login',
        background: '#1A1A2E',
        color: '#FAF3E0',
        confirmButtonColor: '#D4A373',
      }).then((result) => {
        if (result.isConfirmed) navigate('/login');
      });
      return;
    }

    if (product.status === 'out-of-stock') {
      Swal.fire({
        icon: 'error',
        title: 'Out of Stock',
        text: 'This product is currently unavailable',
        background: '#1A1A2E',
        color: '#FAF3E0',
        confirmButtonColor: '#D4A373',
      });
      return;
    }

    onAddToCart({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity,
    });

    Swal.fire({
      icon: 'success',
      title: 'Added to Cart! 🛒',
      text: `${product.name} × ${quantity} added to your cart`,
      background: '#1A1A2E',
      color: '#FAF3E0',
      confirmButtonColor: '#D4A373',
      timer: 2000,
      showConfirmButton: false,
    });
  };

  if (loading) return <Spinner />;
  if (!product) {
    return (
      <div className="container" style={{ paddingTop: '120px', textAlign: 'center' }}>
        <h2>Product not found</h2>
        <button className="btn-outline" onClick={() => navigate('/explore')} style={{ marginTop: '20px' }}>
          Back to Explore
        </button>
      </div>
    );
  }

  return (
    <div className="product-detail-page">
      <div className="container">
        <Fade triggerOnce>
          <div className="product-detail-grid">
            {/* Image */}
            <div className="product-detail-image-wrapper">
              <img src={product.image} alt={product.name} className="product-detail-image" />
              {product.status === 'out-of-stock' && (
                <div className="detail-out-of-stock">Out of Stock</div>
              )}
            </div>

            {/* Info */}
            <div className="product-detail-info">
              <span className="detail-category">
                {product.category?.charAt(0).toUpperCase() + product.category?.slice(1)}
              </span>
              <h1 className="detail-title">{product.name}</h1>
              <p className="detail-price">${product.price?.toFixed(2)}</p>

              <div className="detail-status">
                <span className={`badge-status ${product.status === 'available' ? 'badge-delivered' : 'badge-pending'}`}>
                  <i className={`fa-solid fa-${product.status === 'available' ? 'check-circle' : 'times-circle'}`}></i>
                  {product.status === 'available' ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>

              <p className="detail-description">{product.description}</p>

              <div className="detail-quantity">
                <label className="form-label">Quantity:</label>
                <div className="quantity-controls">
                  <button
                    className="qty-btn"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    id="qty-decrease"
                  >
                    −
                  </button>
                  <span className="qty-value">{quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => setQuantity(quantity + 1)}
                    id="qty-increase"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="detail-total">
                <span>Total:</span>
                <span className="total-price">${(product.price * quantity).toFixed(2)}</span>
              </div>

              <div className="detail-actions">
                {product.status === 'out-of-stock' ? (
                  <div className="notify-me-section" style={{ display: 'flex', flex: 1, gap: '10px' }}>
                    <input 
                      type="email" 
                      className="form-input" 
                      placeholder="Email for restock alert..." 
                      value={notifyEmail}
                      onChange={e => setNotifyEmail(e.target.value)}
                      style={{ flex: 1 }}
                    />
                    <button 
                      className="btn-primary-custom"
                      onClick={handleNotifySubmit}
                      disabled={notifyLoading || !notifyEmail}
                    >
                      {notifyLoading ? '...' : 'Notify Me'}
                    </button>
                  </div>
                ) : (
                  <button
                    className="btn-primary-custom detail-add-btn"
                    onClick={handleAddToCart}
                    id="add-to-cart-btn"
                  >
                    <i className="fa-solid fa-cart-plus"></i> Add to Cart
                  </button>
                )}
                <button
                  className="btn-outline"
                  onClick={() => navigate('/explore')}
                  id="continue-shopping-btn"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        </Fade>
        
        {/* Reviews Section */}
        <ProductReviews productId={product._id} />
      </div>
    </div>
  );
};

export default ProductDetail;
