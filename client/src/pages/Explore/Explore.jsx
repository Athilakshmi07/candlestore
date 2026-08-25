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
  const page = parseInt(searchParams.get('page')) || 1;
  const sort = searchParams.get('sort') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const search = searchParams.get('search') || '';
  const mood = searchParams.get('mood') || '';
  const scentTop = searchParams.get('scentTop') || '';
  const burnTimeMin = searchParams.get('burnTimeMin') || '';

  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  // Local state for immediate input feedback before submitting to searchParams
  const [localSearch, setLocalSearch] = useState(search);
  const [localMin, setLocalMin] = useState(minPrice);
  const [localMax, setLocalMax] = useState(maxPrice);
  const [localMood, setLocalMood] = useState(mood);
  const [localScentTop, setLocalScentTop] = useState(scentTop);
  const [localBurnTimeMin, setLocalBurnTimeMin] = useState(burnTimeMin);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {
          page,
          limit: 12,
          ...(activeCategory !== 'all' && { category: activeCategory }),
          ...(sort && { sort }),
          ...(minPrice && { minPrice }),
          ...(maxPrice && { maxPrice }),
          ...(search && { search }),
          ...(mood && { mood }),
          ...(scentTop && { scentTop }),
          ...(burnTimeMin && { burnTimeMin })
        };
        const res = await getProducts(params);
        setProducts(res.data.products);
        setTotalPages(res.data.totalPages);
        setTotalProducts(res.data.totalProducts);
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [page, activeCategory, sort, minPrice, maxPrice, search, mood, scentTop, burnTimeMin]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    params.set('page', '1');
    if (localSearch) params.set('search', localSearch);
    else params.delete('search');
    setSearchParams(params);
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    params.set('page', '1');
    if (localMin) params.set('minPrice', localMin);
    else params.delete('minPrice');
    if (localMax) params.set('maxPrice', localMax);
    else params.delete('maxPrice');
    if (localMood) params.set('mood', localMood);
    else params.delete('mood');
    if (localScentTop) params.set('scentTop', localScentTop);
    else params.delete('scentTop');
    if (localBurnTimeMin) params.set('burnTimeMin', localBurnTimeMin);
    else params.delete('burnTimeMin');
    setSearchParams(params);
  };

  const handleSortChange = (e) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', '1');
    if (e.target.value) params.set('sort', e.target.value);
    else params.delete('sort');
    setSearchParams(params);
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;
    const params = new URLSearchParams(searchParams);
    params.set('page', newPage.toString());
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="explore-page">
      <div className="explore-header">
        <div className="explore-header-overlay">
          <h1>Curated Collection</h1>
          <p>Discover the perfect scent for every moment.</p>
        </div>
      </div>
      <div className="container" style={{ display: 'flex', gap: '2rem', marginTop: '2rem' }}>
        
        {/* Advanced Filters Sidebar */}
        <div className="explore-sidebar glass-card" style={{ padding: '1.5rem', width: '250px', flexShrink: 0, alignSelf: 'flex-start', position: 'sticky', top: '100px' }}>
          <h3>Filters</h3>
          <form onSubmit={handleFilterSubmit} style={{ marginTop: '1rem' }}>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">Min Price ($)</label>
              <input type="number" className="form-input" value={localMin} onChange={e => setLocalMin(e.target.value)} min="0" placeholder="0" />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">Max Price ($)</label>
              <input type="number" className="form-input" value={localMax} onChange={e => setLocalMax(e.target.value)} min="0" placeholder="100" />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">Mood</label>
              <select className="form-input" value={localMood} onChange={e => setLocalMood(e.target.value)}>
                <option value="">Any</option>
                <option value="Relaxing">Relaxing</option>
                <option value="Energizing">Energizing</option>
                <option value="Romantic">Romantic</option>
              </select>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">Top Scent Note</label>
              <input type="text" className="form-input" value={localScentTop} onChange={e => setLocalScentTop(e.target.value)} placeholder="e.g. Vanilla, Citrus" />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">Min Burn Time (hrs)</label>
              <input type="number" className="form-input" value={localBurnTimeMin} onChange={e => setLocalBurnTimeMin(e.target.value)} min="0" placeholder="0" />
            </div>
            <button type="submit" className="btn-primary-custom" style={{ width: '100%', padding: '0.5rem' }}>Apply Filters</button>
          </form>
        </div>

        <div style={{ flex: 1 }}>
          {/* Page Header */}
          <Fade direction="up" triggerOnce>
            <div className="explore-header" style={{ marginBottom: '1rem' }}>
              <h1>Explore Our Collection</h1>
              <p>Discover the perfect candle to transform your space</p>
            </div>
          </Fade>

          {/* Search Bar */}
          <Fade triggerOnce delay={100}>
            <form onSubmit={handleSearchSubmit} className="explore-search-wrapper" style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <i className="fa-solid fa-magnifying-glass search-icon"></i>
                <input
                  type="text"
                  placeholder="Search candles..."
                  className="form-input explore-search"
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  id="explore-search"
                />
              </div>
              <button type="submit" className="btn-primary-custom" style={{ padding: '0 1.5rem' }}>Search</button>
            </form>
          </Fade>

          {/* Category Filters */}
          <Fade triggerOnce delay={200}>
            <div className="category-filters">
              {categories.map((cat) => (
                <button
                  key={cat.key}
                  className={`category-filter-btn ${activeCategory === cat.key ? 'active' : ''}`}
                  onClick={() => {
                    const params = new URLSearchParams(searchParams);
                    params.set('page', '1');
                    if (cat.key === 'all') params.delete('category');
                    else params.set('category', cat.key);
                    setSearchParams(params);
                  }}
                  id={`filter-${cat.key}`}
                >
                  <span className="filter-icon">{cat.icon}</span>
                  {cat.label}
                </button>
              ))}
            </div>
          </Fade>

          {/* Sort & Results Info */}
          <div className="explore-results-info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p>{totalProducts} candle{totalProducts !== 1 ? 's' : ''} found</p>
            <select className="form-input" style={{ width: '200px' }} value={sort} onChange={handleSortChange}>
              <option value="">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Highest Rated</option>
            </select>
          </div>

          {/* Products Grid */}
          {loading ? (
            <Spinner />
          ) : products.length > 0 ? (
            <>
              <div className="products-grid">
                <Slide direction="up" cascade damping={0.06} triggerOnce>
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </Slide>
              </div>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '3rem' }}>
                  <button className="btn-outline" onClick={() => handlePageChange(page - 1)} disabled={page === 1}>Previous</button>
                  <span style={{ display: 'flex', alignItems: 'center', color: 'var(--text-light)' }}>Page {page} of {totalPages}</span>
                  <button className="btn-outline" onClick={() => handlePageChange(page + 1)} disabled={page === totalPages}>Next</button>
                </div>
              )}
            </>
          ) : (
            <div className="explore-empty">
              <span className="explore-empty-icon">🔍</span>
              <h3>No candles found</h3>
              <p>Try adjusting your filters or search term</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Explore;
