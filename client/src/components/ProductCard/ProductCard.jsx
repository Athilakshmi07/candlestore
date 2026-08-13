import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { toggleWishlist } from '../../services/api';
import { useAuth } from '../../contexts/AuthProvider';
import QuickViewModal from '../QuickViewModal/QuickViewModal';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { user, dbUser, setDbUser } = useAuth();
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [loadingWishlist, setLoadingWishlist] = useState(false);
  const [showQuickView, setShowQuickView] = useState(false);

  useEffect(() => {
    if (dbUser?.wishlist) {
      setIsWishlisted(dbUser.wishlist.includes(product._id));
    } else {
      setIsWishlisted(false);
    }
  }, [dbUser, product._id]);

  const handleWishlistToggle = async (e) => {
    e.stopPropagation();
    if (!user) {
      return Swal.fire({
        icon: 'warning',
        title: 'Please Login',
        text: 'You must be logged in to add items to your wishlist.',
        background: '#1A1A2E',
        color: '#FAF3E0',
        confirmButtonColor: '#D4A373',
      });
    }

    try {
      setLoadingWishlist(true);
      const res = await toggleWishlist(user.email, product._id);
      setDbUser(prev => ({ ...prev, wishlist: res.data }));
    } catch (err) {
      console.error('Wishlist error', err);
    } finally {
      setLoadingWishlist(false);
    }
  };

  const getCategoryLabel = (cat) => {
    const labels = {
      soy: '🌱 Soy',
      beeswax: '🐝 Beeswax',
      pillar: '🕯️ Pillar',
      votive: '✨ Votive',
      taper: '🕯️ Taper',
      scented: '🌸 Scented',
      decorative: '🎨 Decorative',
    };
    return labels[cat] || cat;
  };

  return (
    <div
      className="product-card glass-card"
      id={`product-card-${product._id}`}
      onClick={() => navigate(`/product/${product._id}`)}
      style={{ position: 'relative' }}
    >
      <button 
        className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
        onClick={handleWishlistToggle}
        disabled={loadingWishlist}
        style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          background: isWishlisted ? 'var(--primary)' : 'rgba(0,0,0,0.5)',
          border: 'none',
          color: 'white',
          borderRadius: '50%',
          width: '35px',
          height: '35px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 10,
          transition: 'all 0.3s ease'
        }}
      >
        <i className={`fa-${isWishlisted ? 'solid' : 'regular'} fa-heart`}></i>
      </button>

      <div className="product-card-image-wrapper">
        <img
          src={product.image}
          alt={product.name}
          className="product-card-image"
          loading="lazy"
        />
        {product.status === 'out-of-stock' && (
          <div className="out-of-stock-overlay">
            <span>Out of Stock</span>
          </div>
        )}
        <span className="product-category-tag">
          {getCategoryLabel(product.category)}
        </span>
      </div>
      <div className="product-card-body">
        <h4 className="product-card-title">{product.name}</h4>
        <p className="product-card-desc">
          {product.description?.substring(0, 80)}
          {product.description?.length > 80 ? '...' : ''}
        </p>
        <div className="product-card-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span className="product-card-price">${product.price?.toFixed(2)}</span>
            {product.reviewCount > 0 && (
              <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginTop: '4px' }}>
                ⭐ {product.averageRating} ({product.reviewCount})
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: '5px' }}>
            <button 
              className="btn-outline product-card-btn"
              onClick={(e) => { e.stopPropagation(); setShowQuickView(true); }}
              style={{ padding: '0.5rem' }}
              title="Quick View"
            >
              <i className="fa-solid fa-eye"></i>
            </button>
            <button className="btn-primary-custom product-card-btn">
              View <i className="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>
      
      {showQuickView && (
        <QuickViewModal product={product} onClose={() => setShowQuickView(false)} />
      )}
    </div>
  );
};

export default ProductCard;
