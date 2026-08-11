import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Fade, Slide, Zoom } from 'react-awesome-reveal';
import { TypeAnimation } from 'react-type-animation';
import { getProducts, getReviews } from '../../services/api';
import ProductCard from '../../components/ProductCard/ProductCard';
import ReviewCard from '../../components/ReviewCard/ReviewCard';
import './Home.css';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, revRes] = await Promise.all([getProducts(), getReviews()]);
        setFeaturedProducts(prodRes.data.slice(0, 6));
        setReviews(revRes.data.slice(0, 3));
      } catch (err) {
        console.error('Error fetching home data:', err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section" id="hero">
        <div className="hero-bg-effects">
          <div className="hero-orb hero-orb-1"></div>
          <div className="hero-orb hero-orb-2"></div>
          <div className="hero-orb hero-orb-3"></div>
        </div>
        <div className="container hero-content">
          <Fade direction="up" triggerOnce>
            <span className="hero-tagline">✨ Handcrafted with Love</span>
            <h1 className="hero-title">
              <TypeAnimation
                sequence={[
                  'Illuminate Your Space',
                  2000,
                  'Soothe Your Soul',
                  2000,
                  'Create Warm Memories',
                  2000,
                ]}
                wrapper="span"
                repeat={Infinity}
                cursor={true}
                speed={40}
              />
            </h1>
            <p className="hero-subtitle">
              Discover our collection of premium handcrafted candles, each designed
              to bring warmth, fragrance, and elegance to every corner of your home.
            </p>
            <div className="hero-buttons">
              <Link to="/explore" className="btn-primary-custom hero-btn">
                Explore Collection <i className="fa-solid fa-arrow-right"></i>
              </Link>
              <Link to="/explore?category=scented" className="btn-outline hero-btn">
                Best Sellers
              </Link>
            </div>
          </Fade>
          <Zoom triggerOnce delay={300}>
            <div className="hero-stats">
              <div className="stat-item">
                <span className="stat-number">500+</span>
                <span className="stat-label">Candles Sold</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="stat-number">50+</span>
                <span className="stat-label">Fragrances</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="stat-number">4.9★</span>
                <span className="stat-label">Rating</span>
              </div>
            </div>
          </Zoom>
        </div>
      </section>

      {/* Categories Section */}
      <section className="section categories-section" id="categories">
        <div className="container">
          <div className="section-title">
            <Fade direction="up" triggerOnce>
              <h2>Shop by Category</h2>
              <p>Find the perfect candle for every mood and occasion</p>
            </Fade>
          </div>
          <div className="categories-grid">
            <Slide direction="up" cascade damping={0.1} triggerOnce>
              {[
                { name: 'Soy Candles', icon: '🌱', key: 'soy', desc: 'Eco-friendly & clean burning' },
                { name: 'Beeswax', icon: '🐝', key: 'beeswax', desc: 'Natural & long-lasting' },
                { name: 'Scented', icon: '🌸', key: 'scented', desc: 'Aromatic luxury' },
                { name: 'Decorative', icon: '🎨', key: 'decorative', desc: 'Artistic statement pieces' },
              ].map((cat) => (
                <Link
                  to={`/explore?category=${cat.key}`}
                  key={cat.key}
                  className="category-card glass-card"
                  id={`cat-${cat.key}`}
                >
                  <span className="category-icon">{cat.icon}</span>
                  <h4>{cat.name}</h4>
                  <p>{cat.desc}</p>
                </Link>
              ))}
            </Slide>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      {featuredProducts.length > 0 && (
        <section className="section featured-section" id="featured">
          <div className="container">
            <div className="section-title">
              <Fade direction="up" triggerOnce>
                <h2>Featured Candles</h2>
                <p>Our most popular picks, curated just for you</p>
              </Fade>
            </div>
            <div className="products-grid">
              <Slide direction="up" cascade damping={0.08} triggerOnce>
                {featuredProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </Slide>
            </div>
            <Fade triggerOnce>
              <div className="section-cta">
                <Link to="/explore" className="btn-outline">
                  View All Candles <i className="fa-solid fa-arrow-right"></i>
                </Link>
              </div>
            </Fade>
          </div>
        </section>
      )}

      {/* Why Choose Us */}
      <section className="section why-section" id="why-us">
        <div className="container">
          <div className="section-title">
            <Fade direction="up" triggerOnce>
              <h2>Why Choose CandleGlow?</h2>
              <p>Crafted with passion, delivered with care</p>
            </Fade>
          </div>
          <div className="why-grid">
            <Slide direction="up" cascade damping={0.1} triggerOnce>
              {[
                { icon: '🌿', title: 'Natural Ingredients', desc: 'Made with pure soy wax, beeswax, and essential oils. No harmful chemicals.' },
                { icon: '🎁', title: 'Perfect Gifting', desc: 'Beautifully packaged and ready to gift. Ideal for birthdays, holidays, and special occasions.' },
                { icon: '🔥', title: 'Long Burn Time', desc: 'Enjoy 40-60 hours of burn time per candle. Quality that lasts.' },
                { icon: '🚚', title: 'Fast Shipping', desc: 'Quick and safe delivery right to your doorstep with tracking.' },
              ].map((item, i) => (
                <div className="why-card glass-card" key={i}>
                  <span className="why-icon">{item.icon}</span>
                  <h4>{item.title}</h4>
                  <p>{item.desc}</p>
                </div>
              ))}
            </Slide>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      {reviews.length > 0 && (
        <section className="section reviews-section" id="reviews">
          <div className="container">
            <div className="section-title">
              <Fade direction="up" triggerOnce>
                <h2>What Our Customers Say</h2>
                <p>Real reviews from real candle lovers</p>
              </Fade>
            </div>
            <div className="reviews-grid">
              <Slide direction="up" cascade damping={0.1} triggerOnce>
                {reviews.map((review) => (
                  <ReviewCard key={review._id} review={review} />
                ))}
              </Slide>
            </div>
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="cta-banner" id="cta-banner">
        <div className="container">
          <Fade triggerOnce>
            <div className="cta-content glass-card">
              <h2>Ready to Light Up Your World?</h2>
              <p>Join thousands of happy customers who have transformed their homes with CandleGlow.</p>
              <Link to="/explore" className="btn-primary-custom cta-btn">
                Shop Now <i className="fa-solid fa-fire"></i>
              </Link>
            </div>
          </Fade>
        </div>
      </section>
    </div>
  );
};

export default Home;
