import { useNavigate } from 'react-router-dom';
import { Fade } from 'react-awesome-reveal';
import { useAuth } from '../../contexts/AuthProvider';
import './QuickViewModal.css';

const QuickViewModal = ({ product, onClose }) => {
  const navigate = useNavigate();
  const { setDbUser } = useAuth();

  const handleAddToCart = () => {
    // Basic local cart logic - we update local state/storage
    // Real implementation would sync with backend
    setDbUser((prev) => {
      if (!prev) return prev;
      const existing = prev.savedCart?.find((item) => item.productId === product._id);
      let newCart;
      if (existing) {
        newCart = prev.savedCart.map((item) =>
          item.productId === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        newCart = [
          ...(prev.savedCart || []),
          {
            productId: product._id,
            quantity: 1,
            price: product.price,
            name: product.name,
            image: product.image,
          },
        ];
      }
      return { ...prev, savedCart: newCart };
    });
    onClose();
  };

  if (!product) return null;

  return (
    <div className="quick-view-overlay" onClick={onClose}>
      <Fade duration={300}>
        <div className="quick-view-modal glass-card" onClick={(e) => e.stopPropagation()}>
          <button className="close-modal-btn" onClick={onClose}>
            <i className="fa-solid fa-xmark"></i>
          </button>
          
          <div className="quick-view-content">
            <div className="quick-view-image-col">
              <img src={product.image} alt={product.name} />
            </div>
            
            <div className="quick-view-details">
              <h2>{product.name}</h2>
              <p className="quick-price">${product.price?.toFixed(2)}</p>
              
              <div className="quick-scent-profile">
                {product.scentProfile && (
                  <>
                    <p><strong>Top Notes:</strong> {product.scentProfile.top || 'N/A'}</p>
                    <p><strong>Mid Notes:</strong> {product.scentProfile.mid || 'N/A'}</p>
                    <p><strong>Base Notes:</strong> {product.scentProfile.base || 'N/A'}</p>
                  </>
                )}
                {product.burnTime && (
                  <p><strong>Burn Time:</strong> ~{product.burnTime} hours</p>
                )}
              </div>
              
              <p className="quick-desc">{product.description}</p>
              
              <div className="quick-actions">
                <button 
                  className="btn-primary-custom" 
                  onClick={handleAddToCart}
                  disabled={product.status === 'out-of-stock'}
                >
                  <i className="fa-solid fa-cart-shopping"></i> Add to Cart
                </button>
                <button 
                  className="btn-outline"
                  onClick={() => navigate(`/product/${product._id}`)}
                >
                  Full Details
                </button>
              </div>
            </div>
          </div>
        </div>
      </Fade>
    </div>
  );
};

export default QuickViewModal;
