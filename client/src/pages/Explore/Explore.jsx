import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Fade, Slide } from 'react-awesome-reveal';
import { getProducts } from '../../services/api';
import ProductCard from '../../components/ProductCard/ProductCard';
import Spinner from '../../components/Spinner/Spinner';
import './Explore.css';

const categories = [
  { key: 'all', label: 'All Candles', icon: '🕯️' },
  { key: 'soy', label: 'Soy', icon: '🌱' },
  { key: 'beeswax', label: 'Beeswax', icon: '🐝' },
  { key: 'pillar', label: 'Pillar', icon: '🕯️' },
  { key: 'votive', label: 'Votive', icon: '✨' },
  { key: 'taper', label: 'Taper', icon: '🕯️' },
  { key: 'scented', label: 'Scented', icon: '🌸' },
  { key: 'decorative', label: 'Decorative', icon: '🎨' },
];

const Explore = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await getProducts();
        setProducts(res.data);
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter((p) => {
    const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (loading) return <Spinner />;

  return (
    <div className="explore-page">
      <div className="container">
        {/* Page Header */}
        <Fade direction="up" triggerOnce>
          <div className="explore-header">
            <h1>Explore Our Collection</h1>
            <p>Discover the perfect candle to transform your space</p>
          </div>
        </Fade>

        {/* Search Bar */}
        <Fade triggerOnce delay={100}>
          <div className="explore-search-wrapper">
            <i className="fa-solid fa-magnifying-glass search-icon"></i>
            <input
              type="text"
              placeholder="Search candles..."
              className="form-input explore-search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              id="explore-search"
            />
          </div>
        </Fade>

        {/* Category Filters */}
        <Fade triggerOnce delay={200}>
          <div className="category-filters">
            {categories.map((cat) => (
              <button
                key={cat.key}
                className={`category-filter-btn ${activeCategory === cat.key ? 'active' : ''}`}
                onClick={() => setSearchParams(cat.key === 'all' ? {} : { category: cat.key })}
                id={`filter-${cat.key}`}
              >
                <span className="filter-icon">{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </Fade>

        {/* Products Grid */}
        <div className="explore-results-info">
          <p>{filteredProducts.length} candle{filteredProducts.length !== 1 ? 's' : ''} found</p>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="products-grid">
            <Slide direction="up" cascade damping={0.06} triggerOnce>
              {filteredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </Slide>
          </div>
        ) : (
          <div className="explore-empty">
            <span className="explore-empty-icon">🔍</span>
            <h3>No candles found</h3>
            <p>Try adjusting your filters or search term</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;
