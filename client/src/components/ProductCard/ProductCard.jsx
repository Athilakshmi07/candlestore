import { useNavigate } from 'react-router-dom';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();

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
    >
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
        <div className="product-card-footer">
          <span className="product-card-price">${product.price?.toFixed(2)}</span>
          <button className="btn-primary-custom product-card-btn">
            View <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
